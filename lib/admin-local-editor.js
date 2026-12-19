import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { readState, changeState, event, applyChanges, readContent } from './admin-state';

// Keystatic's normal local tree scans the entire repository, including all film frames.
// Limit the local preview to the two directories the CMS can edit.
const roots = ['content', 'public/content-images'];
function hash(kind, bytes) {
  return createHash('sha1').update(kind + ' ' + bytes.length + '\0').update(bytes).digest('hex');
}
export function allowed(file) {
  if (typeof file !== 'string' || file.split('/').some(part => !part || part === '.' || part === '..' || part.startsWith('.')) || file.includes('\\') || file.includes(':')) return false;
  return /^content\/(pages|practices|blogs|shared|authors|landings)\/[a-zA-Z0-9_-]+\.json$/.test(file)
    || /^public\/content-images\/[a-zA-Z0-9_./-]+\.(png|jpe?g|webp|gif|avif)$/i.test(file);
}
function canEdit(identity, file) {
  return allowed(file) && (identity.role !== 'writer' || file.startsWith('content/blogs/') || file.startsWith('public/content-images/blogs'));
}
function canRead(identity, file) { return canEdit(identity, file) || (identity.role === 'writer' && allowed(file) && (file.startsWith('content/authors/') || file.startsWith('public/content-images/authors/'))); }
async function tree(identity) {
  const files = new Map();
  async function scan(directory) {
    let items;
    try { items = await fs.readdir(path.join(/*turbopackIgnore: true*/ process.cwd(), directory), { withFileTypes: true }); }
    catch (error) { if (error.code === 'ENOENT') return; throw error; }
    for (const item of items) {
      const file = directory + '/' + item.name;
      if (item.isDirectory()) await scan(file);
      else if (item.isFile() && canRead(identity, file)) files.set(file, await fs.readFile(path.join(/*turbopackIgnore: true*/ process.cwd(), file)));
    }
  }
  for (const root of roots) await scan(root);
  const pending = readState().pending[identity.email]?.changes || [];
  for (const item of pending) {
    if (item.contents === null) files.delete(item.path);
    else files.set(item.path, Buffer.from(item.contents, 'base64url'));
  }
  const root = new Map(), entries = [];
  for (const [file, bytes] of files) {
    const parts = file.split('/');
    let node = root;
    for (const segment of parts.slice(0,-1)) {
      if (!node.has(segment)) node.set(segment, new Map());
      node = node.get(segment);
    }
    node.set(parts.at(-1), bytes);
  }
  function visit(node, prefix) {
    const children = [];
    for (const [name, value] of node) {
      const file = prefix ? prefix + '/' + name : name;
      const isTree = value instanceof Map;
      const entry = { path: file, mode: isTree ? '040000' : '100644', type: isTree ? 'tree' : 'blob', sha: isTree ? visit(value, file) : hash('blob', value) };
      children.push(entry);
    }
    children.sort((a,b) => {
      const key = entry => path.posix.basename(entry.path) + (entry.type === 'tree' ? '/' : '');
      return key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0;
    });
    entries.push(...children);
    return hash('tree', Buffer.concat(children.flatMap(entry => [Buffer.from(entry.mode.replace(/^0/, '') + ' ' + path.posix.basename(entry.path) + '\0'), Buffer.from(entry.sha, 'hex')])));
  }
  visit(root, '');
  return Response.json(entries.sort((a,b) => a.path.localeCompare(b.path)));
}

export async function localEditor(request, identity) {
  if (request.headers.get('no-cors') !== '1') return new Response('Bad request', { status: 400 });
  const parts = new URL(request.url).pathname.split('/').slice(3).map(decodeURIComponent);
  if (request.method === 'GET' && parts[0] === 'tree') return tree(identity);
  if (request.method === 'GET' && parts[0] === 'blob') {
    const file = parts.slice(2).join('/');
    if (!canRead(identity, file)) return new Response('Forbidden', { status: 403 });
    try {
      const draft = readState().pending[identity.email]?.changes.find(item => item.path === file);
      const stored = draft ? draft.contents : await readContent(file);
      if (stored === null) return new Response('Not found', { status: 404 });
      const contents = Buffer.from(stored, 'base64url');
      if (hash('blob', contents) === parts[1]) return new Response(contents);
    } catch (error) { if (error.code !== 'ENOENT') throw error; }
    return new Response('Not found', { status: 404 });
  }
  if (request.method !== 'POST' || parts[0] !== 'update') return new Response('Not found', { status: 404 });
  const origin = request.headers.get('origin'), host = request.headers.get('host');
  if (origin !== 'http://' + host && origin !== 'https://' + host) return new Response('Forbidden', { status: 403 });
  let updates;
  try { updates = await request.json(); } catch { return new Response('Invalid data', { status: 400 }); }
  if (!Array.isArray(updates.additions) || !Array.isArray(updates.deletions)
    || !updates.additions.every(item => item && allowed(item.path) && typeof item.contents === 'string' && item.contents.length < 28000000)
    || !updates.deletions.every(item => item && allowed(item.path))) return new Response('Invalid data', { status: 400 });
  const changes = [...updates.additions.map(item => ({path:item.path,contents:item.contents})), ...updates.deletions.map(item => ({path:item.path,contents:null}))];
  if (!changes.every(item => canEdit(identity, item.path))) return new Response('Forbidden', {status:403});
  await changeState(async state => {
    if (identity.role === 'admin') await applyChanges(state, identity.email, changes);
    else {
      const existing = state.pending[identity.email] || { email:identity.email, changes:[] };
      const merged = new Map(existing.changes.map(item => [item.path,item]));
      for (const item of changes) {
        const before = merged.has(item.path) ? merged.get(item.path).before : await readContent(item.path);
        merged.set(item.path, {...item,before});
      }
      state.pending[identity.email] = { email:identity.email, date:new Date().toISOString(), changes:[...merged.values()] };
      event(state, identity.email, 'Submitted for review', changes.map(item => item.path).join(', '));
    }
  });
  return tree(identity);
}

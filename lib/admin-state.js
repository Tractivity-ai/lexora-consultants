import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';

const directory = path.join(process.cwd(), '.lexora-admin');
const filename = path.join(directory, 'state.json');
export function readState() {
  try { return JSON.parse(fs.readFileSync(filename, 'utf8')); }
  catch (error) { if (error.code === 'ENOENT') return { members: {}, pending: {}, history: [], events: [] }; throw error; }
}
let queue = Promise.resolve();
export function changeState(operation) {
  const run = queue.then(async () => {
    const state = readState();
    const result = await operation(state);
    await fsp.mkdir(directory, { recursive: true });
    const temp = path.join(directory, randomUUID() + '.json');
    await fsp.writeFile(temp, JSON.stringify(state, null, 2));
    await fsp.rename(temp, filename);
    return result;
  });
  queue = run.catch(() => {});
  return run;
}
export function event(state, email, action, detail) {
  state.events.unshift({ id: randomUUID(), date: new Date().toISOString(), email, action, detail });
}
export async function readContent(file) {
  try { return (await fsp.readFile(path.join(/*turbopackIgnore: true*/ process.cwd(), file))).toString('base64url'); }
  catch (error) { if (error.code === 'ENOENT') return null; throw error; }
}
export async function applyChanges(state, email, changes, action = 'Content saved') {
  const revision = { id: randomUUID(), date: new Date().toISOString(), email, changes: [] };
  for (const item of changes) {
    const before = await readContent(item.path);
    revision.changes.push({ path: item.path, before, after: item.contents });
    const target = path.join(/*turbopackIgnore: true*/ process.cwd(), item.path);
    if (item.contents === null) await fsp.rm(target, { force: true });
    else {
      await fsp.mkdir(path.dirname(target), { recursive: true });
      await fsp.writeFile(target, Buffer.from(item.contents, 'base64url'));
    }
  }
  state.history.unshift(revision);
  event(state, email, action, changes.map(item => item.path).join(', '));
  return revision;
}
export function editorRole(email) {
  const roots = (process.env.ADMIN_EMAILS || '').split(',').map(value => value.trim().toLowerCase());
  if (roots.includes(email)) return 'admin';
  const list = name => (process.env[name] || '').split(',').map(value => value.trim().toLowerCase()).filter(Boolean);
  if (list('ADMIN_SEO_EMAILS').includes(email)) return 'seo';
  if (list('ADMIN_WRITER_EMAILS').includes(email)) return 'writer';
  if (process.env.NEXT_PUBLIC_KEYSTATIC_MODE === 'local' && process.env.VERCEL !== '1') {
    const role = readState().members[email];
    if (['admin','seo','writer'].includes(role)) return role;
  }
  return null;
}

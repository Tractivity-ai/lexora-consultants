import { SESSION_COOKIE, sessionIdentity, sameOrigin } from '../../../../lib/admin-auth';
import { readFile, writeFile, deleteFile, githubConfigured, contentBranch } from '../../../../lib/admin-github';
import { KINDS, filePath, canEdit, applyEdit, newBlog, editableTextKeys } from '../../../../lib/admin-content';

const fail = (message, status = 400) => Response.json({ message }, { status });
const who = user => ({ name: user.email.split('@')[0], email: user.email });
const pretty = data => JSON.stringify(data, null, 2) + '\n';

export async function GET(request) {
  const user = sessionIdentity(request.cookies.get(SESSION_COOKIE)?.value);
  if (!user) return fail('Authentication required', 401);
  const { searchParams } = new URL(request.url), kind = searchParams.get('kind'), slug = searchParams.get('slug');
  try {
    if (!KINDS.includes(kind)) return fail('Unknown content type.');
    if (!canEdit(user.role, kind) && user.role !== 'demo') return fail('You do not have access to this content.', 403);
    if (!slug) return Response.json({ data: newBlog(''), sha: null, isNew: true, configured: githubConfigured(), branch: contentBranch(), fields: [] });
    const file = await readFile(filePath(kind, slug));
    if (!file) return fail('That item was not found on the publishing branch.', 404);
    const data = JSON.parse(file.text);
    return Response.json({ data, sha: file.sha, isNew: false, configured: githubConfigured(), branch: contentBranch(), fields: kind === 'blogs' ? [] : editableTextKeys(data) });
  } catch (e) { return fail(e.message || 'Unable to load.', e.status || 500); }
}

export async function POST(request) {
  const user = sessionIdentity(request.cookies.get(SESSION_COOKIE)?.value);
  if (!user) return fail('Authentication required', 401);
  if (!sameOrigin(request)) return fail('Invalid origin', 403);
  if (user.role === 'demo') return fail('Demo access is read-only.', 403);
  let body; try { body = await request.json(); } catch { return fail('Invalid request.'); }
  try {
    const { action, kind } = body;
    if (!canEdit(user.role, kind)) return fail('You do not have access to this content.', 403);
    if (action === 'upload') {
      if (kind !== 'blogs') return fail('Uploads are for article images.');
      const name = String(body.name || '').toLowerCase().replace(/[^a-z0-9._-]/g, '-').replace(/-+/g, '-').slice(-60);
      if (!/\.(jpe?g|png|webp)$/.test(name)) return fail('Use a JPG, PNG or WebP image.');
      const buffer = Buffer.from(String(body.data || ''), 'base64');
      if (!buffer.length || buffer.length > 3 * 1024 * 1024) return fail('Images must be under 3 MB.');
      const file = Date.now() + '-' + name, target = 'public/content-images/blogs/' + file;
      await writeFile(target, { buffer, message: 'Upload image ' + file + ' (by ' + user.email + ')', author: who(user) });
      return Response.json({ path: '/content-images/blogs/' + file });
    }
    if (action === 'save') {
      const slug = String(body.slug || ''), path = filePath(kind, slug);
      const current = await readFile(path);
      if (body.isNew && current) return fail('An article with that URL already exists. Choose a different URL.', 409);
      if (!body.isNew && !current) return fail('That item no longer exists.', 404);
      if (!body.isNew && body.sha && current.sha !== body.sha) return fail('This item changed since you opened it. Reload it and try again.', 409);
      if (body.isNew && kind !== 'blogs') return fail('New pages are not supported yet.');
      const existing = current ? JSON.parse(current.text) : newBlog(String(body.data?.title || ''));
      const next = applyEdit(kind, existing, body.data || {}, user.role);
      if (current && JSON.stringify(next) === JSON.stringify(existing)) return Response.json({ message: 'No changes to save.', sha: current.sha, data: existing });
      const out = await writeFile(path, { text: pretty(next), sha: current?.sha, message: (body.isNew ? 'Create ' : 'Update ') + path + ' (by ' + user.email + ')', author: who(user) });
      const live = kind !== 'blogs' || next.status === 'published';
      return Response.json({ message: live ? 'Saved. The live site updates after the next deployment, about two minutes.' : 'Saved as ' + next.status + '. It stays off the live site until published.', sha: out.sha, data: next });
    }
    if (action === 'delete') {
      if (kind !== 'blogs' || user.role !== 'admin') return fail('Only administrators can delete articles.', 403);
      const path = filePath(kind, String(body.slug || '')), current = await readFile(path);
      if (!current) return fail('That article no longer exists.', 404);
      await deleteFile(path, { sha: current.sha, message: 'Delete ' + path + ' (by ' + user.email + ')', author: who(user) });
      return Response.json({ message: 'Deleted. The live site updates after the next deployment.' });
    }
    return fail('Unknown action.');
  } catch (e) { return fail(e.message || 'Unable to complete request.', e.status || 500); }
}

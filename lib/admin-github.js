// Server-side commits to the content branch. The token never reaches the browser.
const repo = () => process.env.GITHUB_CONTENT_REPO || 'Tractivity-ai/lexora-consultants';
export const contentBranch = () => process.env.CONTENT_BRANCH || 'cinematic-3d-walkthrough';
export const githubConfigured = () => Boolean(process.env.GITHUB_CONTENT_TOKEN);

async function gh(path, { method = 'GET', body } = {}) {
  if (!githubConfigured()) throw Object.assign(new Error('Publishing is not configured yet. Add GITHUB_CONTENT_TOKEN on the server.'), { status: 503 });
  const res = await fetch('https://api.github.com/repos/' + repo() + path, {
    method, cache: 'no-store',
    headers: { Authorization: 'Bearer ' + process.env.GITHUB_CONTENT_TOKEN, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': 'application/json', 'User-Agent': 'lexora-admin' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 404 && method === 'GET') return null;
  if (!res.ok) {
    const detail = await res.json().catch(() => ({}));
    const status = res.status === 409 || res.status === 422 ? 409 : res.status === 401 || res.status === 403 ? 502 : res.status;
    const message = status === 409 ? 'This item changed since you opened it. Reload it and try again.' : status === 502 ? 'The server could not authenticate with GitHub. Check the content token.' : 'GitHub request failed (' + res.status + ').';
    throw Object.assign(new Error(message), { status, detail: detail.message });
  }
  return res.json();
}
const enc = p => p.split('/').map(encodeURIComponent).join('/');

export async function readFile(path) {
  const file = await gh('/contents/' + enc(path) + '?ref=' + encodeURIComponent(contentBranch()));
  if (!file || Array.isArray(file)) return null;
  return { sha: file.sha, text: Buffer.from(file.content, 'base64').toString('utf8') };
}
export async function writeFile(path, { text, buffer, message, sha, author }) {
  const content = (buffer || Buffer.from(text, 'utf8')).toString('base64');
  const body = { message, content, branch: contentBranch(), ...(sha ? { sha } : {}) };
  if (author) body.author = author;
  const out = await gh('/contents/' + enc(path), { method: 'PUT', body });
  return { sha: out.content.sha, commit: out.commit.sha };
}
export async function deleteFile(path, { sha, message, author }) {
  const body = { message, sha, branch: contentBranch(), ...(author ? { author } : {}) };
  const out = await gh('/contents/' + enc(path), { method: 'DELETE', body });
  return { commit: out.commit.sha };
}

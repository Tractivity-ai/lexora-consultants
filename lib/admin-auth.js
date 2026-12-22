import { createHmac, timingSafeEqual } from 'node:crypto';
import { editorRole } from './admin-state';

export const SESSION_COOKIE = 'lexora_admin_session';
export const SESSION_SECONDS = 8 * 60 * 60;
export const allowedEmail = email => typeof email === 'string' && email.includes('@') && Boolean(editorRole(email));
export const localPreview = process.env.NEXT_PUBLIC_KEYSTATIC_MODE === 'local' && process.env.VERCEL !== '1';

function secret() {
  const value = process.env.ADMIN_SESSION_SECRET || '';
  return value.length >= 32 ? value : null;
}
export const DEMO_EMAIL = 'demo@lexora.local';
export function demoEnabled() {
  return process.env.VERCEL === '1' &&
    process.env.VERCEL_ENV === 'preview' &&
    process.env.VERCEL_GIT_COMMIT_REF === 'cinematic-3d-walkthrough' &&
    Boolean(secret()) && (process.env.ADMIN_DEMO_PASSWORD || '').length >= 24;
}
export function makeDemoSession(email, password) {
  if (!demoEnabled() || email !== DEMO_EMAIL ||
      typeof password !== 'string' || !equal(password, process.env.ADMIN_DEMO_PASSWORD)) return null;
  const payload = Buffer.from(JSON.stringify({
    email, demo: true, expires: Date.now() + SESSION_SECONDS * 1000,
  })).toString('base64url');
  return payload + '.' + signature(payload);
}
function signature(payload) {
  return createHmac('sha256', secret()).update(payload).digest('base64url');
}
export function equal(a, b) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}
export function makeSession(email) {
  if (!secret() || !allowedEmail(email)) throw new Error('Admin authentication is not configured');
  const payload = Buffer.from(JSON.stringify({ email, expires: Date.now() + SESSION_SECONDS * 1000 })).toString('base64url');
  return payload + '.' + signature(payload);
}
export function sessionIdentity(token) {
  if (!secret() || typeof token !== 'string') return false;
  const [payload, sig, extra] = token.split('.');
  if (!payload || !sig || extra || !equal(sig, signature(payload))) return false;
  try {
    const { email, expires, demo } = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (demo === true) return demoEnabled() && email === DEMO_EMAIL &&
      Number.isFinite(expires) && expires > Date.now() ? { email, role: 'demo' } : null;
    const role = editorRole(email);
    return role && Number.isFinite(expires) && expires > Date.now() ? { email, role } : null;
  } catch { return false; }
}
export function verifySession(token) { return Boolean(sessionIdentity(token)); }
export const cookieOptions = { httpOnly: true, secure: !localPreview, sameSite: 'lax', path: '/', maxAge: SESSION_SECONDS };

export function sameOrigin(request) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (!origin || !host) return false;
  if (origin === 'https://' + host) return true;
  return localPreview && /^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host) && origin === 'http://' + host;
}

import { NextResponse } from 'next/server';
import { changeState, event } from '../../../../lib/admin-state';
import { createClient } from '@supabase/supabase-js';
import { allowedEmail, makeSession, makeDemoSession, equal, localPreview, SESSION_COOKIE, cookieOptions, sameOrigin } from '../../../../lib/admin-auth';

const challenges = new Map();
const response = (message, status = 200) => NextResponse.json({ message }, { status });
function authClient() {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_ANON_KEY;
  return url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
}
export async function POST(request) {
  if (!sameOrigin(request)) return response('Invalid request origin.', 403);
  let body;
  try { body = await request.json(); } catch { return response('Invalid request.', 400); }
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (body?.action === 'demo') {
    const token = makeDemoSession(email, body.code);
    if (!token) return response('Invalid demo credentials or demo access is unavailable.', 401);
    const result = response('Signed in.');
    result.cookies.set(SESSION_COOKIE, token, cookieOptions);
    return result;
  }
  if (!['send', 'verify'].includes(body?.action)) return response('Invalid request.', 400);
  const code = typeof body.code === 'string' ? body.code.trim() : '';
  const isLocal = localPreview && ['127.0.0.1', 'localhost', '[::1]'].includes(new URL(request.url).hostname) && /^\d{6}$/.test(process.env.ADMIN_DEV_OTP || '');
  const client = isLocal ? null : authClient();
  if (!isLocal && !client) return response('Email authentication has not been configured.', 503);
  if (!allowedEmail(email)) return body.action === 'send' ? response('If this address is authorised, a code will be sent.') : response('Invalid or expired code.', 401);
  try { makeSession(email); } catch { return response('Admin session configuration is incomplete.', 503); }
  if (body.action === 'send') {
    if (isLocal) {
      const last = challenges.get(email);
      if (last && Date.now() - last.sent < 30000 && last.attempts < 5) return response('Preview code already requested. Enter the local test code.');
      challenges.set(email, { sent: Date.now(), expires: Date.now() + 600000, attempts: 0 });
    } else {
      const { error } = await client.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
      if (error) return response('Unable to send a code. Please try again shortly.', 429);
    }
    return response(isLocal ? 'Preview code requested. Enter the local test code.' : 'Check your email for the six-digit code.');
  }
  if (!/^\d{6}$/.test(code)) return response('Enter a six-digit code.', 400);
  if (isLocal) {
    const challenge = challenges.get(email);
    if (!challenge || challenge.expires < Date.now() || challenge.attempts >= 5) return response('Invalid or expired code. Request a new code.', 401);
    challenge.attempts++;
    if (!equal(code, process.env.ADMIN_DEV_OTP)) return response('Invalid or expired code.', 401);
    challenges.delete(email);
  } else {
    const { data, error } = await client.auth.verifyOtp({ email, token: code, type: 'email' });
    if (error || data.user?.email?.toLowerCase() !== email || !data.session) return response('Invalid or expired code.', 401);
  }
  if (isLocal) await changeState(state => event(state, email, 'Signed in', 'Email OTP preview'));
  const result = response('Signed in.');
  result.cookies.set(SESSION_COOKIE, makeSession(email), cookieOptions);
  return result;
}

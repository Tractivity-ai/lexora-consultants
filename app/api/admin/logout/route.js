import { NextResponse } from 'next/server';
import { SESSION_COOKIE, cookieOptions, sameOrigin, localPreview, sessionIdentity } from '../../../../lib/admin-auth';
import { changeState, event } from '../../../../lib/admin-state';
export async function POST(request) {
  if (!sameOrigin(request)) return new Response('Invalid request origin.', { status: 403 });
  const user = sessionIdentity(request.cookies.get(SESSION_COOKIE)?.value);
  if (user && localPreview) await changeState(state => event(state, user.email, 'Signed out', 'Admin session ended'));
  const result = NextResponse.redirect(new URL('/admin/login', request.url), 303);
  result.cookies.set(SESSION_COOKIE, '', { ...cookieOptions, maxAge: 0 });
  return result;
}

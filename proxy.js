import { NextResponse } from 'next/server';
import { getRedirects } from './lib/admin-seo';
import { SESSION_COOKIE, sessionIdentity } from './lib/admin-auth';

export async function proxy(request) {
  const path = request.nextUrl.pathname;
  if (!/^\/(admin|keystatic|api)(?:\/|$)/.test(path)) {
    if(path==='/'||path.startsWith('/cinematic'))return NextResponse.next();
    const redirect=(await getRedirects()).find(item=>item.source===path.replace(/\/$/,''));
    return redirect ? NextResponse.redirect(new URL(redirect.destination,request.url),301):NextResponse.next();
  }
  if (path === '/admin/login' || path === '/admin/demo') return NextResponse.next();
  const user = sessionIdentity(request.cookies.get(SESSION_COOKIE)?.value);
  if (user?.role === 'demo' && path.startsWith('/keystatic')) return NextResponse.redirect(new URL('/admin', request.url));
  if (user) {
    // GitHub storage: always edit and commit on the publishing branch, never the default branch.
    if (process.env.NEXT_PUBLIC_KEYSTATIC_MODE !== 'local' && /^\/keystatic(?:\/|$)/.test(path) && !/^\/keystatic\/branch\//.test(path)) {
      const rest = path.replace(/^\/keystatic\/?/, '');
      const target = new URL('/keystatic/branch/' + (process.env.CONTENT_BRANCH || 'cinematic-3d-walkthrough') + (rest ? '/' + rest : ''), request.url);
      target.search = request.nextUrl.search;
      return NextResponse.redirect(target);
    }
    return NextResponse.next();
  }
  if (path.startsWith('/api/')) return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  return NextResponse.redirect(new URL('/admin/login', request.url));
}
export const config = { matcher: ['/admin/:path*', '/keystatic/:path*', '/api/keystatic/:path*', '/((?!api|cinematic|media|content-images|_next|favicon.ico|robots.txt|sitemap.xml|.*\\.).*)'] };

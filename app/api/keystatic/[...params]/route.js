import { makeRouteHandler } from '@keystatic/next/route-handler';
import config from '../../../../keystatic.config';
import { localEditor } from '../../../../lib/admin-local-editor';
import { SESSION_COOKIE, sessionIdentity, localPreview } from '../../../../lib/admin-auth';
const handlers = makeRouteHandler({ config });
function guarded(method) {
  return (...args) => {
    if (process.env.VERCEL === '1' && process.env.NEXT_PUBLIC_KEYSTATIC_MODE === 'local') return new Response('Disabled', { status: 403 });
    const identity = sessionIdentity(args[0].cookies.get(SESSION_COOKIE)?.value);
    if (!identity) return new Response('Authentication required', { status: 401 });
    if (localPreview) return localEditor(args[0], identity);
    if (identity.role !== 'admin') return new Response('Approval service required', {status:403});
    return handlers[method](...args);
  };
}
export const GET = guarded('GET');
export const POST = guarded('POST');

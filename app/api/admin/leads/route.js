import { SESSION_COOKIE, sessionIdentity, sameOrigin } from '../../../../lib/admin-auth';
import { leadsConfigured, listLeads, updateLead, STATUSES } from '../../../../lib/admin-leads';

const fail = (message, status = 400) => Response.json({ message }, { status });
const isPro = () => process.env.ADMIN_PRO_FEATURES === 'true';
const gate = request => {
  const user = sessionIdentity(request.cookies.get(SESSION_COOKIE)?.value);
  if (!user) return { error: fail('Authentication required', 401) };
  if (!['admin', 'seo'].includes(user.role)) return { error: fail('You do not have access to leads.', 403) };
  if (!isPro()) return { error: fail('Leads is a Pro feature. Contact Tractive Digital to enable it.', 403) };
  return { user };
};
const csvCell = v => '"' + String(v ?? '').replace(/"/g, '""').replace(/^([=+\-@])/, "'$1") + '"';

export async function GET(request) {
  const { error } = gate(request); if (error) return error;
  if (!leadsConfigured()) return Response.json({ configured: false, leads: [] });
  try {
    const leads = await listLeads();
    if (new URL(request.url).searchParams.get('format') === 'csv') {
      const rows = [['Received', 'Name', 'Phone', 'Matter', 'Page', 'Status', 'Note'], ...leads.map(l => [l.created_at, l.name, l.phone, l.matter, l.page, l.status, l.note])];
      return new Response(rows.map(r => r.map(csvCell).join(',')).join('\n'), { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="lexora-leads.csv"' } });
    }
    return Response.json({ configured: true, leads });
  } catch (e) { return Response.json({ configured: true, leads: [], message: e.message, setup: e.status === 409 }, { status: 200 }); }
}

export async function PATCH(request) {
  const { error } = gate(request); if (error) return error;
  if (!sameOrigin(request)) return fail('Invalid origin', 403);
  let body; try { body = await request.json(); } catch { return fail('Invalid request.'); }
  const patch = {};
  if ('status' in body) { if (!STATUSES.includes(body.status)) return fail('Unknown status.'); patch.status = body.status; }
  if ('note' in body) patch.note = String(body.note || '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').slice(0, 2000);
  if (!/^[0-9a-f-]{36}$/i.test(String(body.id || '')) || !Object.keys(patch).length) return fail('Nothing to update.');
  try { return Response.json({ lead: await updateLead(body.id, patch) }); } catch (e) { return fail(e.message, e.status || 500); }
}

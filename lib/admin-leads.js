const base = () => (process.env.SUPABASE_URL || '').replace(/\/$/, '');
const key = () => process.env.SUPABASE_SERVICE_ROLE_KEY || '';
export const leadsConfigured = () => Boolean(base() && key());
export const STATUSES = ['new', 'contacted', 'qualified', 'won', 'lost'];

const headers = extra => ({ apikey: key(), Authorization: 'Bearer ' + key(), 'Content-Type': 'application/json', ...extra });

export async function saveLead({ name, phone, matter, page }) {
  if (!leadsConfigured()) return false;
  const res = await fetch(base() + '/rest/v1/leads', { method: 'POST', headers: headers({ Prefer: 'return=minimal' }), body: JSON.stringify({ name, phone, matter, page: page || '' }) });
  return res.ok;
}

export async function listLeads() {
  const res = await fetch(base() + '/rest/v1/leads?select=*&order=created_at.desc&limit=1000', { headers: headers(), cache: 'no-store' });
  if (!res.ok) {
    const text = await res.text();
    const missing = /relation .*leads.* does not exist|PGRST205/.test(text);
    throw Object.assign(new Error(missing ? 'The leads table has not been created yet.' : 'Could not read leads.'), { status: missing ? 409 : 502 });
  }
  return res.json();
}

export async function updateLead(id, patch) {
  const res = await fetch(base() + '/rest/v1/leads?id=eq.' + encodeURIComponent(id), { method: 'PATCH', headers: headers({ Prefer: 'return=representation' }), body: JSON.stringify(patch) });
  if (!res.ok) throw Object.assign(new Error('Could not update the lead.'), { status: 502 });
  return (await res.json())[0];
}

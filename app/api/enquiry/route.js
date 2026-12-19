export const runtime = 'nodejs';

const clean = (v, n) => String(v ?? '').replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, n);
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const hits = new Map();

export async function POST(request) {
  const ip = (request.headers.get('x-forwarded-for') || 'x').split(',')[0].trim();
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 600000);
  if (recent.length >= 5) return Response.json({ ok: false }, { status: 429 });
  hits.set(ip, [...recent, now]);

  let body;
  try { body = await request.json(); } catch { return Response.json({ ok: false }, { status: 400 }); }
  const name = clean(body.name, 80), phone = clean(body.phone, 20), matter = clean(body.matter, 600);
  if (!name || !phone || !matter || !/^[0-9+()\-\s]{7,20}$/.test(phone)) return Response.json({ ok: false }, { status: 400 });

  const key = process.env.RESEND_API_KEY;
  if (!key) return Response.json({ ok: false }, { status: 503 });
  const to = process.env.ENQUIRY_TO || 'lexoraconsultants@gmail.com';
  const from = process.env.ENQUIRY_FROM || 'Lexora Website <onboarding@resend.dev>';
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from, to: [to], subject: 'Consultation request: ' + name,
      text: 'Name: ' + name + '\nPhone: ' + phone + '\n\n' + matter,
      html: '<p><b>Name:</b> ' + esc(name) + '<br><b>Phone:</b> ' + esc(phone) + '</p><p>' + esc(matter).replace(/\n/g, '<br>') + '</p>',
    }),
  });
  return Response.json({ ok: res.ok }, { status: res.ok ? 200 : 502 });
}

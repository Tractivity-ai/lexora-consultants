'use client';
import { useEffect, useMemo, useState } from 'react';
import s from './Leads.module.css';

const STATUSES = ['new', 'contacted', 'qualified', 'won', 'lost'];
const label = v => v[0].toUpperCase() + v.slice(1);
const when = iso => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });
const digits = p => String(p || '').replace(/[^\d]/g, '');

export default function LeadsPanel({ readOnly }) {
  const [state, setState] = useState({ loading: true, leads: [] });
  const [filter, setFilter] = useState('all'), [q, setQ] = useState(''), [saved, setSaved] = useState('');
  const load = () => fetch('/api/admin/leads', { cache: 'no-store' }).then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.message || 'Unable to load leads.'); return j; })
    .then(j => setState({ loading: false, ...j })).catch(e => setState({ loading: false, leads: [], error: e.message }));
  useEffect(() => { load(); }, []);

  async function patch(id, change) {
    setState(st => ({ ...st, leads: st.leads.map(l => l.id === id ? { ...l, ...change } : l) }));
    const r = await fetch('/api/admin/leads', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, ...change }) });
    setSaved(r.ok ? id : ''); if (!r.ok) load();
    if (r.ok) setTimeout(() => setSaved(x => x === id ? '' : x), 1500);
  }
  const counts = useMemo(() => Object.fromEntries(STATUSES.map(k => [k, state.leads.filter(l => l.status === k).length])), [state.leads]);
  const shown = state.leads.filter(l => (filter === 'all' || l.status === filter) && (!q || (l.name + ' ' + l.phone + ' ' + l.matter).toLowerCase().includes(q.toLowerCase())));

  if (state.loading) return <p>Loading leads…</p>;
  if (state.error) return <div className={s.setup}>{state.error}</div>;
  if (state.configured === false) return <div className={s.setup}>Lead storage is not connected yet. Add the Supabase service key to this workspace and new website enquiries will be saved here as well as emailed.</div>;
  if (state.setup) return <div className={s.setup}>The leads table has not been created yet. Ask Tractive Digital to finish the lead setup.</div>;

  return <div className={s.wrap}>
    <div className={s.stats}><div className={s.stat}><b>{state.leads.length}</b><span>Total enquiries</span></div><div className={s.stat}><b>{counts.new}</b><span>New</span></div><div className={s.stat}><b>{counts.qualified + counts.contacted}</b><span>In progress</span></div><div className={s.stat}><b>{counts.won}</b><span>Won</span></div></div>
    <div className={s.bar}>
      {['all', ...STATUSES].map(k => <button key={k} className={s.chip + (filter === k ? ' ' + s.chipOn : '')} onClick={() => setFilter(k)}>{k === 'all' ? 'All' : label(k)}{k !== 'all' ? ' ' + counts[k] : ''}</button>)}
      <input className={s.search} placeholder="Search name, phone or matter" value={q} onChange={e => setQ(e.target.value)}/>
      <a className={s.export} href="/api/admin/leads?format=csv">Export CSV</a>
    </div>
    {shown.length === 0 ? <div className={s.empty}>{state.leads.length ? 'No enquiries match this view.' : 'No enquiries yet. Submissions from the contact form will appear here.'}</div> :
      <div className={s.list}>{shown.map(l => <article key={l.id} className={s.card}>
        <div className={s.head}><div><strong>{l.name}</strong><span className={s.when}>{when(l.created_at)}</span></div><span className={s.page}>{l.page || ''}</span></div>
        <p className={s.matter}>{l.matter}</p>
        <div className={s.actions}><a className={s.act} href={'tel:' + l.phone.replace(/[^\d+]/g, '')}>Call {l.phone}</a><a className={s.act} href={'https://wa.me/' + (digits(l.phone).length === 10 ? '91' : '') + digits(l.phone)} target="_blank" rel="noreferrer">WhatsApp</a></div>
        <div className={s.row}>
          <select className={s.select} disabled={readOnly} value={l.status} onChange={e => patch(l.id, { status: e.target.value })}>{STATUSES.map(k => <option key={k} value={k}>{label(k)}</option>)}</select>
          <textarea className={s.note} disabled={readOnly} placeholder="Add a private note" defaultValue={l.note || ''} onBlur={e => e.target.value !== (l.note || '') && patch(l.id, { note: e.target.value })}/>
        </div>
        {saved === l.id && <span className={s.saved}>Saved</span>}
      </article>)}</div>}
  </div>;
}

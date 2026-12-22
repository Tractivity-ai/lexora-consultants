'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import s from './Editor.module.css';

const slugify = v => v.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
const human = k => k.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase());
const toLocal = iso => { if (!iso) return ''; const d = new Date(/Z$|[+-]\d\d:?\d\d$/.test(iso) ? iso : iso + 'Z'); if (Number.isNaN(d.getTime())) return ''; const p = n => String(n).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes()); };
const fromLocal = v => v ? new Date(v).toISOString().slice(0, 16) : '';
const SITE = typeof window === 'undefined' ? '' : window.location.host;


const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function inline(t) {
  return esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\(((?:\/|https?:\/\/)[^)\s]*)\)/g, '<a href="$2">$1</a>');
}
function renderMarkdown(src) {
  const out = []; let list = [];
  const flush = () => { if (list.length) { out.push('<ul>' + list.map(i => '<li>' + inline(i) + '</li>').join('') + '</ul>'); list = []; } };
  for (const block of String(src || '').split(/\n{2,}/)) {
    const lines = block.split('\n');
    for (const line of lines) {
      if (/^\s*[-*] /.test(line)) { list.push(line.replace(/^\s*[-*] /, '')); continue; }
      flush();
      const h = line.match(/^(#{1,3}) (.*)$/);
      if (h) out.push('<h' + (h[1].length + 1) + '>' + inline(h[2]) + '</h' + (h[1].length + 1) + '>');
      else if (line.trim()) out.push('<p>' + inline(line) + '</p>');
    }
    flush();
  }
  return out.join('');
}

function Field({ label, hint, children, count, max }) {
  return <div className={s.field}><label>{label}</label>{children}{(hint || max) && <div className={s.hint}><span>{hint}</span>{max && <b className={count > max ? s.over : ''}>{count}/{max}</b>}</div>}</div>;
}

export default function ContentEditor({ target, user, practices, onClose, onSaved, onNotice }) {
  const { kind, slug: initialSlug } = target, isBlog = kind === 'blogs', isNew = !initialSlug;
  const [state, setState] = useState({ loading: true });
  const [form, setForm] = useState({}), [original, setOriginal] = useState('{}');
  const [slug, setSlug] = useState(initialSlug || ''), [slugTouched, setSlugTouched] = useState(false);
  const [msg, setMsg] = useState(''), [bad, setBad] = useState(false), [busy, setBusy] = useState(false);
  const [showPrev, setShowPrev] = useState(false), [wide, setWide] = useState(false);
  const body = useRef(null), fileInput = useRef(null);

  useEffect(() => {
    let live = true;
    fetch('/api/admin/content?kind=' + kind + (initialSlug ? '&slug=' + encodeURIComponent(initialSlug) : ''), { cache: 'no-store' })
      .then(async r => { const j = await r.json(); if (!r.ok) throw new Error(j.message || 'Unable to load.'); return j; })
      .then(j => { if (!live) return; setForm({ ...j.data, tags: j.data.tags || [] }); setOriginal(JSON.stringify({ ...j.data, tags: j.data.tags || [] })); setState({ loading: false, sha: j.sha, configured: j.configured, branch: j.branch, fields: j.fields || [] }); })
      .catch(e => live && setState({ loading: false, error: e.message }));
    return () => { live = false; };
  }, [kind, initialSlug]);

  const dirty = useMemo(() => JSON.stringify(form) !== original, [form, original]);
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  useEffect(() => { const h = e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } }; window.addEventListener('beforeunload', h); return () => window.removeEventListener('beforeunload', h); }, [dirty]);
  const close = () => { if (!dirty || window.confirm('Discard your unsaved changes?')) onClose(); };

  function wrap(before, after = before, placeholder = 'text') {
    const el = body.current; if (!el) return;
    const a = el.selectionStart, b = el.selectionEnd, v = form.body || '', sel = v.slice(a, b) || placeholder;
    set('body', v.slice(0, a) + before + sel + after + v.slice(b));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + before.length, a + before.length + sel.length); });
  }
  function line(prefix) {
    const el = body.current; if (!el) return; const v = form.body || '', a = el.selectionStart, start = v.lastIndexOf('\n', a - 1) + 1;
    set('body', v.slice(0, start) + prefix + v.slice(start));
  }
  function link() { const url = window.prompt('Link address (for example /practice-areas/litigation or https://...)'); if (url) wrap('[', '](' + url + ')', 'link text'); }

  async function upload(file) {
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) { setBad(true); setMsg('Choose an image under 3 MB.'); return; }
    setBusy(true); setBad(false); setMsg('Uploading image…');
    try {
      const data = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(file); });
      const r = await fetch('/api/admin/content', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'upload', kind, name: file.name, data }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.message || 'Upload failed.');
      set('image', j.path); setMsg('Image uploaded. Save to attach it to the article.');
    } catch (e) { setBad(true); setMsg(e.message); } finally { setBusy(false); }
  }

  async function save(status) {
    setBusy(true); setBad(false); setMsg(status === 'published' ? 'Publishing…' : 'Saving…');
    try {
      const data = { ...form }; delete data.schemaEnabled; if (status) data.status = status;
      if (isBlog && form.publishAt !== undefined) data.publishAt = form.publishAt || '';
      const r = await fetch('/api/admin/content', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'save', kind, slug, isNew, sha: state.sha, data }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.message || 'Unable to save.');
      onNotice?.(j.message); onSaved?.();
    } catch (e) { setBad(true); setMsg(e.message); setBusy(false); }
  }
  async function remove() {
    if (!window.confirm('Delete this article permanently? This cannot be undone from the panel.')) return;
    setBusy(true);
    try {
      const r = await fetch('/api/admin/content', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'delete', kind, slug }) });
      const j = await r.json(); if (!r.ok) throw new Error(j.message || 'Unable to delete.');
      onNotice?.(j.message); onSaved?.();
    } catch (e) { setBad(true); setMsg(e.message); setBusy(false); }
  }

  const title = isBlog ? (form.title || (isNew ? 'New article' : 'Article')) : (form.title || initialSlug);
  const canSave = dirty && !busy && (!isBlog || (form.title && slug)) && state.configured !== false;
  const seoTitle = form.seoTitle || '', seoDesc = form.seoDescription || '';
  const preview = (seoTitle || form.title || '') + (seoTitle ? '' : '');

  return <div className={s.sheet} role="dialog" aria-modal="true" aria-label="Content editor">
    <div className={s.top}><div style={{ minWidth: 0 }}><h2>{title}</h2><small>{isNew ? 'New article' : (kind === 'blogs' ? 'Article' : kind === 'pages' ? 'Page' : 'Practice area') + ' · ' + (state.branch || '')}</small></div><button className={s.close} onClick={close}>Close</button></div>
    <div className={s.scroll}>
      {state.loading && <p>Loading…</p>}
      {state.error && <div className={s.banner}>{state.error}</div>}
      {!state.loading && !state.error && <div className={s.form}>
        {state.configured === false && <div className={s.banner}>Publishing is not switched on for this workspace yet, so changes cannot be saved. Ask the administrator to finish the setup.</div>}
        {isBlog && <div className={s.card}><h3>Article</h3>
          <Field label="Title"><input className={s.input} value={form.title || ''} onChange={e => { set('title', e.target.value); if (isNew && !slugTouched) setSlug(slugify(e.target.value)); }} placeholder="What the article is about"/></Field>
          <Field label="Web address" hint={'/blogs/' + (slug || '…') + (isNew ? '' : '  (cannot be changed after publishing)')}><input className={s.input} value={slug} disabled={!isNew} onChange={e => { setSlugTouched(true); setSlug(slugify(e.target.value)); }}/></Field>
          <div className={s.row + ' ' + s.two}>
            <Field label="Status"><select className={s.select} value={form.status || 'draft'} onChange={e => set('status', e.target.value)}><option value="draft">Draft (not on the site)</option><option value="review">In review</option>{user.role !== 'writer' && <option value="published">Published</option>}</select></Field>
            <Field label="Schedule (optional)" hint="Leave empty to publish immediately"><input className={s.input} type="datetime-local" value={toLocal(form.publishAt)} onChange={e => set('publishAt', fromLocal(e.target.value))}/></Field>
          </div>
          <div className={s.row + ' ' + s.two}>
            <Field label="Category"><input className={s.input} value={form.category || ''} onChange={e => set('category', e.target.value)} placeholder="Property & land"/></Field>
            <Field label="Related practice area"><select className={s.select} value={form.practice || 'litigation'} onChange={e => set('practice', e.target.value)}>{practices.map(p => <option key={p.slug} value={p.slug}>{p.title}</option>)}</select></Field>
          </div>
          <Field label="Summary" hint="Shown on the article list" count={(form.intro || '').length} max={300}><textarea className={s.area} value={form.intro || ''} onChange={e => set('intro', e.target.value)}/></Field>
          <div className={s.field}><span className={s.label}>Article content</span>
            <div className={s.toolbar}><button type="button" className={s.tool} onClick={() => line('## ')}>Heading</button><button type="button" className={s.tool} onClick={() => wrap('**')}><b>Bold</b></button><button type="button" className={s.tool} onClick={() => wrap('*')}><i>Italic</i></button><button type="button" className={s.tool} onClick={() => line('- ')}>List</button><button type="button" className={s.tool} onClick={link}>Link</button></div>
            <textarea ref={body} className={s.area + ' ' + s.body} value={form.body || ''} onChange={e => set('body', e.target.value)} placeholder="Write the article. Leave a blank line between paragraphs."/>
            <div className={s.hint}><span>{(form.body || '').trim() ? (form.body || '').trim().split(/\s+/).length : 0} words</span></div>
          </div>
          <Field label="Tags" hint="Separate with commas"><input className={s.input} value={(form.tags || []).join(', ')} onChange={e => set('tags', e.target.value.split(',').map(t => t.trimStart()))}/></Field>
        </div>}
        {isBlog && <div className={s.card}><h3>Cover image</h3>
          {form.image && <img className={s.thumb} src={form.image} alt={form.imageAlt || ''}/>}
          <Field label="Image path" hint="Upload a JPG, PNG or WebP under 3 MB, or paste an existing path"><input className={s.input} value={form.image || ''} onChange={e => set('image', e.target.value)} placeholder="/content-images/blogs/..."/></Field>
          <div className={s.toolbar}><input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={e => upload(e.target.files?.[0])}/><button type="button" className={s.tool} disabled={busy} onClick={() => fileInput.current?.click()}>Upload image</button></div>
        </div>}
        {!isBlog && <div className={s.card}><h3>Page text</h3>
          {state.fields.filter(k => !['title'].includes(k) || true).map(k => { const v = form[k] || ''; const long = v.length > 80 || v.includes('\n'); return <Field key={k} label={human(k)}>{long ? <textarea className={s.area} value={v} onChange={e => set(k, e.target.value)}/> : <input className={s.input} value={v} onChange={e => set(k, e.target.value)}/>}</Field>; })}
          <p className={s.hint}>Lists such as services and FAQs are edited in a later release.</p>
        </div>}
        <div className={s.card}><h3>Search appearance</h3>
          <div className={s.preview}><small>{'https://' + SITE + (isBlog ? '/blogs/' + slug : kind === 'practices' ? '/practice-areas/' + initialSlug : initialSlug === 'practice-areas' ? '/practice-areas' : '/' + initialSlug)}</small><strong>{seoTitle || form.title || 'Page title'}</strong><p>{seoDesc || form.intro || form.description || 'Add a meta description so searchers know what the page covers.'}</p></div>
          <Field label="SEO title" hint="Around 50 to 60 characters" count={seoTitle.length} max={60}><input className={s.input} value={seoTitle} onChange={e => set('seoTitle', e.target.value)}/></Field>
          <Field label="Meta description" hint="Around 140 to 160 characters" count={seoDesc.length} max={160}><textarea className={s.area} style={{ minHeight: 84 }} value={seoDesc} onChange={e => set('seoDescription', e.target.value)}/></Field>
          <Field label="Focus keyword" hint="The main phrase this page should be found for"><input className={s.input} value={form.focusKeyword || ''} onChange={e => set('focusKeyword', e.target.value)}/></Field>
          <Field label="Image description (alt text)" hint="Describe the image for people using screen readers"><input className={s.input} value={form.imageAlt || ''} onChange={e => set('imageAlt', e.target.value)}/></Field>
          <label className={s.check}><input type="checkbox" checked={!!form.noindex} onChange={e => set('noindex', e.target.checked)}/> Hide this page from search engines</label>
        </div>
        {isBlog && !isNew && user.role === 'admin' && <div><button type="button" className={s.danger} onClick={remove} disabled={busy}>Delete article</button></div>}
      </div>}
    </div>
    {!state.loading && !state.error && <div className={s.bar}><span className={s.msg + (bad ? ' ' + s.err : '')} role="status">{msg || (dirty ? 'Unsaved changes' : '')}</span>
      <button className={s.ghost} disabled={busy} onClick={() => setShowPrev(true)}>Preview</button>
      {isBlog && <button className={s.ghost} disabled={!canSave} onClick={() => save(form.status === 'published' ? 'published' : (form.status === 'review' ? 'review' : 'draft'))}>{form.status === 'published' ? 'Save' : 'Save draft'}</button>}
      <button className={s.save} disabled={isBlog ? (busy || !form.title || !slug || state.configured === false) : !canSave} onClick={() => isBlog ? save(user.role === 'writer' ? 'review' : 'published') : save()}>{busy ? 'Working…' : isBlog ? (user.role === 'writer' ? 'Submit for review' : form.status === 'published' ? 'Update live' : 'Publish') : 'Publish changes'}</button>
    </div>}
    {showPrev && <div className={s.prevWrap} role="dialog" aria-label="Preview">
      <div className={s.prevTop}><strong>Preview</strong><span className={s.prevNote}>Your unsaved draft, shown in site styling</span>
        <div className={s.prevTools}><button className={wide ? s.tool : s.toolOn} onClick={() => setWide(false)}>Phone</button><button className={wide ? s.toolOn : s.tool} onClick={() => setWide(true)}>Desktop</button><button className={s.close} onClick={() => setShowPrev(false)}>Back to editing</button></div></div>
      <div className={s.prevScroll}><article className={s.prevPage + (wide ? ' ' + s.prevWide : '')}>
        {isBlog ? <>
          {form.category && <p className={s.prevKicker}>{form.category}</p>}
          <h1>{form.title || 'Untitled article'}</h1>
          <p className={s.prevBy}>{[user.name || user.email, form.publishAt ? new Date(/Z$/.test(form.publishAt) ? form.publishAt : form.publishAt + 'Z').toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }) : new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })].filter(Boolean).join(' · ')}</p>
          {form.image && <img src={form.image} alt={form.imageAlt || ''}/>}
          {form.intro && <p className={s.prevLead}>{form.intro}</p>}
          <div className={s.prevBody} dangerouslySetInnerHTML={{ __html: renderMarkdown(form.body) }}/>
          {(form.tags || []).filter(Boolean).length > 0 && <div className={s.prevTags}>{form.tags.filter(Boolean).map(t => <span key={t}>{t.trim()}</span>)}</div>}
        </> : <>
          <h1>{form.title || initialSlug}</h1>
          {state.fields.filter(k => k !== 'title' && form[k]).map(k => <section key={k}><h4>{human(k)}</h4><p>{form[k]}</p></section>)}
        </>}
        <div className={s.prevSeo}><small>Search result</small><div className={s.preview}><small>{'https://' + SITE + (isBlog ? '/blogs/' + slug : '/' + (kind === 'practices' ? 'practice-areas/' : '') + initialSlug)}</small><strong>{seoTitle || form.title}</strong><p>{seoDesc || form.intro || form.description}</p></div></div>
      </article></div>
    </div>}
  </div>;
}

'use client';
import { useEffect, useRef, useState } from 'react';
import styles from './FinalScene.module.css';
import LandingNavigation, { cinematicHome } from './LandingNavigation';
import { gradeMissionIncoming } from './missionTransition';

/*
  The last scene: one unbroken camera shot. The lady dissolves while the seated statue builds, the partners' plates rise,
  sink as the lectern rises, the camera turns to the door, reads Contact Lexora and the doors open. The footage is five
  clips chained from each other's real last frame and scrubbed by scroll on one canvas, with no fades between them.
  u is scroll position inside this section in svh; u = 0 is the lady frame the Walkthrough ends on.
*/


const CONTACT = {
  phone: '7066593546',
  phoneShown: '70665 93546',
  address: '56, Opposite Kumbhalkar College, Ganeshpeth, Nagpur 440018',
};
// Posts to the enquiry route, which emails the firm.
const FORM_ENDPOINT = '/api/enquiry';

const SEQ = { dir: '/cinematic/final3/', n: 601, w: 1920, h: 1080 };
// Scroll (svh) to frame. Slow where the words must be read (plates, open ledger), quicker on the pure camera moves.
const PACE = [[0, 0], [35, 20], [44, 28], [52, 42], [68, 48], [122, 85], [230, 120], [300, 170], [340, 205], [440, 240], [560, 360], [660, 480], [760, 600], [800, 600]];
const END_U = 800;

const PARTNERS = [['Adv. Shahid Raza', 'Senior Partner', 'shahid'], ['Adv. Shreyash Kumbhalkar', 'Founding Partner', 'shreyash'], ['Adv. Adesh Thakur', 'Founding Partner', 'adesh']];
const INSIGHTS = [['Cheque bounce and Section 138', '/practice-areas/banking'], ['Tenant and landlord rights', '/practice-areas/property'], ['RERA complaints for home buyers', '/practice-areas/real-estate'], ['How to draft a legal notice', '/blogs']];

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

// Monotone cubic through PACE so the tempo changes between knots are gentle, never a kink.
const SLOPE = (() => {
  const n = PACE.length, d = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d.push((PACE[i + 1][1] - PACE[i][1]) / (PACE[i + 1][0] - PACE[i][0]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; }
    const a = m[i] / d[i], b = m[i + 1] / d[i], h = a * a + b * b;
    if (h > 9) { const t = 3 / Math.sqrt(h); m[i] = t * a * d[i]; m[i + 1] = t * b * d[i]; }
  }
  return m;
})();
function frameAt(u) {
  if (u <= 0) return 0;
  if (u >= END_U) return SEQ.n - 1;
  let i = 0;
  while (i < PACE.length - 2 && u > PACE[i + 1][0]) i++;
  const [x0, y0] = PACE[i], [x1, y1] = PACE[i + 1], h = x1 - x0, t = (u - x0) / h;
  const t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * h * SLOPE[i] + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * h * SLOPE[i + 1];
}

function EnquiryForm({ onClose }) {
  const [state, setState] = useState('idle');
  const dialog = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const element = dialog.current;
    element.querySelector('input[name="name"]')?.focus();
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const controls = [...element.querySelectorAll('button:not([disabled]):not([tabindex="-1"]), input:not([disabled]):not([tabindex="-1"]), textarea:not([disabled]), a[href]')];
      if (!controls.length) { event.preventDefault(); element.focus(); return; }
      const first = controls[0], last = controls[controls.length - 1];
      if (!element.contains(document.activeElement) || (event.shiftKey ? document.activeElement === first : document.activeElement === last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    }
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);
  useEffect(() => {
    if (state === 'sent') dialog.current?.querySelector('[data-done]')?.focus();
  }, [state]);
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    if (data.get('website')) return;
    setState('sending');
    try {
      if (FORM_ENDPOINT) {
        const response = await fetch(FORM_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name: data.get('name'), phone: data.get('phone'), matter: data.get('matter') }),
        });
        if (!response.ok) throw new Error('send failed');
      }
      setState('sent');
    } catch {
      setState('error');
    }
  }
  return (
    <div ref={dialog} className={styles.modal} role="dialog" aria-modal="true" aria-label="Book a consultation" tabIndex={-1}>
      <button className={styles.scrim} type="button" aria-label="Close" tabIndex={-1} onClick={onClose} />
      <div className={styles.sheet}>
        <button className={styles.close} type="button" onClick={onClose} aria-label="Close">Close</button>
        {state === 'sent' ? (
          <div role="status">
            <span className={styles.kicker}>Request received</span>
            <h3 className={styles.sheetTitle}>Thank you.</h3>
            <p className={styles.sheetText}>A member of the firm will call you back.</p>
            <button data-done className={styles.primary} type="button" onClick={onClose}>Done</button>
          </div>
        ) : (
          <form onSubmit={submit}>
            <span className={styles.kicker}>Book a consultation</span>
            <h3 className={styles.sheetTitle}>Tell us briefly what you need.</h3>
            <label>Name<input name="name" type="text" autoComplete="name" required maxLength={80} /></label>
            <label>Phone<input name="phone" type="tel" inputMode="tel" autoComplete="tel" required maxLength={20} /></label>
            <label>What is it about?<textarea name="matter" rows={3} required maxLength={600} /></label>
            <input className={styles.trap} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            <button className={styles.primary} type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending' : 'Request a call back'}</button>
            {state === 'error' && <p className={styles.sheetText} role="alert">That did not send. Please try WhatsApp or call.</p>}
          </form>
        )}
      </div>
    </div>
  );
}


export default function FinalScene() {
  const section = useRef(null);
  const stage = useRef(null);
  const cv = useRef(null);
  const [open, setOpen] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(preference.matches);
    sync();
    preference.addEventListener('change', sync);
    return () => preference.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (reduced) return undefined;
    const root = stage.current, sec = section.current, canvas = cv.current;
    if (!root || !sec || !canvas) return undefined;
    if (typeof createImageBitmap !== 'function' || !canvas.getContext('2d')) { setReduced(true); return undefined; }

    // Decode a bounded window ahead and behind the current frame. Start with the handoff frame.
    const frames = new Map(), compressed = new Map(), pending = new Set(), decoding = new Set(), failed = new Map();
    const controller = new AbortController();
    let wanted = 0, shown = -1, active = 0, dead = false, direction = 1;
    let vw = 0, vh = 0, top0 = 0, lastKey = '';
    let wake = () => {};
    const frameUrl = i => {
      const number = i + 1;
      return (number <= 80 ? '/cinematic/mission-handoff/final/' : number >= 441 && number <= 489 ? '/cinematic/final-polish/' : SEQ.dir) + String(number).padStart(4,'0') + '.webp?v=3';
    };
    const pump = () => {
      if (dead) return;
      const limit = vw < 768 ? 18 : 40;
      const nearSection = target >= -650;
      const desired = Math.round(frameAt(Math.max(0, target)));
      const order = [wanted, desired, 0];
      const ahead = Math.floor(limit * .58);
      for (let s = 1; s <= ahead; s++) {
        order.push(wanted + direction * s);
        if (s <= limit - ahead - 3) order.push(wanted - direction * s);
      }
      if (target < -650) order.splice(1, order.length, 0, 1, 2);
      const keep = new Set(order);
      keep.add(shown);
      for (const [i, bitmap] of frames) if (!keep.has(i)) { bitmap.close(); frames.delete(i); }

      // Download the opening transition in advance as compressed data. Decode only the moving window.
      const downloadOrder = [...order];
      if (nearSection) {
        for (let i = 0; i < 96; i++) downloadOrder.push(i);
        for (let d = 1; d <= 70; d += 2) downloadOrder.push(desired + direction * d);
      }
      const eligible = (i) => i >= 0 && i < SEQ.n && !compressed.has(i) && !pending.has(i) && (failed.get(i) || 0) < 2;
      while (active < (target >= 0 ? 6 : nearSection ? 3 : 2)) {
        const i = downloadOrder.find(eligible);
        if (i === undefined) break;
        pending.add(i); active++;
        fetch(frameUrl(i), {priority: Math.abs(i-wanted)<12 || Math.abs(i-desired)<8 ? 'high' : 'low', credentials:'same-origin', signal: controller.signal})
          .then(r => { if (!r.ok) throw Error(r.status); return r.blob(); })
          .then(blob => { if (!dead) compressed.set(i, blob); })
          .catch(() => { failed.set(i,(failed.get(i)||0)+1); })
          .finally(() => { pending.delete(i); active--; if (!dead) { wake(); pump(); } });
      }
      for (const i of compressed.keys()) {
        if (i >= 96 && Math.abs(i-wanted) > 125 && Math.abs(i-desired) > 125) compressed.delete(i);
      }
      for (const i of order) {
        if (decoding.size >= 4) break;
        if (i < 0 || i >= SEQ.n || frames.has(i) || decoding.has(i) || !compressed.has(i)) continue;
        decoding.add(i);
        createImageBitmap(compressed.get(i)).then(bitmap => {
          if (dead || (Math.abs(i-wanted)>48 && Math.abs(i-desired)>48 && i!==0)) { bitmap.close(); return; }
          frames.set(i, bitmap);
        }).catch(() => { compressed.delete(i); failed.set(i,(failed.get(i)||0)+1); })
          .finally(() => { decoding.delete(i); if (!dead) { wake(); pump(); } });
      }
    };

    const back = root.querySelector('[data-back]');
    const cta = root.querySelector('[data-cta]');
    const head = root.querySelector('[data-head]');
    const copies = [...root.querySelectorAll('[data-copy]')].map((el) => ({ el, w: el.dataset.copy.split(',').map(Number) }));

    const measure = () => {
      vw = root.clientWidth; vh = root.clientHeight;
      const dpr = Math.min(vw < 768 ? 2 : 1.5, window.devicePixelRatio || 1);
      const old = document.createElement('canvas'); old.width = canvas.width; old.height = canvas.height;
      if (shown >= 0) old.getContext('2d').drawImage(canvas,0,0);
      canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
      if (shown >= 0) canvas.getContext('2d').drawImage(old,0,0,canvas.width,canvas.height);
      lastKey = '';
      top0 = sec.getBoundingClientRect().top + window.scrollY;
    };
    const draw = (index, u) => {
      const k = Math.round(index);
      if (k !== wanted) direction = k > wanted ? 1 : -1;
      wanted = k;
      pump();
      let chosen = frames.has(k) ? k : shown;
      if (chosen < 0 || !frames.has(chosen)) {
        chosen = [...frames.keys()].sort((a,b)=>Math.abs(a-k)-Math.abs(b-k))[0] ?? -1;
      } else if (!frames.has(k)) {
        const lo = Math.min(shown,k), hi = Math.max(shown,k);
        for (const i of frames.keys()) if (i>=lo && i<=hi && Math.abs(i-k)<Math.abs(chosen-k)) chosen=i;
      }
      const f = frames.get(chosen);
      if (!f) return false;
      shown = chosen;
      root.dataset.frame = String(chosen + 1);
      root.dataset.requestedFrame = String(k + 1);
      const portrait = vh > vw * 1.1;
      // Phones: start filling the screen like the Walkthrough, then draw back to the full width so all three plates and the door stay in view.
      const cover = Math.max(canvas.width / SEQ.w, canvas.height / SEQ.h), fit = canvas.width / SEQ.w;
      const glide = smooth(32, 68, chosen);
      const sc = portrait ? lerp(cover, fit, glide) : cover;
      const dpr = canvas.width / vw;
      const key = chosen + ':' + canvas.width + ':' + sc.toFixed(3) + ':' + glide.toFixed(3);
      if (key === lastKey) return true;
      lastKey = key;
      const ctx = canvas.getContext('2d');
      const dw = SEQ.w * sc, dh = SEQ.h * sc;
      ctx.fillStyle = '#080706';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingQuality = 'high';
      // On phones the picture also lifts to just under the header, leaving the lower half of the screen for the words.
      const oy = portrait ? lerp((canvas.height - dh) / 2, 104 * dpr, glide) : (canvas.height - dh) / 2;
      const ox = portrait ? lerp(canvas.width / 2 - dw * .42, (canvas.width - dw) / 2, glide) : (canvas.width - dw) / 2;
      ctx.drawImage(f, ox, oy, dw, dh);
      gradeMissionIncoming(ctx, chosen, [ox, oy, dw, dh]);
      return true;
    };

    let target = 0, current = 0, lastNow = 0, raf = 0;
    const onScroll = () => {
      target = ((window.scrollY - top0) / vh) * 100;
      root.style.visibility = target < 0 ? 'hidden' : 'visible';
      if (target < 0) {
        current = 0; wanted = 0; pump();
        if (target >= -650) wake();
        return;
      }
      pump();
      if (!raf) raf = requestAnimationFrame(tick);
    };
    wake = () => { if (!raf && target >= -650) raf = requestAnimationFrame(tick); };
    function tick(now) {
      raf = 0;
      const dt = Math.min(.05, (now - (lastNow || now - 16)) / 1000); lastNow = now;
      const goal = Math.min(END_U, Math.max(0, target));
      const d = goal - current;
      current = Math.abs(d) < .02 ? goal : current + d * (1 - Math.exp(-dt * (goal < 160 ? 19 : 11)));
      const u = current;

      back.style.opacity = '1';
      // Prime the first image while this section is still off-screen. Its fallback remains
      // visible if a fast scroll outruns decoding, so the two sticky stages cannot expose a gap.
      draw(frameAt(Math.max(0,u)), Math.max(0,u));
      root.style.visibility = target < 0 ? 'hidden' : 'visible';
      head.style.visibility = target < 0 ? 'hidden' : 'visible';
      head.style.opacity = '1';
      root.style.setProperty('--mission-shade', (1 - smooth(32, 68, Math.max(0, shown))).toFixed(3));

      let copyU = u;
      if (shown >= 0 && Math.abs(shown - frameAt(u)) > 4) {
        let low = 0, high = END_U;
        for (let i=0;i<12;i++) {const mid=(low+high)/2;if(frameAt(mid)<shown)low=mid;else high=mid;}
        copyU=(low+high)/2;
      }
      const active = copyU < 122 ? 0 : copyU < 317 ? 1 : copyU < 585 ? 2 : 3;
      const paused = Math.abs(goal-current) <= .02;
      for (const [index, { el, w }] of copies.entries()) {
        const raw = smooth(w[0], w[1], copyU) * (1 - smooth(w[2], w[3], copyU));
        let v = active === index ? (paused ? 1 : Math.max(.78,raw)) : 0;
        // The text follows the presented transformation, not a separate scroll threshold.
        if (shown >= 0 && shown < 100) {
          if (index === 0) v = 1 - smooth(29, 43, shown);
          else if (index === 1) v = vw < 768 ? smooth(62, 79, shown) : smooth(45, 64, shown);
        }
        el.style.setProperty('--v', v.toFixed(3));
        el.style.visibility = v < .002 || target < 0 ? 'hidden' : 'visible';
        el.style.pointerEvents = v > .6 ? 'auto' : 'none';
        el.inert = v <= .58;
      }
      const c = active === 3 ? (paused ? 1 : Math.max(.78,smooth(560,610,copyU))) : 0;
      cta.style.setProperty('--c', c.toFixed(3));
      cta.style.pointerEvents = c > .6 ? 'auto' : 'none';
      cta.inert = c <= .58;
      cta.style.visibility = c < .002 || target < 0 ? 'hidden' : 'visible';

      if (target >= 0 && Math.abs(goal - current) > .02) raf = requestAnimationFrame(tick); else lastNow = 0;
    }
    const onResize = () => { measure(); onScroll(); };
    measure();
    onScroll();
    pump();
    current = Math.min(END_U,Math.max(0,target));

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      dead = true;
      controller.abort();
      for (const frame of frames.values()) frame.close();
      frames.clear();
      compressed.clear();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [reduced]);

  const wa = 'https://wa.me/91' + CONTACT.phone;
  const ctaBody = (
    <div className={styles.ctaInner}>
      <span className={styles.kicker}>Contact</span>
      <h2 className={styles.title}>Contact Lexora.</h2>
      <p className={styles.lead}>Tell us what you are facing. We will tell you where you stand.</p>
      <div className={styles.actions}>
        <a className={styles.primary} href="/contact">Contact Lexora</a>
        <button type="button" className={styles.secondary} onClick={() => setOpen(true)}>Book a consultation</button>
        <a className={styles.secondary} href={wa} target="_blank" rel="noreferrer">WhatsApp</a>
        <a className={styles.secondary} href={'tel:+91' + CONTACT.phone}>Call {CONTACT.phoneShown}</a>
      </div>
      <p className={styles.address}>{CONTACT.address}</p>
    </div>
  );

  if (reduced) {
    return (
      <section className={styles.reduced} aria-label="The partners, insights and contact">
        <div className={styles.reducedCta}>
          <span className={styles.kicker}>The partners</span>
          <ul className={styles.list}>{PARTNERS.map(([n, r, slug]) => <li key={n}><a href={"/team#" + slug}>{n}</a><i>{r}</i></li>)}</ul>
          <div className={styles.actions}><a href="/team" className={styles.primary}>Meet our partners</a></div>
        </div>
        <div className={styles.reducedCta}>
          <span className={styles.kicker}>Insights</span>
          <h2 className={styles.title}>Plain answers to real questions.</h2>
          <ul className={styles.list}>{INSIGHTS.map(([t, href]) => <li key={t}><a href={href}>{t}</a></li>)}</ul>
          <div className={styles.actions}><a href="/blogs" className={styles.primary}>Read our blogs</a></div>
        </div>
        <div className={styles.reducedCta}>{ctaBody}</div>
        {open && <EnquiryForm onClose={() => setOpen(false)} />}
        <footer className={styles.footer}>Lexora Advocates &amp; Consultants, Nagpur</footer>
      </section>
    );
  }

  return (
    <>
      <section ref={section} className={styles.section} aria-label="The partners, insights and contact">
        <div ref={stage} className={styles.stage}>
          <div data-back className={styles.back} aria-hidden="true" />
          <canvas ref={cv} className={styles.cv} aria-hidden="true" />
          <div className={styles.shade} aria-hidden="true" />
          <div className={styles.grain} aria-hidden="true" />
          <header data-head className={styles.header}>
            <a href={cinematicHome} aria-label="Lexora home"><img className={styles.headLogo} src="/media/logo.png" alt="Lexora Advocates & Consultants" /></a>
            <LandingNavigation active={cinematicHome} /><a className={styles.pill} href="/contact">Speak with us</a>
          </header>
          <article data-copy="-20,-5,110,145" className={`${styles.copy} ${styles.missCopy}`}>
            <span className={styles.kicker}>Mission and vision</span>
            <h2 className={styles.title}>At Lexora, the law is not treated as theory; it is applied as a solution.</h2>
            <ul className={styles.list}><li>Compliance, clear communication and time-bound delivery</li><li>Litigation-backed, practically enforceable advice</li></ul>
            <div className={styles.actions}><a className={styles.primary} href="/firm#firm-approach">Discover our approach</a></div>
          </article>
          <article data-copy="110,145,300,335" className={`${styles.copy} ${styles.copyTop}`}>
            <span className={styles.kicker}>The partners</span>
            <h2 className={styles.title}>The people you will deal with.</h2>
            <ul className={styles.list}>{PARTNERS.map(([n, r, slug]) => <li key={n}><a href={"/team#" + slug}>{n}</a><i>{r}</i></li>)}</ul>
            <div className={styles.actions}><a className={styles.primary} href="/team">Meet our partners</a></div>
          </article>
          <article data-copy="300,335,560,610" className={styles.copy}>
            <span className={styles.kicker}>Insights</span>
            <h2 className={styles.title}>Plain answers to real questions.</h2>
            <ul className={styles.list}>{INSIGHTS.map(([t, href]) => <li key={t}><a href={href}>{t}</a></li>)}</ul>
            <div className={styles.actions}><a className={styles.primary} href="/blogs">Read our blogs</a></div>
          </article>
          <div data-cta className={styles.cta}>{ctaBody}</div>
        </div>
      </section>
      {open && <EnquiryForm onClose={() => setOpen(false)} />}
      <footer className={styles.footer}>
        <span>Lexora Advocates &amp; Consultants, Nagpur</span>
        <span>{CONTACT.address}</span>
      </footer>
    </>
  );
}



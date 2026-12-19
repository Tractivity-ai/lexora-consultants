'use client';
import { PLATES, DOORPLAQUE } from './plateTrack';

import { useEffect, useRef, useState } from 'react';
import styles from './FinalScene.module.css';

/*
  The last scene: one camera move that runs from the seated statue past the partners' plate to the lectern,
  then on to the door and its light. Footage is scrubbed by scroll on canvases; the words are live text in the
  same style as the rooms before it. u is scroll position inside this section, in svh.
*/

// To confirm with the client before launch.
const CONTACT = {
  phone: '7304916240',
  phoneShown: '73049 16240',
  address: '56, Opposite Kumbhalkar College, Ganeshpeth, Nagpur 440018',
};
// The enquiry form is not wired yet. Leave null to show the sent state without posting anywhere.
const FORM_ENDPOINT = null;

const CLIP = { dir: '/cinematic/final/a/', n: 121, w: 854, h: 462 };
const DOOR = { dir: '/cinematic/final/b/', n: 121, w: 854, h: 462 };
// Clip A runs columns to lectern (frames 0 to 120): slower while the ledger page turns so the Insights copy can be read.
const clipFrame = (u) => (u < 300 ? (u / 300) * 85 : 85 + clamp01((u - 300) / 90) * 35);
// Clip B runs lectern to door, the door opening in its last second.
const doorFrame = (u) => clamp01((u - 480) / 160) * (DOOR.n - 1);

const PARTNERS = [['Adv. Shahid Raza', 'Senior Partner'], ['Adv. Shreyash Kumbhalkar', 'Founding Partner'], ['Adv. Adesh Thakur', 'Founding Partner']];
const INSIGHTS = ['Property title checks', 'Arbitration clauses', 'MSME recovery notices', 'Family law basics'];

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const bump = (x, c, w) => Math.pow(Math.max(0, 1 - Math.abs(x - c) / w), 2);

function EnquiryForm({ onClose }) {
  const [state, setState] = useState('idle');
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
    <div className={styles.modal} role="dialog" aria-modal="true" aria-label="Book a consultation">
      <button className={styles.scrim} type="button" aria-label="Close" onClick={onClose} />
      <div className={styles.sheet}>
        <button className={styles.close} type="button" onClick={onClose} aria-label="Close">Close</button>
        {state === 'sent' ? (
          <div role="status">
            <span className={styles.kicker}>Request received</span>
            <h3 className={styles.sheetTitle}>Thank you.</h3>
            <p className={styles.sheetText}>A member of the firm will call you back.</p>
            <button className={styles.primary} type="button" onClick={onClose}>Done</button>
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
  const clipCv = useRef(null);
  const doorCv = useRef(null);
  const [open, setOpen] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    if (reduced) return undefined;
    const root = stage.current, sec = section.current;
    if (!root || !sec) return undefined;

    const loadSeq = (cfg) => {
      const frames = new Array(cfg.n).fill(null);
      let next = 0, active = 0, dead = false;
      const pump = () => {
        while (!dead && active < 6 && next < cfg.n) {
          const i = next++;
          const img = new Image();
          active++;
          img.onload = () => { frames[i] = img; active--; pump(); };
          img.onerror = () => { active--; pump(); };
          img.src = cfg.dir + String(i + 1).padStart(4, '0') + '.webp';
        }
      };
      pump();
      return { frames, stop: () => { dead = true; } };
    };
    const clip = loadSeq(CLIP), door = loadSeq(DOOR);

    let vw = 0, vh = 0, top0 = 0;
    const back = root.querySelector('[data-back]');
    const bloom = root.querySelector('[data-bloom]');
    const cta = root.querySelector('[data-cta]');
    const copies = [...root.querySelectorAll('[data-copy]')].map((el) => ({ el, w: el.dataset.copy.split(',').map(Number) }));
    const last = { clip: '', door: '' };
    const plateEls = [...root.querySelectorAll('[data-plate]')];
    const doorPl = root.querySelector('[data-doorplate]');

    const measure = () => {
      vw = root.clientWidth; vh = root.clientHeight;
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      for (const cv of [clipCv.current, doorCv.current]) { cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); }
      last.clip = last.door = '';
      top0 = sec.getBoundingClientRect().top + window.scrollY;
    };
    const drawSeq = (cv, seq, cfg, index, slot) => {
      const k = Math.round(index);
      let f = null;
      for (let g = 0; g < 10 && k - g >= 0 && !f; g++) f = seq.frames[k - g];
      if (!f) return;
      const key = k + ':' + cv.width;
      if (last[slot] === key) return;
      last[slot] = key;
      const ctx = cv.getContext('2d');
      const sc = Math.max(cv.width / cfg.w, cv.height / cfg.h);
      const dw = cfg.w * sc, dh = cfg.h * sc;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(f, (cv.width - dw) / 2, (cv.height - dh) / 2, dw, dh);
    };

    let target = 0, current = 0, lastNow = 0, raf = 0;
    const onScroll = () => { target = ((window.scrollY - top0) / vh) * 100; if (!raf) raf = requestAnimationFrame(tick); };
    function tick(now) {
      raf = 0;
      const dt = Math.min(.05, (now - (lastNow || now - 16)) / 1000); lastNow = now;
      const d = target - current;
      current = Math.abs(d) < .02 ? target : current + d * (1 - Math.exp(-dt * 9));
      const u = current;

      root.style.visibility = u < 0 ? 'hidden' : 'visible';
      back.style.opacity = smooth(5, 40, u).toFixed(3);

      const a = smooth(0, 40, u) * (1 - smooth(455, 480, u));
      clipCv.current.style.opacity = a.toFixed(3);
      clipCv.current.style.visibility = a < .002 ? 'hidden' : 'visible';
      if (a >= .002) drawSeq(clipCv.current, clip, CLIP, clipFrame(u), 'clip');
      const dOp = smooth(458, 484, u);
      doorCv.current.style.opacity = dOp.toFixed(3);
      doorCv.current.style.visibility = dOp < .002 ? 'hidden' : 'visible';
      if (dOp >= .002) drawSeq(doorCv.current, door, DOOR, doorFrame(u), 'door');

      const fi = clipFrame(u);
      const psc = Math.max(vw / CLIP.w, vh / CLIP.h), pox = (vw - CLIP.w * psc) / 2, poy = (vh - CLIP.h * psc) / 2;
      plateEls.forEach((el, i) => {
        const P = PLATES[i], n = P.pts.length - 1;
        const vis = a * (1 - smooth(n - 6, n, fi));
        if (vis < .02) { el.style.visibility = 'hidden'; return; }
        const q = Math.min(fi, n), q0 = Math.floor(q), q1 = Math.min(n, q0 + 1), m = q - q0;
        const A = P.pts[q0], B = P.pts[q1];
        const cx = A[0] + (B[0] - A[0]) * m, cy = A[1] + (B[1] - A[1]) * m, pw = (A[2] + (B[2] - A[2]) * m) * psc;
        const fs = Math.max(6, Math.min(pw * .2, (pw * .72) / (Math.max(...P.name.split('|').map((t) => t.length)) * .82)));
        el.style.visibility = 'visible';
        el.style.opacity = vis.toFixed(3);
        el.style.fontSize = fs.toFixed(2) + 'px';
        el.style.transform = `translate(${(pox + cx * psc).toFixed(1)}px, ${(poy + cy * psc).toFixed(1)}px) translate(-50%,-50%)`;
      });

      if (dOp < .05) doorPl.style.visibility = 'hidden';
      else {
        const dq = Math.min(doorFrame(u), DOORPLAQUE.length - 1), d0 = Math.floor(dq), d1 = Math.min(DOORPLAQUE.length - 1, d0 + 1), dm = dq - d0;
        const A = DOORPLAQUE[d0], B = DOORPLAQUE[d1];
        const dsc = Math.max(vw / DOOR.w, vh / DOOR.h), dox = (vw - DOOR.w * dsc) / 2, doy = (vh - DOOR.h * dsc) / 2;
        const dw = (A[2] + (B[2] - A[2]) * dm) * dsc;
        doorPl.style.visibility = 'visible';
        doorPl.style.opacity = (dOp * (1 - smooth(600, 640, u))).toFixed(3);
        doorPl.style.fontSize = Math.max(6, dw * .15).toFixed(2) + 'px';
        doorPl.style.transform = `translate(${(dox + (A[0] + (B[0] - A[0]) * dm) * dsc).toFixed(1)}px, ${(doy + (A[1] + (B[1] - A[1]) * dm) * dsc).toFixed(1)}px) translate(-50%,-50%)`;
      }

      bloom.style.opacity = (Math.max(bump(u, 20, 24) * .8, bump(u, 468, 16) * .8)).toFixed(3);

      for (const { el, w } of copies) {
        const v = smooth(w[0], w[1], u) * (1 - smooth(w[2], w[3], u));
        el.style.setProperty('--v', v.toFixed(3));
        el.style.visibility = v < .002 ? 'hidden' : 'visible';
        el.style.pointerEvents = v > .6 ? 'auto' : 'none';
      }
      const c = smooth(620, 670, u);
      cta.style.setProperty('--c', c.toFixed(3));
      cta.style.pointerEvents = c > .6 ? 'auto' : 'none';
      cta.style.visibility = c < .002 ? 'hidden' : 'visible';

      if (Math.abs(target - current) > .02) raf = requestAnimationFrame(tick);
    }
    const onResize = () => { measure(); onScroll(); };
    measure();
    onScroll();
    current = target;
    raf = requestAnimationFrame(tick);
    const ready = setInterval(() => { last.clip = last.door = ''; if (!raf) raf = requestAnimationFrame(tick); }, 700);
    setTimeout(() => clearInterval(ready), 9000);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      clip.stop(); door.stop();
      clearInterval(ready);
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
        <button type="button" className={styles.primary} onClick={() => setOpen(true)}>Book a consultation</button>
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
          <ul className={styles.list}>{PARTNERS.map(([n, r]) => <li key={n}>{n}<i>{r}</i></li>)}</ul>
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
          <canvas ref={clipCv} className={styles.cv} aria-hidden="true" />
          <canvas ref={doorCv} className={styles.cv} aria-hidden="true" />
          {PLATES.map((P) => <span key={P.name} data-plate className={styles.plateName} aria-hidden="true">{P.name.split('|').map((t, k) => <span key={k} style={{ display: 'block' }}>{t}</span>)}</span>)}
          <span data-doorplate className={styles.plateName} aria-hidden="true"><span style={{ display: 'block' }}>CONTACT</span><span style={{ display: 'block' }}>LEXORA</span></span>
          <div className={styles.shade} aria-hidden="true" />
          <div className={styles.dust} aria-hidden="true">{Array.from({ length: 22 }, (_, i) => <i key={i} style={{ '--x': ((i * 47) % 100) + '%', '--d': (9 + (i * 7) % 9) + 's', '--s': (i * 1.3) % 9 + 's', '--z': 1 + (i % 4) }} />)}</div>
          <div data-bloom className={styles.bloom} aria-hidden="true" />
          <div className={styles.grain} aria-hidden="true" />
          <header className={styles.header}>
            <a href="/" aria-label="Lexora home"><img className={styles.headLogo} src="/media/logo.png" alt="Lexora Advocates & Consultants" /></a>
            <a className={styles.pill} href="/#contact">Speak with us</a>
          </header>
          <article data-copy="30,70,230,270" className={styles.copy}>
            <span className={styles.kicker}>The partners</span>
            <h2 className={styles.title}>The people you will deal with.</h2>
            <ul className={styles.list}>{PARTNERS.map(([n, r]) => <li key={n}>{n}<i>{r}</i></li>)}</ul>
          </article>
          <article data-copy="300,340,420,455" className={styles.copy}>
            <span className={styles.kicker}>Insights</span>
            <h2 className={styles.title}>Plain answers to real questions.</h2>
            <ul className={styles.list}>{INSIGHTS.map((t) => <li key={t}><a href="/#insights">{t}</a></li>)}</ul>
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

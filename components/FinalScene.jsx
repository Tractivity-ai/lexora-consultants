'use client';
import { useEffect, useRef, useState } from 'react';
import styles from './FinalScene.module.css';

/*
  The last scene: one unbroken camera shot. The lady dissolves while the seated statue builds, the partners' plates rise,
  sink as the lectern rises, the camera turns to the door, reads Contact Lexora and the doors open. The footage is five
  clips chained from each other's real last frame and scrubbed by scroll on one canvas, with no fades between them.
  u is scroll position inside this section in svh; u = 0 is the lady frame the Walkthrough ends on.
*/

// To confirm with the client before launch.
const CONTACT = {
  phone: '7304916240',
  phoneShown: '73049 16240',
  address: '56, Opposite Kumbhalkar College, Ganeshpeth, Nagpur 440018',
};
// The enquiry form is not wired yet. Leave null to show the sent state without posting anywhere.
const FORM_ENDPOINT = null;

const SEQ = { dir: '/cinematic/final3/', n: 601, w: 1920, h: 1080 };
// Scroll (svh) to frame. Slow where the words must be read (plates, open ledger), quicker on the pure camera moves.
const PACE = [[0, 0], [80, 80], [130, 100], [230, 120], [300, 170], [340, 205], [440, 240], [560, 360], [660, 480], [760, 600], [800, 600]];
const END_U = 800;

const PARTNERS = [['Adv. Shahid Raza', 'Senior Partner'], ['Adv. Shreyash Kumbhalkar', 'Founding Partner'], ['Adv. Adesh Thakur', 'Founding Partner']];
const INSIGHTS = ['Property title checks', 'Arbitration clauses', 'MSME recovery notices', 'Family law basics'];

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
  const cv = useRef(null);
  const [open, setOpen] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }, []);

  useEffect(() => {
    if (reduced) return undefined;
    const root = stage.current, sec = section.current, canvas = cv.current;
    if (!root || !sec || !canvas) return undefined;

    // Load in order, 6 at a time, so the first stretch is ready first.
    const frames = new Array(SEQ.n).fill(null);
    let next = 0, active = 0, dead = false;
    const pump = () => {
      while (!dead && active < 6 && next < SEQ.n) {
        const i = next++;
        const img = new Image();
        active++;
        img.onload = () => { frames[i] = img; active--; pump(); };
        img.onerror = () => { active--; pump(); };
        img.src = SEQ.dir + String(i + 1).padStart(4, '0') + '.webp';
      }
    };
    pump();

    let vw = 0, vh = 0, top0 = 0, lastKey = '';
    const back = root.querySelector('[data-back]');
    const cta = root.querySelector('[data-cta]');
    const head = root.querySelector('[data-head]');
    const dust = root.querySelector('[data-dust]');
    const copies = [...root.querySelectorAll('[data-copy]')].map((el) => ({ el, w: el.dataset.copy.split(',').map(Number) }));

    const measure = () => {
      vw = root.clientWidth; vh = root.clientHeight;
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
      lastKey = '';
      top0 = sec.getBoundingClientRect().top + window.scrollY;
    };
    const draw = (index, u) => {
      const k = Math.round(index);
      let f = null;
      for (let g = 0; g < 40 && k - g >= 0 && !f; g++) f = frames[k - g];
      if (!f) return;
      const portrait = vh > vw * 1.1;
      // Phones: start filling the screen like the Walkthrough, then draw back to the full width so all three plates and the door stay in view.
      const cover = Math.max(canvas.width / SEQ.w, canvas.height / SEQ.h), fit = canvas.width / SEQ.w;
      const sc = portrait ? lerp(cover, fit, smooth(25, 150, u)) : cover;
      const dpr = canvas.width / vw, glide = smooth(25, 150, u);
      const key = k + ':' + canvas.width + ':' + sc.toFixed(3) + ':' + glide.toFixed(3);
      if (key === lastKey) return;
      lastKey = key;
      const ctx = canvas.getContext('2d');
      const dw = SEQ.w * sc, dh = SEQ.h * sc;
      ctx.fillStyle = '#080706';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingQuality = 'high';
      // On phones the picture also lifts to just under the header, leaving the lower half of the screen for the words.
      const oy = portrait ? lerp((canvas.height - dh) / 2, 104 * dpr, glide) : (canvas.height - dh) / 2;
      ctx.drawImage(f, (canvas.width - dw) / 2, oy, dw, dh);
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
      back.style.opacity = '1';
      draw(frameAt(u), u);
      head.style.visibility = u < 0 ? 'hidden' : 'visible';
      head.style.opacity = smooth(0, 30, u).toFixed(3);
      dust.style.opacity = smooth(60, 160, u).toFixed(3);

      for (const { el, w } of copies) {
        const v = smooth(w[0], w[1], u) * (1 - smooth(w[2], w[3], u));
        el.style.setProperty('--v', v.toFixed(3));
        el.style.visibility = v < .002 || u < 0 ? 'hidden' : 'visible';
        el.style.pointerEvents = v > .6 ? 'auto' : 'none';
      }
      const c = smooth(715, 765, u);
      cta.style.setProperty('--c', c.toFixed(3));
      cta.style.pointerEvents = c > .6 ? 'auto' : 'none';
      cta.style.visibility = c < .002 || u < 0 ? 'hidden' : 'visible';

      if (Math.abs(target - current) > .02) raf = requestAnimationFrame(tick);
    }
    const onResize = () => { measure(); onScroll(); };
    measure();
    onScroll();
    current = target;
    raf = requestAnimationFrame(tick);
    const ready = setInterval(() => { lastKey = ''; if (!raf) raf = requestAnimationFrame(tick); }, 700);
    setTimeout(() => clearInterval(ready), 12000);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      dead = true;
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
          <canvas ref={cv} className={styles.cv} aria-hidden="true" />
          <div className={styles.shade} aria-hidden="true" />
          <div data-dust className={styles.dust} aria-hidden="true">{Array.from({ length: 22 }, (_, i) => <i key={i} style={{ '--x': ((i * 47) % 100) + '%', '--d': (9 + (i * 7) % 9) + 's', '--s': (i * 1.3) % 9 + 's', '--z': 1 + (i % 4) }} />)}</div>
          <div className={styles.grain} aria-hidden="true" />
          <header data-head className={styles.header}>
            <a href="/" aria-label="Lexora home"><img className={styles.headLogo} src="/media/logo.png" alt="Lexora Advocates & Consultants" /></a>
            <a className={styles.pill} href="/#contact">Speak with us</a>
          </header>
          <article data-copy="-10,-5,4,48" className={`${styles.copy} ${styles.missCopy}`}>
            <span className={styles.kicker}>Mission and vision</span>
            <h2 className={styles.title}>At Lexora, the law is not treated as theory; it is applied as a solution.</h2>
            <ul className={styles.list}><li>Compliance, clear communication and time-bound delivery</li><li>Litigation-backed, practically enforceable advice</li></ul>
          </article>
          <article data-copy="95,130,225,262" className={`${styles.copy} ${styles.copyTop}`}>
            <span className={styles.kicker}>The partners</span>
            <h2 className={styles.title}>The people you will deal with.</h2>
            <ul className={styles.list}>{PARTNERS.map(([n, r]) => <li key={n}>{n}<i>{r}</i></li>)}</ul>
          </article>
          <article data-copy="335,370,435,475" className={styles.copy}>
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

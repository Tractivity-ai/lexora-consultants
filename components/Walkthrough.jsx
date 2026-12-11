'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './Walkthrough.module.css';
import { DIS_TITLE, DIS_BODY, DIS_ACK } from './disclaimerText';

const ROOT = '/cinematic/film3';
const LAST = 287;
const ACCEPT_KEY = 'lx_ok';
// Scroll progress to film frame. Slow on the step down, quick on the walk,
// slow again at the doors and the courtroom reveal.
const PACE = [[0, 0], [.28, 66], [.6, 168], [.68, 186], [1, LAST]];
const smooth = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function frameAt(p) {
  for (let i = 1; i < PACE.length; i++) {
    if (p <= PACE[i][0]) {
      const [p0, f0] = PACE[i - 1], [p1, f1] = PACE[i];
      return f0 + (f1 - f0) * ((p - p0) / (p1 - p0));
    }
  }
  return LAST;
}
const url = (set, index) => ROOT + '/' + set + '/' + String(index + 1).padStart(4, '0') + '.webp';

function Gate({ onAgree }) {
  const gate = useRef(null);
  const [no, setNo] = useState(false);
  useEffect(() => {
    const dialog = gate.current;
    dialog.focus();
    document.documentElement.style.overflow = 'hidden';
    function trap(event) {
      if (event.key !== 'Tab') return;
      const controls = [...dialog.querySelectorAll('button,[tabindex="0"]')];
      if (!controls.length) return;
      const first = controls[0], last = controls.at(-1), active = document.activeElement;
      if (!controls.includes(active) || (event.shiftKey ? active === first : active === last)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    }
    dialog.addEventListener('keydown', trap);
    return () => {
      dialog.removeEventListener('keydown', trap);
      document.documentElement.style.overflow = '';
    };
  }, []);
  return (
    <div id="gate" ref={gate} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Disclaimer and user acknowledgement">
      <div className="gbox">
        <img className="glogo" src="/media/logo.png" alt="Lexora Advocates and Consultants" />
        <h1>{DIS_TITLE}</h1>
        <div className="gscroll" tabIndex={0}>
          {DIS_BODY.map((r, i) => r[0] === 'h' ? <h3 key={i}>{r[1]}</h3> : <p key={i} className={r[0] === 'c' ? undefined : 'gn'}>{r[1]}</p>)}
        </div>
        <p className="gack">{DIS_ACK}</p>
        {no ? <p className="gno" role="status">You have chosen not to proceed. Please close this window to exit the website.</p> : (
          <div className="gbtn">
            <button type="button" onClick={onAgree}>I AGREE</button>
            <button type="button" className="alt" onClick={() => { setNo(true); gate.current.focus(); }}>I DISAGREE / EXIT</button>
          </div>
        )}
      </div>
    </div>
  );
}

function Words({ text, cls, from = 0 }) {
  return text.split(' ').map((w, i) => <span key={i} className={cls} style={{ '--i': from + i }}>{w}{' '}</span>);
}

function HeroCopy() {
  return <>
    <span className={styles.kicker}>Lexora Advocates &amp; Consultants, Nagpur</span>
    <h1 className={styles.title}><Words text="Committed to protecting your rights with precision and dedication." cls={styles.w} /></h1>
    <div className={styles.actions}>
      <a className={styles.primary} href="/#contact">Speak with us</a>
      <a className={styles.secondary} href="/cinematic/rooms/walkthrough/viewer.html">Explore the rooms</a>
    </div>
  </>;
}

function MidCopy() {
  return <>
    <p className={styles.caption + ' ' + styles.mw} style={{ '--i': 0 }}>Counsel in every room</p>
    <h2 className={styles.title}><Words text="From the first hearing to the final order." cls={styles.mw} from={1} /></h2>
  </>;
}

function CourtCopy() {
  return <>
    <p className={styles.caption + ' ' + styles.cw} style={{ '--i': 0 }}>Litigation</p>
    <h2 className={styles.title}><Words text="Prepared for the hearing long before it." cls={styles.cw} from={1} /></h2>
    <ul>
      <li className={styles.cw} style={{ '--i': 8 }}>Civil, commercial and criminal litigation</li>
      <li className={styles.cw} style={{ '--i': 9 }}>Bombay High Court, Nagpur Bench, district courts and tribunals</li>
      <li className={styles.cw} style={{ '--i': 10 }}>Government, PSU and statutory advisory</li>
    </ul>
  </>;
}

export default function Walkthrough() {
  const [ok, setOk] = useState(false);
  const [checked, setChecked] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [landed, setLanded] = useState(false);
  const [held, setHeld] = useState(false);
  useEffect(() => { const t = setTimeout(() => setHeld(true), 2300); return () => clearTimeout(t); }, []);
  const go = ready && held;
  const loadLogo = useRef(null);
  const headLogo = useRef(null);
  const section = useRef(null);
  const canvas = useRef(null);
  const screen = useRef(null);

  // Once the film is ready the loader logo travels to the header corner, then hands over to the real header logo.
  useEffect(() => {
    if (!go || landed) return;
    const from = loadLogo.current, to = headLogo.current;
    let timer = 0;
    if (from && to) {
      const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
      from.style.transformOrigin = '0 0';
      from.style.transform = 'translate(' + (b.left - a.left).toFixed(1) + 'px,' + (b.top - a.top).toFixed(1) + 'px) scale(' + (b.width / a.width).toFixed(4) + ')';
    }
    timer = setTimeout(() => setLanded(true), 1900);
    return () => clearTimeout(timer);
  }, [go, landed]);

  useEffect(() => {
    let stored = null;
    try { stored = sessionStorage.getItem(ACCEPT_KEY); } catch {}
    setOk(stored === '1');
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(preference.matches);
    sync();
    preference.addEventListener('change', sync);
    setChecked(true);
    return () => preference.removeEventListener('change', sync);
  }, []);

  function agree() {
    try { sessionStorage.setItem(ACCEPT_KEY, '1'); } catch {}
    setOk(true);
  }

  useEffect(() => {
    if (!ok || reduced) return;
    const track = section.current;
    const surface = canvas.current;
    const stage = screen.current;
    const context = surface.getContext('2d', { alpha: false });
    if (!context) { setReady(true); return; }

    const narrow = matchMedia('(max-width: 767px)');
    const cache = new Map();
    const pending = new Map();
    const unavailable = new Set();
    const set = () => narrow.matches ? 'mobile' : 'desktop';
    let displayed = -1, work = 0, target = 0, current = 0, disposed = false, loaded = 0, lastSize = '', started = false;
    setReady(false);
    setProgress(0);

    let warm = false, zoom = 1, fx = .5, fy = .5, drawnKey = '', lastTick = 0;
    function paint(image, alpha) {
      const iw = image.width || image.naturalWidth, ih = image.height || image.naturalHeight;
      const sa = surface.width / surface.height;
      // Cover fit, but never crop more than 7% of the height, so heads and the courtroom ceiling stay in frame on wide screens.
      let ch = Math.min(ih, Math.max(iw / sa, .93 * ih)), cw = ch * sa;
      let dx = 0, dw = surface.width;
      if (cw > iw) { dw = surface.width * iw / cw; dx = (surface.width - dw) / 2; cw = iw; }
      cw /= zoom; ch /= zoom;
      const x = Math.max(0, Math.min(iw - cw, fx * iw - cw / 2)), y = Math.max(0, Math.min(ih - ch, fy * ih - ch / 2));
      if (alpha >= 1) { context.fillStyle = '#080706'; context.fillRect(0, 0, surface.width, surface.height); }
      context.globalAlpha = alpha;
      context.drawImage(image, x, y, cw, ch, dx, 0, dw, surface.height);
      context.globalAlpha = 1;
    }
    function draw(image, next, mix) { paint(image, 1); if (next && mix > .02) paint(next, mix); }
    const schedule = () => { if (!disposed && !work) work = requestAnimationFrame(tick); };

    function request(index) {
      if (index < 0 || index > LAST || cache.has(index) || pending.has(index) || unavailable.has(index) || pending.size >= 10) return;
      let image = new Image();
      pending.set(index, image);
      image.decoding = 'async';
      image.src = url(set(), index);
      image.decode().then(() => (window.createImageBitmap ? createImageBitmap(image) : image)).then((frame) => {
        if (disposed || pending.get(index) !== image) { if (frame.close) frame.close(); return; }
        cache.set(index, frame);
        if (index < 8) {
          setProgress(Math.min(100, Math.round(++loaded / 8 * 100)));
          if (loaded >= 8 && !started) { started = true; setReady(true); }
        }
        if (index === 0 && displayed < 0) { draw(frame); displayed = 0; }
        if (loaded >= 8 && !warm) warmAll();
      }).catch(() => {
        if (disposed || pending.get(index) !== image) return;
        unavailable.add(index);
        if (index === 0) setReady(true);
      }).finally(() => {
        if (pending.get(index) === image) pending.delete(index);
        schedule();
      });
    }

    // Quietly pull every frame into the browser cache, a few at a time, so scrubbing never waits on the network.
    function warmAll() {
      warm = true;
      let next = 0;
      const lane = async () => {
        while (!disposed && next <= LAST) {
          const index = next++;
          try { await fetch(url(set(), index), { priority: 'low' }); } catch {}
          await new Promise((r) => setTimeout(r, 30));
        }
      };
      setTimeout(() => { for (let i = 0; i < 3; i++) lane(); }, 600);
    }

    function measure() {
      const ratio = Math.min(devicePixelRatio || 1, narrow.matches ? 2 : 1.5);
      let width = Math.round(surface.clientWidth * ratio), height = Math.round(surface.clientHeight * ratio);
      const cap = narrow.matches ? 1600 : 1920;
      if (width > cap) { height = Math.round(height * cap / width); width = cap; }
      const size = width + 'x' + height;
      if (lastSize !== size) {
        surface.width = width; surface.height = height; lastSize = size;
        drawnKey = '';
      }
      const distance = Math.max(1, track.offsetHeight - innerHeight);
      target = Math.max(0, Math.min(1, -track.getBoundingClientRect().top / distance));
      schedule();
    }

    function tick() {
      work = 0;
      const now = performance.now(), dt = Math.min(.05, (now - (lastTick || now - 16)) / 1000); lastTick = now;
      const delta = target - current;
      current = Math.abs(delta) < .0003 ? target : current + delta * (1 - Math.exp(-dt * 10));
      const frame = frameAt(current);
      const wanted = Math.min(LAST, Math.max(0, Math.round(frame)));
      // Opening close-up: starts tight on the envelope and the statue's feet, then pulls back to the full room.
      const open = smooth(0, .17, current);
      // Rest: wide room. On scroll the camera closes in on her, then eases back out as she starts walking.
      const push = smooth(0, .05, current) * (1 - smooth(.08, .17, current));
      zoom = 1 + .06 * push;
      fx = .5;
      fy = .4;

      // Layers tied to scroll: hero copy out, light spill at the doors, court copy in, slow camera push.
      const hero = 1 - smooth(.2, .3, current);
      const mid = smooth(.25, .36, current) * (1 - smooth(.52, .62, current));
      const court = smooth(.6, .72, current);
      const glow = Math.max(0, 1 - Math.abs(frame - 168) / 22);
      stage.style.setProperty('--hero', hero.toFixed(3));
      stage.style.setProperty('--court', court.toFixed(3));
      stage.style.setProperty('--mid', mid.toFixed(3));
      stage.style.setProperty('--glow', (glow * glow * (3 - 2 * glow)).toFixed(3));
      stage.style.setProperty('--push', (1 + .045 * current).toFixed(4));
      stage.style.setProperty('--lift', (-30 * smooth(.2, .3, current)).toFixed(1) + 'px');
      stage.style.setProperty('--court-drift', (22 * (1 - court)).toFixed(1) + 'px');
      stage.dataset.hero = hero > .08 ? 'on' : 'off';
      stage.dataset.court = court > .1 ? 'on' : 'off';
      stage.dataset.mid = mid > .05 ? 'on' : 'off';

      const direction = target < current ? -1 : 1;
      for (let step = 0; step <= 20; step++) {
        request(wanted + direction * step);
        if (step < 4) request(wanted - direction * step);
      }
      if (!started) request(0);
      const fa = Math.min(LAST, Math.floor(frame)), fb = Math.min(LAST, fa + 1), mix = Math.round((frame - fa) * 12) / 12;
      let first = cache.get(fa), second = cache.get(fb), key;
      if (false) { key = ''; }
      else {
        let best = -1, gap = 1e9;
        for (const k of cache.keys()) { const d = Math.abs(k - wanted); if (d < gap) { gap = d; best = k; } }
        first = best >= 0 ? cache.get(best) : null; second = null;
        key = best + '::' + zoom.toFixed(3); if (best >= 0) displayed = best;
      }
      if (first && key !== drawnKey) { draw(first, second, mix); drawnKey = key; }
      if (cache.size > (narrow.matches ? 60 : 80)) {
        for (const key of [...cache.keys()].sort((a, b) => Math.abs(b - wanted) - Math.abs(a - wanted))) {
          if (cache.size <= (narrow.matches ? 48 : 64)) break;
          if (key > 0 && key !== displayed) { const old = cache.get(key); if (old && old.close) old.close(); cache.delete(key); }
        }
      }
      if (Math.abs(delta) > .0003) schedule(); else lastTick = 0;
    }

    function switchSet() {
      displayed = -1; cache.clear(); unavailable.clear(); loaded = 0; started = false;
      for (const image of pending.values()) image.removeAttribute('src');
      pending.clear();
      request(0);
      measure();
    }

    request(0);
    measure();
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    narrow.addEventListener('change', switchSet);
    return () => {
      disposed = true;
      cancelAnimationFrame(work);
      for (const image of pending.values()) image.removeAttribute('src');
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
      narrow.removeEventListener('change', switchSet);
    };
  }, [ok, reduced]);

  return (
    <div className="cine">
      <link rel="stylesheet" href="/cinematic/cinematic.css" />
      <link rel="preload" as="image" href={url('desktop', 0)} media="(min-width: 768px)" />
      <link rel="preload" as="image" href={url('mobile', 0)} media="(max-width: 767px)" />
      {checked && !ok && <Gate onAgree={agree} />}
      <main className={styles.page} inert={!ok}>
        {ok && reduced ? (
          <>
            <section className={styles.still} aria-label="Lexora introduction">
              <img src={url('desktop', 0)} alt="" />
              <div className={styles.stillCopy}><HeroCopy /></div>
            </section>
            <section className={styles.still} aria-label="Litigation">
              <img src={url('desktop', LAST)} alt="" />
              <div className={styles.stillCopy}><CourtCopy /></div>
            </section>
          </>
        ) : (
          <section ref={section} className={styles.timeline} aria-label="Lexora cinematic walkthrough">
            <div ref={screen} className={styles.screen} data-hero="on" data-court="off" data-mid="off">
              <canvas ref={canvas} className={styles.film} aria-hidden="true" />
              <div className={styles.glow} aria-hidden="true" />
              <header className={styles.header}>
                <a href="/" aria-label="Lexora home"><img ref={headLogo} className={styles.headLogo} data-landed={landed} src="/media/logo.png" alt="Lexora Advocates & Consultants" /></a>
                <a className={styles.pill} href="/#contact">Speak with us</a>
              </header>
              <article className={styles.hero}><HeroCopy /></article>
              <article className={styles.mid}><MidCopy /></article>
              <article className={styles.court}><CourtCopy /></article>
              <div className={styles.loading} data-ready={go} data-landed={landed} aria-hidden={landed}>
                <i className={styles.veil} />
                <i className={styles.aura} />
                <span ref={loadLogo} className={styles.loadLogo}>
                  <img className={styles.logoBase} src="/media/logo.png" alt="Lexora Advocates & Consultants" />
                  <img className={styles.logoShine} src="/media/logo.png" alt="" aria-hidden="true" />
                </span>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

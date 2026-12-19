'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './FinalScene.module.css';

/*
  The last scene of the film: orbit round the seated figure, the partners' plates, the journal, the door, the call to action.
  Everything here is drawn from 480p drafts for review. Orbit and door are frame sequences on a canvas, the rest are stills
  that the camera moves across. Scroll position u is measured in svh from the top of this section.
*/

// To confirm with the client before launch.
const CONTACT = {
  phone: '7304916240',
  phoneShown: '73049 16240',
  address: '56, Opposite Kumbhalkar College, Ganeshpeth, Nagpur 440018',
};
// The enquiry form is not wired yet. Leave null to show the sent state without posting anywhere.
const FORM_ENDPOINT = null;

const ORBIT = { dir: '/cinematic/final/clip/', n: 121, w: 854, h: 462 };
const DOOR = { dir: '/cinematic/final/door/', n: 193, w: 854, h: 462 };
const DOOR_FROM = 665, DOOR_TO = 745, DOOR_START_FRAME = 96;
// One camera move, scrubbed by scroll: statue, past the partners' plate, on to the lectern. Slow while the plate holds.
const clipFrame = (u) => (u < 40 ? (u / 40) * 20 : u < 300 ? 20 + ((u - 40) / 260) * 66 : 86 + clamp01((u - 300) / 70) * 34);
// Corners of the big brass plate in the clip (854x462), measured at frames 0, 30, 60 and 84.
const PLATE_KF = [
  [0, [[554, 180], [710, 176], [710, 304], [554, 303]]],
  [30, [[490, 180], [658, 167], [658, 287], [490, 300]]],
  [60, [[363, 153], [535, 153], [534, 317], [363, 320]]],
  [84, [[200, 133], [376, 131], [374, 324], [197, 322]]],
];
function plateQuad(f) {
  let i = 0;
  while (i < PLATE_KF.length - 2 && f > PLATE_KF[i + 1][0]) i++;
  const [f0, q0] = PLATE_KF[i], [f1, q1] = PLATE_KF[i + 1];
  const r = clamp01((f - f0) / (f1 - f0));
  return q0.map((p, k) => [p[0] + (q1[k][0] - p[0]) * r, p[1] + (q1[k][1] - p[1]) * r]);
}
const PARTNERS = [['Adv. Shahid Raza', 'SENIOR PARTNER'], ['Adv. Shreyash Kumbhalkar', 'FOUNDING PARTNER'], ['Adv. Adesh Thakur', 'FOUNDING PARTNER']];

const IW = 2400, IH = 1350;
// kf: t, focus x and y in image pixels, subject width in image pixels, share of the screen width it should fill (landscape, portrait).
const STILLS = {
  p1: { src: 'clean_p1.webp', a: 200, b: 260, kf: [
    { t: 0, fx: 1130, fy: 640, w: 2000, fl: .55, fp: .85 },
    { t: 1, fx: 1006, fy: 676, w: 693, fl: .4, fp: .72 }] },
  p2: { src: 'clean_p2.webp', a: 295, b: 350, kf: [
    { t: 0, fx: 1380, fy: 650, w: 2000, fl: .55, fp: .85 },
    { t: 1, fx: 1426, fy: 679, w: 942, fl: .4, fp: .72 }] },
  p3: { src: 'clean_p3.webp', a: 385, b: 440, kf: [
    { t: 0, fx: 1300, fy: 650, w: 2000, fl: .55, fp: .85 },
    { t: 1, fx: 1381, fy: 679, w: 822, fl: .4, fp: .72 }] },
  page: { src: 'clean_page.webp', a: 475, b: 620,
    kfL: [{ t: 0, fx: 1200, fy: 640, w: 2100, fl: .8, fp: .9 }, { t: .45, fx: 1218, fy: 697, w: 1800, fl: .9, fp: .9 }, { t: 1, fx: 1218, fy: 697, w: 1800, fl: .9, fp: .9 }],
    kfP: [{ t: 0, fx: 1200, fy: 640, w: 2100, fl: .8, fp: .9 }, { t: .3, fx: 834, fy: 736, w: 885, fl: .8, fp: .86 }, { t: .62, fx: 834, fy: 736, w: 885, fl: .8, fp: .86 }, { t: .9, fx: 1519, fy: 673, w: 857, fl: .8, fp: .86 }, { t: 1, fx: 1519, fy: 673, w: 857, fl: .8, fp: .86 }] },
  door: { src: 'clean_door.webp', a: 625, b: 700, kf: [
    { t: 0, fx: 1200, fy: 675, w: 1700, fl: .8, fp: .95 },
    { t: 1, fx: 1399, fy: 519, w: 402, fl: .5, fp: .8 }] },
};

// Quads (image pixels, 2400x1350) of the real surfaces, so live type can be laid onto them in perspective.
const QUADS = {
  p1: [[659, 388], [1353, 441], [1353, 937], [659, 964]],
  p2: [[956, 347], [1893, 302], [1897, 1054], [956, 1050]],
  p3: [[971, 401], [1791, 342], [1796, 1015], [969, 984]],
  door: [[1196, 404], [1601, 368], [1606, 686], [1204, 686]],
  pageL: [[391, 419], [941, 377], [1277, 1015], [652, 1095]],
  pageR: [[1090, 391], [1565, 335], [1947, 885], [1453, 1011]],
};
const PLATES = {
  p1: { a: 'Adv. Shahid', b: 'Raza', role: 'SENIOR PARTNER', f: .135 },
  p2: { a: 'Adv. Shreyash', b: 'Kumbhalkar', role: 'FOUNDING PARTNER', f: .108 },
  p3: { a: 'Adv. Adesh', b: 'Thakur', role: 'FOUNDING PARTNER', f: .125 },
};
const INSIGHTS = ['Property title checks', 'Arbitration clauses', 'MSME recovery notices', 'Family law basics'];

// Matrix that maps a w by h box onto a quad (projective), as a CSS matrix3d string.
function quadMatrix(w, h, q) {
  const src = [[0, 0], [w, 0], [w, h], [0, h]];
  const A = [], B = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i], [u, v] = q[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); B.push(v);
  }
  for (let i = 0; i < 8; i++) {
    let m = i;
    for (let r = i + 1; r < 8; r++) if (Math.abs(A[r][i]) > Math.abs(A[m][i])) m = r;
    [A[i], A[m]] = [A[m], A[i]]; [B[i], B[m]] = [B[m], B[i]];
    for (let r = i + 1; r < 8; r++) {
      const k = A[r][i] / A[i][i];
      for (let c = i; c < 8; c++) A[r][c] -= k * A[i][c];
      B[r] -= k * B[i];
    }
  }
  const x = new Array(8);
  for (let i = 7; i >= 0; i--) {
    let t = B[i];
    for (let c = i + 1; c < 8; c++) t -= A[i][c] * x[c];
    x[i] = t / A[i][i];
  }
  const [a, b, c, d, e, f, g, hh] = x;
  return `matrix3d(${a},${d},0,${g},${b},${e},0,${hh},0,0,1,0,${c},${f},0,1)`;
}
const lerpPt = (q, u, v) => {
  const top = [q[0][0] + (q[1][0] - q[0][0]) * u, q[0][1] + (q[1][1] - q[0][1]) * u];
  const bot = [q[3][0] + (q[2][0] - q[3][0]) * u, q[3][1] + (q[2][1] - q[3][1]) * u];
  return [top[0] + (bot[0] - top[0]) * v, top[1] + (bot[1] - top[1]) * v];
};
const subQuad = (q, u0, u1, v0, v1) => [lerpPt(q, u0, v0), lerpPt(q, u1, v0), lerpPt(q, u1, v1), lerpPt(q, u0, v1)];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const bump = (x, c, w) => Math.pow(Math.max(0, 1 - Math.abs(x - c) / w), 2);
const ease = (t) => t * t * (3 - 2 * t);

function viewAt(def, t, vw, vh, portrait) {
  const kf = def.kf || (portrait ? def.kfP : def.kfL);
  let i = 0;
  while (i < kf.length - 2 && t > kf[i + 1].t) i++;
  const k0 = kf[i], k1 = kf[i + 1];
  const r = ease(clamp01((t - k0.t) / (k1.t - k0.t || 1)));
  const mix = (a, b) => a + (b - a) * r;
  const fit = portrait ? mix(k0.fp, k1.fp) : mix(k0.fl, k1.fl);
  const w = Math.exp(mix(Math.log(k0.w), Math.log(k1.w)));
  const cover = Math.max(vw / IW, vh / IH);
  const s = Math.max(cover, (fit * vw) / w);
  let left = vw / 2 - mix(k0.fx, k1.fx) * s;
  let top = vh / 2 - mix(k0.fy, k1.fy) * s;
  left = Math.min(0, Math.max(vw - IW * s, left));
  top = Math.min(0, Math.max(vh - IH * s, top));
  return { s, left, top };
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


function PlateRig({ k, refFn }) {
  const q = QUADS[k], P = PLATES[k];
  const sq = subQuad(q, .12, .88, .17, .83);
  const W = dist(sq[0], sq[1]), H = dist(sq[0], sq[3]);
  return (
    <div ref={refFn} className={styles.still}>
      <img src={'/cinematic/final/' + STILLS[k].src} width={IW} height={IH} alt="" draggable={false} />
      <div className={styles.quad} style={{ width: W, height: H, transform: quadMatrix(W, H, sq) }}>
        <div className={styles.plateText} style={{ '--w': W + 'px' }}>
          <div className={styles.name} style={{ fontSize: W * P.f }}>{P.a}<br />{P.b}</div>
          <i className={styles.rule} style={{ width: W * .14, margin: `${W * .05}px 0 ${W * .04}px` }} />
          <div className={styles.role} style={{ fontSize: W * .05 }}>{P.role}</div>
        </div>
        <i className={styles.sweep} />
      </div>
    </div>
  );
}

function DoorRig({ refFn }) {
  const sq = subQuad(QUADS.door, .08, .92, .12, .88);
  const W = dist(sq[0], sq[1]), H = dist(sq[0], sq[3]);
  return (
    <div ref={refFn} className={styles.still}>
      <img src="/cinematic/final/clean_door.webp" width={IW} height={IH} alt="" draggable={false} />
      <div className={styles.quad} style={{ width: W, height: H, transform: quadMatrix(W, H, sq) }}>
        <div className={styles.plateText}>
          <div className={styles.name} style={{ fontSize: W * .17, lineHeight: 1 }}>Contact<br />Lexora.</div>
          <i className={styles.rule} style={{ width: W * .14, margin: `${W * .06}px 0 ${W * .045}px` }} />
          <div className={styles.role} style={{ fontSize: W * .048, letterSpacing: '.14em' }}>BOOK A CONSULTATION</div>
        </div>
        <i className={styles.sweep} />
      </div>
    </div>
  );
}

function PageRig({ refFn }) {
  return (
    <div ref={refFn} className={styles.still}>
      <img src="/cinematic/final/clean_page.webp" width={IW} height={IH} alt="" draggable={false} />
      <div className={styles.quad} style={{ width: 560, height: 640, transform: quadMatrix(560, 640, QUADS.pageL) }}>
        <div className={styles.pageLeft}>
          <span className={styles.pk}>04 / INSIGHTS</span>
          <div className={styles.pageHead}>Plain<br />answers to<br />real<br />questions.</div>
          <i className={styles.rule} style={{ width: 80, margin: '30px 0 0' }} />
        </div>
      </div>
      <div className={styles.quad} style={{ width: 560, height: 640, transform: quadMatrix(560, 640, QUADS.pageR) }}>
        <div className={styles.pageRight}>
          <span className={styles.pk}>READ</span>
          {INSIGHTS.map((t, i) => (
            <a key={t} className={styles.card} href="/#insights" style={{ '--i': i }}>{t}</a>
          ))}
        </div>
        <div className={styles.leaf}>
          <div className={styles.leafFront}>
            <span className={styles.pk}>IN THIS ISSUE</span>
            <div className={styles.leafText}>Four short reads on the questions clients ask us most.</div>
          </div>
          <div className={styles.leafBack} />
        </div>
      </div>
    </div>
  );
}

export default function FinalScene() {
  const section = useRef(null);
  const stage = useRef(null);
  const orbitCv = useRef(null);
  const doorCv = useRef(null);
  const imgs = useRef({});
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
    const orbit = loadSeq(ORBIT), door = loadSeq(DOOR);

    let vw = 0, vh = 0, dpr = 1, top0 = 0, total = 1;
    const layers = {
      orbit: orbitCv.current, door: doorCv.current,
      page: imgs.current.page, doorStill: imgs.current.door,
    };
    const bloom = root.querySelector('[data-bloom]');
    const back = root.querySelector('[data-back]');
    const cta = root.querySelector('[data-cta]');
    const eyeP = root.querySelector('[data-eye-partners]');
    const eyeI = root.querySelector('[data-eye-insights]');
    const vid = root.querySelector('[data-vid]');
    const plateEl = root.querySelector('[data-plate]');
    const last = { orbit: -1, door: -1, key: '' };

    const measure = () => {
      vw = root.clientWidth; vh = root.clientHeight; dpr = Math.min(1.5, window.devicePixelRatio || 1);
      for (const cv of [layers.orbit, layers.door]) { cv.width = Math.round(vw * dpr); cv.height = Math.round(vh * dpr); }
      last.orbit = last.door = -1;
      const rect = sec.getBoundingClientRect();
      top0 = rect.top + window.scrollY;
      total = Math.max(1, sec.offsetHeight - vh);
    };
    const drawSeq = (cv, seq, cfg, index, slot) => {
      let k = Math.round(index), f = null;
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
    const onScroll = () => {
      target = ((window.scrollY - top0) / vh) * 100;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    const setVars = (name, t) => {
      const el = layers[name];
      if (name === 'page') {
        const lf = smooth(.32, .62, t);
        el.style.setProperty('--lf', lf.toFixed(3));
        if (lf > .985) el.setAttribute('data-done', ''); else el.removeAttribute('data-done');
        el.style.setProperty('--ia', smooth(.05, .3, t).toFixed(3));
        el.style.setProperty('--ca', smooth(.55, .95, t).toFixed(3));
      } else {
        el.style.setProperty('--a', smooth(.3, .72, t).toFixed(3));
        el.style.setProperty('--b', smooth(.62, .9, t).toFixed(3));
        el.style.setProperty('--sw', t.toFixed(3));
      }
    };
    const place = (name, def, u, op, portrait) => {
      const el = layers[name];
      if (!el) return;
      el.style.opacity = op.toFixed(3);
      el.style.visibility = op < .002 ? 'hidden' : 'visible';
      if (op < .002) return;
      const t = clamp01((u - def.a) / (def.b - def.a));
      const v = viewAt(def, t, vw, vh, portrait);
      setVars(name, t);
      el.style.transform = `translate3d(${v.left.toFixed(1)}px,${v.top.toFixed(1)}px,0) scale(${v.s.toFixed(4)})`;
    };
    function tick(now) {
      raf = 0;
      const dt = Math.min(.05, (now - (lastNow || now - 16)) / 1000); lastNow = now;
      const d = target - current;
      current = Math.abs(d) < .02 ? target : current + d * (1 - Math.exp(-dt * 9));
      const u = current, portrait = vw < vh;

      root.style.visibility = u < 0 ? 'hidden' : 'visible';
      back.style.opacity = smooth(5, 40, u).toFixed(3);
      const oOp = smooth(0, 40, u) * (1 - smooth(395, 425, u));
      layers.orbit.style.opacity = oOp.toFixed(3);
      layers.orbit.style.visibility = oOp < .002 ? 'hidden' : 'visible';
      const fr = clipFrame(u);
      if (oOp >= .002) drawSeq(layers.orbit, orbit, ORBIT, fr, 'orbit');
      // The plate overlay lives in clip coordinates, so it follows the footage exactly.
      const sc = Math.max(vw / ORBIT.w, vh / ORBIT.h);
      vid.style.transform = `translate3d(${((vw - ORBIT.w * sc) / 2).toFixed(1)}px,${((vh - ORBIT.h * sc) / 2).toFixed(1)}px,0) scale(${sc.toFixed(4)})`;
      const pq = subQuad(plateQuad(Math.min(fr, 84)), .1, .9, .1, .9);
      plateEl.style.transform = quadMatrix(400, 330, pq);
      const pOp = smooth(30, 60, u) * (1 - smooth(255, 290, u));
      vid.style.opacity = pOp.toFixed(3);
      for (let k = 0; k < 3; k++) plateEl.style.setProperty('--n' + k, smooth(95 + k * 40, 135 + k * 40, u).toFixed(3));
      plateEl.style.setProperty('--k', smooth(60, 90, u).toFixed(3));

      place('page', STILLS.page, u, smooth(395, 425, u) * (1 - smooth(560, 590, u)), portrait);
      place('doorStill', STILLS.door, u, smooth(560, 590, u) * (1 - smooth(650, 670, u)), portrait);

      const dOp = smooth(650, 670, u);
      layers.door.style.opacity = dOp.toFixed(3);
      layers.door.style.visibility = dOp < .002 ? 'hidden' : 'visible';
      if (dOp >= .002) drawSeq(layers.door, door, DOOR, DOOR_START_FRAME + clamp01((u - DOOR_FROM) / (DOOR_TO - DOOR_FROM)) * (DOOR.n - 1 - DOOR_START_FRAME), 'door');

      const b = Math.max(bump(u, 20, 24), bump(u, 330, 30), bump(u, 410, 18), bump(u, 575, 18), bump(u, 660, 14));
      bloom.style.opacity = (b * .8).toFixed(3);

      eyeP.style.opacity = (smooth(40, 70, u) * (1 - smooth(255, 290, u))).toFixed(3);
      eyeI.style.opacity = (smooth(430, 455, u) * (1 - smooth(545, 575, u))).toFixed(3);
      const c = smooth(725, 770, u);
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
    const ready = setInterval(() => { last.orbit = last.door = -1; if (!raf) raf = requestAnimationFrame(tick); }, 700);
    setTimeout(() => clearInterval(ready), 9000);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      orbit.stop(); door.stop();
      clearInterval(ready);
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [reduced]);

  const setImg = (name) => (el) => { imgs.current[name] = el; };
  const wa = 'https://wa.me/91' + CONTACT.phone;
  const cta = (
    <div className={styles.ctaInner}>
      <span className={styles.kicker}>Contact Lexora.</span>
      <h2 className={styles.title}>Tell us what you are facing.</h2>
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
        <img src="/cinematic/final/p1.webp" alt="Brass plate for Adv. Shahid Raza, Senior Partner" />
        <img src="/cinematic/final/page.webp" alt="An open law journal" />
        <div className={styles.reducedCta}>{cta}</div>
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
          <canvas ref={orbitCv} className={styles.cv} aria-hidden="true" />
          <div data-vid className={styles.vid}>
            <div data-plate className={styles.partnersPlate}>
              <span className={styles.pkicker}>THE PARTNERS</span>
              {PARTNERS.map(([n, r], k) => (
                <div key={n} className={styles.pRow} style={{ '--nk': 'var(--n' + k + ')' }}><b>{n}</b><i>{r}</i></div>
              ))}
            </div>
          </div>
          <PageRig refFn={setImg('page')} />
          <DoorRig refFn={setImg('door')} />
          <canvas ref={doorCv} className={styles.cv} aria-hidden="true" />
          <div className={styles.shade} aria-hidden="true" />
          <div className={styles.dust} aria-hidden="true">{Array.from({ length: 22 }, (_, i) => <i key={i} style={{ '--x': ((i * 47) % 100) + '%', '--d': (9 + (i * 7) % 9) + 's', '--s': (i * 1.3) % 9 + 's', '--z': 1 + (i % 4) }} />)}</div>
          <div data-bloom className={styles.bloom} aria-hidden="true" />
          <div className={styles.grain} aria-hidden="true" />
          <header className={styles.header}>
            <a href="/" aria-label="Lexora home"><img className={styles.headLogo} src="/media/logo.png" alt="Lexora Advocates & Consultants" /></a>
            <a className={styles.pill} href="/#contact">Speak with us</a>
          </header>
          <p data-eye-partners className={styles.eyebrow}><span>The partners</span></p>
          <p data-eye-insights className={styles.eyebrow}><span>Insights</span></p>
          <div data-cta className={styles.cta}>{cta}</div>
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

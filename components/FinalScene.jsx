'use client';
import { useEffect, useRef, useState } from 'react';
import styles from './FinalScene.module.css';
import LandingNavigation, { cinematicHome } from './LandingNavigation';
import { gradeMissionIncoming, HANDOFF_BAKED } from './missionTransition';
import { advance, pickFrame, createDip, createCopyFade, nearestTo, handoff, detail, LEAP } from './filmPlayback';
import { canPlayFilm, openFilm } from './filmVideo';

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
// First frame of each copy block: Mission, the partners' plates, the open ledger, the door. While the lady dissolves and
// the plates rise there is no copy, and on a phone the plates need a little longer to come into view.
const COPY_FROM = { phone: [70, 180, 386], wide: [54, 180, 386] };
const MISSION_UNTIL = 34;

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


export default function FinalScene({ video = false }) {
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

    // Compressed frames wait in memory and only a small window around the playhead is decoded. Everything counts in frames of this scene.
    const LAST = SEQ.n - 1;
    const frames = new Map(), compressed = new Map(), pending = new Map(), decoding = new Set(), tries = new Map();
    let fullWidth = 0, fullHeight = 0, restTimer = 0;
    let film = video && innerWidth < 768 && canPlayFilm() ? openFilm('final', SEQ.n) : null;
    root.dataset.source = film ? 'video' : 'pictures';
    let target = 0, goal = 0, head = 0, wanted = 0, shown = -1, direction = 1, painted = false;
    let vw = 0, vh = 0, top0 = 0, lastKey = '', scrolledAt = 0, lastChange = 0, leapSince = 0, lastNow = 0, raf = 0, dead = false;
    const context = canvas.getContext('2d', { alpha: false });
    const cta = root.querySelector('[data-cta]');
    const copies = [...root.querySelectorAll('[data-copy]')];
    const dip = createDip();
    const copy = createCopyFade(4);
    const phone = () => vw < 768;
    const hasFailed = (i) => (tries.get(i) || 0) >= 3;
    const frameUrl = (i) => {
      const number = i + 1;
      if (i < HANDOFF_BAKED) return '/cinematic/join-repair/final/' + String(number).padStart(4, '0') + '.webp?v=1';
      return (number <= 80 ? '/cinematic/mission-handoff/final/' : number >= 441 && number <= 489 ? '/cinematic/final-polish/' : SEQ.dir) + String(number).padStart(4, '0') + '.webp?v=3';
    };
    // Frames between the picture and the scroll position, counting on into the Walkthrough.
    const behind = () => Math.abs(goal - shown) + (target < 0 ? handoff.walkthrough?.remaining() ?? 0 : 0);
    // See landed in the Walkthrough.
    const landed = (now) => now - scrolledAt > 90 || now - leapSince > 700;
    // The first frame, or the first one after it that can be shown at all.
    const opening = () => { let i = 0; while (i < 60 && hasFailed(i)) i++; return i; };
    const wake = () => { if (!raf && !dead && (target >= -650 || handoff.owner === 'final')) raf = requestAnimationFrame(tick); };

    function nextToFetch() {
      // Far from this scene: nothing yet, many visitors never get here.
      if (target < -1200 && handoff.owner !== 'final') return -1;
      const missing = (i) => i >= 0 && i <= LAST && !compressed.has(i) && !pending.has(i) && !hasFailed(i) && !(waiting.get(i) > performance.now());
      if (missing(0)) return 0;
      const end = Math.round(goal), way = end === wanted ? direction : Math.sign(end - wanted), distance = Math.abs(end - wanted);
      if (dip.busy) for (let d = 0; d <= 8; d++) { if (missing(end + d)) return end + d; if (missing(end - d)) return end - d; }
      // Still inside the Walkthrough: have the opening ready, no more.
      if (target < 0 && handoff.owner !== 'final') { for (let i = 1; i < (target > -250 ? 60 : 12); i++) if (missing(i)) return i; return -1; }
      if (missing(wanted)) return wanted;
      // No further than the cache keeps (see reach in decodeAround), or frames would be fetched, dropped and fetched again.
      if (distance > 48) for (let i = Math.ceil(wanted / 6) * 6, n = 0; n < (phone() ? 17 : 25) && (end - i) * way >= 0; i += 6 * way, n++) if (missing(i)) return i;
      for (let d = 1; d <= 24; d++) if (missing(wanted + d * way)) return wanted + d * way;
      for (let d = 1; d <= 8; d++) if (missing(wanted - d * way)) return wanted - d * way;
      for (let d = 25; d <= (phone() ? 70 : 100); d++) if (missing(wanted + d * way)) return wanted + d * way;
      for (let d = 9; d <= 24; d++) if (missing(wanted - d * way)) return wanted - d * way;
      return -1;
    }
    const waiting = new Map();
    const pump = () => {
      if (dead) return;
      while (new Set(pending.values()).size < (target >= 0 ? 6 : 2)) {
        const i = nextToFetch();
        if (i < 0) break;
        const request = new AbortController();
        const source = film, group = film ? film.piece(i) : [i];
        for (const k of group) pending.set(k, request);
        const options = { priority: target >= 0 && Math.abs(i - wanted) < 24 ? 'high' : 'low', credentials: 'same-origin', signal: request.signal };
        (film ? film.load(i, options) : fetch(frameUrl(i), options)
          .then((response) => { if (!response.ok) throw new Error(response.status); return response.blob(); })
          .then((blob) => [blob]))
          .then((parts) => { if (!dead && source === film) group.forEach((k, at) => compressed.set(k, parts[at])); })
          .catch((error) => {
            if (dead || source !== film || error.name === 'AbortError') return;
            const gone = /^4(04|10)$/.test(error.message);
            if (gone) corrupt.add(i);
            const count = gone ? 3 : (tries.get(i) || 0) + 1;
            if (film && (count >= 3 || error.message === 'unsupported')) { dropVideo(); return; }
            tries.set(i, count); waiting.set(i, performance.now() + 700 * count);
            if (count < 3) setTimeout(() => { if (!dead) pump(); }, 720 * count);
          })
          .finally(() => { for (const k of group) if (pending.get(k) === request) pending.delete(k); if (!dead) { wake(); pump(); } });
      }
    };
    function decode(i, sharp = false, urgent = false) {
      if (i < 0 || i > LAST || (frames.has(i) && !sharp) || decoding.has(i) || !compressed.has(i)) return;
      decoding.add(i);
      const width = fullWidth;
      // Once a phone shows the whole width, a frame is only as wide as the screen. Decoding it at that size takes a fifth of the memory.
      const wide = Math.round(fullWidth * (sharp ? 1 : detail.scale(true))), reduce = vh > vw * 1.1 && i >= 68 && wide < SEQ.w;
      const options = reduce ? { resizeWidth: wide, resizeHeight: Math.round(wide * SEQ.h / SEQ.w), resizeQuality: 'high' } : null;
      const source = film;
      (film ? film.bitmap(compressed.get(i), null, options?.resizeWidth, options?.resizeHeight, urgent)
        : options ? createImageBitmap(compressed.get(i), options).catch(() => createImageBitmap(compressed.get(i))) : createImageBitmap(compressed.get(i)))
        .then((bitmap) => { if (dead || source !== film || (reduce && width !== fullWidth)) bitmap.close(); else { frames.get(i)?.close(); frames.set(i, bitmap); if (sharp) lastKey = ''; } })
        .catch(() => {
          if (dead || source !== film) return;
          if (film) { dropVideo(); return; }
          compressed.delete(i); tries.set(i, 3); corrupt.add(i);
        })
        .finally(() => { decoding.delete(i); if (!dead) wake(); });
    }
    const corrupt = new Set();
    // The video could not be loaded or decoded: carry on with the pictures from the same place.
    function dropVideo() {
      const failed = film;
      film = null;
      root.dataset.source = 'pictures';
      failed.close();
      for (const request of pending.values()) request.abort();
      pending.clear(); compressed.clear(); tries.clear(); waiting.clear(); corrupt.clear();
      wake(); pump();
    }
    function decodeAround() {
      const limit = phone() ? 16 : 36, lanes = film ? 12 : 4;
      const end = Math.round(goal), distance = Math.abs(end - wanted), way = distance ? Math.sign(end - wanted) : direction;
      const line = [];
      if (dip.busy) for (let d = 0; d <= 3; d++) line.push(end + d * way, end - d * way);
      // See decodeAround in the Walkthrough.
      const racing = film && distance > 24;
      if (racing) for (let from = shown < 0 ? wanted : shown, i = way > 0 ? Math.floor(from / 8) * 8 + 8 : Math.ceil(from / 8) * 8 - 8, n = 0; n < 4 && (end - i) * way >= 0; i += 8 * way, n++) line.push(i);
      // Once the scroll has come to rest, the stretch it will slow down over is prepared while the film is still on its way there.
      if (racing && performance.now() - scrolledAt > 80) for (let d = 24; d >= 0; d--) line.push(end - d * way);
      line.push(wanted);
      if (!film && distance > 40) for (let i = way > 0 ? Math.ceil((wanted + 1) / 3) * 3 : Math.floor((wanted - 1) / 3) * 3, n = 0; n < 8 && (end - i) * way >= 0; i += 3 * way, n++) line.push(i);
      if (!racing) for (let d = 1; d <= limit; d++) { line.push(wanted + d * way); if (d <= 4) line.push(wanted - d * way); }
      const first = opening(), keep = new Set(shown >= 0 ? [shown, first] : [first]);
      if (decoding.size < lanes) decode(first);
      for (const i of target < -100 && handoff.owner !== 'final' ? [first] : line) {
        if (i < 0 || i > LAST) continue;
        if (keep.size < limit) keep.add(i); else break;
        if (decoding.size < (racing ? lanes * 2 : lanes)) decode(i, false, racing && i % 8 === 0);
      }
      for (const [i, bitmap] of frames) if (!keep.has(i)) { bitmap.close(); frames.delete(i); }
      const reach = phone() ? 110 : 160;
      for (const i of compressed.keys()) if (i >= 24 && Math.abs(i - wanted) > reach && Math.abs(i - end) > 24) compressed.delete(i);
    }

    const measure = () => {
      const width = vw;
      vw = root.clientWidth; vh = root.clientHeight;
      const dpr = Math.min(vw < 768 ? 2 : 1.5, window.devicePixelRatio || 1);
      const cw = Math.round(vw * dpr), ch = Math.round(vh * dpr);
      if (fullWidth !== cw || fullHeight !== ch) {
        const old = document.createElement('canvas'); old.width = canvas.width; old.height = canvas.height;
        if (painted) old.getContext('2d').drawImage(canvas, 0, 0);
        fullWidth = canvas.width = cw; fullHeight = canvas.height = ch;
        if (painted) context.drawImage(old, 0, 0, cw, ch);
        lastKey = '';
        if (width !== vw) { for (const bitmap of frames.values()) bitmap.close(); frames.clear(); }
      }
      top0 = sec.getBoundingClientRect().top + window.scrollY;
    };
    // Changing the canvas size clears it, so this is only called right before a paint.
    function setSharpness(scale) {
      const width = Math.round(fullWidth * scale), height = Math.round(fullHeight * scale);
      if (canvas.width === width && canvas.height === height) return;
      canvas.width = width; canvas.height = height; lastKey = '';
    }
    function paint(index) {
      const key = index + ':' + canvas.width + 'x' + canvas.height + ':' + dip.shade.toFixed(2);
      if (key === lastKey) return;
      lastKey = key; painted = true;
      const portrait = vh > vw * 1.1;
      // Phones: start filling the screen like the Walkthrough, then draw back to the full width so all three plates and the door stay in view.
      const cover = Math.max(canvas.width / SEQ.w, canvas.height / SEQ.h), fit = canvas.width / SEQ.w;
      const glide = smooth(32, 68, index);
      // Wide screens: open in exactly the crop the Walkthrough ends on, then settle on the centre.
      const opening = Math.min(cover, canvas.height / (SEQ.h * .84));
      const sc = portrait ? lerp(cover, fit, glide) : lerp(opening, cover, glide);
      const dpr = canvas.width / vw;
      const dw = SEQ.w * sc, dh = SEQ.h * sc;
      context.fillStyle = '#080706';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.imageSmoothingQuality = 'high';
      // On phones the picture also lifts to just under the header, leaving the lower half of the screen for the words.
      const oy = portrait ? lerp((canvas.height - dh) / 2, 104 * dpr, glide) : lerp(-Math.min(dh - canvas.height, dh * .02), (canvas.height - dh) / 2, glide);
      const ox = portrait ? lerp(canvas.width / 2 - dw * .42, (canvas.width - dw) / 2, glide) : (canvas.width - dw) / 2;
      context.drawImage(frames.get(index), ox, oy, dw, dh);
      gradeMissionIncoming(context, index, [ox, oy, dw, dh]);
      if (dip.shade > 0) { context.fillStyle = 'rgb(8 7 6 / ' + dip.shade.toFixed(3) + ')'; context.fillRect(0, 0, canvas.width, canvas.height); }
    }
    function blackout() { context.fillStyle = '#080706'; context.fillRect(0, 0, canvas.width, canvas.height); lastKey = ''; painted = true; }

    const setText = new Map();
    function showCopy() {
      [...copies, cta].forEach((el, i) => {
        const v = copy.values[i], text = v.toFixed(3);
        if (setText.get(el) === text) return;
        setText.set(el, text);
        el.style.setProperty(el === cta ? '--c' : '--v', text);
        el.style.visibility = v > 0 ? 'inherit' : 'hidden';
        el.style.pointerEvents = v > .6 ? 'auto' : 'none';
        el.inert = v < .6;
      });
    }
    const atStart = () => shown === opening() && lastKey !== '';
    const show = (on) => { root.style.visibility = on ? 'visible' : 'hidden'; };

    const onScroll = () => {
      target = ((window.scrollY - top0) / vh) * 100;
      goal = frameAt(Math.max(0, target));
      scrolledAt = performance.now();
      const low = Math.min(head, goal) - 120, high = Math.max(head, goal) + 120;
      if (!dip.busy) for (const [i, request] of pending) if (i > 24 && (i < low || i > high)) request.abort();
      pump();
      wake();
    };
    function tick(now) {
      raf = 0;
      const elapsed = lastNow ? now - lastNow : 0;
      const dt = Math.min(.05, Math.max(.001, (now - (lastNow || now - 16)) / 1000)); lastNow = now;
      if (handoff.owner !== 'final') {
        // Waiting behind the Walkthrough with the first frame drawn and ready.
        head = wanted = 0;
        pump(); decodeAround();
        const first = opening();
        if (frames.has(first)) { shown = first; paint(first); }
        root.style.setProperty('--mission-shade', '1');
        // Without the Walkthrough film (it could not start) scroll position decides.
        if (target >= 0 && !handoff.walkthrough) handoff.give('final');
        else if (target >= 0 && atStart()) handoff.walkthrough.wake();
        lastNow = 0;
        return;
      }
      if (shown >= 0 && !dip.busy && (behind() > LEAP || (Math.abs(goal - shown) > 90 && shown !== wanted && now - lastChange > 900))) { dip.request(); leapSince = now; }
      if (dip.state === 'wait' && dip.shade === 0 && behind() < 48) dip.cancel();
      const leaving = target < 0;
      if (dip.update(dt, dip.busy && landed(now) && (leaving || nearestTo(frames, goal, now - leapSince) >= 0))) {
        blackout();
        copy.set(-1); showCopy();
        shown = -1;
        if (leaving) { dip.settle(); head = wanted = 0; handoff.give('walk', true); return; }
        head = goal;
      } else if (shown < 0) head = goal;
      else if (dip.state !== 'down') head = advance({ head, goal, displayed: shown, dt, isFailed: hasFailed });
      if (Math.abs(goal - head) > .02) direction = goal < head ? -1 : 1;
      wanted = Math.min(LAST, Math.max(0, Math.round(head)));
      pump();
      decodeAround();
      const best = pickFrame(frames, shown, wanted);
      if (best >= 0 && frames.has(best)) {
        if (best !== shown) lastChange = now;
        shown = best;
        const moving = head !== goal || shown !== wanted || dip.busy || now - scrolledAt < 140;
        if (moving) detail.sample(elapsed);
        // At rest the picture is decoded once more at full size, and the canvas follows when it arrives.
        if (!moving && frames.get(best).width < fullWidth && frames.get(best).width < SEQ.w) decode(best, true);
        else setSharpness(detail.scale(moving));
        paint(best);
      }
      if (shown === wanted) lastChange = now;

      const at = Math.max(0, shown);
      root.dataset.frame = String(at + 1);
      root.dataset.requestedFrame = String(wanted + 1);
      root.style.setProperty('--mission-shade', (1 - smooth(32, 68, at)).toFixed(3));
      const from = phone() ? COPY_FROM.phone : COPY_FROM.wide;
      let active = at < MISSION_UNTIL ? 0 : from.findLastIndex((f) => at >= f) + 1 || -1;
      if (dip.shade > 0 || dip.state === 'down') active = -1;
      const fading = copy.update(active, dt, Math.abs(goal - head) < 160);
      showCopy();
      if (leaving && !dip.busy && atStart() && (!handoff.walkthrough || handoff.walkthrough.atEnd())) { copy.set(0); showCopy(); handoff.give('walk'); return; }
      if (leaving) handoff.walkthrough?.wake();
      if (head !== goal || fading || dip.busy || leaving || (shown !== wanted && !hasFailed(wanted))) wake();
      else {
        lastNow = 0;
        if (canvas.width < fullWidth) { clearTimeout(restTimer); restTimer = setTimeout(wake, 160); }
      }
    }
    handoff.final = {
      atStart,
      remaining: () => goal,
      take(dark) {
        show(true);
        head = wanted = 0; lastNow = 0;
        if (dark) { blackout(); shown = -1; copy.set(-1); dip.arrive(); leapSince = performance.now(); }
        else copy.set(0);
        showCopy();
        onScroll();
        wake();
      },
      wake() { if (handoff.owner === 'walk') show(false); wake(); },
    };
    const onResize = () => { measure(); onScroll(); };
    const onOnline = () => { for (const i of [...tries.keys()]) if (!corrupt.has(i)) { tries.delete(i); waiting.delete(i); } pump(); };
    measure();
    show(false);
    showCopy();
    onScroll();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('online', onOnline);
    return () => {
      dead = true;
      film?.close();
      for (const request of pending.values()) request.abort();
      for (const frame of frames.values()) frame.close();
      frames.clear();
      compressed.clear();
      cancelAnimationFrame(raf);
      clearTimeout(restTimer);
      handoff.final = null;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('online', onOnline);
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
          <div className={styles.back} aria-hidden="true" />
          <canvas ref={cv} className={styles.cv} aria-hidden="true" />
          <div className={styles.shade} aria-hidden="true" />
          <div className={styles.grain} aria-hidden="true" />
          <header className={styles.header}>
            <a href={cinematicHome} aria-label="Lexora home"><img className={styles.headLogo} src="/cinematic/web/logo.webp" alt="Lexora Advocates & Consultants" /></a>
            <LandingNavigation active={cinematicHome} /><a className={styles.pill} href="/contact">Speak with us</a>
          </header>
          <article data-copy className={`${styles.copy} ${styles.missCopy}`}>
            <span className={styles.kicker}>Mission and vision</span>
            <h2 className={styles.title}>At Lexora, the law is not treated as theory; it is applied as a solution.</h2>
            <ul className={styles.list}><li>Compliance, clear communication and time-bound delivery</li><li>Litigation-backed, practically enforceable advice</li></ul>
            <div className={styles.actions}><a className={styles.primary} href="/firm#firm-approach">Discover our approach</a></div>
          </article>
          <article data-copy className={`${styles.copy} ${styles.copyTop}`}>
            <span className={styles.kicker}>The partners</span>
            <h2 className={styles.title}>The people you will deal with.</h2>
            <ul className={styles.list}>{PARTNERS.map(([n, r, slug]) => <li key={n}><a href={"/team#" + slug}>{n}</a><i>{r}</i></li>)}</ul>
            <div className={styles.actions}><a className={styles.primary} href="/team">Meet our partners</a></div>
          </article>
          <article data-copy className={styles.copy}>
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



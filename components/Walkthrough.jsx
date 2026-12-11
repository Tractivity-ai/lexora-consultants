'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './Walkthrough.module.css';

const ROOT = '/cinematic/walkthrough';
const LAST = 575;
const LITIGATION_START = 472 / LAST;
const POSTER = ROOT + '/checkpoint/a_hero.jpg';
const LITIGATION = ROOT + '/checkpoint/g_litigation.jpg';
const ACCEPTANCE = 'lexora-walkthrough-disclaimer-v1';

export default function Walkthrough() {
  const [decision, setDecision] = useState(null);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const accept = useRef(null);
  const section = useRef(null);
  const canvas = useRef(null);
  const content = useRef(null);

  useEffect(() => {
    let stored = null;
    try { stored = sessionStorage.getItem(ACCEPTANCE); } catch {}
    setDecision(stored === 'yes' || stored === 'no' ? stored : 'pending');
  }, []);

  useEffect(() => {
    if (decision !== 'pending' && decision !== 'no') return;
    const previous = document.activeElement;
    const savedOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    accept.current?.focus();
    return () => {
      document.body.style.overflow = savedOverflow;
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
    };
  }, [decision]);

  function choose(value) {
    try { sessionStorage.setItem(ACCEPTANCE, value); } catch {}
    setDecision(value);
  }

  useEffect(() => {
    if (decision !== 'yes') return;
    const track = section.current;
    const surface = canvas.current;
    const overlay = content.current;
    const context = surface.getContext('2d', { alpha: false });
    if (!context) {
      setReady(true);
      return;
    }

    const narrow = matchMedia('(max-width: 767px)');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const cache = new Map();
    const pending = new Map();
    const unavailable = new Set();
    const stride = () => narrow.matches ? 2 : 1;
    let displayed = -1;
    let work = 0;
    let target = 0;
    let current = 0;
    let disposed = false;
    let loaded = 0;
    let motionReady = false;
    let lastSize = '';
    setReady(false);
    setProgress(0);
    track.dataset.reduced = String(reduced.matches);

    function draw(image) {
      const scale = Math.max(surface.width / image.naturalWidth, surface.height / image.naturalHeight);
      const width = image.naturalWidth * scale;
      const height = image.naturalHeight * scale;
      context.drawImage(image, (surface.width - width) / 2, (surface.height - height) / 2, width, height);
    }

    function schedule() {
      if (!disposed && !work) work = requestAnimationFrame(tick);
    }

    function request(index) {
      if (cache.has(index) || pending.has(index) || unavailable.has(index) || pending.size >= 4) return;
      const image = new Image();
      pending.set(index, image);
      image.decoding = 'async';
      image.src = index === -1 ? POSTER : index === -2 ? LITIGATION :
        ROOT + '/' + (narrow.matches ? 'mobile' : 'desktop') + '/' + String(index + 1).padStart(4, '0') + '.jpg';
      image.decode().then(() => {
        if (disposed || pending.get(index) !== image) return;
        cache.set(index, image);
        if (index < 0 || index < 6) setProgress(Math.min(100, Math.round(++loaded / 4 * 100)));
        if (index === 0 || (index === -1 && reduced.matches)) {
          motionReady = true;
          setReady(true);
        }
      }).catch(() => {
        if (disposed || pending.get(index) !== image) return;
        unavailable.add(index);
        if (index === 0 || index === -1) setReady(true);
      }).finally(() => {
        if (pending.get(index) === image) pending.delete(index);
        schedule();
      });
    }

    function measure() {
      const pixelRatio = Math.min(devicePixelRatio || 1, narrow.matches ? 1.15 : 1.5);
      const width = Math.round(surface.clientWidth * pixelRatio);
      const height = Math.round(surface.clientHeight * pixelRatio);
      const size = width + 'x' + height;
      if (lastSize !== size) {
        surface.width = width;
        surface.height = height;
        lastSize = size;
        if (cache.has(displayed)) draw(cache.get(displayed));
      }
      const distance = Math.max(1, track.offsetHeight - innerHeight);
      target = reduced.matches ? 1 : Math.max(0, Math.min(1, -track.getBoundingClientRect().top / distance));
      schedule();
    }

    function tick() {
      work = 0;
      const delta = target - current;
      current = Math.abs(delta) < .001 || reduced.matches ? target : current + delta * .21;
      const interval = stride();
      const wanted = reduced.matches ? -2 : Math.min(LAST, Math.round(current * LAST / interval) * interval);
      const reveal = Math.max(0, Math.min(1, (current - LITIGATION_START) / .1));
      overlay.style.setProperty('--reveal', String(reveal * reveal * (3 - 2 * reveal)));
      overlay.style.setProperty('--drift', reduced.matches ? '0px' : (16 * (1 - reveal)) + 'px');
      overlay.setAttribute('aria-hidden', String(reveal < .1));
      if (reduced.matches) {
        request(-2);
        if (cache.has(-2) && displayed !== -2) {
          draw(cache.get(-2));
          displayed = -2;
          setReady(true);
        }
        return;
      }
      const direction = target < current ? -1 : 1;
      for (const index of [wanted, wanted + direction * interval, wanted - direction * interval, wanted + 2 * direction * interval]) {
        if (index >= 0 && index <= LAST) request(index);
      }
      if (!motionReady) request(0);
      const closest = [...cache.keys()].filter(key => key >= 0)
        .sort((a, b) => Math.abs(a - wanted) - Math.abs(b - wanted))[0];
      const best = closest ?? -1;
      if (cache.has(best) && best !== displayed) {
        draw(cache.get(best));
        displayed = best;
      }
      for (const index of cache.keys()) {
        if (cache.size <= 14) break;
        if (index > 0 && index !== displayed && Math.abs(index - wanted) > 12) cache.delete(index);
      }
      if (Math.abs(delta) > .001) schedule();
    }

    function preferences() {
      track.dataset.reduced = String(reduced.matches);
      displayed = -1;
      cache.clear();
      unavailable.clear();
      for (const image of pending.values()) image.removeAttribute('src');
      pending.clear();
      request(reduced.matches ? -2 : -1);
      measure();
    }

    request(reduced.matches ? -2 : -1);
    measure();
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    narrow.addEventListener('change', preferences);
    reduced.addEventListener('change', preferences);
    return () => {
      disposed = true;
      cancelAnimationFrame(work);
      for (const image of pending.values()) image.removeAttribute('src');
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
      narrow.removeEventListener('change', preferences);
      reduced.removeEventListener('change', preferences);
    };
  }, [decision]);

  const allowed = decision === 'yes';
  return <main className={styles.page}>
    {allowed ? (
      <section ref={section} className={styles.timeline} aria-label="Lexora cinematic walkthrough">
        <div className={styles.screen}>
          <canvas ref={canvas} className={styles.film} aria-hidden="true" />
          <header className={styles.header}>
            <a href="/" aria-label="Lexora home"><img src="/media/logo.png" alt="Lexora Advocates & Consultants" /></a>
            <a className={styles.viewer} href="/cinematic/rooms/walkthrough/viewer.html">Explore the rooms</a>
          </header>
          <article ref={content} className={styles.copy}>
            <p className={styles.caption}>Litigation</p>
            <h1>Prepared for the hearing long before it.</h1>
            <ul>
              <li>Civil, commercial and criminal litigation</li>
              <li>Bombay High Court, Nagpur Bench, district courts and tribunals</li>
              <li>Government, PSU and statutory advisory</li>
            </ul>
          </article>
          <div className={styles.loading} data-ready={ready} aria-hidden={ready}>
            <img src="/media/logo.png" alt="Lexora Advocates & Consultants" />
            <progress aria-label="Loading walkthrough" max="100" value={progress} />
          </div>
        </div>
      </section>
    ) : <section className={styles.gate} aria-label="Website disclaimer">
      <div className={styles.gateBody}>
        <img src="/media/logo.png" alt="Lexora Advocates & Consultants" />
        {decision === 'no' ? <>
          <h1>Walkthrough closed</h1>
          <div className={styles.actions}>
            <button ref={accept} onClick={() => choose('pending')}>Review disclaimer</button>
          </div>
        </> : decision === 'pending' ? <>
          <p className={styles.caption}>PLACEHOLDER · Firm approval required before launch</p>
          <h1>Website disclaimer</h1>
          <p>This website is provided for general information. Access is at your own request and does not constitute solicitation, legal advice, or an advocate-client relationship.</p>
          <div className={styles.actions}>
            <button ref={accept} onClick={() => choose('yes')}>I Accept &amp; Proceed</button>
            <button onClick={() => choose('no')}>I Do Not Accept</button>
          </div>
        </> : null}
      </div>
    </section>}
  </main>;
}

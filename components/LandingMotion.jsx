'use client';

import { useEffect, useRef, useState } from 'react';
import { DIS_TITLE, DIS_BODY, DIS_ACK } from './disclaimerText';
import styles from './Landing.module.css';

export default function LandingMotion() {
  const gate = useRef(null);
  const [declined, setDeclined] = useState(false);

  useEffect(() => {
    const root = document.querySelector('[data-lexora-landing]');
    const elements = [...root.querySelectorAll('[data-reveal]')];
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let observer;
    const enable = () => {
      observer?.disconnect();
      if (preference.matches || !('IntersectionObserver' in window)) {
        elements.forEach(node => node.removeAttribute('data-visible'));
        root.removeAttribute('data-motion');
        return;
      }
      root.setAttribute('data-motion', '');
      observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute('data-visible', '');
          observer.unobserve(entry.target);
        }
      }, { rootMargin: '0px 0px -6% 0px', threshold: .07 });
      elements.forEach(node => {
        if (!node.hasAttribute('data-visible')) observer.observe(node);
      });
    };
    enable();
    preference.addEventListener('change', enable);

    const sectionNav = root.querySelector('nav[aria-label$="page sections"]');
    const sectionLinks = sectionNav ? [...sectionNav.querySelectorAll('a[href^="#"]')] : [];
    const sections = sectionLinks.map(link => document.getElementById(link.hash.slice(1))).filter(Boolean);
    let frame = 0;
    let previousSection = null;
    const updateSection = () => {
      frame = 0;
      const offset = (sectionNav?.getBoundingClientRect().bottom || 0) + 40;
      const current = sections.findLast(section => section.getBoundingClientRect().top <= offset);
      sectionLinks.forEach(link => {
        if (link.hash === '#' + current?.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      });
      if (sectionNav && current && current !== previousSection) {
        const active = sectionLinks.find(link => link.hash === '#' + current.id);
        if (active && sectionNav.scrollWidth > sectionNav.clientWidth) {
          const bounds = sectionNav.getBoundingClientRect();
          const item = active.getBoundingClientRect();
          if (item.left < bounds.left || item.right > bounds.right) {
            sectionNav.scrollTo({ left: sectionNav.scrollLeft + item.left - bounds.left - 20, behavior: preference.matches ? 'auto' : 'smooth' });
          }
        }
      }
      previousSection = current;
    };
    const scheduleSection = () => {
      if (!frame) frame = requestAnimationFrame(updateSection);
    };
    if (sectionLinks.length) {
      updateSection();
      window.addEventListener('scroll', scheduleSection, { passive: true });
      window.addEventListener('resize', scheduleSection);
    }
    let accepted = false;
    try { accepted = sessionStorage.getItem('lx_ok') === '1'; } catch {}
    const dialog = gate.current;
    if (!accepted && !dialog.open) dialog.showModal();
    return () => {
      observer?.disconnect();
      preference.removeEventListener('change', enable);
      window.removeEventListener('scroll', scheduleSection);
      window.removeEventListener('resize', scheduleSection);
      cancelAnimationFrame(frame);
      root.removeAttribute('data-motion');
      if (dialog.open) dialog.close();
    };
  }, []);

  function agree() {
    try { sessionStorage.setItem('lx_ok', '1'); } catch {}
    gate.current.close();
    document.querySelector('[data-lexora-landing] main')?.focus({ preventScroll: true });
  }

  return <dialog ref={gate} id="gate" className={styles.gate} aria-labelledby="landing-disclaimer-title"
    aria-modal="true" onCancel={event => event.preventDefault()}>
    <div className="gbox">
      <img className="glogo" src="/cinematic/web/logo.webp" alt="Lexora Advocates and Consultants" />
      <h2 id="landing-disclaimer-title">{DIS_TITLE}</h2>
      <div className="gscroll" tabIndex={0}>
        {DIS_BODY.map(([kind, line], i) => kind === 'h'
          ? <h3 key={i}>{line}</h3>
          : <p key={i} className={kind === 'c' ? undefined : 'gn'}>{line}</p>)}
      </div>
      <p className="gack">{DIS_ACK}</p>
      {declined ? <p className="gno" role="status">You have chosen not to proceed. Please close this window to exit the website.</p>
        : <div className="gbtn"><button type="button" onClick={agree}>I AGREE</button><button type="button" className="alt" onClick={() => setDeclined(true)}>I DISAGREE / EXIT</button></div>}
    </div>
  </dialog>;
}

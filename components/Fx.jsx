'use client';
import { useEffect } from 'react';
// Cursor-follow light on cards marked data-fx (desktop pointers only).
export default function Fx() {
  useEffect(() => {
    if (!window.matchMedia('(hover:hover)').matches) return undefined;
    const move = (e) => {
      const t = e.target.closest && e.target.closest('[data-fx]');
      if (!t) return;
      const r = t.getBoundingClientRect();
      t.style.setProperty('--mx', `${e.clientX - r.left}px`);
      t.style.setProperty('--my', `${e.clientY - r.top}px`);
    };
    const tilt = (e) => {
      const t = e.target.closest && e.target.closest('[data-tilt]');
      if (!t) return;
      const r = t.getBoundingClientRect();
      t.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 9}deg`);
      t.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -7}deg`);
    };
    const out = (e) => {
      const t = e.target.closest && e.target.closest('[data-tilt]');
      if (t && !t.contains(e.relatedTarget)) { t.style.setProperty('--rx', '0deg'); t.style.setProperty('--ry', '0deg'); }
    };
    document.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointermove', tilt, { passive: true });
    document.addEventListener('pointerout', out, { passive: true });
    return () => { document.removeEventListener('pointermove', move); document.removeEventListener('pointermove', tilt); document.removeEventListener('pointerout', out); };
  }, []);
  return null;
}

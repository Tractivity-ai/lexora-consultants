'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

export default function BriefMotion() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    Object.assign(window, { gsap, ScrollTrigger, Lenis });
    setReady(true);
  }, []);

  return ready ? <Script id="brief-motion" src="/brief.js" strategy="afterInteractive" /> : null;
}

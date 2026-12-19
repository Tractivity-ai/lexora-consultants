'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './Walkthrough.module.css';
import { DIS_TITLE, DIS_BODY, DIS_ACK } from './disclaimerText';
import LandingNavigation, { cinematicHome } from './LandingNavigation';

const ROOT = '/cinematic/film4';
// Phones in portrait use their own set: a 640x1080 centre cut of the desktop frames with a light sharpen,
// so a phone gets native 1080-line detail at about half the download of the old 1600 px mobile set.
const PORTRAIT = '/cinematic/film4-portrait';
// The first 288 frames live in film4 and are untouched. Everything after the courtroom reveal is in film5:
// the walk to the side door, the Arbitration room and the walk on into Property, all one continuous take.
const NEW_ROOT = '/cinematic/film5';
const FIRST_NEW = 288;
// film6 carries the walk from Property through the doors into the Banking hall, then down the hall and through its doors into the Corporate and MSME office.
const NEW_ROOT2 = '/cinematic/film6';
const FIRST_NEW2 = 629;
const SHARP_ROOT = '/cinematic/film8';
const SHARP_LAST = 508;
const LAST = 1388;
const COURT_STILL = 287;
// Source frame sizes of the two sets.
const SOURCE = { desktop: [1920, 1080], mobile: [1600, 900], portrait: [640, 1080] };
// Scroll progress to film frame. Slow on the step down, quick on the walk,
// slow again at the doors and the courtroom reveal, then a short hold on her final turn. The walk after the doors gets the longest scroll so each step reads.
// Up to frame 287 this is the old map with its scroll positions scaled by OLD_H / NEW_H, so the opening feels exactly as before.
// After it, each new scene gets its own run of scroll: the walk to the side door, Arbitration, Property.
const OLD_H = 560, NEW_H = 2570;
const K = NEW_H / OLD_H;
const PACE = [[0, 0], [.28 / K, 66], [.58 / K, 168], [(.66 * OLD_H + 35) / NEW_H, 186], [.88 / K, 241], [.95 / K, 287],
  [737 / NEW_H, 395], [929 / NEW_H, 508], [1133 / NEW_H, 628],
  // Banking and Corporate: the scroll spent on each frame follows how fast the camera is actually moving, so the walk reads at an even pace
  // instead of easing in and out at the start and end of each clip.
  [1139.8 / NEW_H, 634], [1146.5 / NEW_H, 640], [1153.4 / NEW_H, 646], [1161.9 / NEW_H, 652], [1173.2 / NEW_H, 658], [1186.7 / NEW_H, 664],
  [1201.5 / NEW_H, 670], [1216.4 / NEW_H, 676], [1231.0 / NEW_H, 682], [1247.1 / NEW_H, 688], [1264.0 / NEW_H, 694], [1275.1 / NEW_H, 700],
  [1281.9 / NEW_H, 706], [1289.8 / NEW_H, 712], [1302.0 / NEW_H, 718], [1309.3 / NEW_H, 724], [1316.1 / NEW_H, 730], [1322.9 / NEW_H, 736],
  [1329.6 / NEW_H, 742], [1336.4 / NEW_H, 748], [1343.2 / NEW_H, 754], [1350.0 / NEW_H, 760], [1356.7 / NEW_H, 766], [1363.6 / NEW_H, 772],
  [1371.2 / NEW_H, 778], [1379.7 / NEW_H, 784], [1389.6 / NEW_H, 790], [1402.2 / NEW_H, 796], [1417.2 / NEW_H, 802], [1434.1 / NEW_H, 808],
  [1451.0 / NEW_H, 814], [1467.9 / NEW_H, 820], [1484.9 / NEW_H, 826], [1499.6 / NEW_H, 832], [1507.1 / NEW_H, 838], [1513.9 / NEW_H, 844],
  [1520.7 / NEW_H, 850], [1527.5 / NEW_H, 856], [1534.2 / NEW_H, 862], [1541.0 / NEW_H, 868],
  // Family law (office door, through to its room) and The firm (door out of Family law into the partners' chamber), paced by camera speed like Banking and Corporate.
  [1551.2 / NEW_H, 874], [1560.9 / NEW_H, 880], [1571.1 / NEW_H, 886], [1581.9 / NEW_H, 892], [1592.3 / NEW_H, 898], [1602.7 / NEW_H, 904], [1612.9 / NEW_H, 910], [1623.0 / NEW_H, 916], [1633.1 / NEW_H, 922], [1643.2 / NEW_H, 928], [1653.2 / NEW_H, 934], [1662.9 / NEW_H, 940], [1673.0 / NEW_H, 946], [1683.4 / NEW_H, 952], [1694.3 / NEW_H, 958], [1706.1 / NEW_H, 964], [1718.3 / NEW_H, 970], [1730.9 / NEW_H, 976], [1743.4 / NEW_H, 982], [1755.6 / NEW_H, 988], [1768.7 / NEW_H, 994], [1782.6 / NEW_H, 1000], [1795.3 / NEW_H, 1006], [1805.6 / NEW_H, 1012], [1813.7 / NEW_H, 1018], [1821.6 / NEW_H, 1024], [1829.4 / NEW_H, 1030], [1835.4 / NEW_H, 1036], [1841.6 / NEW_H, 1042], [1848.1 / NEW_H, 1048], [1855.1 / NEW_H, 1054], [1862.6 / NEW_H, 1060], [1870.5 / NEW_H, 1066], [1878.9 / NEW_H, 1072], [1887.9 / NEW_H, 1078], [1897.5 / NEW_H, 1084], [1907.8 / NEW_H, 1090], [1919.1 / NEW_H, 1096], [1932.3 / NEW_H, 1102], [1947.7 / NEW_H, 1108], [1965.9 / NEW_H, 1114], [1986.6 / NEW_H, 1120], [2007.9 / NEW_H, 1126], [2024.0 / NEW_H, 1132], [2036.3 / NEW_H, 1138], [2047.3 / NEW_H, 1144], [2058.7 / NEW_H, 1150], [2070.0 / NEW_H, 1156], [2079.9 / NEW_H, 1162], [2087.7 / NEW_H, 1168], [2094.0 / NEW_H, 1174], [2099.8 / NEW_H, 1180], [2105.4 / NEW_H, 1186], [2110.6 / NEW_H, 1192], [2113.0 / NEW_H, 1195],
  // The Mission and vision walk (chamber door into the rotunda), paced by picture change so the door pass keeps an even speed.
  [2123.1 / NEW_H, 1201], [2133.0 / NEW_H, 1207], [2143.1 / NEW_H, 1213], [2153.6 / NEW_H, 1219], [2164.2 / NEW_H, 1225], [2174.4 / NEW_H, 1231], [2184.4 / NEW_H, 1237], [2194.6 / NEW_H, 1243], [2205.8 / NEW_H, 1249], [2217.5 / NEW_H, 1255], [2229.2 / NEW_H, 1261], [2240.7 / NEW_H, 1267], [2251.3 / NEW_H, 1273], [2261.7 / NEW_H, 1279], [2272.0 / NEW_H, 1285], [2282.4 / NEW_H, 1291], [2292.7 / NEW_H, 1297], [2302.9 / NEW_H, 1303], [2313.7 / NEW_H, 1309], [2325.3 / NEW_H, 1315], [2337.3 / NEW_H, 1321], [2349.9 / NEW_H, 1327], [2361.6 / NEW_H, 1333], [2372.3 / NEW_H, 1339], [2382.3 / NEW_H, 1345], [2391.3 / NEW_H, 1351], [2399.5 / NEW_H, 1357], [2407.6 / NEW_H, 1363], [2415.8 / NEW_H, 1369], [2424.0 / NEW_H, 1375], [2432.1 / NEW_H, 1381], [2440.3 / NEW_H, 1387],
  // The swap to the seated figure: a short stretch of scroll where the last walk frame and the seated still cross under a warm bloom.
  [2495.3 / NEW_H, 1388],
  [1, LAST]];
// Door-light moments: the courtroom doors, the side door out of the courtroom, the bloom between Arbitration and Property.
const DOORS = [168, 387, 553];
// Client asked for darker rooms: every frame is multiplied by this before it reaches the screen (1 = as filmed).
const SHADE = .8;
const SHADE_FILL = `rgb(${Math.round(255 * SHADE)} ${Math.round(255 * SHADE)} ${Math.round(255 * SHADE * 1.02)})`;
// The doorway bloom into Property and the daylit library are far brighter than the rooms before them,
// so they are held down to sit with the rest of the film.
const easeStep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// Multiply level from frame 500 on, one value per 4 frames, measured so that what reaches the screen holds one steady brightness
// from the end of Arbitration through the doorway, Property, the Banking hall and the office. Interpolated, so there is no step.
const MUL = [0.800,0.800,0.801,0.798,0.786,0.762,0.730,0.700,0.674,0.645,0.612,0.575,0.535,0.493,0.455,0.424,0.406,0.403,0.417,0.450,0.502,0.572,0.652,0.733,0.802,0.854,0.887,0.906,0.916,0.921,0.924,0.926,0.929,0.933,0.938,0.944,0.952,0.961,0.970,0.979,0.987,0.992,0.996,0.998,0.998,0.997,0.991,0.980,0.960,0.931,0.893,0.850,0.809,0.774,0.750,0.735,0.728,0.726,0.726,0.727,0.730,0.735,0.741,0.749,0.755,0.760,0.763,0.764,0.765,0.766,0.765,0.761,0.750,0.732,0.705,0.675,0.644,0.618,0.600,0.589,0.582,0.576,0.570,0.563,0.558,0.553,0.549,0.546,0.543,0.539,0.536,0.533,0.531,0.550,0.581,0.583,0.582,0.582,0.582,0.584,0.588,0.593,0.600,0.608,0.617,0.628,0.639,0.652,0.666,0.681,0.699,0.718,0.735,0.745,0.748,0.742,0.729,0.716,0.704,0.692,0.685,0.677,0.665,0.650,0.636,0.626,0.620,0.617,0.615,0.612,0.612,0.614,0.616,0.617,0.618,0.616,0.614,0.614,0.616,0.617,0.619,0.620,0.620,0.620,0.620,0.618,0.612,0.604,0.596,0.589,0.585,0.581,0.579,0.580,0.604,0.653,0.723,0.821,0.919,0.998,1.000,1.000,1.000,1.000,0.976,0.971,0.974,0.977,0.979,0.981,0.982,0.983,0.982,0.981,0.980,0.982,0.988,0.997,1.000,1.000,1.000,1.000,1.000,1.000,1.000,1.000,1.000,1.000,1.000,1.000,1.000,1.000,1.000,1.000,1.000,1.000,1.000,1.000,1.000,1.000,1.000,1.000,1.000,1.000,0.981,0.906,0.837,0.781,0.735,0.704,0.688,0.684,0.681,0.678,0.677,0.676,0.675,0.675,0.675,0.675,0.677,0.677,0.677];
const shadeFill = (index) => {
  if (index < 500) return SHADE_FILL;
  const t = Math.min(MUL.length - 1, (index - 500) / 4), i0 = Math.floor(t), i1 = Math.min(MUL.length - 1, i0 + 1);
  const v = 255 * (MUL[i0] + (MUL[i1] - MUL[i0]) * (t - i0));
  const dip = easeStep(515, 545, index), back = easeStep(585, 620, index);
  const warm = dip * (1 - back);
  // Through the bloom the multiply is also tinted amber, so the white haze reads as warm light and not grey.
  return `rgb(${Math.round(v)} ${Math.round(v * (1 - .1 * warm))} ${Math.round(v * (1 - .26 * warm))})`;
};
// Intro timing, in ms, counted from "I agree".
const GATE_OUT = 650;
const LOGO_HOLD = 1700;
const TRAVEL = 1150;

// Film frames where one clip ends and the next begins (pair lo, lo+1): never blended.
const NO_BLEND = new Set([287, 508, 595, 868, 1026, 1195]);
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// The opening keeps its straight segments exactly as before. From the courtroom reveal on, the map is a monotone cubic through the same points,
// so the film's speed changes gradually where one stretch of scroll meets the next instead of in steps, and it settles to a stop at the end.
const SMOOTH_FROM = PACE.findIndex((k) => k[1] === COURT_STILL);
const TANGENT = PACE.map((k, i) => {
  if (i < SMOOTH_FROM) return 0;
  const n = PACE.length;
  const sec = (a, b) => (PACE[b][1] - PACE[a][1]) / (PACE[b][0] - PACE[a][0]);
  if (i === n - 1) return 0;
  const sR = sec(i, i + 1);
  if (i === SMOOTH_FROM) return Math.min(sec(i - 1, i), 3 * sR);
  const sL = sec(i - 1, i);
  if (sL * sR <= 0) return 0;
  const h0 = PACE[i][0] - PACE[i - 1][0], h1 = PACE[i + 1][0] - PACE[i][0];
  return 3 * (h0 + h1) / ((2 * h1 + h0) / sL + (h1 + 2 * h0) / sR);
});
function frameAt(p) {
  for (let i = 1; i < PACE.length; i++) {
    if (p <= PACE[i][0]) {
      const [p0, f0] = PACE[i - 1], [p1, f1] = PACE[i];
      const t = (p - p0) / (p1 - p0);
      if (i - 1 < SMOOTH_FROM) return f0 + (f1 - f0) * t;
      const h = p1 - p0, t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * f0 + (t3 - 2 * t2 + t) * h * TANGENT[i - 1] + (-2 * t3 + 3 * t2) * f1 + (t3 - t2) * h * TANGENT[i];
    }
  }
  return LAST;
}
const url = (set, index) => {
  const name = String(index + 1).padStart(4, '0') + '.webp';
  if (index >= 0 && index <= LAST) return '/cinematic/film20/' + set + '/' + name;
  if ((index >= 626 && index <= 631) || (index >= 746 && index <= 751) || (index >= 238 && index <= 243)) return '/cinematic/film13/' + set + '/' + name;
  if (index >= 1196) return '/cinematic/film14/' + set + '/' + name;
  if (index >= 869) return '/cinematic/film12/' + set + '/' + name;
  if (index <= 595) return '/cinematic/film11/' + set + '/' + name;
  if (index >= 596 && index <= LAST) return '/cinematic/film10/' + set + '/' + name;
  if (index >= FIRST_NEW2 && index <= 748) return '/cinematic/film9/' + set + '/' + name;
  if (index >= FIRST_NEW2) return NEW_ROOT2 + '/' + set + '/' + name;
  if (index >= FIRST_NEW && index <= SHARP_LAST) return SHARP_ROOT + '/' + set + '/' + name;
  if (index >= FIRST_NEW) return NEW_ROOT + '/' + set + '/' + name;
  return (set === 'portrait' ? PORTRAIT : ROOT + '/' + set) + '/' + name;
};
const setFor = () => innerWidth >= 768 ? 'desktop' : innerWidth / innerHeight < .8 ? 'portrait' : 'mobile';

// Which part of the source frame fills a screen of this shape. Wide screens crop height, keeping the
// top (the statue's head and the courtroom fan sit in the top 8%), and never crop more than 16%:
// past that the frame is pillarboxed and the vignette hides the edges. Tall screens crop width around the centre.
function cropFor(iw, ih, sa) {
  if (sa >= iw / ih) {
    const ch = Math.max(iw / sa, ih * .84), cw = Math.min(iw, ch * sa);
    return { x: (iw - cw) / 2, y: Math.min(ih - ch, ih * .02), w: cw, h: ch };
  }
  const cw = ih * sa;
  return { x: (iw - cw) / 2, y: 0, w: cw, h: ih };
}

function Gate({ onAgree, leaving }) {
  const gate = useRef(null);
  const [no, setNo] = useState(false);
  useEffect(() => {
    const dialog = gate.current;
    dialog.focus({ preventScroll: true });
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
    return () => dialog.removeEventListener('keydown', trap);
  }, []);
  return (
    <div id="gate" ref={gate} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Disclaimer and user acknowledgement" data-leaving={leaving || undefined}>
      <div className="gbox">
        <img className="glogo" src="/media/logo.png" alt="Lexora Advocates and Consultants" />
        <h1>{DIS_TITLE}</h1>
        <div className="gscroll" tabIndex={0}>
          {DIS_BODY.map((r, i) => r[0] === 'h' ? <h3 key={i}>{r[1]}</h3> : <p key={i} className={r[0] === 'c' ? undefined : 'gn'}>{r[1]}</p>)}
        </div>
        <p className="gack">{DIS_ACK}</p>
        {no ? <p className="gno" role="status">You have chosen not to proceed. Please close this window to exit the website.</p> : (
          <div className="gbtn">
            <button type="button" onClick={onAgree} disabled={leaving}>I AGREE</button>
            <button type="button" className="alt" onClick={() => { setNo(true); gate.current.focus(); }}>I DISAGREE / EXIT</button>
          </div>
        )}
      </div>
    </div>
  );
}

// Each word sits in its own mask and rises from just below its baseline, the way film titles are set.
function Words({ text, cls, from = 0, step = 1 }) {
  return text.split(' ').map((w, i) => <span key={i}><span className={styles.wm} style={{ '--i': from + i * step }}><span className={cls}>{w}</span></span>{' '}</span>);
}
function Line({ children, cls, i, block }) {
  return <span className={styles.wm + (block ? ' ' + styles.block : '')} style={{ '--i': i }}><span className={cls}>{children}</span></span>;
}

function SceneActions({ primary, secondary }) {
  return <div className={styles.actions + ' ' + styles.sceneActions}>
    <a className={styles.primary} href={primary[0]}>{primary[1]}</a>
    {secondary && <a className={styles.secondary} href={secondary[0]}>{secondary[1]}</a>}
  </div>;
}

function HeroCopy() {
  return <>
    <span className={styles.kicker}><Line cls={styles.w} i={0}>Lexora Advocates &amp; Consultants, Nagpur</Line></span>
    <h1 className={styles.title}><Words text="Committed to protecting your rights with precision and dedication." cls={styles.w} from={1} /></h1>
    <SceneActions primary={["/practice-areas", "Explore practice areas"]} secondary={["/contact", "Speak with us"]} />
  </>;
}

function MidCopy() {
  return <>
    <p className={styles.caption}><Line cls={styles.mw} i={0}>Counsel in every room</Line></p>
    <h2 className={styles.title}><Words text="From the first hearing to the final order." cls={styles.mw} from={1} /></h2>
    <SceneActions primary={["/practice-areas", "View practice areas"]} />
  </>;
}

function CourtCopy() {
  return <>
    <p className={styles.caption}><Line cls={styles.cw} i={0}>Litigation</Line></p>
    <h2 className={styles.title}><Words text="Prepared for the hearing long before it." cls={styles.cw} from={1} /></h2>
    <ul>
      <li style={{ '--i': 8 }}><Line cls={styles.cw} i={8} block>Civil, commercial and criminal litigation</Line></li>
      <li style={{ '--i': 9 }}><Line cls={styles.cw} i={9} block>Bombay High Court, Nagpur Bench, district courts and tribunals</Line></li>
      <li style={{ '--i': 10 }}><Line cls={styles.cw} i={10} block>Government, PSU and statutory advisory</Line></li>
    </ul>
    <SceneActions primary={["/practice-areas/litigation", "Explore Litigation"]} secondary={["/practice-areas/government", "Government & PSU"]} />
  </>;
}

function ArbCopy() {
  return <>
    <p className={styles.caption}><Line cls={styles.cw} i={0}>Arbitration</Line></p>
    <h2 className={styles.title}><Words text="Not every matter needs a courtroom." cls={styles.cw} from={1} /></h2>
    <ul>
      <li style={{ '--i': 8 }}><Line cls={styles.cw} i={8} block>Settlement and conciliation</Line></li>
      <li style={{ '--i': 9 }}><Line cls={styles.cw} i={9} block>Enforcement and challenge of awards</Line></li>
    </ul>
    <SceneActions primary={["/practice-areas/arbitration", "Explore Arbitration & ADR"]} />
  </>;
}

function BankCopy() {
  return <>
    <p className={styles.caption}><Line cls={styles.cw} i={0}>Banking, finance and recovery</Line></p>
    <h2 className={styles.title}><Words text="From sanction to recovery, in good order." cls={styles.cw} from={1} /></h2>
    <ul>
      <li style={{ '--i': 8 }}><Line cls={styles.cw} i={8} block>Security and loan documents</Line></li>
      <li style={{ '--i': 9 }}><Line cls={styles.cw} i={9} block>SARFAESI, DRT and DRAT proceedings</Line></li>
      <li style={{ '--i': 10 }}><Line cls={styles.cw} i={10} block>Section 138 cheque matters</Line></li>
    </ul>
    <SceneActions primary={["/practice-areas/banking", "Explore Banking & Recovery"]} />
  </>;
}

function CorpCopy() {
  return <>
    <p className={styles.caption}><Line cls={styles.cw} i={0}>Corporate and MSME advisory</Line></p>
    <h2 className={styles.title}><Words text="Contracts that hold." cls={styles.cw} from={1} /></h2>
    <ul>
      <li style={{ '--i': 8 }}><Line cls={styles.cw} i={8} block>Drafting and vetting</Line></li>
      <li style={{ '--i': 9 }}><Line cls={styles.cw} i={9} block>Labour advisory, compliance and risk assessment</Line></li>
      <li style={{ '--i': 10 }}><Line cls={styles.cw} i={10} block>Retainer advisory</Line></li>
    </ul>
    <SceneActions primary={["/practice-areas/corporate", "Explore Corporate & MSME"]} />
  </>;
}

function FamCopy() {
  return <>
    <p className={styles.caption}><Line cls={styles.cw} i={0}>Family law</Line></p>
    <h2 className={styles.title}><Words text="Handled with care." cls={styles.cw} from={1} /></h2>
    <ul>
      <li style={{ '--i': 8 }}><Line cls={styles.cw} i={8} block>Family law and matrimonial disputes</Line></li>
    </ul>
    <SceneActions primary={["/practice-areas/family", "Explore Family Law"]} />
  </>;
}

function FirmCopy() {
  return <>
    <p className={styles.caption}><Line cls={styles.cw} i={0}>The firm</Line></p>
    <h2 className={styles.title}><Words text="Every opinion we write must stand the test of law if challenged tomorrow." cls={styles.cw} from={1} step={.45} /></h2>
    <ul>
      <li style={{ '--i': 9 }}><Line cls={styles.cw} i={9} block>Senior partner involvement in all critical matters</Line></li>
      <li style={{ '--i': 10 }}><Line cls={styles.cw} i={10} block>Advice rooted in practical litigation experience</Line></li>
    </ul>
    <SceneActions primary={["/firm", "About the firm"]} />
  </>;
}

function MisCopy() {
  return <>
    <p className={styles.caption}><Line cls={styles.cw} i={0}>Mission and vision</Line></p>
    <h2 className={styles.title}><Words text="At Lexora, the law is not treated as theory; it is applied as a solution." cls={styles.cw} from={1} step={.45} /></h2>
    <ul>
      <li style={{ '--i': 9 }}><Line cls={styles.cw} i={9} block>Compliance, clear communication and time-bound delivery</Line></li>
      <li style={{ '--i': 10 }}><Line cls={styles.cw} i={10} block>Litigation-backed, practically enforceable advice</Line></li>
    </ul>
    <SceneActions primary={["/team", "Meet our partners"]} secondary={["/blogs", "Read our blogs"]} />
  </>;
}

function PropCopy() {
  return <>
    <p className={styles.caption}><Line cls={styles.cw} i={0}>Property</Line></p>
    <h2 className={styles.title}><Words text="Ownership, checked before it matters." cls={styles.cw} from={1} /></h2>
    <ul>
      <li style={{ '--i': 8 }}><Line cls={styles.cw} i={8} block>Title verification and legal search reports</Line></li>
      <li style={{ '--i': 9 }}><Line cls={styles.cw} i={9} block>Conveyancing and documentation</Line></li>
      <li style={{ '--i': 10 }}><Line cls={styles.cw} i={10} block>RERA compliance and representation</Line></li>
    </ul>
    <SceneActions primary={["/practice-areas/property", "Explore Property & Land"]} secondary={["/practice-areas/real-estate", "Real Estate & RERA"]} />
  </>;
}

function Still({ index }) {
  return (
    <picture>
      <source media="(max-width: 767px) and (max-aspect-ratio: 4/5)" srcSet={url('portrait', index)} />
      <source media="(max-width: 767px)" srcSet={url('mobile', index)} />
      <img src={url('desktop', index)} alt="" style={{ filter: `brightness(${SHADE})` }} />
    </picture>
  );
}

export default function Walkthrough() {
  const [checked, setChecked] = useState(false);
  const [reduced, setReduced] = useState(false);
  // gate: disclaimer open. leaving: disclaimer fading out. intro: logo reveal. travel: logo flies to the header. film: free to scroll.
  const [phase, setPhase] = useState('gate');
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);
  const [held, setHeld] = useState(false);
  const loadLogo = useRef(null);
  const headLogo = useRef(null);
  const section = useRef(null);
  const canvas = useRef(null);
  const screen = useRef(null);
  const ok = phase !== 'gate' && phase !== 'leaving';

  useEffect(() => {
    // Demo mode: the disclaimer shows on every page load, so nothing is read back from storage.
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(preference.matches);
    sync();
    preference.addEventListener('change', sync);
    setChecked(true);
    return () => preference.removeEventListener('change', sync);
  }, []);

  // The page stays still while the disclaimer and the logo intro are on screen.
  useEffect(() => {
    if (phase === 'film') return;
    const root = document.documentElement;
    root.style.overflow = 'hidden';
    return () => { root.style.overflow = ''; };
  }, [phase]);

  function agree() {
    if (phase !== 'gate') return;
    try { sessionStorage.setItem('lx_ok', '1'); } catch {}
    if (reduced) { setPhase('film'); return; }
    setPhase('leaving');
    setTimeout(() => setPhase('intro'), GATE_OUT);
    setTimeout(() => setHeld(true), GATE_OUT + LOGO_HOLD);
  }

  // Once the logo has held and the opening frames are ready, it travels to the header corner, then hands over to the real header logo.
  useEffect(() => {
    if (phase !== 'intro' || !held || !ready) return;
    const from = loadLogo.current, to = headLogo.current;
    if (from && to) {
      const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
      from.style.transform = 'translate(' + (b.left - a.left).toFixed(1) + 'px,' + (b.top - a.top).toFixed(1) + 'px) scale(' + (b.width / a.width).toFixed(4) + ')';
    }
    setPhase('travel');
  }, [phase, held, ready]);
  useEffect(() => {
    if (phase !== 'travel') return;
    const timer = setTimeout(() => setPhase('film'), TRAVEL + 150);
    return () => clearTimeout(timer);
  }, [phase]);

  // The film engine. It starts as soon as the page mounts, so the opening frames load while the disclaimer is being read.
  useEffect(() => {
    if (!checked || reduced) return;
    const track = section.current;
    const surface = canvas.current;
    const stage = screen.current;
    const context = surface.getContext('2d', { alpha: false });
    const sceneActions = [...stage.querySelectorAll('[data-cta-scene]')].map(layer => [layer.dataset.ctaScene, layer.querySelector('div')]);
    if (!context) { setReady(true); return; }

    const narrow = matchMedia('(max-width: 767px)');
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const preference_reduced = still.matches;
    const connection = navigator.connection || {};
    // On Save-Data or a 2G link, fetch every other frame. The film still plays, at 12 fps instead of 24.
    const stride = connection.saveData || /2g/.test(connection.effectiveType || '') ? 2 : 1;
    const debug = /[?&]debug\b/.test(location.search);
    const stats = { draws: 0, drawMs: 0, misses: 0, gapSum: 0, maxGap: 0 };
    if (debug) { window.__lx = stats; stats.state = () => ({ blobs: blobs.map((b, i) => b ? i : -1).filter((i) => i >= 0), failed: [...failed], fetching: [...fetching], started }); }

    let set = setFor();
    let blobs = [], fetching = new Set(), failed = new Set(), attempts = new Map();
    let bitmaps = new Map(), decoding = new Map();
    let disposed = false, work = 0, lastTick = 0, generation = 0;
    let target = 0, current = 0, wanted = 0, direction = 1, displayed = -1;
    let crop = null, size = [0, 0], dest = [0, 0, 0, 0], budget = 40;
    let trackTop = 0, trackSpan = 1, drawnKey = '', started = false;
    const written = {};

    const pending = () => fetching.size;
    const wants = (index) => index % stride === 0 || index === LAST;
    const schedule = () => { if (!disposed && !work) work = requestAnimationFrame(tick); };
    const write = (name, value) => { if (written[name] !== value) { written[name] = value; stage.style.setProperty(name, value); } };
    const flag = (name, value) => { if (stage.dataset[name] !== value) stage.dataset[name] = value; };

    // Network: all frames are kept as compressed blobs (about 41 MB desktop, 28 MB mobile), nearest to the playhead first.
    // Coarse to fine: every 8th frame near the playhead first, then the gaps, so on a slow link the scrub
    // still moves through the whole scene (at a lower frame rate) instead of stalling at the last loaded frame.
    function nextToFetch() {
      if (!started) for (let i = 0; i < 8; i++) { const k = i * stride; if (k <= LAST && !blobs[k] && !fetching.has(k) && !failed.has(k)) return k; }
      let best = -1, score = 1e9;
      for (let k = 0; k <= LAST; k++) {
        if (!wants(k) || blobs[k] || fetching.has(k) || failed.has(k)) continue;
        const d = (k - wanted) * direction;
        const weight = k % 8 === 0 ? .2 : k % 4 === 0 ? .4 : k % 2 === 0 ? .7 : 1;
        const value = (d < 0 ? -d * 2 : d) * weight;
        if (value < score) { score = value; best = k; }
      }
      return best;
    }
    function begin() { started = true; setReady(true); }
    function pump() {
      // The first frame travels alone so it lands as early as possible; then several lanes in parallel.
      const lanes = started ? 6 : blobs[0] || (attempts.get(0) || 0) >= 3 ? 4 : 1;
      while (!disposed && pending() < lanes) {
        const index = nextToFetch();
        if (index < 0) return;
        const mine = generation;
        fetching.add(index);
        fetch(url(set, index), { priority: index < 8 ? 'high' : 'low', credentials: 'same-origin' })
          .then((response) => { if (!response.ok) throw new Error(response.status); return response.blob(); })
          .then((blob) => { if (mine === generation) blobs[index] = blob; })
          .catch((error) => {
            if (debug) console.warn('frame', index, String(error));
            if (mine !== generation) return;
            // Retry a failed frame twice with a short backoff before giving up on it.
            const tries = (attempts.get(index) || 0) + 1;
            attempts.set(index, tries);
            failed.add(index);
            if (tries < 3) setTimeout(() => { if (mine === generation) { failed.delete(index); pump(); } }, 700 * tries);
          })
          .finally(() => {
            if (mine !== generation) return;
            fetching.delete(index);
            if (!started) {
              let have = 0;
              for (let i = 0; i < 8; i++) if (blobs[i * stride] || (attempts.get(i * stride) || 0) >= 3) have++;
              setProgress(Math.round(have / 8 * 100));
              if (have >= 8) begin();
              // On a slow link, open on the first frame after a short wait rather than holding the logo indefinitely.
              else if (index === 0 && blobs[0]) setTimeout(() => { if (!disposed && mine === generation && !started) begin(); }, 2500);
            }
            pump();
            schedule();
          });
      }
    }

    // Decoding: only a window of frames around the playhead is held decoded, cropped and scaled to the canvas,
    // so a draw is a near 1:1 copy and memory stays bounded.
    function decode(index) {
      if (bitmaps.has(index) || decoding.has(index) || !blobs[index] || !crop) return;
      const mine = generation, c = crop, [bw, bh] = size;
      const job = createImageBitmap(blobs[index], Math.round(c.x), Math.round(c.y), Math.round(c.w), Math.round(c.h), { resizeWidth: bw, resizeHeight: bh, resizeQuality: 'high' })
        .catch(() => createImageBitmap(blobs[index]).then((full) => ({ full })))
        .then((result) => {
          const full = result && result.full;
          const bitmap = full || result;
          const rect = full ? { x: 0, y: 0, w: SOURCE[set][0], h: SOURCE[set][1] } : c;
          if (disposed || mine !== generation || c !== crop) { bitmap.close(); return; }
          bitmaps.set(index, { bitmap, rect });
          if (index === 0 && displayed < 0) drawnKey = '';
        })
        .catch(() => {})
        .finally(() => { if (decoding.get(index) === job) decoding.delete(index); schedule(); });
      decoding.set(index, job);
    }
    function decodeAround() {
      const ahead = Math.round(budget * .65), behind = budget - ahead;
      let queued = 0;
      for (let step = 0; step <= ahead && decoding.size < 6; step++) {
        for (const k of step <= behind ? [wanted + direction * step, wanted - direction * step] : [wanted + direction * step]) {
          if (k >= 0 && k <= LAST && wants(k) && !bitmaps.has(k)) { decode(k); queued++; }
        }
      }
      if (bitmaps.size > budget) {
        const far = [...bitmaps.keys()].sort((a, b) => Math.abs(b - wanted) - Math.abs(a - wanted));
        for (const k of far) {
          if (bitmaps.size <= budget) break;
          if (k === displayed) continue;
          bitmaps.get(k).bitmap.close();
          bitmaps.delete(k);
        }
      }
      return queued;
    }

    function paint(entry, zoom, index, mix, mixAlpha, swapT) {
      const { bitmap, rect } = entry;
      // The part of the crop we want this frame (the opening push zooms in a little, anchored high so heads stay in).
      const w = crop.w / zoom, h = crop.h / zoom;
      const x = crop.x + (crop.w - w) / 2, y = crop.y + (crop.h - h) * .4;
      const sx = bitmap.width / rect.w, sy = bitmap.height / rect.h;
      const [dx, dy, dw, dh] = dest;
      if (dx > 0) { context.fillStyle = '#080706'; context.fillRect(0, 0, surface.width, surface.height); }
      context.drawImage(bitmap, (x - rect.x) * sx, (y - rect.y) * sy, w * sx, h * sy, dx, dy, dw, dh);
      if (mix && mixAlpha > 0) {
        const sx2 = mix.bitmap.width / mix.rect.w, sy2 = mix.bitmap.height / mix.rect.h;
        context.globalAlpha = mixAlpha;
        context.drawImage(mix.bitmap, (x - mix.rect.x) * sx2, (y - mix.rect.y) * sy2, w * sx2, h * sy2, dx, dy, dw, dh);
        context.globalAlpha = 1;
      }
      // Pillar wipe over the office to Family law join: a walnut pillar crosses the lens right to left and the film swaps behind it,
      // so the jump in her position is covered by something that belongs in the room instead of an effect.
      const u = (index - 862) / 13;
      if (u > 0 && u < 1 && !still.matches) {
        const pw = dw * 1.3, cx = dx + dw * (1.45 - 1.9 * u), left = cx - pw / 2;
        const g = context.createLinearGradient(left, 0, left + pw, 0);
        g.addColorStop(0, 'rgba(8,5,3,0)'); g.addColorStop(.1, 'rgba(24,14,8,.9)'); g.addColorStop(.14, '#3a2414');
        g.addColorStop(.3, '#2e1b0e'); g.addColorStop(.5, '#3b2615'); g.addColorStop(.7, '#2c190c'); g.addColorStop(.86, '#3a2414');
        g.addColorStop(.9, 'rgba(24,14,8,.9)'); g.addColorStop(1, 'rgba(8,5,3,0)');
        context.save();
        context.beginPath(); context.rect(dx, dy, dw, dh); context.clip();
        context.fillStyle = g; context.fillRect(left, dy, pw, dh);
        // Vertical grain and a soft brass trim line down each edge of the pillar.
        context.globalAlpha = .18; context.fillStyle = '#1a0e06';
        for (let k = 0; k < 26; k++) context.fillRect(left + pw * (.15 + .7 * ((k * 37 % 26) / 26)), dy, Math.max(1, dw * .0015), dh);
        context.globalAlpha = .5; context.fillStyle = '#a77a3a';
        context.fillRect(left + pw * .14, dy, Math.max(1, dw * .0018), dh); context.fillRect(left + pw * .86, dy, Math.max(1, dw * .0018), dh);
        context.restore(); context.globalAlpha = 1;
      }
      if (SHADE < 1) {
        context.globalCompositeOperation = 'multiply';
        context.fillStyle = shadeFill(index);
        context.fillRect(dx, dy, dw, dh);
        context.globalCompositeOperation = 'source-over';
      }
      // Warm light bloom that peaks halfway through the swap to the seated figure and is gone at both ends.
      const bloom = swapT > 0 && swapT < 1 ? Math.sin(Math.PI * swapT) : 0;
      if (bloom > 0 && !still.matches) {
        const cx = dx + dw * .59, cy = dy + dh * .7, r = Math.max(dw, dh) * .75;
        const g = context.createRadialGradient(cx, cy, 0, cx, cy, r);
        g.addColorStop(0, `rgba(255,236,200,${(.95 * bloom).toFixed(3)})`);
        g.addColorStop(.45, `rgba(255,226,180,${(.7 * bloom).toFixed(3)})`);
        g.addColorStop(1, `rgba(255,214,160,${(.42 * bloom).toFixed(3)})`);
        context.save(); context.beginPath(); context.rect(dx, dy, dw, dh); context.clip();
        context.fillStyle = g; context.fillRect(dx, dy, dw, dh); context.restore();
      }
    }

    function measure() {
      const ratio = Math.min(devicePixelRatio || 1, narrow.matches ? 2 : 1.5);
      const cw = surface.clientWidth, chh = surface.clientHeight;
      if (!cw || !chh) return;
      const [iw, ih] = SOURCE[set];
      const next = cropFor(iw, ih, cw / chh);
      // Canvas pixels: the screen's pixels, but never more than the source has to offer for this crop.
      let width = Math.round(cw * ratio), height = Math.round(chh * ratio);
      const scale = Math.min(1, next.w / width, next.h / height);
      const pillar = next.w * chh / next.h < cw - 1;
      width = Math.round(width * scale); height = Math.round(height * scale);
      const key = width + 'x' + height + '@' + next.x.toFixed(1) + ',' + next.y.toFixed(1);
      if (!crop || key !== crop.key) {
        surface.width = width; surface.height = height;
        context.imageSmoothingEnabled = true;
        context.imageSmoothingQuality = 'high';
        const dw = pillar ? Math.round(height * next.w / next.h) : width;
        dest = [Math.round((width - dw) / 2), 0, dw, height];
        size = [Math.min(dw, Math.round(next.w)), Math.min(height, Math.round(next.h))];
        crop = { ...next, key };
        // A frame budget of about 300 MB decoded on desktop and 140 MB on phones.
        budget = Math.max(24, Math.min(110, Math.floor((narrow.matches ? 140e6 : 300e6) / (size[0] * size[1] * 4))));
        for (const entry of bitmaps.values()) entry.bitmap.close();
        bitmaps.clear(); decoding.clear(); drawnKey = '';
      }
      const box = track.getBoundingClientRect();
      trackTop = box.top + scrollY;
      trackSpan = Math.max(1, track.offsetHeight - innerHeight);
      onScroll();
    }
    function onScroll() {
      target = clamp01((scrollY - trackTop) / trackSpan);
      schedule();
    }

    function tick(now) {
      work = 0;
      const dt = Math.min(.05, (now - (lastTick || now - 16)) / 1000); lastTick = now;
      const delta = target - current;
      // Critically damped follow: quick to start, no overshoot, settles in about a quarter of a second.
      current = Math.abs(delta) < .00015 ? target : current + delta * (1 - Math.exp(-dt * 11));
      if (Math.abs(delta) > .00015) direction = delta < 0 ? -1 : 1;
      const frame = frameAt(current);
      wanted = Math.min(LAST, Math.max(0, Math.round(frame)));

      // The opening layers keep their original timings: q is scroll progress on the old 560svh scale.
      const q = Math.min(1, current * K);
      const push = smooth(0, .05, q) * (1 - smooth(.08, .17, q));
      const zoom = 1 + .06 * push;

      // Content layers, overlapping so one is always on screen: hero out as the walk line comes in,
      // walk line out as the Litigation copy rises with the door light.
      const hero = 1 - smooth(.165, .27, q);
      const midIn = smooth(.175, .29, q), midOut = 1 - smooth(.485, .545, q), mid = midIn * midOut;
      const court = smooth(.5, .615, q);
      // After the courtroom reveal the copy follows the film by frame: Litigation leaves as she walks to the side door,
      // Arbitration rises as the room opens and leaves as the far door lights, Property arrives out of the bloom and stays.
      const courtOut = 1 - smooth(340, 372, frame);
      const arb = smooth(416, 451, frame), arbOut = 1 - smooth(480, 505, frame);
      // Property leaves as she reaches the doors out of its room; Banking rises once she is in the hall and leaves at the hall doors; Corporate arrives in the office and stays.
      const prop = smooth(572, 604, frame), propOut = 1 - smooth(660, 684, frame);
      const bank = smooth(706, 730, frame), bankOut = 1 - smooth(782, 806, frame);
      const corp = smooth(826, 852, frame), corpOut = 1 - smooth(916, 944, frame);
      // Family law arrives once she is in its room and leaves as she crosses to the chamber door; The firm arrives in the chamber and stays.
      const fam = smooth(976, 1004, frame), famOut = 1 - smooth(1096, 1124, frame);
      const firm = smooth(1146, 1172, frame), firmOut = 1 - smooth(1250, 1288, frame);
      // Mission and vision arrives once she is standing in the rotunda and stays.
      const mis = smooth(1346, 1374, frame);
      let glow = 0;
      for (const d of DOORS) glow = Math.max(glow, 1 - Math.abs(frame - d) / 24);
      glow = Math.max(0, glow);
      write('--hero', hero.toFixed(3));
      write('--mid', midIn.toFixed(3));
      write('--mid-out', midOut.toFixed(3));
      write('--court', court.toFixed(3));
      write('--court-out', courtOut.toFixed(3));
      write('--arb', arb.toFixed(3));
      write('--arb-out', arbOut.toFixed(3));
      write('--prop', prop.toFixed(3));
      write('--prop-out', propOut.toFixed(3));
      write('--bank', bank.toFixed(3));
      write('--bank-out', bankOut.toFixed(3));
      write('--corp', corp.toFixed(3));
      write('--corp-out', corpOut.toFixed(3));
      write('--fam', fam.toFixed(3));
      write('--fam-out', famOut.toFixed(3));
      write('--firm', firm.toFixed(3));
      write('--firm-out', firmOut.toFixed(3));
      write('--mis', mis.toFixed(3));
      write('--glow', (glow * glow * (3 - 2 * glow)).toFixed(3));
      flag('hero', hero > .02 ? 'on' : 'off');
      flag('mid', mid > .02 ? 'on' : 'off');
      flag('court', court * courtOut > .02 ? 'on' : 'off');
      flag('arb', arb * arbOut > .02 ? 'on' : 'off');
      flag('prop', prop * propOut > .02 ? 'on' : 'off');
      flag('bank', bank * bankOut > .02 ? 'on' : 'off');
      flag('corp', corp * corpOut > .02 ? 'on' : 'off');
      flag('fam', fam * famOut > .02 ? 'on' : 'off');
      flag('firm', firm * firmOut > .02 ? 'on' : 'off');
      flag('mis', mis > .02 ? 'on' : 'off');

      pump();
      decodeAround();

      // Draw the wanted frame, or the nearest decoded one while it arrives. No blending between frames.
      // While the wanted frame is still decoding, step to the closest decoded frame between the one on screen
      // and the wanted one, never past it. Jumping ahead and then back again is what reads as flicker.
      let best = -1;
      if (bitmaps.has(wanted)) best = wanted;
      else if (displayed >= 0 && bitmaps.has(displayed)) {
        best = displayed;
        const lo = Math.min(displayed, wanted), hi = Math.max(displayed, wanted);
        for (const k of bitmaps.keys()) if (k > lo && k < hi && Math.abs(k - wanted) < Math.abs(best - wanted)) best = k;
      } else {
        let gap = 1e9;
        for (const k of bitmaps.keys()) { const d = Math.abs(k - wanted); if (d < gap) { gap = d; best = k; } }
      }
      if (best >= 0 && crop) {
        // Between two film frames the neighbour is laid over at the fractional distance, so slow scrolling glides instead of stepping.
        // Clip joins and the whip are left alone: blending across a jump would ghost her.
        let mixEntry = null, mixAlpha = 0;
        if (best === wanted && !preference_reduced) {
          const off = frame - wanted, nb = off > 0 ? wanted + 1 : wanted - 1, lo = Math.min(wanted, nb);
          const q8 = Math.round(Math.abs(off) * 8) / 8;
          if (q8 > 0 && nb >= 0 && nb <= LAST && bitmaps.has(nb) && !NO_BLEND.has(lo) && !(lo >= 861 && lo <= 875)) { mixEntry = bitmaps.get(nb); mixAlpha = q8; }
        }
        const key = best + ':' + zoom.toFixed(4) + ':' + crop.key + ':' + mixAlpha + (mixAlpha ? (frame > wanted ? '+' : '-') : '');
        if (key !== drawnKey) {
          const t = debug ? performance.now() : 0;
          let swapT = 0;
          if (best === LAST - 1) swapT = mixEntry && wanted + 1 === LAST ? mixAlpha : 0;
          else if (best === LAST) swapT = mixEntry && wanted - 1 === LAST - 1 ? 1 - mixAlpha : 1;
          paint(bitmaps.get(best), zoom, best, mixEntry, mixAlpha, swapT);
          drawnKey = key; displayed = best;
          if (debug) {
            const gap = Math.abs(best - wanted);
            if (stats.log) stats.log.push([Math.round(now), wanted, best, bitmaps.size, decoding.size, blobs.filter(Boolean).length]);
            stats.draws++; stats.drawMs += performance.now() - t; stats.gapSum += gap; stats.maxGap = Math.max(stats.maxGap, gap); if (gap > stride) stats.misses++;
          }
        }
      }
      const frameMatches = displayed >= 0 && Math.abs(displayed - wanted) <= 14;
      write('--cta-frame', frameMatches ? '1' : '0');
      const actionProgress = { hero, mid, court: court * courtOut, arb: arb * arbOut, prop: prop * propOut, bank: bank * bankOut,
        corp: corp * corpOut, fam: fam * famOut, firm: firm * firmOut, mis };
      for (const [name, actions] of sceneActions) {
        const interactive = frameMatches && actionProgress[name] > .68;
        if (actions.inert === interactive) actions.inert = !interactive;
      }
      if (Math.abs(target - current) > .00015) schedule(); else lastTick = 0;
    }

    function switchSet() {
      generation++;
      set = setFor();
      for (const entry of bitmaps.values()) entry.bitmap.close();
      blobs = []; fetching = new Set(); failed = new Set(); attempts = new Map(); bitmaps = new Map(); decoding = new Map();
      displayed = -1; crop = null;
      measure();
      pump();
    }

    let resizeTimer = 0;
    const onResize = () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => setFor() !== set ? switchSet() : measure(), 120); };
    measure();
    pump();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    narrow.addEventListener('change', onResize);
    return () => {
      disposed = true;
      generation++;
      cancelAnimationFrame(work);
      clearTimeout(resizeTimer);
      for (const entry of bitmaps.values()) entry.bitmap.close();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      narrow.removeEventListener('change', onResize);
    };
  }, [checked, reduced]);

  const showGate = checked && (phase === 'gate' || phase === 'leaving');
  const landed = phase === 'film';

  return (
    <div className="cine">
      <link rel="stylesheet" href="/cinematic/cinematic.css" />
      {/* No preload tag: the engine starts fetching on mount, behind the disclaimer, which is earlier than the film is ever shown. */}
      {showGate && <Gate onAgree={agree} leaving={phase === 'leaving'} />}
      <main className={styles.page} inert={!ok}>
        {reduced ? (
          <>
            <section className={styles.still} aria-label="Lexora introduction">
              <Still index={0} />
              <header className={styles.header}>
                <a href={cinematicHome} aria-label="Lexora home"><img className={styles.headLogo} src="/media/logo.png" alt="Lexora Advocates & Consultants" /></a>
                <LandingNavigation active={cinematicHome} />
                <a className={styles.pill} href="/contact">Speak with us</a>
              </header>
              <div className={styles.stillCopy}><HeroCopy /></div>
            </section>
            <section className={styles.still} aria-label="Litigation">
              <Still index={COURT_STILL} />
              <div className={styles.stillCopy}><CourtCopy /></div>
            </section>
            <section className={styles.still} aria-label="Arbitration">
              <Still index={452} />
              <div className={styles.stillCopy}><ArbCopy /></div>
            </section>
            <section className={styles.still} aria-label="Property">
              <Still index={628} />
              <div className={styles.stillCopy}><PropCopy /></div>
            </section>
            <section className={styles.still} aria-label="Banking, finance and recovery">
              <Still index={748} />
              <div className={styles.stillCopy}><BankCopy /></div>
            </section>
            <section className={styles.still} aria-label="Corporate and MSME advisory">
              <Still index={868} />
              <div className={styles.stillCopy}><CorpCopy /></div>
            </section>
            <section className={styles.still} aria-label="Family law">
              <Still index={1026} />
              <div className={styles.stillCopy}><FamCopy /></div>
            </section>
            <section className={styles.still} aria-label="The firm">
              <Still index={1195} />
              <div className={styles.stillCopy}><FirmCopy /></div>
            </section>
            <section className={styles.still} aria-label="Mission and vision">
              <Still index={LAST} />
              <div className={styles.stillCopy}><MisCopy /></div>
            </section>
          </>
        ) : (
          <section ref={section} className={styles.timeline} aria-label="Lexora cinematic walkthrough">
            <div ref={screen} className={styles.screen} data-phase={phase} data-hero="on" data-court="off" data-mid="off" data-arb="off" data-prop="off" data-bank="off" data-corp="off" data-fam="off" data-firm="off" data-mis="off">
              <canvas ref={canvas} className={styles.film} aria-hidden="true" />
              <div className={styles.glow} aria-hidden="true" />
              <div className={styles.grain} aria-hidden="true" />
              <header className={styles.header} inert={phase !== "travel" && phase !== "film"}>
                <a href={cinematicHome} aria-label="Lexora home"><img ref={headLogo} className={styles.headLogo} data-landed={landed} src="/media/logo.png" alt="Lexora Advocates & Consultants" /></a>
                <LandingNavigation active={cinematicHome} />
                <a className={styles.pill} href="/contact">Speak with us</a>
              </header>
              <article className={styles.hero} data-cta-scene="hero"><HeroCopy /></article>
              <article className={styles.mid} data-cta-scene="mid"><MidCopy /></article>
              <article className={styles.court} data-cta-scene="court"><CourtCopy /></article>
              <article className={styles.arb} data-cta-scene="arb"><ArbCopy /></article>
              <article className={styles.prop} data-cta-scene="prop"><PropCopy /></article>
              <article className={styles.bank} data-cta-scene="bank"><BankCopy /></article>
              <article className={styles.corp} data-cta-scene="corp"><CorpCopy /></article>
              <article className={styles.fam} data-cta-scene="fam"><FamCopy /></article>
              <article className={styles.firm} data-cta-scene="firm"><FirmCopy /></article>
              <article className={styles.mis} data-cta-scene="mis"><MisCopy /></article>
              <div className={styles.loading} data-ready={ready && held} data-loaded={ready} data-landed={landed} aria-hidden="true">
                <i className={styles.veil} />
                <i className={styles.aura} />
                <span ref={loadLogo} className={styles.loadLogo}>
                  <img className={styles.logoBase} src="/media/logo.png" alt="" />
                  <img className={styles.logoShine} src="/media/logo.png" alt="" />
                </span>
                <i className={styles.bar} style={{ '--p': progress / 100 }} />
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

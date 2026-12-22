'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './Walkthrough.module.css';
import '../public/cinematic/cinematic.css';
import { DIS_TITLE, DIS_BODY, DIS_ACK } from './disclaimerText';
import LandingNavigation, { cinematicHome } from './LandingNavigation';
import { missionCrop, gradeMissionOutgoing } from './missionTransition';
import { advance, pickFrame, createDip, createCopyFade, nearestTo, handoff, detail, LEAP } from './filmPlayback';
import { canPlayFilm, openFilm } from './filmVideo';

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
const SOURCE_LAST = 1387;
const BANK_EXIT_FRAME = 868;
const CORPORATE_RESUME_FRAME = 934;
// The clip that starts at source frame 1027 first repeats a stretch of walk already seen: 1041 is the frame that follows on from 1026.
// The player counts in film frames, with the repeat left out. File names, grades and scene marks use source frames.
const REPEAT_FROM = 1027, REPEAT_COUNT = 14;
const LAST = SOURCE_LAST - REPEAT_COUNT;
const sourceFrame = (index) => index < REPEAT_FROM ? index : index + REPEAT_COUNT;
// Frames after a clip join, moved onto the last frame before it by scripts/repair-film-joins.py, and the frame shared with the final scene.
const JOIN_REPAIRS = [[288, 317], [509, 538], [1041, 1056], [1196, 1255], [SOURCE_LAST, SOURCE_LAST]];
const COURT_STILL = 287;
// Source frame sizes of the two sets.
const SOURCE = { desktop: [1920, 1080], mobile: [1600, 900], portrait: [896, 1512] };
// Scroll progress to film frame. Slow on the step down, quick on the walk,
// slow again at the doors and the courtroom reveal, then a short hold on her final turn. The walk after the doors gets the longest scroll so each step reads.
// Up to frame 287 this is the old map with its scroll positions scaled by OLD_H / NEW_H, so the opening feels exactly as before.
// After it, each new scene gets its own run of scroll: the walk to the side door, Arbitration, Property.
const OLD_H = 560, NEW_H = 2555;
const K = NEW_H / OLD_H;
const PACE = [[0, 0], [.28 / K, 66], [.58 / K, 168], [(.66 * OLD_H + 35) / NEW_H, 186], [.88 / K, 241], [.95 / K, 287],
  [737 / NEW_H, 395], [929 / NEW_H, 508], [1133 / NEW_H, 628],
  // Banking and Corporate: the scroll spent on each frame follows how fast the camera is actually moving, so the walk reads at an even pace
  // instead of easing in and out at the start and end of each clip.
  [1139.8 / NEW_H, 634], [1146.5 / NEW_H, 640], [1153.4 / NEW_H, 646], [1161.9 / NEW_H, 652], [1173.2 / NEW_H, 658], [1186.7 / NEW_H, 664],
  [1201.5 / NEW_H, 670], [1216.4 / NEW_H, 676], [1231 / NEW_H, 682], [1247.1 / NEW_H, 688], [1264 / NEW_H, 694], [1275.1 / NEW_H, 700],
  [1281.9 / NEW_H, 706], [1289.8 / NEW_H, 712], [1302 / NEW_H, 718], [1309.3 / NEW_H, 724], [1316.1 / NEW_H, 730], [1322.9 / NEW_H, 736],
  [1329.6 / NEW_H, 742], [1336.4 / NEW_H, 748], [1343.2 / NEW_H, 754], [1350 / NEW_H, 760], [1356.7 / NEW_H, 766], [1363.6 / NEW_H, 772],
  [1371.2 / NEW_H, 778], [1379.7 / NEW_H, 784], [1389.6 / NEW_H, 790], [1402.2 / NEW_H, 796], [1417.2 / NEW_H, 802], [1434.1 / NEW_H, 808],
  [1451 / NEW_H, 814], [1467.9 / NEW_H, 820], [1484.9 / NEW_H, 826], [1499.6 / NEW_H, 832], [1507.1 / NEW_H, 838], [1513.9 / NEW_H, 844],
  [1520.7 / NEW_H, 850], [1527.5 / NEW_H, 856], [1534.2 / NEW_H, 862], [1541 / NEW_H, 868],
  // Family law (office door, through to its room) and The firm (door out of Family law into the partners' chamber), paced by camera speed like Banking and Corporate.
  [1551.2 / NEW_H, 874], [1560.9 / NEW_H, 880], [1571.1 / NEW_H, 886], [1581.9 / NEW_H, 892], [1592.3 / NEW_H, 898], [1602.7 / NEW_H, 904], [1612.9 / NEW_H, 910], [1623 / NEW_H, 916], [1633.1 / NEW_H, 922], [1643.2 / NEW_H, 928], [1653.2 / NEW_H, 934], [1662.9 / NEW_H, 940], [1673 / NEW_H, 946], [1683.4 / NEW_H, 952], [1694.3 / NEW_H, 958], [1706.1 / NEW_H, 964], [1718.3 / NEW_H, 970], [1730.9 / NEW_H, 976], [1743.4 / NEW_H, 982], [1755.6 / NEW_H, 988], [1768.7 / NEW_H, 994], [1782.6 / NEW_H, 1000], [1795.3 / NEW_H, 1006], [1805.6 / NEW_H, 1012], [1813.7 / NEW_H, 1018], [1821.6 / NEW_H, 1024], [1826.6 / NEW_H, 1028], [1833.1 / NEW_H, 1034], [1840.1 / NEW_H, 1040], [1847.6 / NEW_H, 1046], [1855.5 / NEW_H, 1052], [1863.9 / NEW_H, 1058], [1872.9 / NEW_H, 1064], [1882.5 / NEW_H, 1070], [1892.8 / NEW_H, 1076], [1904.1 / NEW_H, 1082], [1917.3 / NEW_H, 1088], [1932.7 / NEW_H, 1094], [1950.9 / NEW_H, 1100], [1971.6 / NEW_H, 1106], [1992.9 / NEW_H, 1112], [2009 / NEW_H, 1118], [2021.3 / NEW_H, 1124], [2032.3 / NEW_H, 1130], [2043.7 / NEW_H, 1136], [2055 / NEW_H, 1142], [2064.9 / NEW_H, 1148], [2072.7 / NEW_H, 1154], [2079 / NEW_H, 1160], [2084.8 / NEW_H, 1166], [2090.4 / NEW_H, 1172], [2095.6 / NEW_H, 1178], [2098 / NEW_H, 1181],
  // The Mission and vision walk (chamber door into the rotunda), paced by picture change so the door pass keeps an even speed.
  [2112.1 / NEW_H, 1187], [2125.93 / NEW_H, 1193], [2140.03 / NEW_H, 1199], [2154.69 / NEW_H, 1205], [2169.49 / NEW_H, 1211], [2183.73 / NEW_H, 1217], [2197.69 / NEW_H, 1223], [2211.94 / NEW_H, 1229], [2227.57 / NEW_H, 1235], [2243.91 / NEW_H, 1241], [2260.25 / NEW_H, 1247], [2276.3 / NEW_H, 1253], [2291.1 / NEW_H, 1259], [2305.63 / NEW_H, 1265], [2320.01 / NEW_H, 1271], [2334.53 / NEW_H, 1277], [2348.91 / NEW_H, 1283], [2363.15 / NEW_H, 1289], [2378.23 / NEW_H, 1295], [2394.43 / NEW_H, 1301], [2411.18 / NEW_H, 1307], [2428.78 / NEW_H, 1313], [2445.11 / NEW_H, 1319], [2460.05 / NEW_H, 1325], [2474.02 / NEW_H, 1331], [2486.58 / NEW_H, 1337], [2498.03 / NEW_H, 1343], [2509.34 / NEW_H, 1349], [2520.79 / NEW_H, 1355], [2532.24 / NEW_H, 1361], [2543.55 / NEW_H, 1367], [1, LAST]];
// Copy blocks and the source frame from which each one belongs to the room on screen.
const SCENES = [
  ['hero', 0], ['mid', 76], ['court', 240], ['arb', 416], ['prop', 572],
  ['bank', 700], ['corp', 835], ['fam', 974], ['firm', 1145], ['mis', 1326],
];
// Door-light moments: the courtroom doors, the side door out of the courtroom, the bloom between Arbitration and Property.
const DOORS = [168, 387];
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
  index = sourceFrame(index);
  if (index >= 1383) return "rgb(255 255 255)";
  if (index < 500) return SHADE_FILL;
  if (index >= BANK_EXIT_FRAME && index <= CORPORATE_RESUME_FRAME) {
    const amount = easeStep(BANK_EXIT_FRAME, CORPORATE_RESUME_FRAME, index);
    const value = Math.round(135 + 37 * amount);
    return `rgb(${value} ${value} ${value})`;
  }
  const t = Math.min(MUL.length - 1, (index - 500) / 4), i0 = Math.floor(t), i1 = Math.min(MUL.length - 1, i0 + 1);
  const mul = MUL[i0] + (MUL[i1] - MUL[i0]) * (t - i0);
  const recover = easeStep(540, 553, index) * (1 - easeStep(575, 586, index));
  const graded = Math.max(mul, .66 * recover);
  const v = 255 * graded;
  const dip = easeStep(515, 545, index), back = easeStep(585, 620, index);
  const warm = .35 * dip * (1 - back);
  // Through the bloom the multiply is also tinted amber, so the white haze reads as warm light and not grey.
  return `rgb(${Math.round(v)} ${Math.round(v * (1 - .1 * warm))} ${Math.round(v * (1 - .26 * warm))})`;
};
// Intro timing, in ms, counted from "I agree".
const GATE_OUT = 650;
const LOGO_HOLD = 1700;
const TRAVEL = 1150;

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
// The opening keeps its straight segments exactly as before. From the courtroom reveal on, the map is a monotone cubic through the same points,
// so the film's speed changes gradually where one stretch of scroll meets the next instead of in steps, and it settles to a stop at the end.
const SMOOTH_FROM = 1;
const TANGENT = PACE.map((k, i) => {
  if (i < SMOOTH_FROM) return 0;
  const n = PACE.length;
  const sec = (a, b) => (PACE[b][1] - PACE[a][1]) / (PACE[b][0] - PACE[a][0]);
  if (i === n - 1) return sec(i - 1, i);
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
const sourceUrl = (set, index) => {
  const name = String(index + 1).padStart(4, '0') + '.webp';
  if (JOIN_REPAIRS.some(([from, to]) => index >= from && index <= to)) return '/cinematic/join-repair/' + set + '/' + name + '?v=1';
  if (index >= 1383 || (set === 'portrait' && index >= 1374)) return '/cinematic/mission-handoff/' + set + '/' + name + '?v=2';
  if (index >= 858 && index <= 945) return '/cinematic/bank-continuity-v3/' + set + '/' + name + '?v=3';
  if (set === 'portrait') return '/cinematic/motion-portrait/' + name + '?v=2';
  const patched = (index >= 548 && index <= 580) || (index >= 1188 && index <= 1195);
  return (patched ? '/cinematic/motion-polish/' : '/cinematic/film20/') + set + '/' + name + (patched ? '?v=2' : '');
};
const url = (set, index) => sourceUrl(set, sourceFrame(index));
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
        <img className="glogo" src="/cinematic/web/logo.webp" alt="Lexora Advocates and Consultants" />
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
function Words({ text }) {
  return text;
}
function Line({ children }) {
  return children;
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
    <SceneActions primary={["/firm#firm-approach", "Discover our approach"]} />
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
      <source media="(max-width: 767px) and (max-aspect-ratio: 4/5)" srcSet={sourceUrl('portrait', index)} />
      <source media="(max-width: 767px)" srcSet={sourceUrl('mobile', index)} />
      <img src={sourceUrl('desktop', index)} alt="" style={{ filter: `brightness(${SHADE})` }} />
    </picture>
  );
}

// video: play the phone film from video pieces instead of pictures (the /film-test page).
export default function Walkthrough({ video = false }) {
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
    // Keep the deployed session acknowledgement behaviour.
    try { if (sessionStorage.getItem("lx_ok") === "1") { setPhase("film"); setHeld(true); } } catch {}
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
  }

  useEffect(() => {
    if (phase !== 'leaving') return;
    const timer = setTimeout(() => setPhase('intro'), GATE_OUT);
    return () => clearTimeout(timer);
  }, [phase]);
  useEffect(() => {
    if (phase !== 'intro') return;
    const timer = setTimeout(() => setHeld(true), LOGO_HOLD);
    return () => clearTimeout(timer);
  }, [phase]);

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
  useEffect(() => {
    if (reduced && (phase === 'leaving' || phase === 'intro' || phase === 'travel')) setPhase('film');
  }, [phase, reduced]);

  // The film engine. It starts as soon as the page mounts, so the opening frames load while the disclaimer is being read.
  useEffect(() => {
    if (!checked || reduced) return;
    const track = section.current;
    const surface = canvas.current;
    const stage = screen.current;
    const context = surface.getContext('2d', { alpha: false });
    if (!context || typeof createImageBitmap !== 'function') { setReduced(true); return; }

    const narrow = matchMedia('(max-width: 767px)');
    const connection = navigator.connection || {};
    // On Save-Data or a 2G link, fetch every other frame. The film still plays, at 12 fps instead of 24.
    const stride = connection.saveData || /2g/.test(connection.effectiveType || '') ? 2 : 1;
    const debug = /[?&]debug\b/.test(location.search);
    const stats = { draws: 0, drawMs: 0, misses: 0, gapSum: 0, maxGap: 0 };
    if (debug) { window.__lx = stats; stats.state = () => ({ blobs: blobs.map((b, i) => b ? i : -1).filter((i) => i >= 0), failed: [...failed], fetching: [...fetching], started }); }

    let set = setFor();
    const openVideo = () => video && set === 'portrait' && canPlayFilm() ? openFilm('portrait', LAST + 1) : null;
    let film = openVideo();
    let blobs = [], fetching = new Set(), failed = new Set(), attempts = new Map();
    let bitmaps = new Map(), decoding = new Map();
    let requests = new Map();
    let engaged = scrollY > 0, full = null, sharpness = 1, restTimer = 0;
    let disposed = false, work = 0, lastTick = 0, generation = 0;
    // goal: the film frame the scroll asks for. head: where playback is. displayed: the frame on screen. All in film frames.
    let goal = 0, head = 0, wanted = 0, direction = 1, displayed = -1;
    let scrolledAt = 0, lastChange = 0, leapSince = 0, pastEnd = false;
    let crop = null, size = [0, 0], dest = [0, 0, 0, 0], budget = 40;
    let trackTop = 0, trackSpan = 1, drawnKey = '', started = false;
    const dip = createDip();
    const copy = createCopyFade(SCENES.length);
    copy.set(0);
    const articles = SCENES.map(([name]) => stage.querySelector('[data-cta-scene="' + name + '"]'));
    // On phones a smaller stretch of film is kept ready, in memory and on the network.
    const ahead = () => narrow.matches ? 80 : 130;
    const hasFailed = (index) => failed.has(index) && (attempts.get(index) || 0) >= 3;
    // The last frame that can be shown, normally LAST.
    const terminal = () => { let k = LAST; while (k > 0 && hasFailed(k)) k--; return k; };
    // Frames between the picture and the scroll position, counting on into the final scene.
    const behind = () => Math.abs(destination() - displayed) + (pastEnd ? handoff.final?.remaining() ?? 0 : 0);
    // Smooth-scrolling keys and the scrollbar take a moment to arrive: change the picture once, when they have.
    const landed = (now) => now - scrolledAt > 90 || now - leapSince > 700;
    const destination = () => pastEnd || handoff.owner === 'final' ? terminal() : goal;
    const written = {}, shown = [], corrupt = new Set();

    const pending = () => requests.size;
    const wants = (index) => index % stride === 0 || index === LAST;
    const schedule = () => { if (!disposed && !work) work = requestAnimationFrame(tick); };
    const write = (name, value) => { if (written[name] !== value) { written[name] = value; stage.style.setProperty(name, value); } };
    const flag = (name, value) => { if (stage.dataset[name] !== value) stage.dataset[name] = value; };

    // Compressed frames, in the order they are needed. When the film has ground to cover, every 8th frame on the way comes first,
    // so on a slow link it keeps moving in small even steps. The gaps are filled in as playback closes on its destination.
    function nextToFetch() {
      if (!started) for (let i = 0; i < 8; i++) { const k = i * stride; if (k <= LAST && !blobs[k] && !fetching.has(k) && !failed.has(k)) return k; }
      // Nothing here may reach further than the cache keeps (see reach in tick), or frames would be fetched, dropped and fetched again.
      const missing = (k) => k >= 0 && k <= LAST && wants(k) && !blobs[k] && !fetching.has(k) && !failed.has(k);
      const end = Math.round(destination()), at = wanted, way = end === at ? direction : Math.sign(end - at), distance = Math.abs(end - at);
      if (dip.busy) for (let d = 0; d <= 8; d++) { if (missing(end + d)) return end + d; if (missing(end - d)) return end - d; }
      // Every nth frame from the playhead outwards, on the multiples of n so that earlier downloads are reused.
      const sweep = (step, from, to, toward) => {
        for (let k = toward > 0 ? Math.ceil((at + from) / step) * step : Math.floor((at - from) / step) * step; Math.abs(k - at) <= to; k += step * toward) if (missing(k)) return k;
        return -1;
      };
      if (missing(at)) return at;
      // Until the visitor moves, only the opening is fetched. Many never scroll, and the rest would be wasted on them.
      const plan = !engaged ? [[1, 0, 24, way], [8, 0, 96, way]] : distance > 48
        ? [[8, 0, Math.min(distance, 240), way], [4, 0, Math.min(distance, 160), way], [1, 0, 24, way]]
        : [[1, 0, 24, way], [8, 0, 240, way], [1, 0, 10, -way], [8, 0, 96, -way], [1, 0, ahead(), way], [1, 0, 30, -way]];
      for (const [step, from, to, toward] of plan) { const k = sweep(step, from, to, toward); if (k >= 0) return k; }
      if (Math.abs(end - at) <= 240 && missing(LAST) && LAST - at < 240) return LAST;
      return -1;
    }
    function begin() { started = true; setReady(true); }
    function pump() {
      if (started && handoff.owner === 'final' && scrollY > trackTop + trackSpan + innerHeight * 3) return;
      // The first frame travels alone so it lands as early as possible; then several lanes in parallel.
      const lanes = started ? 6 : blobs[0] || (attempts.get(0) || 0) >= 3 ? 4 : 1;
      while (!disposed && pending() < lanes) {
        const index = nextToFetch();
        if (index < 0) return;
        const mine = generation;
        const request = new AbortController();
        requests.set(index, request);
        const group = film ? film.piece(index) : [index];
        for (const k of group) fetching.add(k);
        const options = { priority: index < 8 || Math.abs(index - wanted) < 24 || Math.abs(index - destination()) < 8 ? 'high' : 'low', credentials: 'same-origin', signal: request.signal };
        (film ? film.load(index, options) : fetch(url(set, index), options)
          .then((response) => { if (!response.ok) throw new Error(response.status); return response.blob(); })
          .then((blob) => [blob]))
          .then((parts) => { if (mine === generation) group.forEach((k, i) => { blobs[k] = parts[i]; }); })
          .catch((error) => {
            if (mine !== generation || error.name === 'AbortError') return;
            if (debug) console.warn('frame', index, String(error));
            // Retry a failed frame twice with a short backoff before giving up on it. One the server does not have is given up at once.
            const gone = /^4(04|10)$/.test(error.message);
            if (gone) corrupt.add(index);
            const tries = gone ? 3 : (attempts.get(index) || 0) + 1;
            if (film && (tries >= 3 || error.message === 'unsupported')) { dropVideo(); return; }
            attempts.set(index, tries);
            failed.add(index);
            if (tries < 3) setTimeout(() => { if (mine === generation) { failed.delete(index); pump(); } }, 700 * tries);
          })
          .finally(() => {
            if (mine !== generation) return;
            for (const k of group) fetching.delete(k);
            requests.delete(index);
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
    // sharp: at full size even on a slow screen, for a picture that has come to rest.
    function decode(index, sharp = false, urgent = false) {
      const scale = sharp ? 1 : detail.scale(true);
      if ((bitmaps.has(index) && !(sharp && bitmaps.get(index).scale < 1)) || decoding.has(index) || !blobs[index] || !crop) return;
      const mine = generation, c = crop, [bw, bh] = size;
      const area = { x: Math.round(c.x), y: Math.round(c.y), w: Math.round(c.w), h: Math.round(c.h) }, width = Math.round(bw * scale), height = Math.round(bh * scale);
      const job = (film ? film.bitmap(blobs[index], area, width, height, urgent)
        : createImageBitmap(blobs[index], area.x, area.y, area.w, area.h, { resizeWidth: width, resizeHeight: height, resizeQuality: scale < 1 ? 'medium' : 'high' })
          .catch(() => createImageBitmap(blobs[index]).then((full) => ({ full }))))
        .then((result) => {
          const full = result && result.full;
          const bitmap = full || result;
          const rect = full ? { x: 0, y: 0, w: SOURCE[set][0], h: SOURCE[set][1] } : c;
          if (disposed || mine !== generation || c !== crop) { bitmap.close(); return; }
          bitmaps.get(index)?.bitmap.close();
          bitmaps.set(index, { bitmap, rect, scale: full ? 1 : scale });
          if (sharp) drawnKey = '';
          if (index === 0 && displayed < 0) drawnKey = '';
        })
        .catch((error) => {
          if (disposed || mine !== generation || c !== crop) return;
          if (debug) console.warn('frame decode', index, String(error));
          if (film) { dropVideo(); return; }
          // A corrupt image will not get better: never ask for it again, and let playback step over it.
          attempts.set(index, 3);
          corrupt.add(index);
          failed.add(index);
          blobs[index] = undefined;
        })
        .finally(() => { if (decoding.get(index) === job) decoding.delete(index); schedule(); });
      decoding.set(index, job);
    }
    function decodeAround() {
      // One pass through a video piece gives up to 8 frames, so ask for whole pieces at a time.
      const lanes = film ? 16 : narrow.matches ? 4 : 6;
      const end = Math.round(destination()), distance = Math.abs(end - wanted);
      const way = distance ? Math.sign(end - wanted) : direction;
      const line = [];
      if (dip.busy) for (let d = 0; d <= 4; d++) line.push(end + d * way, end - d * way);
      // Racing through video: only the first frame of each piece, by far the quickest to reach, counted from the picture on screen so
      // that the next one is never beyond how far the playhead may run ahead of it.
      const racing = film && distance > 24;
      if (racing) for (let from = displayed < 0 ? wanted : displayed, k = way > 0 ? Math.floor(from / 8) * 8 + 8 : Math.ceil(from / 8) * 8 - 8, n = 0; n < 12 && (end - k) * way >= 0; k += 8 * way, n++) line.push(k);
      // Once the scroll has come to rest, the stretch it will slow down over is prepared while the film is still on its way there.
      if (racing && performance.now() - scrolledAt > 80) for (let d = 24; d >= 0; d--) line.push(end - d * way);
      line.push(wanted);
      // Racing to catch up shows about every sixth frame, so decode every fourth and spend the time further ahead.
      if (!film && distance > 40) for (let k = way > 0 ? Math.ceil((wanted + 1) / 4) * 4 : Math.floor((wanted - 1) / 4) * 4, n = 0; n < 12 && (end - k) * way >= 0; k += 4 * way, n++) line.push(k);
      const front = racing ? 0 : Math.min(Math.round(budget * .6), budget - 6), back = Math.min(8, budget - front - 2);
      for (let d = 1; d <= front; d++) { line.push(wanted + d * way); if (d <= back) line.push(wanted - d * way); }
      // The last frames settle onto LAST, so it has to be there with them.
      if (LAST - wanted < 24) line.splice(1, 0, LAST);
      const keep = new Set([displayed]);
      for (const k of line) {
        if (k < 0 || k > LAST) continue;
        if (keep.size < budget) keep.add(k); else break;
        if (decoding.size < (racing ? lanes * 2 : lanes)) decode(k, false, racing && k % 8 === 0);
      }
      if (bitmaps.size > budget) for (const k of [...bitmaps.keys()]) if (!keep.has(k)) { bitmaps.get(k).bitmap.close(); bitmaps.delete(k); }
    }

    let joinCanvas = null, joinKey = '';
    function paint(entry, zoom, index) {
      const { bitmap, rect } = entry;
      // The part of the crop we want this frame (the opening push zooms in a little, anchored high so heads stay in).
      const handoffCrop = missionCrop(sourceFrame(index), set, crop, SOURCE[set]);
      const w = handoffCrop?.w ?? crop.w / zoom, h = handoffCrop?.h ?? crop.h / zoom;
      const x = handoffCrop?.x ?? crop.x + (crop.w - w) / 2, y = handoffCrop?.y ?? crop.y + (crop.h - h) * .4;
      const sx = bitmap.width / rect.w, sy = bitmap.height / rect.h;
      const [dx, dy, dw, dh] = dest;
      if (dx > 0) { context.fillStyle = '#080706'; context.fillRect(0, 0, surface.width, surface.height); }
      context.drawImage(bitmap, (x - rect.x) * sx, (y - rect.y) * sy, w * sx, h * sy, dx, dy, dw, dh);
      if (SHADE < 1) {
        context.globalCompositeOperation = 'multiply';
        context.fillStyle = shadeFill(index);
        context.fillRect(dx, dy, dw, dh);
        context.globalCompositeOperation = 'source-over';
      }
      gradeMissionOutgoing(context, sourceFrame(index), dest);
      // Finish with a short matched-frame blend after the camera has been aligned.
      // Keep it to three frames so the walk continues and no second silhouette lingers.
      const endpoint = index >= LAST - 3 && index < LAST ? bitmaps.get(LAST) : null;
      if (endpoint) {
        if (!joinCanvas) joinCanvas = document.createElement('canvas');
        const key = crop.key + ':' + generation + ':' + surface.width;
        if (joinKey !== key) {
          joinCanvas.width = surface.width; joinCanvas.height = surface.height;
          const joinContext = joinCanvas.getContext('2d', { alpha: false });
          joinContext.fillStyle = '#080706';
          joinContext.fillRect(0, 0, joinCanvas.width, joinCanvas.height);
          joinContext.imageSmoothingQuality = 'high';
          const target = endpoint.bitmap, rect = endpoint.rect;
          const scaleX = target.width / rect.w, scaleY = target.height / rect.h;
          joinContext.drawImage(target, (crop.x - rect.x) * scaleX, (crop.y - rect.y) * scaleY, crop.w * scaleX, crop.h * scaleY, dx, dy, dw, dh);
          joinKey = key;
        }
        context.globalAlpha = [0.15, 0.35, 0.65][index - (LAST - 3)];
        context.drawImage(joinCanvas, 0, 0);
        context.globalAlpha = 1;
      } else if (joinCanvas) {
        joinCanvas = null; joinKey = '';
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
        const old = document.createElement('canvas');
        old.width = surface.width; old.height = surface.height;
        if (displayed >= 0) old.getContext('2d').drawImage(surface, 0, 0);
        surface.width = width; surface.height = height; sharpness = 1;
        if (displayed >= 0) context.drawImage(old, 0, 0, width, height);
        context.imageSmoothingEnabled = true;
        context.imageSmoothingQuality = 'high';
        const dw = pillar ? Math.round(height * next.w / next.h) : width;
        dest = [Math.round((width - dw) / 2), 0, dw, height];
        full = { width, height, dest };
        size = [Math.min(dw, Math.round(next.w)), Math.min(height, Math.round(next.h))];
        crop = { ...next, key };
        // A frame budget of about 300 MB decoded on desktop and 140 MB on phones.
        budget = Math.max(24, Math.min(110, Math.floor((narrow.matches ? 140e6 : 300e6) / (size[0] * size[1] * 4))));
        for (const entry of bitmaps.values()) entry.bitmap.close();
        bitmaps.clear(); decoding.clear(); drawnKey = '';
      }
      const box = track.getBoundingClientRect();
      trackTop = box.top + scrollY;
      // The section is eight screens longer than the film, so this stage stays put behind the final scene (see .timeline).
      trackSpan = Math.max(1, track.offsetHeight - stage.offsetHeight * 9);
      onScroll();
    }
    function onScroll() {
      const past = scrollY - trackTop - trackSpan;
      pastEnd = past >= 0;
      goal = frameAt(clamp01(1 + past / trackSpan));
      scrolledAt = performance.now();
      // Drop downloads that are neither on the way nor near either end of it. The margin covers everything nextToFetch asks for in
      // either direction; a tighter one would cancel and re-request the same frame on every scroll event.
      const end = destination(), low = Math.min(head, end) - 260, high = Math.max(head, end) + 260;
      if (started && !dip.busy) for (const [index, request] of requests) if (index >= 8 && (index < low || index > high)) request.abort();
      schedule();
    }

    // Changing the canvas size clears it, so this is only called right before a paint.
    function setSharpness(scale) {
      if (scale === sharpness) return;
      sharpness = scale;
      surface.width = Math.round(full.width * scale); surface.height = Math.round(full.height * scale);
      dest = [Math.round(full.dest[0] * scale), 0, Math.round(full.dest[2] * scale), surface.height];
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = scale < 1 ? 'medium' : 'high';
      drawnKey = '';
    }
    function blackout() { context.fillStyle = '#080706'; context.fillRect(0, 0, surface.width, surface.height); drawnKey = ''; }

    function tick(now) {
      work = 0;
      const elapsed = lastTick ? now - lastTick : 0;
      const dt = Math.min(.05, Math.max(.001, (now - (lastTick || now - 16)) / 1000)); lastTick = now;
      if (handoff.owner === 'final') {
        // Out of sight. Keep the last frame, and stay warm only while the visitor is close enough to come back.
        lastTick = 0;
        const last = head = wanted = terminal();
        if (drawnKey === '' && crop && bitmaps.has(last)) { paint(bitmaps.get(last), 1, last); displayed = last; drawnKey = 'parked'; }
        if (scrollY > trackTop + trackSpan + innerHeight * 3) { for (const [k, entry] of bitmaps) if (k !== displayed) { entry.bitmap.close(); bitmaps.delete(k); } }
        else { direction = -1; pump(); decodeAround(); }
        return;
      }
      const end = destination();
      // A leap, or too far behind with nothing arriving: go to where the visitor is instead of playing everything between.
      if (displayed >= 0 && !dip.busy && (behind() > LEAP || (Math.abs(end - displayed) > 120 && displayed !== wanted && now - lastChange > 900))) { dip.request(); leapSince = now; }
      if (dip.state === 'wait' && dip.shade === 0 && behind() < 72) dip.cancel();
      if (dip.update(dt, dip.busy && landed(now) && nearestTo(bitmaps, end, now - leapSince) >= 0)) {
        blackout();
        head = end; displayed = -1;
        copy.set(-1);
        if (pastEnd) { displayed = terminal(); dip.settle(); handoff.give('final', true); schedule(); return; }
      } else if (displayed < 0) head = end;
      else if (dip.state !== 'down') head = advance({ head, goal: end, displayed, dt, isFailed: hasFailed });
      if (Math.abs(end - head) > .02) direction = end < head ? -1 : 1;
      wanted = Math.min(LAST, Math.max(0, Math.round(head)));

      // The opening push-in: a small zoom over the first forty frames.
      const q = Math.min(66, head) / 66 * .28;
      const push = smooth(0, .05, q) * (1 - smooth(.08, .17, q));
      const zoom = 1 + .06 * push;

      pump();
      decodeAround();

      const best = pickFrame(bitmaps, displayed, wanted);
      if (best >= 0 && crop && bitmaps.has(best)) {
        const moving = head !== end || displayed !== wanted || dip.busy || now - scrolledAt < 140;
        if (moving) detail.sample(elapsed);
        // At rest the picture is decoded once more at full size, and the canvas follows when it arrives.
        if (!moving && bitmaps.get(best).scale < 1) decode(best, true);
        else setSharpness(detail.scale(moving));
        const joinReady = best >= LAST - 3 && best < LAST && bitmaps.has(LAST);
        const key = best + ':' + zoom.toFixed(4) + ':' + crop.key + ':' + joinReady + ':' + dip.shade.toFixed(2);
        if (key !== drawnKey) {
          const t = debug ? performance.now() : 0;
          paint(bitmaps.get(best), zoom, best);
          if (dip.shade > 0) { context.fillStyle = 'rgb(8 7 6 / ' + dip.shade.toFixed(3) + ')'; context.fillRect(0, 0, surface.width, surface.height); }
          write('--film-ready', '1');
          if (best !== displayed) lastChange = now;
          drawnKey = key; displayed = best;
          if (debug) {
            const gap = Math.abs(best - wanted);
            stats.draws++; stats.drawMs += performance.now() - t; stats.gapSum += gap; stats.maxGap = Math.max(stats.maxGap, gap); if (gap > stride) stats.misses++;
          }
        }
      }
      if (displayed === wanted) lastChange = now;

      // Copy, labels and door light all follow the frame on screen, not the scroll position.
      const presented = sourceFrame(displayed >= 0 ? displayed : wanted);
      flag('frame', String(presented + 1));
      flag('requestedFrame', String(sourceFrame(wanted) + 1));
      let active = SCENES.length - 1;
      while (active > 0 && presented < SCENES[active][1]) active--;
      const racing = Math.abs(end - head) > 240;
      const fading = copy.update(dip.shade > 0 || dip.state === 'down' ? -1 : active, dt, !racing);
      showCopy();
      write('--cta-frame', displayed >= 0 ? '1' : '0');
      let glow = 0;
      for (const d of DOORS) glow = Math.max(glow, 1 - Math.abs(presented - d) / 24);
      write('--glow', Math.max(0, glow).toFixed(2));

      const reach = narrow.matches ? 250 : 340;
      for (let i = 8; i < blobs.length; i++) if (blobs[i] && Math.abs(i - wanted) > reach && Math.abs(i - end) > 24) blobs[i] = undefined;

      if (pastEnd && !dip.busy && atEnd() && (!handoff.final || handoff.final.atStart())) { copy.set(SCENES.length - 1); showCopy(); handoff.give('final'); return; }
      if (pastEnd) handoff.final?.wake();
      if (head !== end || fading || dip.busy || (displayed !== wanted && !hasFailed(wanted))) schedule();
      else {
        lastTick = 0;
        if (sharpness < 1) { clearTimeout(restTimer); restTimer = setTimeout(schedule, 160); }
      }
    }
    function showCopy() {
      for (let i = 0; i < SCENES.length; i++) {
        const v = copy.values[i], article = articles[i], text = v.toFixed(3);
        if (shown[i] === text || !article) continue;
        const arriving = shown[i] === undefined || Number(shown[i]) < v;
        shown[i] = text;
        flag(SCENES[i][0], v > 0 ? 'on' : 'off');
        article.style.setProperty('--copy-v', text);
        article.style.setProperty('--copy-shift', ((1 - v) * (arriving ? 12 : -8)).toFixed(1) + 'px');
        article.inert = v < .6;
        article.setAttribute('aria-hidden', v > 0 ? 'false' : 'true');
      }
    }
    const atEnd = () => displayed === terminal() && drawnKey !== '';
    handoff.owner = 'walk';
    handoff.walkthrough = {
      atEnd,
      remaining: () => LAST - goal,
      take(dark) {
        // Back from the final scene. After a leap the screen is dark and playback resumes wherever the scroll now is.
        stage.inert = false;
        if (dark) { blackout(); displayed = -1; copy.set(-1); showCopy(); dip.arrive(); leapSince = performance.now(); }
        else head = wanted = displayed;
        lastTick = 0;
        schedule();
      },
      wake() { if (handoff.owner === 'final') stage.inert = true; schedule(); },
    };
    // Frames given up on while the connection was down are worth another try once it is back.
    const onOnline = () => { for (const k of [...failed]) if (!corrupt.has(k)) { failed.delete(k); attempts.delete(k); } schedule(); };

    // The video could not be loaded or decoded: carry on with the pictures from the same place.
    function dropVideo() { video = false; switchSet(); }
    function switchSet() {
      generation++;
      for (const request of requests.values()) request.abort();
      requests = new Map();
      film?.close();
      set = setFor();
      film = openVideo();
      stage.dataset.source = film ? 'video' : 'pictures';
      for (const entry of bitmaps.values()) entry.bitmap.close();
      corrupt.clear();
      blobs = []; fetching = new Set(); failed = new Set(); attempts = new Map(); bitmaps = new Map(); decoding = new Map();
      crop = null;
      measure();
      pump();
    }

    let resizeTimer = 0;
    const onResize = () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => setFor() !== set ? switchSet() : measure(), 120); };
    stage.dataset.source = film ? 'video' : 'pictures';
    measure();
    head = destination();
    pump();
    const onUserScroll = () => { engaged = true; onScroll(); };
    window.addEventListener('scroll', onUserScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('online', onOnline);
    narrow.addEventListener('change', onResize);
    return () => {
      disposed = true;
      generation++;
      for (const request of requests.values()) request.abort();
      film?.close();
      cancelAnimationFrame(work);
      clearTimeout(resizeTimer);
      for (const entry of bitmaps.values()) entry.bitmap.close();
      clearTimeout(restTimer);
      window.removeEventListener('scroll', onUserScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('online', onOnline);
      stage.inert = false;
      handoff.walkthrough = null;
      handoff.final?.wake();
      narrow.removeEventListener('change', onResize);
    };
  }, [checked, reduced]);

  const showGate = checked && (phase === 'gate' || phase === 'leaving');
  const landed = phase === 'film';

  return (
    <div className="cine">
      {/* No preload tag: the engine starts fetching on mount, behind the disclaimer, which is earlier than the film is ever shown. */}
      {showGate && <Gate onAgree={agree} leaving={phase === 'leaving'} />}
      <main className={styles.page} inert={!ok}>
        {reduced ? (
          <>
            <section className={styles.still} aria-label="Lexora introduction">
              <Still index={0} />
              <header className={styles.header}>
                <a href={cinematicHome} aria-label="Lexora home"><img className={styles.headLogo} src="/cinematic/web/logo.webp" alt="Lexora Advocates & Consultants" /></a>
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
              <Still index={SOURCE_LAST} />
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
                <a href={cinematicHome} aria-label="Lexora home"><img ref={headLogo} className={styles.headLogo} data-landed={landed} src="/cinematic/web/logo.webp" alt="Lexora Advocates & Consultants" /></a>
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
                  <img className={styles.logoBase} src="/cinematic/web/logo.webp" alt="" />
                  <img className={styles.logoShine} src="/cinematic/web/logo.webp" alt="" />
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






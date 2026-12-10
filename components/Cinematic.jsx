'use client';
import { useEffect, useRef, useState } from 'react';
import { DIS_TITLE, DIS_BODY, DIS_ACK } from './disclaimerText';

const IW=1344, IH=752, FEETY=666, TOPY=25, FEETX=240, FW0=480;
// door=[x0,y0,x1,y1] on the plate, feet=plinth top centre, h=statue height, front=[x,y,h] standing in front of the exit door, plh=plinth height (px on plate)
const SC=[
 {k:'hero',plate:'/cinematic/plates/hero.jpg',nf:36,door:[1003,207,1150,560],feet:[644,574],h:326,front:[1078,578,215],plh:70,mode:'side',handoff:'timber',w:.95,cap:'Morning'},
 {k:'court',plate:'/cinematic/court2.jpg',nf:36,door:[977,331,1105,492],feet:[665,625.6],h:252,front:[1041,508,118],plh:26,mode:'side',handoff:'scales',cap:'Litigation'},
 {k:'arbitration',plate:'/cinematic/plates/arbitration.jpg',nf:24,door:[992,62,1213,425],feet:[665,430],h:170,front:[1102,408,120],plh:27,mode:'side',handoff:'table',cap:'Arbitration'},
 {k:'property',plate:'/cinematic/plates/property_empty.jpg',nf:24,door:[965,140,1161,462],feet:[668,416],h:190,front:[1063,470,130],plh:38,mode:'side',still:1,w:1.32,cap:'Property'},
 {k:'banking',plate:'/cinematic/plates/banking.jpg',nf:24,door:[965,140,1161,462],feet:[668,416],h:190,front:[1108,478,128],plh:38,mode:'side',cap:'Banking, finance and recovery'},
 {k:'office',plate:'/cinematic/office2.jpg',nf:36,door:[228,68,453,541],feet:[948.7,492.6],h:225.6,front:[340,548,235],plh:26,mode:'side',handoff:'light',mobileFocus:.74,w:1.7,cap:'Corporate and MSME'},
 {k:'family',hd:22,plate:'/cinematic/plates/family.jpg',nf:24,door:[872,12,1110,498],feet:[745,452],h:300,front:[990,508,290],plh:80,mode:'side',handoff:'shelves',cap:'Family law'},
 {k:'firm',hd:14,plate:'/cinematic/plates/firm.jpg',nf:24,door:[1018,273,1155,558],feet:[1070,592],h:260,front:[1086,566,190],plh:50,mode:'side',handoff:'arch',cap:'The firm'},
 {k:'rotunda',plate:'/cinematic/plates/rotunda.jpg',nf:24,door:[878,508,982,700],feet:[668,658],h:250,front:[930,704,150],plh:70,mode:'side',handoff:'gallery',cap:'Mission and vision'},
 {k:'corridor',plate:'/cinematic/plates/s1.jpg',nf:24,door:[541,248,797,574],feet:[668,578],h:205,front:[672,735,330],plh:0,dfeet:[672,735],dh:330,exit:'/cinematic/plates/s3.jpg',w:2.15,cap:'Partners'},
 {k:'insights',hd:26,plate:'/cinematic/plates/insights.jpg',nf:24,door:[820,38,1032,506],feet:[372,478],h:230,front:[925,515,240],plh:65,mode:'side',handoff:'reception',cap:'Insights'},
 {k:'contact',plate:'/cinematic/plates/contact.jpg',fr:'hero',nf:36,door:[0,0,10,10],feet:[792,548],h:235,front:[792,548,235],plh:96,mode:'side',ent:[792,430,1.35],cap:'Contact'}
];
const WALK=new Set(['court','arbitration','banking','office','family','firm','rotunda','insights','corridor']);
SC.forEach(s=>{if(s.k!=='banking'&&s.front&&s.door){const dh=s.door[3]-s.door[1];s.front=[s.front[0],s.front[1],Math.min(s.h*1.05,Math.max(s.front[2],.5*dh))]}});
const CP={
 hero:{k:'Lexora Advocates & Consultants, Nagpur',h:'Committed to protecting your rights with precision and dedication.',l:[],cta:'Speak with us'},
 property:{k:'Property and real estate',h:'Ownership, checked before it matters.',l:['Title verification and legal search reports','Conveyancing and documentation','RERA compliance and representation']},
 banking:{k:'Banking, finance and recovery',h:'From sanction to recovery, in good order.',l:['Security and loan documents','SARFAESI, DRT and DRAT proceedings','Section 138 cheque matters']},
 office:{k:'Corporate and MSME advisory',h:'Contracts that hold.',l:['Drafting and vetting','Labour advisory, compliance and risk assessment','Retainer advisory']},
 arbitration:{k:'Arbitration, mediation and conciliation',h:'Not every matter needs a courtroom.',l:['Settlement and conciliation','Enforcement and challenge of awards']},
 court:{k:'Litigation',h:'Prepared for the hearing long before it.',l:['Civil, commercial and criminal litigation','Bombay High Court, Nagpur Bench, district courts and tribunals','Government, PSU and statutory advisory']},
 family:{k:'Family law',h:'Handled with care.',l:['Family law and matrimonial disputes']},
 firm:{k:'The firm',h:'Every opinion we write must stand the test of law if challenged tomorrow.',l:['Senior partner involvement in all critical matters','Advice rooted in practical litigation experience']},
 rotunda:{k:'Mission and vision',h:'At Lexora, the law is not treated as theory; it is applied as a solution.',l:['Compliance, clear communication and time-bound delivery','Litigation-backed, practically enforceable advice']},
 contact:{k:'Contact',h:'Contact Lexora.'},
 insights:{k:'Insights',h:'Plain answers to real questions.',l:['What title verification checks','What a Section 138 notice means','How arbitration works']}
};
const PT=[
 {img:'/media/shahid.webp',n:'Adv. Shahid Raza',r:'Senior Partner',q:'Every opinion is argued against first.'},
 {img:'/media/shreyash.webp',n:'Adv. Shreyash Kumbhalkar',r:'Founding Partner',q:'Advice built to hold when challenged.'},
 {img:'/media/adesh.webp',n:'Adv. Adesh Thakur',r:'Founding Partner'}
];
const anchors = { hero: 'brief', court: 'practice-areas', firm: 'firm', rotunda: 'mission-and-vision', corridor: 'partners', insights: 'insights', contact: 'contact' };
const chapters = SC.filter(scene => anchors[scene.k]);
const weights = SC.map(scene => scene.w || 1);
const totalWeight = weights.slice(0,-1).reduce((sum, weight) => sum + weight, 0);
const chapterStart = index => weights.slice(0, index).reduce((sum, weight) => sum + weight, 0) / totalWeight;
const roomCues = {
  timber: { angle: 90, shadow: .76 },
  scales: { dissolve: true },
  table: { angle: 0, shadow: .38 },
  light: { angle: 270, shadow: .26 },
  shelves: { angle: 90, shadow: .52 },
  arch: { angle: 0, shadow: .32 },
  gallery: { shadowCut: true },
  reception: { angle: 270, shadow: .28 },
};
const contactLinks = [
  ['Call 73049 16240', 'tel:+917304916240'],
  ['WhatsApp us', 'https://wa.me/917304916240'],
  ['lexoraconsultants@gmail.com', 'mailto:lexoraconsultants@gmail.com'],
];
const address = '56, Opposite Kumbhalkar College, Ganeshpeth, Nagpur 440018';

function Seal() {
  return <svg className="contact-seal" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
    <defs><path id="seal-arc" d="M60 60 m-43 0 a43 43 0 1 1 86 0 a43 43 0 1 1 -86 0" /></defs>
    <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <circle cx="60" cy="60" r="31" fill="none" stroke="currentColor" strokeWidth="1" />
    <text fontSize="8.4" letterSpacing="2.4" fill="currentColor"><textPath href="#seal-arc" startOffset="2">ADVOCATES AND CONSULTANTS · NAGPUR ·</textPath></text>
    <text x="60" y="66" textAnchor="middle" fontSize="17" letterSpacing="3" fill="currentColor">LEXORA</text>
  </svg>;
}

function ContactLinks() {
  return <ul>{contactLinks.map(([label, href]) => <li key={href}><a href={href}>{label}</a></li>)}<li>{address}</li></ul>;
}

const MATTERS = ['Property', 'Banking and recovery', 'Corporate and MSME', 'Arbitration', 'Litigation', 'Family', 'Other'];

function ContactForm() {
  const [state, setState] = useState('idle');
  async function send(event) {
    event.preventDefault();
    const form = event.currentTarget, values = new FormData(form);
    if (values.get('website')) return;
    const field = key => String(values.get(key) || '').trim();
    setState('sending');
    try {
      const response = await fetch('https://formsubmit.co/ajax/lexoraconsultants@gmail.com', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: field('name'), email: field('email'), phone: field('phone'), matter: field('matter'), message: field('message'),
          _subject: 'Website enquiry: ' + field('matter'), _template: 'table', _captcha: 'false', _replyto: field('email'),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || String(result.success) === 'false') throw new Error('send failed');
      form.reset();
      setState('sent');
    } catch {
      setState('error');
    }
  }

  if (state === 'sent') {
    return <div className="contact-sent" role="status">
      <p className="contact-kicker">Enquiry sent</p>
      <p>Thank you. Your enquiry has reached Lexora and we will reply on the email you gave.</p>
      <button type="button" onClick={() => setState('idle')}>Write another</button>
    </div>;
  }

  return <form className="contact-form" onSubmit={send}>
    <p className="contact-kicker">Your enquiry</p>
    <label>Name<input name="name" autoComplete="name" required maxLength={100} /></label>
    <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
    <label>Phone <em>(optional)</em><input name="phone" type="tel" autoComplete="tel" maxLength={20} inputMode="tel" /></label>
    <div className="contact-matter" role="radiogroup" aria-labelledby="matter-label">
      <p id="matter-label" className="contact-kicker">What is it about</p>
      <div className="matter-list">{MATTERS.map((matter, index) => <label className="matter-pill" key={matter}><input type="radio" name="matter" value={matter} defaultChecked={index === 0} /><span>{matter}</span></label>)}</div>
    </div>
    <label className="contact-message">Message<textarea name="message" rows={2} required maxLength={750} /></label>
    <input className="contact-trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
    <div className="contact-submit">
      <button type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending' : 'Send enquiry'}</button>
      {state === 'error' && <p role="alert">That did not go through. Please call 73049 16240 or email lexoraconsultants@gmail.com.</p>}
    </div>
  </form>;
}

export default function Cinematic() {
  const [ok, setOk] = useState(false);
  const [chk, setChk] = useState(false);
  const [no, setNo] = useState(false);
  const [reduce, setReduce] = useState(true);
  const [staticView, setStaticView] = useState(false);
  const [intro, setIntro] = useState(false);
  const gate = useRef(null);
  const motion = chk && ok && !reduce && !staticView;
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduce(preference.matches);
    sync();
    preference.addEventListener('change', sync);
    setChk(true);
    return () => preference.removeEventListener('change', sync);
  }, []);
  useEffect(() => {
    if (!chk || ok) return;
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
  }, [chk, ok]);
  useEffect(() => {
    if (!intro) return;
    const timer = setTimeout(() => setIntro(false), 3200);
    return () => clearTimeout(timer);
  }, [intro]);
  function agree() {
    try { sessionStorage.setItem('lx_ok', '1'); } catch {}
    setIntro(!reduce);
    setOk(true);
    requestAnimationFrame(() => document.querySelector(reduce?'#brief':'#stage')?.focus({ preventScroll: true }));
  }
  function jump(event) {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.currentTarget.closest('details')?.removeAttribute('open');
    if (!motion) return;
    const hash = event.currentTarget.hash;
    const section = document.getElementById(hash.slice(1));
    if (!section) return;
    event.preventDefault();
    if (location.hash !== hash) history.pushState(null, '', hash);
    section.scrollIntoView({ behavior: 'instant' });
    section.focus({ preventScroll: true });
  }
  useEffect(() => {
    if (!motion) return;
const $=id=>document.getElementById(id);
const N=SC.length;
const Wt=weights,TW=totalWeight,B=[0];Wt.forEach(w=>B.push(B[B.length-1]+w));
const rooms=document.getElementById('rooms');
const ENT=[],worlds=[],fulls=[]; let heroVid=null, vidOn=false;
SC.forEach((s,i)=>{
  let f;
  if(s.k==='hero'){
    f=document.createElement('video'); f.className='plate'; f.poster=s.plate; f.muted=true; f.loop=true; f.playsInline=true; f.preload='none'; f.setAttribute('muted',''); f.setAttribute('playsinline',''); ['webm','mp4'].forEach(x=>{const so=document.createElement('source'); so.src='/cinematic/hero_loop.'+x; so.type='video/'+x; f.appendChild(so)}); heroVid=f;
  } else { f=document.createElement('img'); f.className='plate'; f.decoding='async'; f.dataset.src=s.plate; f.alt=''; }
  f.style.opacity=0; f.style.transformOrigin='0 0';
  if(s.mobileFocus)f.style.setProperty('--plate-focus',s.mobileFocus*100+'%');
  rooms.appendChild(f); fulls.push(f);
  const w=document.createElement('div'); w.style.cssText='position:absolute;left:0;top:0;width:1344px;height:752px;transform-origin:0 0;display:none';
  const wp=s.exit||s.plate;
  let h='<img data-src="'+wp+'" alt="" style="display:block;width:1344px;height:752px">';
  if(s.k==='office')h+='<canvas class="prop-seq" width="1344" height="402" style="position:absolute;left:0;top:350px;width:1344px;height:402px;opacity:0;pointer-events:none"></canvas>';
  const nx=SC[i+1];
  if(nx&&WALK.has(s.k)){
    const [x0,y0,x1,y1]=s.door, DW=x1-x0, DH=y1-y0, iw=DH*IW/IH;
    const ne=nx.ent||[IW/2,IH/2,1], q=ne[2], kk=DH*q/IH, pl=Math.min(0,Math.max(DW-IW*kk,DW/2-ne[0]*kk)), pt=Math.min(0,Math.max(DH-DH*q,DH/2-ne[1]*kk));
    ENT[i]={q,ex:(DW/2-pl)/kk,ey:(DH/2-pt)/kk};
    h+='<div class="door-opening" style="position:absolute;left:'+x0+'px;top:'+y0+'px;width:'+DW+'px;height:'+DH+'px;overflow:hidden;background:#1a0f06"><img data-src="'+nx.plate+'" alt="" style="position:absolute;height:'+(DH*q)+'px;width:'+(iw*q)+'px;left:'+pl+'px;top:'+pt+'px;filter:brightness(1.1)"><div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(255,225,170,.25),rgba(0,0,0,0) 70%)"></div></div>';
    const occMask=lx=>{const L=s.k==='banking'?[['chair_occ.png',930,404,136,116],['lamp_occ.png',1020,328,220,160]]:s.k==='arbitration'?[['chair_occ_arb.png',1085,372,140,64]]:[];if(!L.length)return '';const P=L.map(o=>'url(/cinematic/plates/'+o[0]+')').join(','),Pos=L.map(o=>(o[1]-lx)+'px '+(o[2]-y0)+'px').join(','),Sz=L.map(o=>o[3]+'px '+o[4]+'px').join(',');return ';-webkit-mask-image:linear-gradient(#000,#000),'+P+';mask-image:linear-gradient(#000,#000),'+P+';-webkit-mask-position:0 0,'+Pos+';mask-position:0 0,'+Pos+';-webkit-mask-size:100% 100%,'+Sz+';mask-size:100% 100%,'+Sz+';-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat;-webkit-mask-composite:xor;mask-composite:exclude'};
    h+='<div class="lf" style="position:absolute;left:'+x0+'px;top:'+y0+'px;width:'+(DW/2)+'px;height:'+DH+'px;transform-origin:0 50%;background-position:-'+x0+'px -'+y0+'px'+(s.hd?';clip-path:inset('+s.hd+'px 0 0 0)':'')+occMask(x0)+'"></div>';
    h+='<div class="lf" style="position:absolute;left:'+(x0+DW/2)+'px;top:'+y0+'px;width:'+(DW/2)+'px;height:'+DH+'px;transform-origin:100% 50%;background-position:-'+(x0+DW/2)+'px -'+y0+'px'+(s.hd?';clip-path:inset('+s.hd+'px 0 0 0)':'')+occMask(x0+DW/2)+'"></div>';
    if(s.hd)h+='<div class="hd" style="position:absolute;left:'+x0+'px;top:'+y0+'px;width:'+DW+'px;height:'+s.hd+'px;background-position:-'+x0+'px -'+y0+'px;background-repeat:no-repeat;background-size:1344px 752px"></div>';
  }
  w.innerHTML=h; rooms.appendChild(w); worlds.push(w);
});
const ovs=['s1','s2','s3'].map(n=>{const f=document.createElement('img');f.className='plate';f.dataset.src='/cinematic/plates/'+n+'.jpg';f.alt='';f.style.opacity=0;f.style.transformOrigin='0 0';rooms.appendChild(f);return f});
const doorsEl=[],doorLeaves=[]; let bankLamp=null;
SC.forEach((sc,j)=>{
  if(!WALK.has(sc.k)||!SC[j+1])return;
  const d=document.createElement('div');
  d.className=sc.k==='banking'?'bank-doors':'scene-doors'; d.hidden=true;
  const lv=[...worlds[j].querySelectorAll('.lf')];
  lv.forEach(l=>l.style.setProperty('--leaf-texture-x',l.style.backgroundPositionX));
  d.append(...lv,...worlds[j].querySelectorAll('.hd'));
  if(sc.k==='banking'){bankLamp=document.createElement('div');bankLamp.className='bank-lamp';bankLamp.hidden=true;d.append(bankLamp)}
  $('stage').appendChild(d); doorsEl[j]=d; doorLeaves[j]=lv;
});
const lightVid=document.createElement('video');lightVid.src='/cinematic/door_light.mp4';lightVid.muted=true;lightVid.playsInline=true;lightVid.preload='auto';lightVid.setAttribute('aria-hidden','true');
lightVid.style.cssText='position:absolute;mix-blend-mode:screen;pointer-events:none;opacity:0;object-fit:fill;z-index:5';let lightHost=-1,lightT=-1;
const sq=document.createElement('canvas');sq.width=1424;sq.height=832;sq.style.cssText='position:absolute;left:0;top:0;width:1424px;height:832px;transform-origin:0 0;opacity:0;pointer-events:none';rooms.insertBefore(sq,rooms.firstChild);
const sqc=sq.getContext('2d'),SQ=[[],[]],NQ=50,MQ=[[[1.029,0.0001,-7.2532,-1.9503],[1.0284,0.0001,-6.9552,-1.6919],[1.0278,0.0003,-6.5106,-1.4421],[1.0271,0.0005,-5.9495,-1.0768],[1.0264,0.0008,-5.2999,-0.7111],[1.0257,0.0007,-4.7556,-0.257],[1.0252,0.0007,-4.1982,0.1445],[1.0244,0.0005,-3.7228,0.7165],[1.0237,0.0005,-3.1939,1.1893],[1.0236,0.0007,-2.6872,1.5447],[1.0228,0.0009,-2.1112,2.031],[1.0221,0.0011,-1.5659,2.5418],[1.0214,0.0011,-1.0107,3.0405],[1.0207,0.0013,-0.4618,3.5233],[1.0193,0.0008,0.0094,4.2862],[1.0185,0.0006,0.5018,4.9327],[1.0178,0.0008,1.085,5.4967],[1.0175,0.0013,1.65,5.9028],[1.017,0.0013,2.1284,6.496],[1.016,0.0013,2.7087,7.1471],[1.0162,0.0017,3.167,7.4541],[1.0157,0.0014,3.5835,8.0095],[1.0155,0.0013,4.0348,8.5847],[1.0149,0.0014,4.5394,9.1109],[1.0144,0.0016,5.0424,9.6441],[1.0132,0.0017,5.6356,10.2974],[1.0129,0.0013,5.975,10.9416],[1.0121,0.0014,6.4634,11.5641],[1.0112,0.0008,6.8654,12.3727],[1.0112,0.0004,7.1624,13.0064],[1.0113,-0.0001,7.4252,13.5887],[1.0107,0.001,8.1801,13.9974],[1.0105,0.0011,8.6069,14.4708],[1.0105,0.0011,9.0133,14.9477],[1.0101,0.0018,9.6245,15.2606],[1.0093,0.002,10.1496,15.8403],[1.0088,0.0013,10.417,16.5469],[1.008,0.0015,10.9113,17.0524],[1.0075,0.0018,11.4322,17.4974],[1.007,0.0019,11.8896,17.9659],[1.0064,0.0025,12.3511,18.2264],[1.0068,0.0032,12.8827,18.3933],[1.0068,0.0035,13.391,18.7584],[1.0062,0.0043,13.8672,18.9655],[1.0056,0.004,14.292,19.6014],[1.0053,0.0035,14.7454,20.3231],[1.0045,0.0032,14.9724,20.885],[1.0033,0.0021,15.194,21.7863],[1.0031,0.001,15.3977,22.578],[1.0029,0.0006,15.5184,22.9861]],[[1.0224,0.0011,5.7056,14.506],[1.0185,0.0018,6.1994,14.925],[1.0155,0.003,6.6974,15.1593],[1.0129,0.0018,6.6946,15.5319],[1.0166,0.002,6.4326,14.5761],[1.0182,0.0025,6.3449,13.8011],[1.018,0.0024,6.4611,13.5484],[1.0168,0.0008,6.3665,13.643],[1.0153,0.0012,6.7235,13.5715],[1.0151,0.0015,6.9081,13.1149],[1.0157,0.0013,6.9945,12.6175],[1.0156,0.0009,6.9915,12.1479],[1.0164,0.0024,7.2255,11.0672],[1.0163,0.0027,7.4031,10.6476],[1.0127,0.0017,7.559,11.099],[1.0128,0.0013,7.5787,10.6821],[1.0154,0.0018,7.541,9.7474],[1.018,0.0007,7.3178,9.0499],[1.0217,0.0012,7.1892,7.6322],[1.0249,0.0021,7.183,6.3556],[1.0256,0.0015,7.1078,5.8184],[1.0265,0.0009,7.0223,5.2419],[1.0261,0.0009,7.1107,4.8891],[1.0259,0.0007,7.1938,4.5609],[1.0236,0.0014,7.6465,4.6098],[1.0209,0.0009,7.9056,4.725],[1.0206,0.0007,7.9903,4.4563],[1.0205,0.0007,8.1699,4.1323],[1.0196,0.0017,8.5382,3.8396],[1.019,0.0006,8.4086,3.7777],[1.0196,0.0018,8.659,3.3078],[1.0165,0.001,8.842,3.8253],[1.0157,0.0015,9.0842,3.6298],[1.0138,0.0013,9.29,3.6955],[1.012,0.0012,9.7027,3.9198],[1.0105,-0.0,9.7263,4.2093],[1.0112,0.002,10.1965,3.5189],[1.0098,0.0023,10.5248,3.5863],[1.0093,0.0012,10.546,3.8032],[1.0102,0.0019,10.6314,3.2546],[1.0108,0.0031,10.8519,2.7534],[1.0101,0.0022,10.8425,2.9676],[1.0098,0.0014,10.7682,3.0697],[1.0101,0.0022,10.9274,2.7534],[1.0103,0.0028,11.0901,2.4179],[1.011,0.0026,11.2033,2.3007],[1.0108,0.0027,11.3745,2.2294],[1.0103,0.0025,11.4815,2.3716],[1.01,0.002,11.526,2.5526],[1.0099,0.0013,11.4791,2.7909]]];let sqLoad=false,sqLast=-1,sqHas=false,sqMode=-1;
// Office table props: a Flow clip sampled to 36 aligned frames, scrubbed by scroll while the cards read.
const OSQ=[];
function osqLoad(){if(OSQ.length)return;for(let j=0;j<36;j++){const im=new Image();im.decoding='async';im.onload=queue;im.src='/cinematic/seq_o/f'+String(j).padStart(2,'0')+'.webp';OSQ.push(im)}}
function osqDraw(cv,t){
  if(!cv)return;
  const j=Math.round(clamp(t)*35);cv.style.opacity=t>.001?1:0;
  if(cv.dataset.j==String(j))return;
  let im=OSQ[j];
  if(!(im&&im.complete&&im.naturalWidth)){im=null;for(let d=1;d<36&&!im;d++){for(const jj of [j-d,j+d]){const c=OSQ[jj];if(c&&c.complete&&c.naturalWidth){im=c;break}}}}
  if(!im)return;
  const c=cv.getContext('2d');c.clearRect(0,0,1344,402);c.drawImage(im,0,0);cv.dataset.j=String(OSQ[j]&&OSQ[j].complete&&OSQ[j].naturalWidth?j:'x');
}
function sqEnsure(k, center){
  // Only queue the frames near the current scroll position, including reverse travel.
  for(let distance=0;distance<=6;distance++){
    for(const j of new Set([center-distance,center+distance])){
      if(j<0||j>=NQ||SQ[k][j])continue;
      const im=new Image();im.decoding='async';im.onload=queue;
      im.src='/cinematic/'+(k===0?'seq_c':'seq_d')+'/f'+String(j).padStart(2,'0')+'.webp';
      SQ[k][j]=im;
    }
  }
}
function sqPlace(m,j){const key=m*1000+(j||0);if(sqMode===key)return;sqMode=key;if(m===0)rooms.insertBefore(sq,rooms.firstChild);else rooms.insertBefore(sq,fulls[j].nextSibling)}
// clip k (0 = settle, 1 = swap), position t in 0..1; cam = camera amount 0..1. Returns display matrix and its frame-to-plate registration.
function sqDraw(k,t,cam){
  const f=clamp(t)*(NQ-1), j=Math.round(f); sqEnsure(k,j); let im=SQ[k][j];
  if(!(im&&im.complete&&im.naturalWidth)){im=null;for(let d=1;d<NQ&&!im;d++){for(const jj of [j-d,j+d]){const c=SQ[k][jj];if(c&&c.complete&&c.naturalWidth){im=c;break}}}}
  const i0=Math.floor(f), i1=Math.min(NQ-1,i0+1), w=f-i0, A=MQ[k][i0], B=MQ[k][i1];
  const M=[0,1,2,3].map(q=>A[q]+(B[q]-A[q])*w), c=clamp(cam), W=[M[0]*(1-c)+c,M[1]*(1-c),M[2]*(1-c),M[3]*(1-c)];
  const key=im?.src; sqHas=Boolean(im); if(im){ if(sqLast!==key){sqLast=key; sqc.drawImage(im,0,0,1424,832);sqc.drawImage(im,40,40,1344,752)}}
  return {M,W};
}
function sqCss(W){return 'matrix('+W[0]+','+W[1]+','+(-W[1])+','+W[0]+','+W[2]+','+W[3]+') translate(-40px,-40px)'}
const bloom=$('bloom'),galleryShade=$('gallery-shade'),gl=$('gl'),sh=$('shadow');
const g2=gl.getContext('2d');
// Free ambient motion: dust in the light and a few soft glints, drawn on one canvas for every scene.
const dustEl=$('dust'),dc=dustEl.getContext('2d');
const DUST_LEVEL={hero:.9,court:.55,arbitration:.5,property:.5,banking:.5,office:.5,family:.9,firm:.55,rotunda:1,corridor:1,insights:.6,contact:.35};
let dustLevel=.5,dustAlpha=.5,dustRaf=0,dustLast=0;
const dustN=innerWidth<innerHeight?26:46;
const specks=Array.from({length:dustN},()=>({x:Math.random(),y:Math.random(),r:.5+Math.random()*1.5,vx:(Math.random()-.4)*.006,vy:-.004-Math.random()*.008,ph:Math.random()*6.28,sp:.4+Math.random()*.9}));
const glints=[[.22,.22,46],[.72,.16,38],[.5,.34,30]].map(([x,y,r],j)=>({x,y,r,ph:j*2.1}));
function dustFrame(now){
  dustRaf=requestAnimationFrame(dustFrame);
  if(document.hidden)return;
  const dt=Math.min(.05,(now-dustLast)/1000||0);dustLast=now;
  const dpr=Math.min(devicePixelRatio||1,1.5),W=dustEl.clientWidth,H=dustEl.clientHeight;
  if(dustEl.width!==Math.round(W*dpr)||dustEl.height!==Math.round(H*dpr)){dustEl.width=Math.round(W*dpr);dustEl.height=Math.round(H*dpr)}
  dustAlpha+=(dustLevel-dustAlpha)*Math.min(1,dt*2.5);
  dc.setTransform(dpr,0,0,dpr,0,0);dc.clearRect(0,0,W,H);
  if(dustAlpha<.02)return;
  const t=now/1000;
  for(const g of glints){
    const a=dustAlpha*(.035+.03*Math.sin(t*.7+g.ph)),gx=g.x*W,gy=g.y*H,gr=g.r*(W<H?.6:1);
    const gg=dc.createRadialGradient(gx,gy,0,gx,gy,gr);gg.addColorStop(0,'rgba(255,226,170,'+a+')');gg.addColorStop(1,'rgba(255,226,170,0)');
    dc.fillStyle=gg;dc.fillRect(gx-gr,gy-gr,gr*2,gr*2);
  }
  for(const d of specks){
    d.x+=(d.vx+Math.sin(t*.3*d.sp+d.ph)*.003)*dt*6;d.y+=d.vy*dt*6;
    if(d.y<-.02){d.y=1.02;d.x=Math.random()}
    if(d.x<-.02)d.x=1.02;else if(d.x>1.02)d.x=-.02;
    const tw=.45+.55*Math.sin(t*d.sp*1.3+d.ph);
    dc.fillStyle='rgba(255,230,185,'+(dustAlpha*.55*tw).toFixed(3)+')';
    dc.beginPath();dc.arc(d.x*W,d.y*H,d.r,0,6.283);dc.fill();
  }
}
dustRaf=requestAnimationFrame(dustFrame);
const occ=document.createElement('img');occ.src='/cinematic/plates/chair_occ.png';occ.alt='';occ.style.cssText='position:absolute;left:0;top:0;width:136px;height:116px;transform-origin:0 0;pointer-events:none;opacity:0';gl.parentNode.insertBefore(occ,gl.nextSibling);
const OCC={banking:['chair_occ.png',930,404,136,116],arbitration:['chair_occ_arb.png',1085,372,140,64]};let occKey='banking';
const occ2=document.createElement('img');occ2.src='/cinematic/plates/lamp_occ.png';occ2.alt='';occ2.style.cssText='position:absolute;left:0;top:0;width:220px;height:160px;transform-origin:0 0;pointer-events:none;opacity:0';occ.parentNode.insertBefore(occ2,occ.nextSibling);
const FRL={};
const activate = element => { if(element?.dataset.src && !element.hasAttribute('src')) element.src=element.dataset.src; };
function loadScene(index){
  if(index<0||index>=SC.length)return;
  activate(fulls[index]);
  worlds[index].querySelectorAll('img[data-src]').forEach(activate);
  const leaves=doorLeaves[index]||worlds[index].querySelectorAll('.lf');
  leaves.forEach(leaf=>{
    if(!leaf.style.backgroundImage)leaf.style.backgroundImage='url('+(SC[index].exit||SC[index].plate)+')';
  });
  const cap=doorsEl[index]?.querySelector('.hd');if(cap&&!cap.style.backgroundImage)cap.style.backgroundImage='url('+(SC[index].exit||SC[index].plate)+')';
  if(SC[index].k==='corridor')ovs.forEach(activate);
  if(SC[index].k==='office')osqLoad();
}
function frames(k,angle){
  const scene=SC.find(x=>x.k===k), key=scene.fr||k, nf=scene.nf;
  const set=FRL[key]??(FRL[key]={arr:[],nf});
  const fi=Math.floor((((angle%360)+360)%360)/360*nf+.5)%nf;
  for(const delta of [0,1,-1,2,-2,3,-3]){
    const j=(fi+delta+nf)%nf;
    if(set.arr[j])continue;
    const im=new Image();im.decoding='async';im.onload=queue;
    im.src='/cinematic/fr_'+key+'/f'+String(j).padStart(2,'0')+'.webp';
    set.arr[j]=im;
  }
  return { ...set, fi };
}
const stage0=$('stage');
const heroFallback=$('statue-poster');
const imageReady=image=>Boolean(image?.complete&&image.naturalWidth);
// Match her to each room: average colour and brightness of the plate, and how glossy the surface under her is.
const AMB={}, GLOSS={court:.10,arbitration:.18,property:.22,banking:.22,office:.16,family:.08,firm:.10,rotunda:.20,corridor:.15,insights:.12,contact:.20};
function ambOf(k,i){
  if(AMB[k])return AMB[k];
  const im=fulls[i]; if(!im||im.tagName!=='IMG'||!imageReady(im))return null;
  try{const c=document.createElement('canvas');c.width=16;c.height=9;const x=c.getContext('2d');x.drawImage(im,0,0,16,9);const d=x.getImageData(0,0,16,9).data;let r=0,g=0,b=0;
    for(let j=0;j<d.length;j+=4){r+=d[j];g+=d[j+1];b+=d[j+2]}r/=144;g/=144;b/=144;return AMB[k]={r,g,b,l:(.3*r+.59*g+.11*b)/255}}catch{return null}
}
let sY=scrollY,lastActorFrame=null,lastPB=null,walkPhase=0,walkAmt=0,idleTimer=0,lastT=performance.now(),contactLive=false;
// Timed moments: scroll only decides whether a moment is armed; the clock plays it, so a fast scroll never skips it.
const gates={}, rv={k:'',t:0};
const gate=(key,on,up,down,d)=>{const g=gates[key]??0;return gates[key]=on?Math.min(1,g+d/up):Math.max(0,g-d/down)};
function timedRows(rows,t){
  rows.forEach((row,index)=>{
    const delay=index===0?0:index===1?.18:.62+(index-2)*.34;
    const amount=ease(clamp((t-delay)/.7));
    row.style.setProperty('--wipe',(100*(1-amount))+'%');
    row.style.setProperty('--travel',(1-amount)+'px');
    row.dataset.wipeDirection='in';
  });
}
const copy=$('copy'), incomingCopy=$('door-copy'), hero=$('hero');
const portrait=$('pm'), heroButton=$('hcta');
const wipeRows=panel=>[...panel.querySelectorAll('[data-wipe-row]')];
let mainRows=wipeRows(copy);
let incomingRows=wipeRows(incomingCopy);
function setChapterCopy(panel,entry){
  panel.querySelector('span').textContent=entry?.k||'';
  panel.querySelector('h2').textContent=entry?.h||'';
  panel.querySelector('ul').replaceChildren(...(entry?.l||[]).map(line=>{
    const li=document.createElement('li');
    li.dataset.wipeRow='';
    li.textContent=line;
    return li;
  }));
  return wipeRows(panel);
}
function wipe(rows,progress,enter){
  rows.forEach((row,index)=>{
    const delay=(enter?index:rows.length-index-1)*.045;
    const amount=ease(clamp((progress-delay)/(1-delay)));
    row.style.setProperty('--wipe', (100*(enter?1-amount:amount))+'%');
    row.style.setProperty('--travel', ((enter?1-amount:amount)*(enter?1:-1))+'px');
    row.dataset.wipeDirection=enter?'in':'out';
  });
}
function showCopy(panel,opacity){
  panel.style.opacity=opacity;
  panel.style.visibility=opacity>.001?'visible':'hidden';
  panel.inert=opacity<.5;
}
function size(){
  const d=Math.min(devicePixelRatio,innerWidth<innerHeight?1.5:2);
  gl.width=innerWidth*d;gl.height=innerHeight*d;g2.setTransform(d,0,0,d,0,0);
  queue();
}
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
function cover(){const W=innerWidth,H=innerHeight,s=Math.max(W/IW,H/IH);return {s,ox:(W-IW*s)/2,oy:(H-IH*s)/2,W,H}}
const mix=(p,q,k)=>({x:lerp(p.x,q.x,k),y:lerp(p.y,q.y,k),h:lerp(p.h,q.h,k)});
let lastSeg=-1,raf=0;
let stopped=false;
function queue(){
  if(!stopped&&!raf)raf=requestAnimationFrame(tick);
}
let mx=.5,my=.5,sx=.5,sy=.5;
const onMove=e=>{mx=e.clientX/innerWidth;my=e.clientY/innerHeight}; addEventListener('pointermove',onMove);
addEventListener('scroll',queue,{passive:true});
addEventListener('resize',size);
document.addEventListener('visibilitychange',queue);
stage0.addEventListener('load',queue,true);
function tick(){
  raf=0;
  let sqCorr=null;
  const max=$('contact').offsetTop;
  // Ease the film toward the scroll position so every move glides instead of stepping.
  sY+=(scrollY-sY)*.14; if(Math.abs(scrollY-sY)<.5)sY=scrollY;
  const t=max>0?clamp(sY/max):0;
  const tt=t*TW; let sg=0; while(sg<N-1&&tt>B[sg+1]-1e-9) sg++; const ur=clamp((tt-B[sg])/Wt[sg]);
  const i=Math.max(0,sg), s=SC[i], nx=SC[i+1], last=!nx;
  dustLevel=DUST_LEVEL[s.k]??.5;
  const cor=s.k==='corridor', u=cor?clamp((ur-.58)/.42):ur;
  const urp=cor?Math.min(ur*.78/.58,.78):ur;
  const galleryExit=false;
  const doorway=WALK.has(s.k)&&(!cor||ur>=.58), isBank=s.k==='banking', hasOcc=!!OCC[s.k];
  const cue=doorway?null:roomCues[galleryExit?'gallery':s.handoff];
  if(i!==lastSeg){
    lastSeg=i;loadScene(i);loadScene(i+1);loadScene(i-1);
    frames(s.k,0);
    if(nx)frames(nx.k,0);
  }
  const now=performance.now();
  const dt=Math.min(.1,(now-lastT)/1000); lastT=now;
  const ha=(i===0)?1-clamp(u/.06):0;
  if(ha>0&&!document.hidden)queue();
  sx+=(mx-sx)*.05; sy+=(my-sy)*.05;
  const hk=1+ha*(.010+.008*Math.sin(now/2600)), hox=ha*(.5-sx)*16, hoy=ha*(.5-sy)*9;
  const cv=cover(), C={x:cv.W/2,y:cv.H/2}, phone=cv.W<cv.H;
  const contactOffset=phone?cv.H*.15:0;
  stage0.classList.toggle('contact-scene',last||(nx?.k==='contact'&&u>.88));
  const [dx0,dy0,dx1,dy1]=s.door, DW=dx1-dx0, DH=dy1-dy0;
  const sp0=Math.min(dy0,s.front[1]-s.front[2]), sp1=Math.max(dy1,s.front[1]), spanH=Math.max(DH,sp1-sp0), doorFy=(sp0+sp1)/2;
  const Zd=Math.max(1.25,.80*cv.H/(spanH*cv.s)), Zh=Math.max(cv.W/(DW*cv.s)*.30,1.06*IH/DH);
  const camAt=uu=>{const e=ease(clamp((uu-.26)/.26));let zz=lerp(1+.05*clamp(uu/.26),Zd,e);zz=lerp(zz,Zh,ease(clamp((uu-.52)/.20)));
    let fx=lerp(IW/2,(dx0+dx1)/2,e), fy=lerp(IH/2,doorFy,e); const hw=cv.W/(2*cv.s*zz), hh=cv.H/(2*cv.s*zz);
    fx=hw*2>=IW?IW/2:clamp(fx,hw,IW-hw); fy=hh*2>=IH?IH/2:clamp(fy,hh,IH-hh);
    return {z:zz,F:{x:cv.ox+fx*cv.s,y:cv.oy+fy*cv.s}}};
  const glide=Boolean(cue||s.still);
  const E=ENT[i];
  if(!s.still){gates.pn=0;gates.settle=0}
  if(s.k!=='office')gates.office=0;
  const pn=s.still?ease(gate('pn',u>.42,3.4,1.6,dt)):0;
  const bankingReady=!doorway||(imageReady(worlds[i].querySelector('.door-opening img'))&&imageReady(fulls[i+1]));
  const doorU=bankingReady?u:Math.min(u,.49);
  doorsEl.forEach((d,j)=>{d.hidden=!(doorway&&j===i&&doorU<.89)});
  const inWorld=!glide&&(!doorway||doorU<.89);
  if(s.k==='office')osqDraw(worlds[i].querySelector('.prop-seq'),gate('office',doorU>.03,5,1.2,dt));
  const cam=doorway?camAt(doorU):{z:1,F:C};
  const sceneOffset=scene=>phone&&scene.mobileFocus?(cv.W-IW*cv.s)*scene.mobileFocus:cv.ox;
  if(!(inWorld&&hasOcc))occ.style.opacity=occ2.style.opacity=0;
  if(hasOcc&&occKey!==s.k){occKey=s.k;const [f,,,ow,oh]=OCC[s.k];occ.src='/cinematic/plates/'+f;occ.style.width=ow+'px';occ.style.height=oh+'px'}
  worlds.forEach((w,j)=>{w.style.display=(j===i&&inWorld)?'block':'none'});
  fulls.forEach((f,j)=>{f.style.clipPath='none';f.style.maskImage='none';if(glide){if(j!==i&&j!==i+1)f.style.opacity=0}else f.style.opacity=(!last&&j===i+1&&!inWorld)?1:0});
  ovs[2].style.maskImage='none';
  galleryShade.style.background='none';
  if(!(glide&&s.still)){sq.style.opacity=0}
  const roomTravel=galleryExit?ease(u):ease(clamp((u-.24)/.73));
  const roomBlend=cue&&fulls[i+1].naturalWidth?ease(clamp(galleryExit?(u-.16)/.70:(u-.53)/.43)):0;
  const roomMove=(incoming, amount)=>{
    const scale=1+amount*(incoming ? .07 : .13);
    const vertical=cue?.angle===0;
    const x=vertical?0:amount*cv.W*(incoming ? .015 : -.022);
    const y=(vertical?amount*cv.H*.025:0)-(incoming&&nx?.k==='contact'?contactOffset*roomBlend:0);
    return {scale,x,y,css:'translate('+(x-(scale-1)*C.x)+'px,'+(y-(scale-1)*C.y)+'px) scale('+scale+')'};
  };
  if(cue){
    const outgoing=galleryExit?ovs[2]:fulls[i], arrival=fulls[i+1];
    outgoing.style.transform=s.k==='hero'&&ha>0
      ?'translate('+(hox-(hk-1)*C.x)+'px,'+(hoy-(hk-1)*C.y)+'px) scale('+hk+')'
      :roomMove(false,roomTravel).css;
    arrival.style.transform=roomMove(true,1-roomTravel).css;
    outgoing.style.filter=arrival.style.filter='none';
    fulls[i].style.opacity=galleryExit?0:1;
    arrival.style.opacity=cue.dissolve?roomBlend:(galleryExit||roomBlend>0?1:0);
    if(cue.shadowCut){
      // At the gallery edges, exchange photos in shadow instead of
      // compositing portraits and trees over the previous room.
      const arrived=roomBlend>=.5;
      outgoing.style.opacity=arrived?0:1;
      arrival.style.opacity=arrived?1:0;
      const shade=.94*(1-ease(Math.abs(roomBlend-.5)*2));
      galleryShade.style.background='rgba(17,11,8,'+shade+')';
    } else if(!cue.dissolve){
      // The crossing edge is full height (or full width at the tabletop).
      // No room is rendered inside a floating rectangle.
      const edge=-14+128*roomBlend, angle=cue.angle;
      if(!galleryExit&&roomBlend<1)arrival.style.maskImage='linear-gradient('+angle+'deg,#000 '+(edge-7)+'%,transparent '+(edge+7)+'%)';
      if(galleryExit&&roomBlend>0)outgoing.style.maskImage='linear-gradient('+angle+'deg,transparent '+(edge-7)+'%,#000 '+(edge+7)+'%)';
      if(roomBlend>0&&roomBlend<1)galleryShade.style.background='linear-gradient('+angle+'deg,transparent '+(edge-14)+'%,rgba(19,12,7,'+cue.shadow+') '+edge+'%,transparent '+(edge+14)+'%)';
    }
    if(nx.still&&roomBlend>0){
      const firstFrame=sqDraw(0,0,0);
      if(roomBlend===1&&sqHas){
        sq.style.transform=arrival.style.transform+' translate('+cv.ox+'px,'+cv.oy+'px) scale('+cv.s+') '+sqCss(firstFrame.W);
        sq.style.opacity=1;sqPlace(1,i+1);
      }
    }
  } else if(inWorld){
    const w=worlds[i];
    w.style.transform='translate('+(C.x+(cv.ox-cam.F.x)*cam.z)+'px,'+(C.y+(cv.oy-cam.F.y)*cam.z-(last?contactOffset:0))+'px) scale('+(cv.s*cam.z)+')';
    if(hasOcc)occ.style.transform=w.style.transform+' translate('+OCC[s.k][1]+'px,'+OCC[s.k][2]+'px)';
    if(isBank)occ2.style.transform=w.style.transform+' translate(1020px,328px)';
  } else {
    fulls[i].style.transform=fulls[i+1].style.transform='none';
    fulls[i].style.filter=fulls[i+1].style.filter='none';
    const bank=ease(clamp((pn-.95)/.05)), settle=ease(gate('settle',u>.04,3.8,1.2,dt));
    const time=pn>0?pn:settle, sequence=pn>0?1:0;
    const camera=ease(clamp(time/.22))*ease(clamp((1-time)/.22));
    const paint=sqDraw(sequence,time,camera); sqCorr=paint;
    sq.style.transform='translate('+cv.ox+'px,'+cv.oy+'px) scale('+cv.s+') '+sqCss(paint.W); sq.style.opacity=1; sqPlace(0);
    fulls[i].style.opacity=sqHas?0:1; fulls[i+1].style.opacity=bank;
  }
  let arrTf=null;
  if(doorway){
    const arrival=fulls[i+1], frame=ease(clamp((doorU-.64)/.24));
    const zoom=lerp(cam.z*DH/IH*E.q, 1, frame);
    const left=C.x+(cv.ox+dx0*cv.s-cam.F.x)*cam.z;
    const top=C.y+(cv.oy+dy0*cv.s-cam.F.y)*cam.z;
    const right=left+DW*cv.s*cam.z, bottom=top+DH*cv.s*cam.z;
    const doorScale=cv.s*cam.z;
    const hingeTravel=DW*.6*doorScale;
    const sw0=clamp((doorU-.42)/.26),swing=(.5-.5*Math.cos(Math.PI*sw0))*88;
    doorsEl[i].style.setProperty('--clean-leaf',swing>0?1:0);
    doorsEl[i].style.transform=worlds[i].style.transform;
    const capEl=doorsEl[i].querySelector('.hd');if(capEl)capEl.style.opacity=1-ease(clamp((doorU-.56)/.10));
    if(lightHost!==i){lightHost=i;const [lx0,ly0,lx1,ly1]=s.door;lightVid.style.left=lx0+'px';lightVid.style.top=ly0+'px';lightVid.style.width=(lx1-lx0)+'px';lightVid.style.height=(ly1-ly0)+'px';doorsEl[i].appendChild(lightVid);lightT=-1}
    const lp=clamp((doorU-.46)/.30), lt=Math.round((1.2+lp*2.5)*24)/24;
    
    lightVid.style.opacity=0;
    const slide=0;
    doorLeaves[i][0].style.transform='translateX('+((lerp(left,-hingeTravel,frame)-left)/doorScale-slide)+'px)'+(slide?'':' perspective('+DW*5+'px) rotateY('+swing+'deg)');
    doorLeaves[i][1].style.transform='translateX('+((lerp(right,cv.W+hingeTravel,frame)-right)/doorScale+slide)+'px)'+(slide?'':' perspective('+DW*5+'px) rotateY('+(-swing)+'deg)');
    const centerX=lerp((left+right)/2,C.x,frame);
    const centerY=lerp((top+bottom)/2,C.y,frame);
    const sourceX=lerp(sceneOffset(nx)+E.ex*cv.s,C.x,frame);
    const sourceY=lerp(cv.oy+E.ey*cv.s,C.y,frame);
    const x=centerX-sourceX*zoom, y=centerY-sourceY*zoom-(nx.k==='contact'?contactOffset*frame:0);
    const inset=(value,max)=>clamp(value,0,max);
    const edges=[
      inset((lerp(top,0,frame)-y)/zoom,cv.H),
      inset(cv.W-(lerp(right,cv.W,frame)-x)/zoom,cv.W),
      inset(cv.H-(lerp(bottom,cv.H,frame)-y)/zoom,cv.H),
      inset((lerp(left,0,frame)-x)/zoom,cv.W),
    ];
    arrTf={x,y,z:zoom};
    arrival.style.transform='translate('+x+'px,'+y+'px) scale('+zoom+')';
    arrival.style.clipPath=frame<1?'inset('+edges.map(n=>n+'px').join(' ')+')':'none';
    arrival.style.opacity=doorU>.44?1:0;
    arrival.style.filter='none';
    if(bankLamp&&isBank){bankLamp.hidden=true;bankLamp.style.transform='translateX('+(frame*cv.W/doorScale)+'px)'}
    // The chair belongs to the outgoing room and clears as the portal fills.
    occ.style.opacity=hasOcc&&inWorld?1-frame:0;occ2.style.opacity=isBank&&inWorld?clamp(1-frame*2.2):0;if(isBank&&inWorld)occ2.style.transform=worlds[i].style.transform+' translate('+(1020+frame*cv.W/doorScale)+'px,328px)';
  }
  let sa=1;
  if(cor){
    const o=doorway?[0,0,0]:[1-ease(clamp((urp-.28)/.05)),ease(clamp((urp-.28)/.05))*(1-ease(clamp((urp-.52)/.05))),ease(clamp((urp-.52)/.05))];
    ovs.forEach((v,j)=>{v.style.opacity=o[j];if(!galleryExit)v.style.transform='none';});
  } else if(ovs.some(v=>v.style.opacity!=='0')){ovs.forEach(v=>{v.style.opacity=0})}
  bloom.style.opacity=doorway?.16*Math.sin(clamp((doorU-.50)/.26)*Math.PI):0;
  // ---- statue
  const scr=(uu)=>{const c=camAt(uu),a=cor?1:ease(clamp((uu-.25)/.21));const p={x:lerp(s.feet[0],s.front[0],a),y:lerp(s.feet[1],s.front[1],a),h:lerp(s.h,s.front[2],a)};return {x:C.x+(cv.ox+p.x*cv.s-c.F.x)*c.z,y:C.y+(cv.oy+p.y*cv.s-c.F.y)*c.z,h:p.h*cv.s*c.z}};
  let P, ang=0;
  const platePoint=(point,h,view={scale:1,x:0,y:0},scene=s)=>({
    x:C.x+(sceneOffset(scene)+point[0]*cv.s-C.x)*view.scale+view.x,
    y:C.y+(cv.oy+point[1]*cv.s-C.y)*view.scale+view.y,
    h:h*cv.s*view.scale,
  });
  if(last){
    P=platePoint(s.feet,s.h);
  } else if(cue){
    P=mix(
      platePoint(galleryExit?s.front:s.feet,galleryExit?s.front[2]:s.h,roomMove(false,roomTravel)),
      platePoint(nx.feet,nx.h,roomMove(true,1-roomTravel),nx),
      roomBlend,
    );
    if(cue.dissolve)ang=32*Math.sin(roomBlend*Math.PI);
  } else if(cor&&!doorway){
    P=mix(platePoint(s.feet,s.h),platePoint(s.front,s.front[2]),ease(clamp((urp-.06)/.66)));
  } else if(doorway){
    const threshold={x:C.x,y:cv.H*.80,h:cv.H*.30};
    const af=arrTf?{x:arrTf.x+(sceneOffset(nx)+nx.feet[0]*cv.s)*arrTf.z,y:arrTf.y+(cv.oy+nx.feet[1]*cv.s)*arrTf.z,h:nx.h*cv.s*arrTf.z}:platePoint(nx.feet,nx.h,undefined,nx);
    if(doorU<=.50)P=scr(doorU);
    else if(s.k==='arbitration'){const fin=platePoint(nx.feet,nx.h,undefined,nx);const w=clamp((doorU-.50)/.36);P=mix(scr(.50),fin,w*w*(3-2*w)*.5+w*.5);}
    else P=mix(scr(.50),af,ease(clamp((doorU-.50)/.46)));
    ang=90*ease(clamp((doorU-.25)/.18))+90*ease(clamp((doorU-.44)/.10))+180*ease(clamp((doorU-.84)/.13));
  } else {
    P=mix(platePoint(s.feet,s.h),platePoint(nx.feet,nx.h),pn);
    ang=360*pn;
  }
  if(sqCorr){
    const {M,W}=sqCorr, px=(P.x-cv.ox)/cv.s, py=(P.y-cv.oy)/cv.s, d=M[0]*M[0]+M[1]*M[1];
    const fx=(M[0]*(px-M[2])+M[1]*(py-M[3]))/d, fy=(-M[1]*(px-M[2])+M[0]*(py-M[3]))/d;
    const X=W[0]*fx-W[1]*fy+W[2], Y=W[1]*fx+W[0]*fy+W[3], r=Math.sqrt((W[0]*W[0]+W[1]*W[1])/d);
    P={x:cv.ox+X*cv.s,y:cv.oy+Y*cv.s,h:P.h*r};
  }
  if(i===0&&ha>0){ang+=14*Math.sin(now/1500)*ha; P={x:C.x+(P.x-C.x)*hk+hox,y:C.y+(P.y-C.y)*hk+hoy,h:P.h*hk}}
  if(phone){
    if(last) P.y-=contactOffset;
    if(cor&&ur<.78){
      const presence=ease(clamp((ur-.015)/.10))*(1-ease(clamp((ur-.68)/.10)));
      P=mix(P,{x:cv.W*.83,y:cv.H*.71,h:cv.W*.35},presence);
      sa=1-.32*presence;
    }
    const adjustedHeight=Math.min(P.h,cv.W*.78,cv.H*.58);
    const safety=adjustedHeight*.43;
    P={x:clamp(P.x,safety,cv.W-safety),y:clamp(P.y,adjustedHeight+cv.H*.08,cv.H*.91),h:adjustedHeight};
  }
  g2.clearRect(0,0,innerWidth,innerHeight);
  // Life in the statue: a footstep bob while she travels, a slow breath and sway when she stands.
  const PB={x:P.x,y:P.y,h:P.h};
  const moved=lastPB?Math.hypot(P.x-lastPB.x,P.y-lastPB.y):0; lastPB={x:P.x,y:P.y};
  walkPhase+=moved/Math.max(8,P.h*.10); walkAmt+=(clamp(moved/3)-walkAmt)*.2;
  const nowS=now/1000, idleK=1-walkAmt;
  P={x:P.x+Math.sin(nowS*.8)*P.h*.0018*idleK,y:P.y-Math.abs(Math.sin(walkPhase))*P.h*.014*walkAmt+Math.sin(nowS*1.4)*P.h*.0032*idleK,h:P.h*(1+.0035*Math.sin(nowS*1.4)*idleK)};
  let paintedActor=false;
  // Contact shadow on the floor under her feet while she is travelling (the plates carry their own at the plinth).
  const gs=doorway?ease(clamp((doorU-.14)/.12))*(1-ease(clamp((doorU-.88)/.07))):0;
  if(gs>.01){
    g2.save();g2.translate(PB.x,PB.y);g2.scale(1,.15);
    const shg=g2.createRadialGradient(0,0,0,0,0,PB.h*.30);shg.addColorStop(0,'rgba(10,6,3,'+(.62*gs*sa).toFixed(3)+')');shg.addColorStop(.55,'rgba(10,6,3,'+(.28*gs*sa).toFixed(3)+')');shg.addColorStop(1,'rgba(10,6,3,0)');
    g2.fillStyle=shg;g2.beginPath();g2.arc(0,0,PB.h*.30,0,6.283);g2.fill();g2.restore();
  }
  // A weight shift from foot to foot while she walks.
  const roll=Math.sin(walkPhase)*.026*walkAmt;
  g2.save();g2.translate(P.x,P.y);g2.rotate(roll);g2.translate(-P.x,-P.y);
  const drawSetA=(k,al,fallback)=>{
    if(al<=0)return;
    const {arr,nf,fi}=frames(k,ang); let im=arr[fi];
    if(!imageReady(im)){im=null;for(let d=1;d<=nf/2&&!im;d++){for(const j of [(fi+d)%nf,(fi-d+nf)%nf]){if(imageReady(arr[j])){im=arr[j];break}}}}
    if(im)lastActorFrame=im;
    if(!im&&fallback)im=imageReady(heroFallback)?heroFallback:lastActorFrame;
    if(imageReady(im)){
      const sc=im.naturalWidth/FW0, kk=P.h/((FEETY-TOPY)*sc);
      const gl0=(GLOSS[k]??.1)*al*sa, dx=P.x-FEETX*sc*kk, dy=P.y-FEETY*sc*kk, dw=im.naturalWidth*kk, dh=im.naturalHeight*kk;
      if(gl0>.01){
        // A faint mirrored copy under her feet, fading with depth, so she sits on the surface instead of over it.
        const depth=P.h*.26, n=7;
        for(let q=0;q<n;q++){
          g2.save();g2.beginPath();g2.rect(dx-4,P.y+depth*q/n,dw+8,depth/n+1);g2.clip();
          g2.globalAlpha=gl0*Math.pow(1-q/n,1.7);g2.translate(0,2*P.y);g2.scale(1,-1);g2.drawImage(im,dx,dy,dw,dh);g2.restore();
        }
      }
      g2.globalAlpha=al; g2.drawImage(im,dx,dy,dw,dh); g2.globalAlpha=1;
      paintedActor=true;
    }
  };
  g2.globalAlpha=1;
  const actorBlend=cue?roomBlend:pn;
  const nextReady=nx&&imageReady(FRL[nx.fr||nx.k]?.arr[0]);
  const dissolve=nextReady?actorBlend:0;
  drawSetA(s.k,(1-dissolve)*sa,true);
  if(doorway){
    const arrival=ease(clamp((doorU-.62)/.10));
    if(arrival>0)drawSetA(nx.k,arrival);
  } else if(dissolve>0){
    g2.globalCompositeOperation='lighter';
    drawSetA(nx.k,dissolve);
    g2.globalCompositeOperation='source-over';
  }
  if(paintedActor){
    const A0=ambOf(s.k,i), A1=nx?ambOf(nx.k,i+1):null, k1=doorway?ease(clamp((doorU-.62)/.10)):dissolve;
    const A=A0&&A1?{r:lerp(A0.r,A1.r,k1),g:lerp(A0.g,A1.g,k1),b:lerp(A0.b,A1.b,k1),l:lerp(A0.l,A1.l,k1)}:(A0||A1);
    if(A){
      const dark=clamp((.46-A.l)*.9,0,.32);
      g2.globalCompositeOperation='source-atop';
      g2.fillStyle='rgba('+A.r.toFixed(0)+','+A.g.toFixed(0)+','+A.b.toFixed(0)+',.20)';g2.fillRect(PB.x-PB.h*.45,PB.y-PB.h*1.06,PB.h*.9,PB.h*1.12);
      if(dark>.01){g2.fillStyle='rgba(12,8,4,'+dark.toFixed(3)+')';g2.fillRect(PB.x-PB.h*.45,PB.y-PB.h*1.06,PB.h*.9,PB.h*1.12)}
      g2.globalCompositeOperation='source-over';
    }
  }
  if(paintedActor&&doorway){
    // Against the bright doorway she reads as a silhouette, then the room light finds her again.
    const dk=.34*Math.sin(Math.PI*clamp((doorU-.50)/.30));
    if(dk>.01){g2.globalCompositeOperation='source-atop';g2.fillStyle='rgba(22,12,5,'+dk.toFixed(3)+')';g2.fillRect(PB.x-PB.h*.4,PB.y-PB.h*1.05,PB.h*.8,PB.h*1.1);g2.globalCompositeOperation='source-over'}
  }
  if(paintedActor&&dissolve<.5){
    // A soft band of light passes over the bronze, driven by scroll with a slow drift of its own.
    const ph=((nowS/7+sY/2600)%1.7)-.35, bx0=PB.x-PB.h*.34, bw=PB.h*.68, by0=PB.y-PB.h*1.02;
    const sg=g2.createLinearGradient(bx0+bw*ph,by0,bx0+bw*(ph+.28),by0+PB.h*.4);
    sg.addColorStop(0,'rgba(255,236,196,0)');sg.addColorStop(.5,'rgba(255,238,205,'+(.30*sa).toFixed(3)+')');sg.addColorStop(1,'rgba(255,236,196,0)');
    g2.globalCompositeOperation='source-atop';g2.fillStyle=sg;g2.fillRect(bx0,by0,bw,PB.h*1.05);g2.globalCompositeOperation='source-over';
  }
  g2.restore();
  heroFallback.hidden=paintedActor||i!==0;
  const sw=PB.h*.62, shh=PB.h*.10;
  sh.style.width=sw+'px'; sh.style.height=shh+'px'; sh.style.left=(PB.x-sw/2)+'px'; sh.style.top=(PB.y-shh*.55)+'px'; sh.style.opacity=(PB.x<-.05*cv.W||PB.x>cv.W*1.05)?0:.8*sa;
  // ---- content layer
  const ck_=(s.still&&pn>.5)?nx.k:s.k, C1=CP[ck_];
  let co=0, partner=-1;
  if(s.k==='corridor'){
    partner=urp<.30?0:urp<.55?1:2;
    const first=[.035,.30,.55][partner], end=[.30,.55,.79][partner];
    co=ease(clamp((urp-first)/.035))*(1-ease(clamp((urp-end+.045)/.045)));
  } else if(C1 && s.k!=='hero' && !last){
    const arrive=s.k==='office'||s.k==='insights'||SC[i-1]?.still||SC[i-1]?.handoff||WALK.has(SC[i-1]?.k);
    co=s.still?(arrive?1:ease(clamp((u-.10)/.15)))*ease(clamp(Math.abs(pn-.5)/.17)):
      (arrive?1:ease(clamp((u-.015)/.09)))*(1-ease(clamp((u-.60)/.23)));
  }
  if(doorway&&!cor)co=1;
  const contentKey=partner>=0?'partner-'+partner:ck_;
  if(copy.dataset.k!==contentKey){
    copy.dataset.k=contentKey;
    const entry=partner>=0?{k:PT[partner].r,h:PT[partner].n,l:PT[partner].q?[PT[partner].q]:[]}:C1;
    mainRows=setChapterCopy(copy,last?null:entry);
    if(partner>=0){$('pimg').src=PT[partner].img;$('pimg').alt=PT[partner].n;}
  }
  copy.classList.toggle('r',partner>=0);
  copy.classList.toggle('is-door-text',doorway);
  let cursor=0;
  if(doorway)co*=1-ease(clamp((doorU-.46)/.20));
  // The title and each service line step in on a clock, from the moment the room arrives.
  if(rv.k!==contentKey&&!(doorway&&doorU>.84&&rv.k===nx?.k)){rv.k=contentKey;rv.t=0}
  if(rv.k===contentKey&&rv.t<4)rv.t+=dt;
  copy.style.setProperty('--shade',1-ease(cursor));
  timedRows(mainRows,rv.k===contentKey?rv.t:99);
  showCopy(copy,co);
  portrait.style.opacity=partner>=0?co:0;
  portrait.setAttribute('aria-hidden','true');
  const incoming=nx&&nx.k!=='contact'&&nx.k!=='corridor'?CP[nx.k]:null;
  if(incomingCopy.dataset.k!==nx?.k){
    incomingCopy.dataset.k=nx?.k||'';
    incomingRows=setChapterCopy(incomingCopy,incoming);
  }
  let incClock=0;
  if(doorway&&incoming){
    if(doorU>.84){if(rv.k!==nx.k){rv.k=nx.k;rv.t=0}if(rv.t<4)rv.t+=dt;incClock=rv.t}
    else if(doorU<.80&&rv.k===nx.k){rv.k='';rv.t=0}
  }
  cursor=doorway?clamp(incClock/.8):clamp((roomBlend-.56)/.44);
  incomingCopy.style.setProperty('--shade',ease(cursor));
  if(doorway)timedRows(incomingRows,incClock);else wipe(incomingRows,1,true);
  const incomingOpacity=doorway?ease(clamp(incClock/.6)):nx?.k==='rotunda'?ease(clamp((roomBlend-.68)/.12)):ease(cursor);
  showCopy(incomingCopy,incoming?incomingOpacity:0);
  cursor=i===0?clamp((u-.50)/.30):1;
  hero.style.setProperty('--shade',1-ease(cursor));
  showCopy(hero,i===0?1-ease(cursor):0);
  hero.style.transform='translateY('+(-10*ease(cursor))+'px)';
  heroButton.tabIndex=i===0&&cursor<.65?0:-1;
  heroButton.style.pointerEvents=i===0&&cursor<.65?'auto':'none';
  // Keep the hero atmosphere moving until the courtroom takes over.
  const wantVideo=i===0&&!document.hidden;
  if(wantVideo&&!vidOn){vidOn=true;heroVid.play().catch(()=>{});}
  if(!wantVideo&&vidOn){vidOn=false;heroVid.pause();}
  $('hint').style.opacity=i===0&&u<.25?.7:0;
  // Always say which service or section the visitor is in, even while the camera follows the lady.
  const tagName=(doorway&&doorU>.66&&nx)?nx.cap:s.cap;
  const tagEl=$('ct-t');
  if(tagEl.dataset.n!==tagName){tagEl.dataset.n=tagName;tagEl.textContent=tagName}
  $('ct-bar').style.width=(clamp(doorway&&doorU>.66?(doorU-.66)*.5:ur*.8)*100).toFixed(1)+'%';
  $('chapter-tag').style.opacity=(i===0||last)?0:1;
  // Contact arrives on a clock: once the panel scrolls into view it plays by itself and holds.
  const cp=$('contact').querySelector('.flow-copy');
  if(cp){const r=cp.getBoundingClientRect();const want=contactLive?r.top<innerHeight*1.02:r.top<innerHeight*.94;
    if(want!==contactLive){contactLive=want;$('contact').classList.toggle('live',want);stage0.classList.toggle('contact-live',want)}}
  if(sY!==scrollY)queue();
  // Keep the statue breathing between scrolls, at a gentle 30 frames a second.
  if(!document.hidden&&!idleTimer)idleTimer=setTimeout(()=>{idleTimer=0;queue()},34);
}
size();
const hashTarget=document.getElementById(location.hash.slice(1));
const anchorFrame=hashTarget?requestAnimationFrame(()=>hashTarget.scrollIntoView()):0;
return ()=>{
  stopped=true;
  cancelAnimationFrame(raf);
  cancelAnimationFrame(dustRaf);
  clearTimeout(idleTimer);
  cancelAnimationFrame(anchorFrame);
  removeEventListener('scroll',queue);
  removeEventListener('resize',size);
  removeEventListener('pointermove',onMove);
  document.removeEventListener('visibilitychange',queue);
  stage0.removeEventListener('load',queue,true);
  heroVid?.pause();
  rooms.replaceChildren();
  doorsEl.forEach(d=>d.remove());
  occ.remove();occ2.remove();
};

  }, [motion]);
  return (
    <div className={'cine '+(motion?'has-motion':'static-view')+(intro&&motion?' is-intro':'')}>
      <link rel="stylesheet" href="/cinematic/cinematic.css" />
      <link rel="preload" as="image" href="/cinematic/fr_hero/f00.webp" />
      {chk && !ok && (
        <div id="gate" ref={gate} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Disclaimer and user acknowledgement">
          <div className="gbox">
            <img className="glogo" src="/media/logo.png" alt="Lexora Advocates and Consultants" />
            <h1>{DIS_TITLE}</h1>
            <div className="gscroll" tabIndex={0}>
              {DIS_BODY.map((r,i)=>r[0]==='h'?<h3 key={i}>{r[1]}</h3>:<p key={i} className={r[0]==='c'?undefined:'gn'}>{r[1]}</p>)}
            </div>
            <p className="gack">{DIS_ACK}</p>
            {no?<p className="gno" role="status">You have chosen not to proceed. Please close this window to exit the website.</p>:(
              <div className="gbtn"><button type="button" onClick={agree}>I AGREE</button><button type="button" className="alt" onClick={()=>{setNo(true);gate.current.focus();}}>I DISAGREE / EXIT</button></div>
            )}
          </div>
        </div>
      )}
      <div inert={chk&&!ok}>
        <header id="site-tools">
          <a href="#brief" onClick={jump}><img src="/media/logo.png" alt="Lexora Advocates and Consultants" /></a>
          <details>
            <summary>Chapters</summary>
            <nav aria-label="Page chapters">
              {chapters.map(scene=><a key={scene.k} href={'#'+anchors[scene.k]} onClick={jump}>{scene.k==='hero'?'The Brief':scene.k==='property'?'Practice areas':scene.cap}</a>)}
              {!reduce&&<button type="button" onClick={()=>{setStaticView(!staticView);setIntro(false);}}>{staticView?'Play cinematic motion':'Turn off motion'}</button>}
            </nav>
          </details>
        </header>
        <main id="track" style={{'--scroll-length':(totalWeight*220)+'svh'}}>
          {SC.map((scene,index)=>{
            const entry=CP[scene.k], key=anchors[scene.k]||scene.k;
            return <section key={scene.k} className="flow-chapter" id={key} tabIndex={-1} style={{'--chapter-start':chapterStart(index)}}>
              <div className="flow-body">
                <img className="flow-plate" src={scene.plate} alt="" loading={index===0?'eager':'lazy'} decoding="async" />
                <div className="flow-copy">
                  {scene.k==='hero'?<><span>{entry.k}</span><h1>{entry.h}</h1><a href="#contact">{entry.cta}</a></>:
                    scene.k==='corridor'?<><h2>Meet the partners.</h2>{PT.map(partner=><article key={partner.n}><img src={partner.img} alt="" loading="lazy"/><div><h3>{partner.n}</h3><p>{partner.r}</p>{partner.q&&<p>{partner.q}</p>}</div></article>)}</>:
                    scene.k==='contact'?<><Seal/><h2>{entry.h}</h2><ContactForm/><ContactLinks/></>:
                    <><span>{entry?.k}</span><h2>{entry?.h||scene.cap}</h2><ul>{entry?.l.map(line=><li key={line}>{line}</li>)}</ul></>}
                </div>
              </div>
            </section>;
          })}
        </main>
        <div id="stage" tabIndex={-1} hidden={!motion}>
          <img className="stage-poster" src={SC[0].plate} alt="" />
          <div id="rooms" aria-hidden="true" />
          <div id="gallery-shade" aria-hidden="true" />
          <div id="shadow" aria-hidden="true" />
          <img id="statue-poster" src="/cinematic/fr_hero/f00.webp" alt="" />
          <canvas id="gl" aria-hidden="true" /><canvas id="dust" aria-hidden="true" />
          <div id="bloom" aria-hidden="true" />
          <div id="vig" /><div id="grain" />
          <div id="hero" className="in">
            <span className="hk">{CP.hero.k}</span>
            <h1 className="hh">{CP.hero.h}</h1>
            <div className="hero-action"><a id="hcta" href="#contact" onClick={jump}>{CP.hero.cta}</a></div>
          </div>
          <div id="pm" aria-hidden="true"><img id="pimg" alt="" /></div>
          <div id="copy" className="chapter-copy" aria-hidden="true"><span id="ck" data-wipe-row/><h2 id="ch" data-wipe-row/><ul id="cl"/></div>
          <div id="door-copy" className="chapter-copy" aria-hidden="true"><span data-wipe-row/><h2 data-wipe-row/><ul/></div>
          {intro&&<div className="intro-mark"><img src="/media/logo.png" alt="" /><button type="button" onClick={()=>{setIntro(false);document.querySelector('#site-tools summary').focus({preventScroll:true});}}>Skip intro</button></div>}
          <div id="hint" aria-hidden="true">Scroll</div>
          <div id="chapter-tag" aria-hidden="true"><span id="ct-t" /><i><b id="ct-bar" /></i></div>
        </div>
      </div>
    </div>
  );
}

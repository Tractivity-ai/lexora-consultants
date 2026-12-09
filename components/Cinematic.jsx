'use client';
import { useEffect, useState } from 'react';
import { DIS_TITLE, DIS_BODY, DIS_ACK } from './disclaimerText';

export default function Cinematic() {
  const [ok, setOk] = useState(false);
  const [chk, setChk] = useState(false);
  const [no, setNo] = useState(false);
  useEffect(() => { try { if (sessionStorage.getItem('lx_ok') === '1') setOk(true); } catch (e) {} setChk(true); }, []);
  useEffect(() => { if (!ok) { document.documentElement.style.overflow = 'hidden'; } }, [ok]);
  const agree = () => { try { sessionStorage.setItem('lx_ok', '1'); } catch (e) {} setOk(true); };
  useEffect(() => {
    if (!ok) return;

const IW=1344, IH=752, FEETY=666, TOPY=25, FEETX=240, FW0=480;
// door=[x0,y0,x1,y1] on the plate, feet=plinth top centre, h=statue height, front=[x,y,h] standing in front of the exit door, plh=plinth height (px on plate)
const SC=[
 {k:'hero',plate:'/cinematic/plates/hero.jpg',nf:36,door:[1003,207,1150,560],feet:[644,574],h:326,front:[1078,578,215],plh:70,mode:'side',go:'glide',match:[[658,631,344],[670,448,200]],w:.5,cap:'Morning'},
 {k:'property',plate:'/cinematic/plates/property.jpg',nf:24,door:[952,120,1105,448],feet:[668,416],h:190,front:[1030,455,130],plh:38,mode:'side',go:'glide',still:1,w:2.6,cap:'Property'},
 {k:'banking',plate:'/cinematic/plates/banking.jpg',nf:24,door:[952,120,1105,448],feet:[668,416],h:190,front:[1030,455,130],plh:38,mode:'side',cap:'Banking, finance and recovery'},
 {k:'office',plate:'/cinematic/office2.jpg',nf:36,door:[228,68,453,541],feet:[948.7,492.6],h:225.6,front:[340,548,235],plh:26,mode:'side',ent:[900,470,1.15],cap:'Corporate and MSME'},
 {k:'arbitration',plate:'/cinematic/plates/arbitration.jpg',nf:24,door:[975,38,1128,398],feet:[665,430],h:170,front:[1050,405,120],plh:27,mode:'side',cap:'Arbitration'},
 {k:'court',plate:'/cinematic/court2.jpg',nf:36,door:[977,331,1105,492],feet:[665,625.6],h:252,front:[1041,508,118],plh:26,mode:'side',cap:'Litigation'},
 {k:'family',plate:'/cinematic/plates/family.jpg',nf:24,door:[872,12,1110,498],feet:[745,452],h:300,front:[990,508,290],plh:80,mode:'side',cap:'Family law'},
 {k:'firm',plate:'/cinematic/plates/firm.jpg',nf:24,door:[1018,273,1155,558],feet:[1070,592],h:260,front:[1086,566,190],plh:50,mode:'side',cap:'The firm'},
 {k:'rotunda',plate:'/cinematic/plates/rotunda.jpg',nf:24,door:[878,508,982,700],feet:[668,658],h:250,front:[930,704,150],plh:70,mode:'side',cap:'Mission and vision'},
 {k:'corridor',plate:'/cinematic/plates/s1.jpg',nf:24,door:[541,248,797,574],feet:[672,735],h:330,front:[668,592,205],plh:0,mode:'away',dfeet:[668,578],dh:205,exit:'/cinematic/plates/s3.jpg',w:2,cap:'Partners'},
 {k:'group',plate:'/cinematic/plates/group.jpg',fr:'hero',nf:36,door:[0,0,10,10],feet:[1139,590],h:345,front:[1139,590,345],plh:0,mode:'side',go:'glide',ent:[1060,520,1.1],cap:'The partners'},
 {k:'insights',plate:'/cinematic/plates/insights.jpg',nf:24,door:[820,38,1032,506],feet:[372,478],h:230,front:[925,515,240],plh:65,mode:'side',cap:'Insights'},
 {k:'contact',plate:'/cinematic/plates/contact.jpg',fr:'hero',nf:36,door:[0,0,10,10],feet:[792,548],h:235,front:[792,548,235],plh:96,mode:'side',ent:[792,430,1.35],cap:'Contact'}
];
const CP={
 hero:{k:'Lexora Advocates & Consultants, Nagpur',h:'Committed to protecting your rights with precision and dedication.',l:[],cta:'Speak with us'},
 property:{k:'Property and real estate',h:'Ownership, checked before it matters.',l:['Title verification and legal search reports','Conveyancing and documentation','RERA compliance and representation']},
 banking:{k:'Banking, finance and recovery',h:'From sanction to recovery, in good order.',l:['Security and loan documents','SARFAESI, DRT and DRAT proceedings','Section 138 cheque matters']},
 office:{k:'Corporate and MSME advisory',h:'Contracts that hold.',l:['Drafting and vetting','Labour advisory, compliance and risk assessment','Retainer advisory']},
 arbitration:{k:'Arbitration, mediation and conciliation',h:'Not every matter needs a courtroom.',l:['Settlement and conciliation','Enforcement and challenge of awards']},
 court:{k:'Litigation and public institutions',h:'Prepared for the hearing long before it.',l:['Bombay High Court, Nagpur Bench, district courts and tribunals','Government, PSU and statutory advisory']},
 family:{k:'Family law',h:'Handled with care.',l:['Family law and matrimonial disputes']},
 firm:{k:'The firm',h:'Every opinion we write must stand the test of law if challenged tomorrow.',l:['Senior partner involvement in all critical matters','Advice rooted in practical litigation experience']},
 rotunda:{k:'Mission and vision',h:'At Lexora, the law is not treated as theory; it is applied as a solution.',l:['Compliance, clear communication and time-bound delivery','Litigation-backed, practically enforceable advice']},
 contact:{k:'Contact',h:'Let us begin with the facts of your matter, wherever you are.',l:['<a href="tel:+917304916240">Call 73049 16240</a>','<a href="https://wa.me/917304916240" target="_blank" rel="noreferrer">WhatsApp us</a>','<a href="mailto:lexoraconsultants@gmail.com">lexoraconsultants@gmail.com</a>','56, Opposite Kumbhalkar College, Ganeshpeth, Nagpur 440018']},
 insights:{k:'Insights',h:'Plain answers to real questions.',l:['What title verification checks','What a Section 138 notice means','How arbitration works']}
};
const PT=[
 {img:'/media/shahid.webp',n:'Adv. Shahid Raza',r:'Senior Partner',q:'Every opinion is argued against first.'},
 {img:'/media/shreyash.webp',n:'Adv. Shreyash Kumbhalkar',r:'Founding Partner',q:'Advice built to hold when challenged.'},
 {img:'/media/adesh.webp',n:'Adv. Adesh Thakur',r:'Founding Partner',q:'Prepared for the hearing long before it.'}
];
const $=id=>document.getElementById(id);
const N=SC.length;
const Wt=SC.map(x=>x.w||1),TW=Wt.reduce((a,b)=>a+b,0),B=[0];Wt.forEach(w=>B.push(B[B.length-1]+w));
document.getElementById('track').style.height=(TW*320)+'vh';
const rooms=document.getElementById('rooms');
const ENT=[],worlds=[],fulls=[]; let heroVid=null, vidOn=false; const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
SC.forEach((s,i)=>{
  let f;
  if(s.k==='hero'){
    f=document.createElement('video'); f.className='plate'; f.poster=s.plate; f.muted=true; f.loop=true; f.playsInline=true; f.preload='auto'; f.setAttribute('muted',''); f.setAttribute('playsinline',''); ['mp4','webm'].forEach(x=>{const so=document.createElement('source'); so.src='/cinematic/hero_loop.'+x; so.type='video/'+x; f.appendChild(so)}); heroVid=f;
  } else { f=document.createElement('img'); f.className='plate'; f.src=s.plate; f.alt=''; }
  f.style.opacity=0; f.style.transformOrigin='0 0'; rooms.appendChild(f); fulls.push(f);
  const w=document.createElement('div'); w.style.cssText='position:absolute;left:0;top:0;width:1344px;height:752px;transform-origin:0 0;display:none';
  const wp=s.exit||s.plate;
  let h='<img src="'+wp+'" alt="" style="display:block;width:1344px;height:752px">';
  const nx=SC[i+1];
  if(nx){
    const [x0,y0,x1,y1]=s.door, DW=x1-x0, DH=y1-y0, iw=DH*IW/IH;
    const ne=nx.ent||[IW/2,IH/2,1], q=ne[2], kk=DH*q/IH, pl=Math.min(0,Math.max(DW-IW*kk,DW/2-ne[0]*kk)), pt=Math.min(0,Math.max(DH-DH*q,DH/2-ne[1]*kk));
    ENT[i]={q,ex:(DW/2-pl)/kk,ey:(DH/2-pt)/kk};
    h+='<div style="position:absolute;left:'+x0+'px;top:'+y0+'px;width:'+DW+'px;height:'+DH+'px;overflow:hidden;background:#1a0f06"><img src="'+nx.plate+'" alt="" style="position:absolute;height:'+(DH*q)+'px;width:'+(iw*q)+'px;left:'+pl+'px;top:'+pt+'px;filter:brightness(1.1)"><div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(255,225,170,.25),rgba(0,0,0,0) 70%)"></div></div>';
    h+='<div class="lf" style="position:absolute;left:'+x0+'px;top:'+y0+'px;width:'+(DW/2)+'px;height:'+DH+'px;transform-origin:0 50%;background:url('+wp+') -'+x0+'px -'+y0+'px/1344px 752px no-repeat;backface-visibility:hidden"></div>';
    h+='<div class="lf" style="position:absolute;left:'+(x0+DW/2)+'px;top:'+y0+'px;width:'+(DW/2)+'px;height:'+DH+'px;transform-origin:100% 50%;background:url('+wp+') -'+(x0+DW/2)+'px -'+y0+'px/1344px 752px no-repeat;backface-visibility:hidden"></div>';
  }
  w.innerHTML=h; rooms.appendChild(w); worlds.push(w);
});
const ovs=['s1','s2','s3'].map(n=>{const f=document.createElement('img');f.className='plate';f.src='/cinematic/plates/'+n+'.jpg';f.alt='';f.style.opacity=0;f.style.transformOrigin='0 0';rooms.appendChild(f);return f});
const sq=document.createElement('canvas');sq.width=1344;sq.height=752;sq.style.cssText='position:absolute;left:0;top:0;width:1344px;height:752px;transform-origin:0 0;opacity:0;pointer-events:none';rooms.insertBefore(sq,rooms.firstChild);
const sqc=sq.getContext('2d'),SQ=[[],[]];let sqLoad=false,sqLast=-1;
function sqEnsure(){if(sqLoad)return;sqLoad=true;['seq_a','seq_b'].forEach((d,k)=>{for(let j=0;j<40;j++){const im=new Image();im.src='/cinematic/'+d+'/f'+String(j).padStart(2,'0')+'.webp';SQ[k].push(im)}})}
let sqMode=-1,sqHas=false;
function sqPlace(m,j){const key=m*1000+(j||0);if(sqMode===key)return;sqMode=key;if(m===0)rooms.insertBefore(sq,rooms.firstChild);else rooms.insertBefore(sq,fulls[j].nextSibling)}
function sqDraw(x){
  const k=x<40?0:1,j=Math.min(39,Math.max(0,Math.round(k?x-40:x))); let im=SQ[k][j];
  if(!(im&&im.complete&&im.naturalWidth)){im=null;for(let d=1;d<40&&!im;d++){for(const jj of [j-d,j+d]){const c=SQ[k][jj];if(c&&c.complete&&c.naturalWidth){im=c;break}}}}
  const key=k*100+j; if(!im) return; sqHas=true; if(sqLast===key) return; sqLast=key; sqc.drawImage(im,0,0,1344,752);
}
const bloom=document.getElementById('bloom'),gl=document.getElementById('gl'),sh=document.getElementById('shadow'),c1=document.getElementById('c1');
const g2=gl.getContext('2d');
const FRL={};
function ensure(k){
  if(!k||FRL[k]) return FRL[k];
  const s=SC.find(x=>x.k===k), arr=[]; let n=0;
  const done=new Promise(res=>{for(let i=0;i<s.nf;i++){const im=new Image();im.onload=im.onerror=()=>{if(++n===s.nf)res()};im.src='/cinematic/fr_'+(s.fr||k)+'/f'+String(i).padStart(2,'0')+'.webp';arr.push(im)}});
  return FRL[k]={arr,done,nf:s.nf};
}
document.documentElement.style.overflow='hidden';
const stage0=$('stage');
Promise.all([ensure('hero').done,ensure('property').done]).then(()=>{
  const l=$('load');l.style.opacity=0;setTimeout(()=>l.remove(),900);
  const br=$('brand'),it=$('intro');
  setTimeout(()=>br.classList.add('in'),200);
  setTimeout(()=>{br.classList.add('dock');it.style.opacity=0},2000);
  setTimeout(()=>{$('hero').classList.add('in')},2600);
  setTimeout(()=>{it.remove();document.documentElement.style.overflow='';$('copy').dataset.ready='1'},3400);
});
function size(){const d=Math.min(devicePixelRatio,2);gl.width=innerWidth*d;gl.height=innerHeight*d;g2.setTransform(d,0,0,d,0,0)}
addEventListener('resize',size); size();
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
const lerp=(a,b,t)=>a+(b-a)*t;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
function cover(){const W=innerWidth,H=innerHeight,s=Math.max(W/IW,H/IH);return {s,ox:(W-IW*s)/2,oy:(H-IH*s)/2,W,H}}
const mix=(p,q,k)=>({x:lerp(p.x,q.x,k),y:lerp(p.y,q.y,k),h:lerp(p.h,q.h,k)});
let lastSeg=-1,raf=0;
let mx=.5,my=.5,sx=.5,sy=.5;
const onMove=e=>{mx=e.clientX/innerWidth;my=e.clientY/innerHeight}; addEventListener('pointermove',onMove);
let tPrev=performance.now();
function tick(){
  raf=requestAnimationFrame(tick);
  const max=document.documentElement.scrollHeight-innerHeight;
  const t=max>0?clamp(scrollY/max):0;
  const tt=t*TW; let sg=0; while(sg<N-1&&tt>B[sg+1]-1e-9) sg++; const ur=clamp((tt-B[sg])/Wt[sg]);
  const i=Math.max(0,sg), s=SC[i], nx=SC[i+1], last=!nx;
  const cor=s.k==='corridor', u=cor?clamp((ur-.78)/.22):ur;
  if(i<=1)sqEnsure();
  if(i!==lastSeg){lastSeg=i; ensure(s.k); ensure(nx&&nx.k); const n2=SC[i+2]; ensure(n2&&n2.k);}
  const now=performance.now(), dt=Math.min(.05,(now-tPrev)/1000); tPrev=now;
  const ha=(i===0)?1-clamp(u/.06):0;
  sx+=(mx-sx)*.05; sy+=(my-sy)*.05;
  const hk=1+ha*(.010+.008*Math.sin(now/2600)), hox=ha*(.5-sx)*16, hoy=ha*(.5-sy)*9;
  const cv=cover(), C={x:cv.W/2,y:cv.H/2};
  const [dx0,dy0,dx1,dy1]=s.door, DW=dx1-dx0, DH=dy1-dy0;
  const Dc={x:cv.ox+(dx0+dx1)/2*cv.s,y:cv.oy+(dy0+dy1)/2*cv.s};
  const Zd=Math.max(1.25,.80*cv.H/(DH*cv.s)), Zh=cv.W/(DW*cv.s)*1.04, Zo=Zh*DH/IH;
  const camAt=uu=>{const e=ease(clamp((uu-.26)/.26));let zz=lerp(1+.05*clamp(uu/.26),Zd,e);zz=lerp(zz,Zh,ease(clamp((uu-.52)/.20)));
    let fx=lerp(IW/2,(dx0+dx1)/2,e), fy=lerp(IH/2,(dy0+dy1)/2,e); const hw=cv.W/(2*cv.s*zz), hh=cv.H/(2*cv.s*zz);
    fx=hw*2>=IW?IW/2:clamp(fx,hw,IW-hw); fy=hh*2>=IH?IH/2:clamp(fy,hh,IH-hh);
    return {z:zz,F:{x:cv.ox+fx*cv.s,y:cv.oy+fy*cv.s}}};
  const open=ease(clamp((u-.48)/.16)), eC=ease(clamp((u-.72)/.24));
  const glide=!last&&s.go==='glide';
  const E=ENT[i]||{q:1,ex:IW/2,ey:IH/2}, zq=Zo*E.q;
  const ug=u;
  const pn=glide?(s.still?ease(clamp((ug-.42)/.52)):ease(clamp((ug-.30)/.42))):0;
  const M=glide&&s.match; let pm=0,mk=1,mxa=0,may=0,Ps={x:0,y:0};
  if(M){pm=ease(clamp((ug-.08)/.80)); const Hs={x:cv.ox+s.match[0][0]*cv.s,y:cv.oy+s.match[0][1]*cv.s}; Ps={x:cv.ox+s.match[1][0]*cv.s,y:cv.oy+s.match[1][1]*cv.s}; mk=lerp(s.match[0][2]/s.match[1][2],1,pm); mxa=lerp(Hs.x,Ps.x,pm); may=lerp(Hs.y,Ps.y,pm)}
  const gx=glide?(M?ease(clamp((pm-.3)/.3)):ease(clamp((ug-(s.still?.42:.30))/.16))):0;
  const inWorld=glide?false:(last||u<.72);
  const cam=last?{z:1+.04*u,F:C}:camAt(u);
  worlds.forEach((w,j)=>{w.style.display=(j===i&&inWorld)?'block':'none'});
  fulls.forEach((f,j)=>{if(glide){if(j!==i&&j!==i+1)f.style.opacity=0}else f.style.opacity=(!last&&j===i+1&&!inWorld)?1:0});
  if(!(glide&&s.still)){sq.style.opacity=0}
  if(inWorld){
    const w=worlds[i];
    w.style.transform='translate('+(C.x+(cv.ox-cam.F.x)*cam.z)+'px,'+(C.y+(cv.oy-cam.F.y)*cam.z)+'px) scale('+(cv.s*cam.z)+')';
    const lf=w.querySelectorAll('.lf');
    if(lf.length){const p=DW*2; lf[0].style.transform='perspective('+p+'px) rotateY('+(-open*112)+'deg)'; lf[1].style.transform='perspective('+p+'px) rotateY('+(open*112)+'deg)'}
  } else if(glide){
    const bl=Math.sin(pn*Math.PI)*2, around=(k,tx,ty)=>'translate('+(tx-(k-1)*cv.W/2)+'px,'+(ty-(k-1)*cv.H/2)+'px) scale('+k+')';
    if(M){fulls[i].style.transform=around(hk,hox,hoy); fulls[i+1].style.transform='translate('+(mxa-Ps.x*mk)+'px,'+(may-Ps.y*mk)+'px) scale('+mk+')'; fulls[i].style.opacity=1; fulls[i].style.filter=fulls[i+1].style.filter='none';
      fulls[i+1].style.opacity=0;
      if(nx.still){sqEnsure(); sqDraw(39); if(!sqHas) fulls[i+1].style.opacity=ease(clamp((pm-.10)/.5)); sq.style.transform='translate('+(mxa-Ps.x*mk)+'px,'+(may-Ps.y*mk)+'px) scale('+mk+') translate('+cv.ox+'px,'+cv.oy+'px) scale('+cv.s+')'; sq.style.opacity=ease(clamp((pm-.10)/.5)); sqPlace(1,i+1)}}
    else if(s.still){
      fulls[i].style.transform=fulls[i+1].style.transform='none'; fulls[i].style.filter=fulls[i+1].style.filter='none';
      const bk=ease(clamp((pn-.95)/.05)), st=ease(clamp((ug-.04)/.34));
      sqEnsure(); sqDraw(pn>0?clamp(pn,0,1)*79:39*(1-st));
      sq.style.transform='translate('+cv.ox+'px,'+cv.oy+'px) scale('+cv.s+')'; sq.style.opacity=1; sqPlace(0);
      fulls[i].style.opacity=sqHas?0:1; fulls[i+1].style.opacity=bk;
    }
    else{
    fulls[i].style.transform=around(hk*(1+.05*pn),hox-pn*.06*cv.W,hoy); fulls[i+1].style.transform=around(1+.05*(1-pn),(1-pn)*.06*cv.W,0);
    fulls[i].style.opacity=1; fulls[i+1].style.opacity=pn;
    fulls[i].style.filter=fulls[i+1].style.filter=bl>.05?'blur('+bl+'px)':'none';}
  } else {
    const z2=lerp(zq,1.0,eC), fx=lerp(cv.ox+E.ex*cv.s,C.x,eC), fy=lerp(cv.oy+E.ey*cv.s,C.y,eC);
    fulls[i+1].style.transform='translate('+(C.x-fx*z2)+'px,'+(C.y-fy*z2)+'px) scale('+z2+')';
  }
  let sa=1;
  if(cor){
    const live=ur<.78;
    const o=[live?1-ease(clamp((ur-.28)/.05)):0, live?ease(clamp((ur-.28)/.05))*(1-ease(clamp((ur-.52)/.05))):0, live?ease(clamp((ur-.52)/.05)):0];
    ovs.forEach((v,j)=>{v.style.opacity=o[j]});
  } else if(ovs.some(v=>v.style.opacity!=='0')){ovs.forEach(v=>{v.style.opacity=0})}
  bloom.style.opacity=(last||glide)?0:.5*Math.sin(clamp((u-.50)/.26)*Math.PI);
  // ---- statue
  const scr=(uu)=>{const c=camAt(uu),a=ease(clamp((uu-.08)/.38));const fe=s.dfeet||s.feet,fh=s.dh||s.h;const p={x:lerp(fe[0],s.front[0],a),y:lerp(fe[1],s.front[1],a),h:lerp(fh,s.front[2],a)};return {x:C.x+(cv.ox+p.x*cv.s-c.F.x)*c.z,y:C.y+(cv.oy+p.y*cv.s-c.F.y)*c.z,h:p.h*cv.s*c.z}};
  let P, ang=0;
  const side=s.mode==='side'?(s.front[0]>s.feet[0]?1:-1):0;
  if(last){
    P=scr(0);
  } else {
    const R={x:C.x,y:cv.H*.80,h:cv.H*.30};
    const zo=lerp(zq,1.0,eC), osx=cv.ox+nx.feet[0]*cv.s, osy=cv.oy+nx.feet[1]*cv.s, ofx=lerp(cv.ox+E.ex*cv.s,C.x,eC), ofy=lerp(cv.oy+E.ey*cv.s,C.y,eC);
    const oW={x:C.x+(osx-ofx)*zo,y:C.y+(osy-ofy)*zo,h:nx.h*cv.s*zo};
    const oF={x:oW.x,y:oW.y+nx.plh*cv.s*zo,h:oW.h};
    if(cor&&ur<.78){
      const m=(x,y,h)=>({x:cv.ox+x*cv.s,y:cv.oy+y*cv.s,h:h*cv.s});
      P=mix(m(s.feet[0],s.feet[1],s.h),m(s.dfeet[0],s.dfeet[1],s.dh),ease(clamp((ur-.06)/.66)));
    } else
    if(glide){
      const f0={x:cv.ox+s.feet[0]*cv.s,y:cv.oy+s.feet[1]*cv.s,h:s.h*cv.s}, o2={x:cv.ox+nx.feet[0]*cv.s,y:cv.oy+nx.feet[1]*cv.s,h:nx.h*cv.s};
      if(M){const Fp={x:cv.ox+nx.feet[0]*cv.s,y:cv.oy+nx.feet[1]*cv.s}; P={x:mxa+(Fp.x-Ps.x)*mk,y:may+(Fp.y-Ps.y)*mk,h:nx.h*cv.s*mk}} else if(s.still) P=mix(f0,o2,pn); else P=mix(f0,o2,ease(clamp((ug-.42)/.46)));
    } else
    if(u<=.50) P=scr(u);
    else if(u<=.72) P=mix(scr(.50),R,ease(clamp((u-.50)/.22)));
    else {P=mix(R,{x:cv.ox+nx.feet[0]*cv.s,y:cv.oy+nx.feet[1]*cv.s,h:nx.h*cv.s},eC)}
    if(cor) ang=ur<.78?(-180*ease(clamp((ur-.02)/.12))):(-180-180*ease(clamp((u-.88)/.09))); else
    if(glide) ang=M?0:s.still?360*pn:(nx.feet[0]*1>s.feet[0]?1:-1)*90*ease(clamp((ug-.36)/.08))*(1-ease(clamp((ug-.82)/.12))); else
    if(side) ang=side*(90*ease(clamp((u-.02)/.08))+90*ease(clamp((u-.44)/.10))+180*ease(clamp((u-.88)/.09)));
    else ang=180*ease(clamp((u-.02)/.12))+180*ease(clamp((u-.88)/.09));
  }
  if(i===0&&ha>0){ang+=14*Math.sin(now/1500)*ha; P={x:C.x+(P.x-C.x)*hk+hox,y:C.y+(P.y-C.y)*hk+hoy,h:P.h*hk}}
  g2.clearRect(0,0,innerWidth,innerHeight);
  const drawSetA=(k,al)=>{
    const set=FRL[k]; if(!set) return;
    const nf=set.nf, fi=Math.floor((((ang%360)+360)%360)/360*nf+.5)%nf; let im=set.arr[fi];
    if(!(im&&im.complete&&im.naturalWidth)){im=null;for(let d=1;d<=nf/2&&!im;d++){for(const j of [(fi+d)%nf,(fi-d+nf)%nf]){const c=set.arr[j];if(c&&c.complete&&c.naturalWidth){im=c;break}}}}
    if(im&&im.complete&&im.naturalWidth){
      const sc=im.naturalWidth/FW0, kk=P.h/((FEETY-TOPY)*sc);
      g2.globalAlpha=al; g2.drawImage(im,P.x-FEETX*sc*kk,P.y-FEETY*sc*kk,im.naturalWidth*kk,im.naturalHeight*kk); g2.globalAlpha=1;
    }
  };
  g2.globalAlpha=1; drawSetA(s.k,glide?1-gx:sa);
  if(!last){const lb=glide?gx:ease(clamp((u-.62)/.10)); if(lb>0) drawSetA(nx.k,lb)}
  const sw=P.h*.62, shh=P.h*.10;
  sh.style.width=sw+'px'; sh.style.height=shh+'px'; sh.style.left=(P.x-sw/2)+'px'; sh.style.top=(P.y-shh*.55)+'px'; sh.style.opacity=(P.x<-.05*cv.W||P.x>cv.W*1.05)?0:.8*sa;
  // ---- content layer
  const ck_=(s.still&&pn>.5)?nx.k:s.k, C1=CP[ck_]||{k:'',h:'',l:[]}, cp=$('copy');
  if(cp.dataset.k!==ck_){
    cp.dataset.k=ck_;
    if(s.k==='corridor'){cp.dataset.pi='-1'}
    else{
      $('ck').textContent=C1.k; $('ch').textContent=C1.h;
      $('cl').innerHTML=C1.l.map(x=>'<li>'+x+'</li>').join('');
      const b=$('cta'); b.style.display=C1.cta?'inline-flex':'none'; b.textContent=C1.cta||'';
    }
  }
  let co=0;
  if(s.k==='corridor'){
    const pi=ur<.30?0:ur<.55?1:2, wn=[[.07,.26],[.34,.50],[.58,.76]][pi];
    co=ease(clamp((ur-wn[0])/.03))*(1-ease(clamp((ur-wn[1]+.03)/.03)));
    if(cp.dataset.pi!==String(pi)){cp.dataset.pi=String(pi);const P=PT[pi];$('ck').textContent=P.r;$('ch').textContent=P.n;$('cl').innerHTML='<li>'+P.q+'</li>';$('cta').style.display='none';$('pimg').src=P.img}
    $('pm').style.opacity=0;
  } else {
    const pst=SC[i-1]&&SC[i-1].still;
    co=(s.k==='group'||s.k==='hero')?0:s.still?ease(clamp((u-.22)/.12))*(1-ease(clamp(1-Math.abs(pn-.5)/.25))):(pst?1:ease(clamp((u-.03)/.09)))*(1-ease(clamp((u-.30)/.08)));
    if(last) co=1;
    $('pm').style.opacity=0;
  }
  cp.classList.toggle('r',s.k==='corridor');
  cp.style.opacity=co; cp.style.transform='translateY('+((1-co)*18)+'px)'; cp.style.pointerEvents=co>.5?'auto':'none';
  const hr=$('hero'), hf=i===0?1-ease(clamp((u-.03)/.10)):0;
  hr.style.opacity=hf; hr.style.transform='translateY('+((1-hf)*-14)+'px)'; hr.style.pointerEvents=hf>.5?'auto':'none';
  hr.classList.toggle('sc',i!==0||u>.02);
  if(heroVid&&!still){const want=i===0&&u<.9; if(want&&!vidOn){vidOn=true;const pr=heroVid.play(); if(pr&&pr.catch)pr.catch(()=>{vidOn=false})} else if(!want&&vidOn){vidOn=false;heroVid.pause()}}
  document.getElementById('hint').style.opacity=t<.01?.6:0;
}
tick();
return ()=>{cancelAnimationFrame(raf);removeEventListener('resize',size);removeEventListener('pointermove',onMove);document.documentElement.style.overflow=''};

  }, [ok]);
  return (
    <div className="cine">
      <link rel="stylesheet" href="/cinematic/cinematic.css" />
      {chk && !ok && (
        <div id="gate" role="dialog" aria-modal="true" aria-label="Disclaimer and user acknowledgement">
          <div className="gbox">
            <img className="glogo" src="/media/logo.png" alt="Lexora Advocates and Consultants" />
            <h1>{DIS_TITLE}</h1>
            <div className="gscroll" tabIndex={0}>
              {DIS_BODY.map((r, i) => r[0] === 'h' ? <h3 key={i}>{r[1]}</h3> : r[0] === 'c' ? <p key={i}>{r[1]}</p> : <p key={i} className="gn">{r[1]}</p>)}
            </div>
            <p className="gack">{DIS_ACK}</p>
            {no ? <p className="gno">You have chosen not to proceed. Please close this window to exit the website.</p> : (
              <div className="gbtn"><button type="button" onClick={agree}>I AGREE</button><button type="button" className="alt" onClick={() => setNo(true)}>I DISAGREE / EXIT</button></div>
            )}
          </div>
        </div>
      )}
      <div id="track" />
      <div id="stage">
        <div id="rooms" />
        <div id="shadow" />
        <canvas id="gl" />
        <div id="bloom" style={{position:'absolute',inset:0,pointerEvents:'none',opacity:0,background:'radial-gradient(ellipse at 50% 55%,rgba(255,226,170,.85),rgba(255,200,130,.35) 45%,rgba(40,20,0,0) 75%)'}} />
        <div id="vig" /><div id="grain" />
        <div id="intro" />
        <div id="hero">
          <span className="hk">Lexora Advocates &amp; Consultants, Nagpur</span>
          <h1 className="hh">{'Committed to protecting your rights with precision and dedication.'.split(' ').map((w, i) => <span className="hw" key={i}><i style={{ transitionDelay: (0.25 + i * 0.09) + 's' }}>{w}</i></span>)}</h1>
          <a id="hcta" href="#contact" onClick={(e)=>{e.preventDefault();window.scrollTo({top:document.documentElement.scrollHeight,behavior:'smooth'})}}>Speak with us</a>
        </div>
        <div id="pm"><div id="pglow" /><img id="pimg" alt="" /></div>
        <div id="copy"><span id="ck" /><h2 id="ch" /><ul id="cl" /><a id="cta" href="#contact" onClick={(e)=>{e.preventDefault();window.scrollTo({top:document.documentElement.scrollHeight,behavior:'smooth'})}} /></div>
        <img id="brand" src="/media/logo.png" alt="Lexora Advocates and Consultants" />
        <div id="hint">Scroll</div>
        <div id="load">Loading</div>
      </div>
    </div>
  );
}

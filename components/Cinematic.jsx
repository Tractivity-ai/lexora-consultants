'use client';
import { useEffect } from 'react';

export default function Cinematic() {
  useEffect(() => {

const IW=1344, IH=752, FEETY=666, TOPY=25, FEETX=240, FW0=480;
// door=[x0,y0,x1,y1] on the plate, feet=plinth top centre, h=statue height, front=[x,y,h] standing in front of the exit door, plh=plinth height (px on plate)
const SC=[
 {k:'hero',plate:'/cinematic/plates/hero.jpg',nf:36,door:[1003,207,1150,560],feet:[657,598],h:330,front:[1078,578,215],plh:70,mode:'side',go:'glide',cap:'Morning'},
 {k:'property',plate:'/cinematic/plates/property.jpg',nf:24,door:[952,120,1105,448],feet:[668,416],h:190,front:[1030,455,130],plh:38,mode:'side',go:'glide',cap:'Property'},
 {k:'banking',plate:'/cinematic/plates/banking.jpg',nf:24,door:[938,215,1092,515],feet:[662,492],h:200,front:[1015,520,150],plh:50,mode:'side',cap:'Banking, finance and recovery'},
 {k:'office',plate:'/cinematic/office2.jpg',nf:36,door:[228,68,453,541],feet:[948.7,492.6],h:225.6,front:[340,548,235],plh:26,mode:'side',cap:'Corporate and MSME'},
 {k:'arbitration',plate:'/cinematic/plates/arbitration.jpg',nf:24,door:[975,38,1128,398],feet:[665,430],h:170,front:[1050,405,120],plh:27,mode:'side',cap:'Arbitration'},
 {k:'court',plate:'/cinematic/court2.jpg',nf:36,door:[977,331,1105,492],feet:[665,625.6],h:252,front:[1041,508,118],plh:26,mode:'side',cap:'Litigation'},
 {k:'family',plate:'/cinematic/plates/family.jpg',nf:24,door:[872,12,1110,498],feet:[745,452],h:300,front:[990,508,290],plh:80,mode:'side',cap:'Family law'},
 {k:'firm',plate:'/cinematic/plates/firm.jpg',nf:24,door:[1018,273,1155,558],feet:[1070,592],h:260,front:[1086,566,190],plh:50,mode:'side',cap:'The firm'},
 {k:'rotunda',plate:'/cinematic/plates/rotunda.jpg',nf:24,door:[878,508,982,700],feet:[668,658],h:250,front:[930,704,150],plh:70,mode:'side',cap:'Mission and vision'},
 {k:'corridor',plate:'/cinematic/plates/corridor.jpg',nf:24,door:[552,252,748,575],feet:[672,735],h:330,front:[650,585,180],plh:0,mode:'away',cap:'Partners'},
 {k:'insights',plate:'/cinematic/plates/insights.jpg',nf:24,door:[820,38,1032,506],feet:[372,478],h:230,front:[925,515,240],plh:65,mode:'side',cap:'Insights'}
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
 insights:{k:'Insights',h:'Plain answers to real questions.',l:['What title verification checks','What a Section 138 notice means','How arbitration works']}
};
const PT=[
 {img:'/media/shahid.webp',n:'Adv. Shahid Raza',r:'Senior Partner',q:'Every opinion is argued against first.'},
 {img:'/media/shreyash.webp',n:'Adv. Shreyash Kumbhalkar',r:'Founding Partner',q:'Advice built to hold when challenged.'},
 {img:'/media/adesh.webp',n:'Adv. Adesh Thakur',r:'Founding Partner',q:'Prepared for the hearing long before it.'}
];
const $=id=>document.getElementById(id);
const N=SC.length;
document.getElementById('track').style.height=(N*320)+'vh';
const rooms=document.getElementById('rooms');
const worlds=[],fulls=[];
SC.forEach((s,i)=>{
  const f=document.createElement('img'); f.className='plate'; f.src=s.plate; f.alt=''; f.style.opacity=0; f.style.transformOrigin='0 0'; rooms.appendChild(f); fulls.push(f);
  const w=document.createElement('div'); w.style.cssText='position:absolute;left:0;top:0;width:1344px;height:752px;transform-origin:0 0;display:none';
  let h='<img src="'+s.plate+'" alt="" style="display:block;width:1344px;height:752px">';
  const nx=SC[i+1];
  if(nx){
    const [x0,y0,x1,y1]=s.door, DW=x1-x0, DH=y1-y0, iw=DH*IW/IH;
    h+='<div style="position:absolute;left:'+x0+'px;top:'+y0+'px;width:'+DW+'px;height:'+DH+'px;overflow:hidden;background:#1a0f06"><img src="'+nx.plate+'" alt="" style="position:absolute;height:'+DH+'px;width:'+iw+'px;left:'+(DW/2-iw/2)+'px;top:0;filter:brightness(1.1)"><div style="position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,rgba(255,225,170,.25),rgba(0,0,0,0) 70%)"></div></div>';
    h+='<div class="lf" style="position:absolute;left:'+x0+'px;top:'+y0+'px;width:'+(DW/2)+'px;height:'+DH+'px;transform-origin:0 50%;background:url('+s.plate+') -'+x0+'px -'+y0+'px/1344px 752px no-repeat;backface-visibility:hidden"></div>';
    h+='<div class="lf" style="position:absolute;left:'+(x0+DW/2)+'px;top:'+y0+'px;width:'+(DW/2)+'px;height:'+DH+'px;transform-origin:100% 50%;background:url('+s.plate+') -'+(x0+DW/2)+'px -'+y0+'px/1344px 752px no-repeat;backface-visibility:hidden"></div>';
  }
  w.innerHTML=h; rooms.appendChild(w); worlds.push(w);
});
const bloom=document.getElementById('bloom'),gl=document.getElementById('gl'),sh=document.getElementById('shadow'),c1=document.getElementById('c1');
const g2=gl.getContext('2d');
const FRL={};
function ensure(k){
  if(!k||FRL[k]) return FRL[k];
  const s=SC.find(x=>x.k===k), arr=[]; let n=0;
  const done=new Promise(res=>{for(let i=0;i<s.nf;i++){const im=new Image();im.onload=im.onerror=()=>{if(++n===s.nf)res()};im.src='/cinematic/fr_'+k+'/f'+String(i).padStart(2,'0')+'.webp';arr.push(im)}});
  return FRL[k]={arr,done,nf:s.nf};
}
document.documentElement.style.overflow='hidden';
const stage0=$('stage');
Promise.all([ensure('hero').done,ensure('property').done]).then(()=>{
  const l=$('load');l.style.opacity=0;setTimeout(()=>l.remove(),900);
  const br=$('brand'),it=$('intro');
  setTimeout(()=>br.classList.add('in'),200);
  setTimeout(()=>{br.classList.add('dock');it.style.opacity=0},2000);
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
function tick(){
  raf=requestAnimationFrame(tick);
  const max=document.documentElement.scrollHeight-innerHeight;
  const t=max>0?clamp(scrollY/max):0;
  const sg=Math.min(N-1,Math.floor(t*N-1e-9)), u=clamp(t*N-sg);
  const i=Math.max(0,sg), s=SC[i], nx=SC[i+1], last=!nx;
  if(i!==lastSeg){lastSeg=i; ensure(s.k); ensure(nx&&nx.k); const n2=SC[i+2]; ensure(n2&&n2.k);}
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
  const pn=glide?ease(clamp((u-.28)/.47)):0;
  const inWorld=glide?false:(last||u<.72);
  const cam=last?{z:1+.04*u,F:C}:camAt(u);
  worlds.forEach((w,j)=>{w.style.display=(j===i&&inWorld)?'block':'none'});
  fulls.forEach((f,j)=>{f.style.opacity=glide?((j===i||j===i+1)?1:0):((!last&&j===i+1&&!inWorld)?1:0)});
  if(inWorld){
    const w=worlds[i];
    w.style.transform='translate('+(C.x+(cv.ox-cam.F.x)*cam.z)+'px,'+(C.y+(cv.oy-cam.F.y)*cam.z)+'px) scale('+(cv.s*cam.z)+')';
    const lf=w.querySelectorAll('.lf');
    if(lf.length){const p=DW*2; lf[0].style.transform='perspective('+p+'px) rotateY('+(-open*112)+'deg)'; lf[1].style.transform='perspective('+p+'px) rotateY('+(open*112)+'deg)'}
  } else if(glide){
    const bl=Math.sin(pn*Math.PI)*3;
    fulls[i].style.transform='translate('+(-pn*cv.W)+'px,0)'; fulls[i+1].style.transform='translate('+((1-pn)*cv.W)+'px,0)';
    fulls[i].style.filter=fulls[i+1].style.filter=bl>.05?'blur('+bl+'px)':'none';
  } else {
    const z2=lerp(Zo,1.0,eC);
    fulls[i+1].style.transform='translate('+(C.x*(1-z2))+'px,'+(C.y*(1-z2))+'px) scale('+z2+')';
  }
  bloom.style.opacity=(last||glide)?0:.5*Math.sin(clamp((u-.50)/.26)*Math.PI);
  // ---- statue
  const scr=(uu)=>{const c=camAt(uu),a=ease(clamp((uu-.08)/.38));const p={x:lerp(s.feet[0],s.front[0],a),y:lerp(s.feet[1],s.front[1],a),h:lerp(s.h,s.front[2],a)};return {x:C.x+(cv.ox+p.x*cv.s-c.F.x)*c.z,y:C.y+(cv.oy+p.y*cv.s-c.F.y)*c.z,h:p.h*cv.s*c.z}};
  let P, ang=0;
  const side=s.mode==='side'?(s.front[0]>s.feet[0]?1:-1):0;
  if(last){
    P=scr(0);
  } else {
    const R={x:C.x,y:cv.H*.90,h:cv.H*.36};
    const zo=lerp(Zo,1.0,eC), osx=cv.ox+nx.feet[0]*cv.s, osy=cv.oy+nx.feet[1]*cv.s;
    const oW={x:C.x+(osx-C.x)*zo,y:C.y+(osy-C.y)*zo,h:nx.h*cv.s*zo};
    const oF={x:oW.x,y:oW.y+nx.plh*cv.s*zo,h:oW.h};
    if(glide){
      const G={x:cv.W*.30,y:cv.H*.88,h:cv.H*.34};
      const f0={x:cv.ox+s.feet[0]*cv.s,y:cv.oy+s.feet[1]*cv.s,h:s.h*cv.s};
      const g=ease(clamp((u-.06)/.22));
      if(u<.75) P=mix(f0,G,g);
      else {const oW2={x:cv.ox+nx.feet[0]*cv.s,y:cv.oy+nx.feet[1]*cv.s,h:nx.h*cv.s}, oF2={x:oW2.x,y:oW2.y+nx.plh*cv.s,h:oW2.h};
        P=mix(G,oF2,ease(clamp((u-.75)/.15)));P=mix(P,oW2,ease(clamp((u-.90)/.07)))}
    } else
    if(u<=.50) P=scr(u);
    else if(u<=.72) P=mix(scr(.50),R,ease(clamp((u-.50)/.22)));
    else {P=mix(R,oF,ease(clamp((u-.72)/.18)));P=mix(P,oW,ease(clamp((u-.90)/.07)))}
    if(glide) ang=90*ease(clamp((u-.02)/.08))-90*ease(clamp((u-.86)/.11)); else
    if(side) ang=side*(90*ease(clamp((u-.02)/.08))+90*ease(clamp((u-.44)/.10))+180*ease(clamp((u-.88)/.09)));
    else ang=180*ease(clamp((u-.02)/.12))+180*ease(clamp((u-.88)/.09));
  }
  g2.clearRect(0,0,innerWidth,innerHeight);
  const drawSet=(k,al)=>{
    const set=FRL[k]; if(!set) return;
    const nf=set.nf, fi=Math.floor((((ang%360)+360)%360)/360*nf+.5)%nf, im=set.arr[fi];
    if(im&&im.complete&&im.naturalWidth){
      const sc=im.naturalWidth/FW0, kk=P.h/((FEETY-TOPY)*sc);
      g2.globalAlpha=al; g2.drawImage(im,P.x-FEETX*sc*kk,P.y-FEETY*sc*kk,im.naturalWidth*kk,im.naturalHeight*kk); g2.globalAlpha=1;
    }
  };
  drawSet(s.k,1);
  if(!last){const lb=ease(clamp((u-.62)/.10)); if(lb>0) drawSet(nx.k,lb)}
  const sw=P.h*.62, shh=P.h*.10;
  sh.style.width=sw+'px'; sh.style.height=shh+'px'; sh.style.left=(P.x-sw/2)+'px'; sh.style.top=(P.y-shh*.55)+'px'; sh.style.opacity=.8;
  // ---- content layer
  const C1=CP[s.k], cp=$('copy');
  if(cp.dataset.k!==s.k){
    cp.dataset.k=s.k;
    if(s.k==='corridor'){cp.dataset.pi='-1'}
    else{
      $('ck').textContent=C1.k; $('ch').textContent=C1.h;
      $('cl').innerHTML=C1.l.map(x=>'<li>'+x+'</li>').join('');
      const b=$('cta'); b.style.display=C1.cta?'inline-flex':'none'; b.textContent=C1.cta||'';
    }
  }
  let co=0;
  if(s.k==='corridor'){
    const pi=clamp(Math.floor((u-.03)/.14),0,2), q=clamp(((u-.03)-pi*.14)/.14);
    co=(u>.03&&u<.45)?ease(clamp(q/.22))*(1-ease(clamp((q-.78)/.22))):0;
    if(cp.dataset.pi!==String(pi)){cp.dataset.pi=String(pi);const P=PT[pi];$('ck').textContent=P.r;$('ch').textContent=P.n;$('cl').innerHTML='<li>'+P.q+'</li>';$('cta').style.display='none';$('pimg').src=P.img}
    const pm=$('pm'); pm.style.opacity=co; pm.style.transform='translateX('+((1-co)*40)+'px)';
  } else {
    co=ease(clamp((u-.03)/.09))*(1-ease(clamp((u-.30)/.08)));
    if(last) co=1;
    $('pm').style.opacity=0;
  }
  cp.style.opacity=co; cp.style.transform='translateY('+((1-co)*18)+'px)'; cp.style.pointerEvents=co>.5?'auto':'none';
  document.getElementById('hint').style.opacity=t<.01?.6:0;
}
tick();
return ()=>{cancelAnimationFrame(raf);removeEventListener('resize',size);document.documentElement.style.overflow=''};

  }, []);
  return (
    <div className="cine">
      <link rel="stylesheet" href="/cinematic/cinematic.css" />
      <div id="track" />
      <div id="stage">
        <div id="rooms" />
        <div id="shadow" />
        <canvas id="gl" />
        <div id="bloom" style={{position:'absolute',inset:0,pointerEvents:'none',opacity:0,background:'radial-gradient(ellipse at 50% 55%,rgba(255,226,170,.85),rgba(255,200,130,.35) 45%,rgba(40,20,0,0) 75%)'}} />
        <div id="vig" /><div id="grain" />
        <div id="intro" />
        <div id="pm"><div id="pglow" /><img id="pimg" alt="" /></div>
        <div id="copy"><span id="ck" /><h2 id="ch" /><ul id="cl" /><a id="cta" href="#contact" onClick={(e)=>{e.preventDefault();window.scrollTo({top:document.documentElement.scrollHeight,behavior:'smooth'})}} /></div>
        <img id="brand" src="/media/logo.png" alt="Lexora Advocates and Consultants" />
        <div id="hint">Scroll</div>
        <div id="load">Loading</div>
      </div>
    </div>
  );
}

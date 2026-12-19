import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import LandingPage from '../../../components/LandingPage';
import { inventory } from '../../../lib/admin-seo';
import { readState } from '../../../lib/admin-state';
import { SESSION_COOKIE, sessionIdentity } from '../../../lib/admin-auth';
import { getAllPosts, getPage, getPractices, getAllLandingPages } from '../../../content/read';
export const dynamic = 'force-dynamic';
export const metadata = { robots:{index:false,follow:false},title:'Private content preview | Lexora' };
const anchors={'/practice-areas':'practice-directory','/firm':'firm-approach','/team':'partners','/contact':'contact-form','/blogs':'articles'};
export default async function Preview({searchParams}) {
  const user=sessionIdentity((await cookies()).get(SESSION_COOKIE)?.value);
  if(!user)notFound();
  const {route,editor}=await searchParams;
  const owner=editor||user.email;
  if(owner!==user.email&&user.role!=='admin')notFound();
  const proposed=user.role==='demo'?[]:readState().pending[owner]?.changes||[];
  let record=(await inventory()).find(r=>r.route===route);
  if(!record && /^\/(blogs|pages)\/[a-z0-9_-]+$/i.test(route||'')) {
    const slug=route.split('/').at(-1), kind=route.startsWith('/pages/')?'landings':'blogs',file='content/'+kind+'/'+slug+'.json';
    if(proposed.some(c=>c.path===file&&c.contents!==null))record={kind,slug,route,file};
  }
  if(!record||(user.role==='writer'&&record.kind!=='blogs'))notFound();
  const changed=proposed.find(c=>c.path===record.file);
  if(changed?.contents===null)notFound();
  const draft=changed?JSON.parse(Buffer.from(changed.contents,'base64url').toString()):null;
  if(record.kind==='landings') {
    const page=(await getAllLandingPages()).find(p=>p.slug===record.slug)||{};
    const merged={...page,...draft,slug:record.slug,anchor:'landing-overview'};
    merged.image=merged.image||'/cinematic/plates/firm.jpg';merged.label=merged.label||'Lexora';merged.action=merged.action||'Explore this page';
    return <LandingPage path={record.route} customPage={merged}/>;
  }
  if(record.kind==='blogs'){
    const article=(await getAllPosts()).find(p=>p.slug===record.slug)||{slug:record.slug,image:'/cinematic/plates/insights.jpg',practice:'litigation',body:''};
    const merged={...article,...draft,slug:record.slug};
    return <LandingPage path="/blogs" article={merged}/>;
  }
  if(record.kind==='practices'){
    const practice=(await getPractices()).find(p=>p.slug===record.slug);
    if(!practice)notFound();
    const merged=draft?{...practice,...draft,services:draft.services.map(x=>[x.heading,x.copy]),process:draft.process.map(x=>[x.heading,x.copy]),faq:draft.faq.map(x=>[x.heading,x.copy]),reference:[draft.reference.heading,draft.reference.copy]}:practice;
    return <LandingPage path="/practice-areas" practice={merged}/>;
  }
  const page=await getPage(record.route);
  return <LandingPage path={record.route} pageOverride={{...page,...draft,anchor:anchors[record.route]}}/>;
}

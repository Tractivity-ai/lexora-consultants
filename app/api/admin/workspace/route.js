import { SESSION_COOKIE, sessionIdentity, sameOrigin, localPreview } from '../../../../lib/admin-auth';
import { readState, changeState, applyChanges, readContent, event } from '../../../../lib/admin-state';
import { seoAudit, getRedirects, internalPath } from '../../../../lib/admin-seo';
import { googleReport, googleSettings, inspectIndex } from '../../../../lib/admin-google';
import { verifyExternalLinks } from '../../../../lib/admin-link-check';
import { SITE_URL } from '../../../../components/siteInfo';
import fs from 'node:fs/promises';
import path from 'node:path';

function identity(request) { return sessionIdentity(request.cookies.get(SESSION_COOKIE)?.value); }
const isPro = () => process.env.ADMIN_PRO_FEATURES === 'true';
const proError = () => Response.json({message:'SEO audit and analytics are Pro features. Contact Tractive Digital to enable them.'},{status:403});
const error = (message,status=400) => Response.json({message},{status});
export async function GET(request) {
  const user=identity(request); if(!user)return error('Authentication required',401);
  const state=user.role==='demo'?{pending:{},history:[],events:[],members:{}}:readState(),records=await seoAudit();
  const allowed= user.role==='writer'?records.filter(r=>r.kind==='blogs'):records;
  const pending=Object.values(state.pending).filter(p=>user.role==='admin'||p.email===user.email).map(p=>({...p,changes:p.changes.map(c=>{
    const match=c.path.match(/^content\/(pages|practices|blogs|landings)\/([^/]+)\.json$/);
    const route=match?(match[1]==='pages'?'':match[1]==='practices'?'/practice-areas':match[1]==='landings'?'/pages':'/blogs')+'/'+match[2]:null;
    return {path:c.path,route};
  })}));
  const history=state.history.filter(item=>user.role==='admin'||item.email===user.email).map(item=>({...item,changes:item.changes.map(c=>({path:c.path}))}));
  return Response.json({user,pro:isPro(),records:allowed,pending,history,events:state.events.filter(e=>user.role==='admin'||e.email===user.email),members:user.role==='admin'?state.members:{},redirects:await getRedirects(),google:user.role==='demo'?{searchConsole:false,analytics:false}:googleSettings(),localPreview});
}
export async function POST(request) {
  const user=identity(request); if(!user)return error('Authentication required',401);
  if(!sameOrigin(request))return error('Invalid origin',403);
  if(user.role==='demo')return error('Demo access is read-only.',403);
  let body; try{body=await request.json();}catch{return error('Invalid request');}
  try {
    if(['links','analytics','inspect'].includes(body.action)&&!isPro())return proError();
    if(body.action==='links') {
      const record=(await seoAudit()).find(r=>r.route===body.route);
      if(!record || (user.role==='writer' && record.kind!=='blogs'))return error('Unknown page',404);
      return Response.json({links:await verifyExternalLinks(record.external)});
    }
    if(body.action==='analytics')return Response.json(await googleReport());
    if(body.action==='inspect') {
      const record=(await seoAudit()).find(r=>r.route===body.route); if(!record)return error('Unknown page');
      return Response.json(await inspectIndex(new URL(record.route,SITE_URL).href));
    }
    if(!localPreview)return error('Local approval storage is not configured for this deployment.',503);
    if(user.role!=='admin')return error('Administrator access required.',403);
    return await changeState(async state => {
      if(body.action==='member') {
        const email=String(body.email||'').trim().toLowerCase();
        if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!['admin','seo','writer','remove'].includes(body.role))return error('Enter a valid email and role.');
        if(body.role==='remove')delete state.members[email];else state.members[email]=body.role;
        event(state,user.email,'Team access updated',email+' Ã‚Â· '+body.role);
      } else if(body.action==='approve'||body.action==='reject') {
        const proposal=state.pending[body.email];if(!proposal)return error('Proposal is no longer available.',404);
        if(body.action==='approve') {
          for(const change of proposal.changes) if(await readContent(change.path)!==change.before)return error('Published content changed since submission. Ask the editor to resubmit against the latest version.',409);
          await applyChanges(state,user.email,proposal.changes,'Approved '+proposal.email);
        } else event(state,user.email,'Rejected proposal',proposal.email);
        delete state.pending[body.email];
      } else if(body.action==='restore') {
        const revision=state.history.find(r=>r.id===body.id);if(!revision)return error('Revision not found.',404);
        for(const change of revision.changes)if(await readContent(change.path)!==change.after)return error('A newer revision exists. Restore the newest revision first.',409);
        await applyChanges(state,user.email,revision.changes.map(c=>({path:c.path,contents:c.before})),'Revision restored');
      } else if(body.action==='redirect') {
        const redirects=await getRedirects();
        const source=String(body.source||'').replace(/\/$/,'');
        if(!internalPath(source))return error('Enter a valid internal URL outside the cinematic homepage.');
        const next=redirects.filter(r=>r.source!==source);
        if(!body.remove) {
          const destination=String(body.destination||'').replace(/\/$/,'');
          if(!internalPath(destination)||source===destination||next.some(r=>r.source===destination||r.destination===source))return error('Use a different valid internal destination with no redirect chains.');
          const records=await seoAudit();if(!records.some(r=>r.route===destination))return error('Choose an existing internal page destination.');
          if(records.some(r=>r.route===source))return error('The source is an active page. Change its slug or unpublish before creating a redirect.');
          next.push({source,destination});
        }
        const target=path.join(process.cwd(),'content','seo','redirects.json');
        await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,JSON.stringify(next,null,2)+'\n');
        event(state,user.email,'Redirect updated',source);
      } else return error('Unknown action');
      return Response.json({message:'Saved.'});
    });
  } catch(e){return error(e.message||'Unable to complete request.',500);}
}

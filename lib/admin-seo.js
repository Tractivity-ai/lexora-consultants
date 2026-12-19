import fs from 'node:fs/promises';
import path from 'node:path';
import { SITE_URL } from '../components/siteInfo';

const sections = [['pages',''], ['practices','/practice-areas'], ['blogs','/blogs'], ['landings','/pages']];
const keys = { 'practice-areas':'practiceAreas', firm:'firm', team:'team', blogs:'blogs', contact:'contact' };
export async function inventory() {
  const records = [];
  for (const [kind, prefix] of sections) {
    const dir = path.join(process.cwd(), 'content', kind);
    let filenames;
    try { filenames = await fs.readdir(dir); } catch (error) { if (error.code === 'ENOENT' && kind === 'landings') continue; throw error; }
    for (const filename of filenames.filter(name => name.endsWith('.json'))) {
      const slug = filename.slice(0,-5), file = 'content/' + kind + '/' + filename;
      const data = JSON.parse(await fs.readFile(path.join(/*turbopackIgnore: true*/ process.cwd(), file), 'utf8'));
      const route = prefix + '/' + slug;
      const editor = kind === 'blogs' ? '/keystatic/collection/posts/item/' + slug : kind === 'landings' ? '/keystatic/collection/landingPages/item/' + slug : '/keystatic/singleton/' + (kind === 'practices' ? 'practice_' + slug.replaceAll('-','_') : keys[slug]);
      records.push({ kind, slug, route, editor, file, data });
    }
  }
  return records;
}
function text(value) {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.map(text).join(' ');
  if (value && typeof value === 'object') return Object.values(value).map(text).join(' ');
  return '';
}
function getLinks(value) {
  const content = text(value);
  return [...new Set([...content.matchAll(/\[[^\]]+\]\(([^\s)]+)(?:\s+[^)]*)?\)/g)].map(match => match[1]))];
}
export async function seoAudit() {
  const records = await inventory();
  const authors = new Map();
  const authorDir=path.join(process.cwd(),'content','authors');
  for (const file of await fs.readdir(authorDir)) if(file.endsWith('.json')) {const author=JSON.parse(await fs.readFile(path.join(authorDir,file),'utf8'));authors.set(file.slice(0,-5),author);}
  const known = new Set(['/', '/cinematic', ...records.filter(({kind,data})=>!['blogs','landings'].includes(kind)||(data.status==='published'&&(!data.publishAt||new Date(data.publishAt)<=new Date()))).map(item=>item.route)]);
  const redirects = await getRedirects();
  for (const item of redirects) known.add(item.source);
  const titleCounts = new Map();
  for(const record of records) if(record.data.seoTitle) titleCounts.set(record.data.seoTitle,(titleCounts.get(record.data.seoTitle)||0)+1);
  return records.map(({data, ...record}) => {
    const title = data.seoTitle || data.title, description = data.seoDescription || data.description || data.work || data.intro;
    const body = text(data.body || data.overview || data.approachBody || data.description || data.intro);
    const links = [...new Set([...getLinks(data), ...(data.reference?.copy ? [data.reference.copy] : [])])];
    const broken = links.filter(link => link.startsWith('/') && !link.startsWith('//') && !known.has(link.split(/[?#]/)[0]) && !link.startsWith('/media/') && !link.startsWith('/content-images/') && !link.startsWith('/cinematic/'));
    const checks = [
      {name:'Unique meta title', pass:Boolean(data.seoTitle && titleCounts.get(data.seoTitle)===1), hint:'Give each page a unique descriptive title.'},
      {name:'Meta description', pass:Boolean(data.seoDescription), hint:'Add a concise summary.'},
      {name:'Search topic', pass:Boolean(data.focusKeyword), hint:'Record the primary query for editorial planning.'},
      {name:'Topic in title or heading', pass:Boolean(data.focusKeyword && [title,data.title].join(' ').toLowerCase().includes(data.focusKeyword.toLowerCase())), hint:'Use the topic naturally in the title or main heading.'},
      {name:'Image alternative text', pass:Boolean(data.imageAlt), hint:'Describe the meaningful image.'},
      {name:'Internal links', pass:links.some(link=>link.startsWith('/')), hint:'Add relevant internal links within the article.'},
      {name:'Internal link health', pass:broken.length===0, hint:broken.length ? broken.join(', ') : 'No broken content links found.'},
      {name:'Structured data', pass:data.schemaEnabled!==false, hint:'Include relevant schema.'},
    ];
    const suggestions = records.filter(r=>r.route!==record.route && (r.kind==='practices' || r.kind==='blogs') && (r.slug===data.practice || r.data.practice===record.slug || (data.relatedPosts||[]).includes(r.slug) || (data.focusKeyword && text(r.data).toLowerCase().includes(data.focusKeyword.toLowerCase())))).slice(0,5).map(r=>({title:r.data.title,route:r.route}));
    return { ...record, title, description, heading:data.title, image:data.heroUpload||data.cover||data.image, keyword:data.focusKeyword||'', canonical:data.canonical||SITE_URL+record.route, noindex:!!data.noindex,category:data.category||'',status:data.status||'published', publishAt:data.publishAt||null, author:data.author||authors.get(data.authorProfile)?.name||'', reviewer:data.reviewer||authors.get(data.reviewerProfile)?.name||'', tags:data.tags||[], checks, links, broken, external:links.filter(l=>/^https?:/i.test(l)), suggestions, words:body.trim()?body.trim().split(/\s+/).length:0, score:Math.round(checks.filter(c=>c.pass).length/checks.length*100) };
  });
}
export async function getRedirects() {
  try { return JSON.parse(await fs.readFile(path.join(process.cwd(),'content','seo','redirects.json'),'utf8')); }
  catch(error) { if(error.code==='ENOENT') return []; throw error; }
}
export function internalPath(value) {
  return typeof value==='string' && /^\/(?:[a-z0-9][a-z0-9_-]*)(?:\/[a-z0-9][a-z0-9_-]*)*\/?$/i.test(value) && !/^\/(cinematic|admin|api|keystatic|media|content-images|_next)(?:\/|$)/i.test(value);
}

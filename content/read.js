import { cache } from 'react';
import { createReader } from '@keystatic/core/reader';
import config from '../keystatic.config';
import { practices as practiceIndex } from '../components/practiceContent';

const reader = createReader(process.cwd(), config);
const pageKeys = { '/practice-areas': 'practiceAreas', '/firm': 'firm', '/team': 'team', '/blogs': 'blogs', '/contact': 'contact' };
const anchors = { '/practice-areas': 'practice-directory', '/firm': 'firm-approach', '/team': 'partners', '/blogs': 'articles', '/contact': 'contact-form' };
const tuples = items => items.map(({ heading, copy }) => [heading, copy]);

export const getPage = cache(async (route) => {
  const entry = await reader.singletons[pageKeys[route]].read();
  if (!entry) throw new Error('Missing page content: ' + route);
  return { ...entry, image: entry.heroUpload || entry.image, anchor: anchors[route] };
});

export const getPractices = cache(async () => Promise.all(practiceIndex.map(async (item) => {
  const entry = await reader.singletons['practice_' + item.slug.replaceAll('-', '_')].read();
  if (!entry) throw new Error('Missing practice content: ' + item.slug);
  return { ...item, ...entry, image: entry.heroUpload || entry.image, services: tuples(entry.services),
    process: tuples(entry.process), faq: tuples(entry.faq), reference: [entry.reference.heading, entry.reference.copy] };
})));

export const getPrinciples = cache(async () => {
  const entry = await reader.singletons.principles.read();
  return { title: entry.title, items: entry.items.map(({ heading, copy }) => ({ title: heading, copy })) };
});
const when = v => (v ? Date.parse(/Z$|[+-]\d\d:?\d\d$/.test(v) ? v : v + 'Z') : 0) || 0;
const byNewest = (a, b) => when(b.publishAt) - when(a.publishAt);
export const getAllPosts = cache(async () => {
  const [entries, authors] = await Promise.all([reader.collections.posts.all(), reader.collections.authors.all()]);
  const authorMap = new Map(authors.map(({slug,entry})=>[slug,entry]));
  return entries.map(({ slug, entry }) => ({
    ...entry, slug, author:entry.author||authorMap.get(entry.authorProfile)?.name||'', reviewer:entry.reviewer||authorMap.get(entry.reviewerProfile)?.name||'', authorDetails:authorMap.get(entry.authorProfile)||null, reviewerDetails:authorMap.get(entry.reviewerProfile)||null, image: entry.cover || entry.image || '/cinematic/plates/insights.jpg',
  })).sort(byNewest);
});

export function isPublished(post) {
  return post.status === 'published' && (!post.publishAt || when(post.publishAt) <= Date.now());
}
export const getPosts = cache(async () => (await getAllPosts()).filter(isPublished));

export const getAllLandingPages = cache(async () => {
  const entries = await reader.collections.landingPages.all();
  return entries.map(({ slug, entry }) => ({
    ...entry, slug, image: entry.heroUpload || entry.image || '/cinematic/plates/firm.jpg',
    label: entry.label || 'Lexora', action: entry.action || 'Explore this page', anchor: 'landing-overview',
    position: entry.position || 'center',
  }));
});
export const getLandingPages = cache(async () => (await getAllLandingPages()).filter(isPublished));

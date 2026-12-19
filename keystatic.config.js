import { config, singleton, collection, fields } from '@keystatic/core';
import { mark } from '@keystatic/core/content-components';
import { createElement } from 'react';
import { practices } from './components/practiceContent';

const text = label => fields.text({ label });
const long = label => fields.text({ label, multiline: true });
const rich = (label, folder = 'editorial') => fields.markdoc.inline({
  label, description: 'Use the formatting toolbar. Ctrl+Z / Ctrl+Shift+Z undo and redo.',
  components: { underline: mark({ label: 'Underline', icon: createElement('u', null, 'U'), schema: {}, tag: 'u' }) },
  options: { heading: [2, 3, 4], bold: true, italic: true, strikethrough: true, link: true,
    orderedList: true, unorderedList: true, blockquote: true, table: true,
    image: { directory: 'public/content-images/' + folder, publicPath: '/content-images/' + folder + '/' } },
});
const paragraphs = label => fields.array(long('Paragraph'), { label, itemLabel: props => props.value || 'Paragraph' });
const pair = (label, folder) => fields.array(fields.object({ heading: text('Heading'), copy: rich('Text', folder) }), {
  label, itemLabel: props => props.fields.heading.value || 'Item',
});
const image = (label, category) => fields.image({
  label, directory: 'public/content-images/' + category, publicPath: '/content-images/' + category + '/',
});
const seo = {
  seoTitle: text('SEO meta title'),
  seoDescription: long('SEO meta description'),
  socialImage: text('Social sharing image URL (optional)'),
  focusKeyword: text('Primary search keyword'),
  secondaryKeywords: paragraphs('Secondary search keywords'),
  canonical: fields.url({ label: 'Canonical URL override (optional)' }),
  imageAlt: text('Hero or cover image alternative text'),
  socialTitle: text('Social sharing title (optional)'),
  socialDescription: long('Social sharing description (optional)'),
  schemaEnabled: fields.checkbox({ label: 'Include page structured data', defaultValue: true }),
  noindex: fields.checkbox({ label: 'Hide from search engines', defaultValue: false }),
};
const hero = {
  label: text('Hero label'), title: text('Hero heading'), description: long('Hero description'),
  image: text('Existing hero image path'), heroUpload: image('Upload a replacement hero image', 'heroes'),
  position: text('Image focal position (CSS)'), action: text('Hero button label'),
  ...seo,
};
const page = (key, label, extras = {}) => singleton({
  label, path: 'content/pages/' + key, format: { data: 'json' }, schema: { ...hero, heroUpload: image('Upload a replacement hero image', 'hero-' + key), ...extras },
});
const practice = (key, label) => singleton({
  label, path: 'content/practices/' + key, format: { data: 'json' },
  schema: {
    title: text('Practice name'), heroHeading: text('Hero H1 override (optional)'), headline: text('Overview heading'), work: long('Hero summary'),
    image: text('Existing hero image path'), heroUpload: image('Upload a replacement hero image', 'practice-' + key),
    detailImage: text('Overview image path'), detailAlt: text('Overview image alternative text'), faqImage: text('FAQ image path'), faqAlt: text('FAQ image alternative text'),
    overview: rich('Practice overview', 'practice-' + key), services: pair('Scope of work','practice-' + key + '-services'), process: pair('How the work is organised','practice-' + key + '-process'),
    checklist: paragraphs('Initial discussion checklist'), faq: pair('Frequently asked questions','practice-' + key + '-faq'),
    reference: fields.object({ heading: text('Reference title'), copy: text('Reference URL') }, { label: 'Official reference' }),
    ...seo,
  },
});
const singletons = {
  practiceAreas: page('practice-areas', 'Practice Areas', { directoryTitle: text('Directory heading'), directoryDescription: long('Directory introduction'), faqTitle: text('FAQ heading') }),
  firm: page('firm', 'The Firm', { approachTitle: text('Introduction heading'), approachBody: rich('Introduction text', 'firm-editorial'), missionTitle: text('Mission heading'), missionItems: paragraphs('Mission statements'), visionTitle: text('Vision heading'), visionItems: paragraphs('Vision statements') }),
  team: page('team', 'Our Team', {
    partnersTitle: text('Partners heading'), partnersDescription: long('Partners introduction'),
    partners: fields.array(fields.object({ slug: text('Profile anchor (keep unique)'), name: text('Advocate name'), role: text('Role'), image: text('Portrait image path'), quote: long('Quote'), education: long('Education'), bio: rich('Biography', 'partners') }), { label: 'Partner profiles', itemLabel: p => p.fields.name.value || 'Partner' }),
    approachTitle: text('Approach heading'), approachCopy: long('Approach description'),
  }),
  blogs: page('blogs', 'Blogs & Insights', { articlesTitle: text('Article listing heading') }),
  contact: page('contact', 'Contact Us', { contactTitle: text('Contact heading'), contactCopy: long('Contact introduction'), formTitle: text('Enquiry form heading'), locationTitle: text('Office location heading') }),
  principles: singleton({ label: 'Shared approach', path: 'content/shared/principles', format: { data: 'json' }, schema: { title: text('Heading'), items: pair('Approach statements','principles') } }),
};
for (const p of practices) singletons['practice_' + p.slug.replaceAll('-', '_')] = practice(p.slug, p.title);

export default config({
  storage: process.env.NEXT_PUBLIC_KEYSTATIC_MODE === 'local'
    ? { kind: 'local' }
    : { kind: 'github', repo: 'Tractivity-ai/lexora-consultants', branchPrefix: 'content/' },
  singletons,
  collections: {
    landingPages: collection({
      label: 'Additional landing pages', slugField: 'title', path: 'content/landings/*', format: { data: 'json' }, columns: ['title','status'],
      schema: {
        ...hero, title: fields.slug({ name: { label: 'Page heading' }, slug: { label: 'URL slug' } }),
        heroUpload: image('Upload a replacement hero image','landing-pages'),
        status: fields.select({ label: 'Editorial status', options: [
          { label: 'Draft', value: 'draft' }, { label: 'In review', value: 'review' }, { label: 'Published / scheduled', value: 'published' }
        ], defaultValue: 'draft' }),
        publishAt: fields.datetime({ label: 'Publish date and time (optional)' }),
        introHeading: text('Overview heading'),
          introCopy: rich('Overview text','landing-overview'),
          introImagePath: text('Existing overview image path (optional)'),
          introImage: image('Upload an overview image','landing-overview'),
          introImageAlt: text('Overview image alt text'),
          sectionHeading: text('Main content heading'), body: rich('Page content','landing-editorial'),
          services: pair('Scope of work cards','landing-services'),
          process: pair('How the work is organised','landing-process'),
          relatedPractices: fields.multiselect({ label: 'Related practice areas', options: practices.map(p=>({label:p.title,value:p.slug})), defaultValue: ['litigation','property','corporate'] }),
        faq: pair('Frequently asked questions','landing-faq'),
      },
    }),
    authors: collection({
      label: 'Author and reviewer profiles', slugField: 'name', path: 'content/authors/*', format: { data: 'json' }, columns: ['name','role'],
      schema: { name: fields.slug({ name: { label: 'Display name' }, slug: { label: 'Profile key' } }), role: text('Professional role'), biography: long('Short biography'), profileUrl: text('Public profile URL'), portrait: image('Profile portrait','authors') },
    }),
    posts: collection({
      label: 'Blog posts', slugField: 'title', path: 'content/blogs/*', format: { data: 'json' },
      columns: ['title', 'status', 'category'],
      schema: {
        title: fields.slug({ name: { label: 'Article title' }, slug: { label: 'URL slug' } }),
        status: fields.select({ label: 'Editorial status', options: [
          { label: 'Draft', value: 'draft' }, { label: 'In review', value: 'review' }, { label: 'Published / scheduled', value: 'published' }
        ], defaultValue: 'draft' }),
        publishAt: fields.datetime({ label: 'Publish date and time (optional)' }),
        authorProfile: fields.relationship({ label: 'Author profile', collection: 'authors' }),
        reviewerProfile: fields.relationship({ label: 'Reviewing advocate profile', collection: 'authors' }),
        author: text('Author name override (optional)'),
        reviewer: text('Reviewer name override (optional)'),
        updatedAt: fields.date({ label: 'Last reviewed date (optional)' }),
        tags: paragraphs('Article tags'),
        relatedPosts: paragraphs('Related article URL slugs'),
        category: text('Category'), intro: long('Article summary'),
        image: text('Existing image path (optional)'), cover: image('Upload cover image', 'blogs'),
        body: rich('Article content', 'blogs-editorial'), practice: fields.select({
          label: 'Related practice area', options: practices.map(p => ({ label: p.title, value: p.slug })), defaultValue: 'litigation',
        }),
        ...seo,
      },
    }),
  },
});

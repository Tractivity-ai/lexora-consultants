// Validation for content edits made from the admin panel.
export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const KINDS = ['pages', 'practices', 'blogs'];
const SEO_TEXT = ['seoTitle', 'seoDescription', 'focusKeyword', 'imageAlt', 'socialImage', 'canonical'];
const stamp = v => { const t = Date.parse(/Z$|[+-]\d\d:?\d\d$/.test(v) ? v : v + 'Z'); return Number.isNaN(t) ? null : new Date(t).toISOString().slice(0, 16); };
const LOCKED = new Set(['image', 'detailImage', 'faqImage', 'position', 'action', 'label', 'status', 'publishAt', ...SEO_TEXT]);
const STATUSES = ['draft', 'review', 'published'];

export function filePath(kind, slug) {
  if (!KINDS.includes(kind) || !SLUG.test(String(slug || ''))) throw Object.assign(new Error('Unknown content item.'), { status: 400 });
  return 'content/' + kind + '/' + slug + '.json';
}
export function canEdit(role, kind) {
  if (role === 'admin' || role === 'seo') return true;
  if (role === 'writer') return kind === 'blogs';
  return false;
}
const str = (value, max, field) => {
  if (typeof value !== 'string') throw Object.assign(new Error(field + ' must be text.'), { status: 400 });
  if (value.length > max) throw Object.assign(new Error(field + ' is too long.'), { status: 400 });
  return value;
};
export function newBlog(title) {
  return { category: '', title, image: '', intro: '', body: '', practice: 'litigation', seoTitle: '', seoDescription: '', socialImage: '', noindex: false, status: 'draft', schemaEnabled: true, focusKeyword: '', imageAlt: '', tags: [] };
}
// Returns the merged object that should be written. Unknown keys are ignored, never trusted.
export function applyEdit(kind, existing, input, role) {
  const next = { ...existing };
  for (const key of SEO_TEXT) if (key in input) next[key] = str(input[key], key === 'seoDescription' ? 400 : 300, key);
  if ('noindex' in input) next.noindex = Boolean(input.noindex);
  if (kind === 'blogs') {
    for (const [key, max] of [['title', 200], ['category', 80], ['intro', 600], ['body', 60000], ['author', 120], ['reviewer', 120]]) if (key in input) next[key] = str(input[key], max, key);
    if ('practice' in input) { if (!SLUG.test(String(input.practice))) throw Object.assign(new Error('Choose a practice area.'), { status: 400 }); next.practice = input.practice; }
    if ('tags' in input) { if (!Array.isArray(input.tags) || input.tags.length > 20) throw Object.assign(new Error('Tags must be a short list.'), { status: 400 }); next.tags = input.tags.map(t => str(t, 60, 'tag').trim()).filter(Boolean); }
    if ('image' in input) { const v = str(input.image, 300, 'image'); if (v && !/^\/[A-Za-z0-9/_.-]+$/.test(v)) throw Object.assign(new Error('Image path is not valid.'), { status: 400 }); next.image = v; }
    if ('status' in input) { if (!STATUSES.includes(input.status)) throw Object.assign(new Error('Unknown status.'), { status: 400 }); next.status = role === 'writer' && input.status === 'published' ? 'review' : input.status; }
    if ('publishAt' in input) { const v = str(input.publishAt, 40, 'publishAt'); if (v && Number.isNaN(Date.parse(v))) throw Object.assign(new Error('Publish date is not valid.'), { status: 400 }); if (v) next.publishAt = stamp(v); else delete next.publishAt; }
    if (next.status === 'published' && !next.publishAt) next.publishAt = new Date().toISOString().slice(0, 16);
    if (!next.title || !String(next.title).trim()) throw Object.assign(new Error('Add an article title.'), { status: 400 });
  } else {
    for (const [key, value] of Object.entries(existing)) {
      if (typeof value === 'string' && !LOCKED.has(key) && key in input) next[key] = str(input[key], 20000, key);
    }
  }
  return next;
}
export const editableTextKeys = existing => Object.entries(existing).filter(([k, v]) => typeof v === 'string' && !LOCKED.has(k)).map(([k]) => k);

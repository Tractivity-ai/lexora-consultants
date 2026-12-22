import { SITE_URL } from '../components/siteInfo';

export default function robots() {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/keystatic', '/api/'] },
    sitemap: SITE_URL + '/sitemap.xml',
  };
}

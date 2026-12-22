import '../public/brief.css';
import '../public/cinema.css';
import '../public/exhibits.css';
import '../public/firm.css';
import '../public/gloss.css';
import { SITE_URL, firmSchema } from '../components/siteInfo';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Lexora Advocates & Consultants in Nagpur',
  alternates: { canonical: '/' },
  description: 'Lexora Advocates & Consultants in Ganeshpeth, Nagpur.',
};

// Fetch a page when its link is hovered or touched, so that it opens at once. Browsers without support ignore this.
const prefetchRules = { prefetch: [{ where: { and: [{ href_matches: '/*' }, { not: { href_matches: ['/admin*', '/keystatic*', '/api/*', '/*.*'] } }] }, eagerness: 'moderate' }] };

export default function RootLayout({ children }) {
  return <html lang="en"><body><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(firmSchema).replace(/</g, '\\u003c') }} />{children}<script type="speculationrules" dangerouslySetInnerHTML={{ __html: JSON.stringify(prefetchRules) }} /></body></html>;
}

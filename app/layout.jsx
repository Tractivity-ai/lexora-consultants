import { SITE_URL, firmSchema } from '../components/siteInfo';

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Lexora Advocates & Consultants in Nagpur',
  alternates: { canonical: '/' },
  description: 'Lexora Advocates & Consultants in Ganeshpeth, Nagpur.',
};

export default function RootLayout({ children }) {
  return <html lang="en"><head>
    <link rel="stylesheet" href="/brief.css" />
    <link rel="stylesheet" href="/cinema.css" />
    <link rel="stylesheet" href="/exhibits.css" />
    <link rel="stylesheet" href="/firm.css" />
    <link rel="stylesheet" href="/gloss.css" />
  </head><body><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(firmSchema).replace(/</g, '\\u003c') }} />{children}</body></html>;
}

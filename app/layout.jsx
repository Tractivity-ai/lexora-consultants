export const metadata = {
  title: 'The Brief | Lexora Advocates & Consultants',
  description: 'Lexora Advocates & Consultants in Ganeshpeth, Nagpur.',
};

export default function RootLayout({ children }) {
  return <html lang="en"><head>
    <link rel="stylesheet" href="/brief.css" />
    <link rel="stylesheet" href="/cinema.css" />
    <link rel="stylesheet" href="/exhibits.css" />
    <link rel="stylesheet" href="/firm.css" />
    <link rel="stylesheet" href="/gloss.css" />
  </head><body>{children}</body></html>;
}

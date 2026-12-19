import LandingNavigation, { cinematicHome, landingLinks } from './LandingNavigation';
import LandingMotion from './LandingMotion';
import { practices } from './practiceContent';
import { SITE_URL, firmContact, firmSchema } from './siteInfo';
import LandingButton from './LandingButton';
import LandingContactForm from './LandingContactForm';
import styles from './Landing.module.css';

export { practices };
const metadataBase = new URL(SITE_URL);

const pages = {
  '/practice-areas': {
    label: 'Practice areas', title: 'Practice areas in Nagpur.',
    description: 'Explore Lexora’s litigation, property, banking, corporate, real estate, government, arbitration and family law practices.',
    image: '/cinematic/plates/hero.jpg', position: 'center 52%', action: 'Explore practice areas', anchor: 'practice-directory',
  },
  '/firm': {
    label: 'The firm', title: 'Advice grounded in litigation.',
    description: 'Lexora Advocates & Consultants in Nagpur is a structured legal institution with defined practice areas and partner-led responsibilities.',
    image: '/cinematic/plates/firm.jpg', position: 'center 55%', action: 'Our approach', anchor: 'firm-approach',
  },
  '/team': {
    label: 'The team', title: 'Meet the partners.',
    description: 'Experienced leadership and direct partner involvement in significant matters.',
    image: '/cinematic/plates/firm.jpg', position: 'center 45%', action: 'Meet our partners', anchor: 'partners',
  },
  '/blogs': {
    label: 'Blogs & insights', title: 'Legal insights.',
    description: 'Perspectives on property, commercial contracts and dispute resolution.',
    image: '/cinematic/plates/insights.jpg', position: 'center 50%', action: 'Explore insights', anchor: 'articles',
  },
  '/contact': {
    label: 'Contact Lexora', title: 'Contact us in Nagpur.',
    description: 'Find Lexora Advocates & Consultants in Ganeshpeth, Nagpur. Office address, telephone, email and an enquiry form.',
    image: '/cinematic/plates/contact.jpg', position: 'center 48%', action: 'Send an enquiry', anchor: 'contact-form',
  },
};

const principles = [
  { title: 'Compliance and risk mitigation', copy: 'Advice rooted in practical litigation experience.' },
  { title: 'Partner-led responsibilities', copy: 'Senior partner involvement in all critical matters.' },
  { title: 'Clear communication', copy: 'Transparency, time-bound delivery and professional accountability.' },
];

const partners = [
  { slug: 'shahid', name: 'Adv. Shahid Raza', role: 'Senior Partner', image: '/media/shahid.webp', quote: 'Every opinion is argued against first.', education: 'LL.B., Dr. Babasaheb Ambedkar Law College (1994). M.A. Sociology, Nagpur University (1998).', bio: 'Adv. Shahid Raza has practised since 1994. His work includes banking and recovery law, property disputes, land acquisition, civil litigation, contractual documentation, conveyancing and legal opinions. He has advised and represented banks, insurance companies, statutory authorities, trusts and corporate bodies.' },
  { slug: 'shreyash', name: 'Adv. Shreyash Kumbhalkar', role: 'Founding Partner', image: '/media/shreyash.webp', quote: 'Advice built to hold when challenged.', education: 'B.A. LL.B., Dr. Babasaheb Ambedkar College of Law, RTMNU (2023).', bio: 'Adv. Shreyash R. Kumbhalkar practises in litigation and dispute resolution before the Bombay High Court, Nagpur Bench, and other courts and tribunals. His work includes civil and criminal litigation, writ petitions, negotiable instrument matters, public interest litigation, appeals, arbitration and legal drafting.' },
  { slug: 'adesh', name: 'Adv. Adesh Thakur', role: 'Founding Partner', image: '/media/adesh.webp', education: 'LL.M. in Business and Corporate Law, Symbiosis Law School, Pune (2024).', bio: 'Adv. Adesh M. Thakur focuses on corporate, banking and commercial advisory. His work includes contract drafting and vetting, banking and securities law, investment advisory, compliance structuring and arbitration support. He participated in the Youth Parliament (2022) and a Legal Literacy Camp (2018), contributing to legal awareness and rural development research in Maharashtra.' },
];

const articles = [
  { slug: 'property-review', category: 'Property & land', title: 'What a property review covers.', image: '/cinematic/plates/property.jpg', intro: 'Title, land records and the finer points of a transfer.', body: [
    'A property review starts with the particular property and proposed transaction. Earlier title deeds, current ownership records and the description of the property help establish the scope of the search. Registered instruments and land records may reveal additional questions that require investigation.',
    'Where mortgages, previous agreements or other interests appear in the available records, their relevance needs to be considered alongside the ownership documents. Title verification and conveyancing address different aspects of this review, with the transaction documents prepared or reviewed within the agreed scope.',
  ], practice: 'property' },
  { slug: 'commercial-contracts', category: 'Corporate & MSME', title: 'Commercial contracts and legal risk.', image: '/cinematic/office2.jpg', intro: 'Commercial contracts, employment advisory and legal risk.', body: [
    'A commercial contract records the obligations of the parties and the terms of their arrangement. When reviewing an agreement, it is useful to consider what each party is expected to deliver, the agreed payment terms and how responsibilities are allocated.',
    'The provisions addressing termination, disputes and changes to the relationship also deserve examination. Their significance depends on the nature of the transaction and the applicable law. Contract drafting and vetting form part of Lexora’s existing corporate and MSME practice.',
  ], practice: 'corporate' },
  { slug: 'arbitration-settlement', category: 'Dispute resolution', title: 'Arbitration and settlement.', image: '/cinematic/plates/arbitration.jpg', intro: 'An overview of arbitration proceedings, mediation and settlement.', body: [
    'The agreement underlying a commercial dispute may include provisions for its resolution. Those provisions and the facts of the disagreement help identify the processes available to the parties. An arbitration clause, where applicable, is considered alongside the legal framework and procedural position.',
    'Mediation and conciliation may provide an opportunity for parties to consider a mutually agreed resolution. Proposed settlement terms, existing proceedings and any subsequent award or decision require examination in the specific circumstances.',
  ], practice: 'arbitration' },
];

export function pageMetadata(path) {
  const page = pages[path];
  const title = path === '/team' ? 'Our Advocates and Partners in Nagpur | Lexora Advocates & Consultants'
    : page.title.replace(/\.$/, '') + ' | Lexora Advocates & Consultants';
  return {
    metadataBase, title, description: page.description, alternates: { canonical: path },
    openGraph: { title, description: page.description, type: 'website', url: path, images: [{ url: page.image, alt: page.label }] },
  };
}

export function practiceMetadata(practice) {
  const title = practice.seoTitle + ' | Lexora Advocates & Consultants';
  const path = '/practice-areas/' + practice.slug;
  return {
    metadataBase, title, description: practice.work, alternates: { canonical: path },
    openGraph: { title, description: practice.work, type: 'website', url: path, images: [{ url: practice.image, alt: practice.title }] },
  };
}

const Button = LandingButton;

function Media({ src, alt = '', className = '', position, priority = false, reveal = false, scroll = false }) {
  return <div className={[styles.media, className].filter(Boolean).join(' ')} data-reveal={reveal ? 'image' : undefined} data-scroll-image={scroll || undefined}>
    <img src={src} alt={alt} style={position ? { objectPosition: position } : undefined} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : undefined} decoding="async" />
  </div>;
}

function Hero({ page }) {
  return <section className={styles.hero} aria-labelledby="page-title">
    <Media src={page.image} position={page.position} className={styles.heroImage} priority />
    <div className={styles.heroShade} />
    <div className={styles.heroCopy}>
      <p className={styles.eyebrow}>{page.label}</p>
      <h1 id="page-title">{page.title}</h1>
      <p className={styles.heroDescription}>{page.description}</p>
      <div className={styles.heroActions}><Button href={'#' + page.anchor}>{page.action}</Button>{page.practice && <Button href="/contact" secondary>Contact the firm</Button>}</div>
    </div>
    <a className={styles.scrollCue} href={'#' + page.anchor}><span /> Scroll to explore</a>
  </section>;
}

function SectionBackdrop({ src, placement = 'right' }) {
  return <div className={styles.sectionBackdrop} data-placement={placement} aria-hidden="true">
    <img src={src} alt="" loading="lazy" decoding="async" />
  </div>;
}

function SectionTitle({ label, title, description }) {
  return <div className={styles.sectionTitle} data-reveal>
    <div><p className={styles.eyebrow}>{label}</p><h2>{title}</h2></div>
    {description && <p>{description}</p>}
  </div>;
}

function Principles() {
  return <section className={styles.section + ' ' + styles.ambientSection} aria-labelledby="practice-approach">
    <SectionBackdrop src="/cinematic/plates/rotunda.jpg" placement="full" />
    <div className={styles.imageBand} data-reveal>
      <Media src="/cinematic/plates/firm.jpg" />
      <div className={styles.bandCopy}>
        <p className={styles.eyebrow}>Our approach</p>
        <h2 id="practice-approach">How we work.</h2>
        <div className={styles.principleList}>
          {principles.map(({ title, copy }) => <article key={title}><h3>{title}</h3><p>{copy}</p></article>)}
        </div>
        <Button href="/firm" secondary>About the firm</Button>
      </div>
    </div>
  </section>;
}

function PracticeAreas() {
  return <>
    <section id="practice-directory" className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src="/cinematic/plates/hero.jpg" />
      <SectionTitle label="Legal services in Nagpur" title="Areas of work." description="Individual practice areas bring research, drafting, compliance and execution together." />
      <nav className={styles.anchorNav} aria-label="Practice area index" data-reveal>{practices.map(({ slug, title }) => <a key={slug} href={'#' + slug}>{title}</a>)}</nav>
      <div className={styles.practiceGrid}>
        {practices.map(({ slug, title, image, work }, index) => <article id={slug} key={slug} className={styles.practiceCard} data-reveal style={{ '--delay': (index % 3) * 85 + 'ms' }}>
          <Media src={image} />
          <div className={styles.cardContent}><h3>{title}</h3><p>{work}</p><Button href={'/practice-areas/' + slug} secondary>Explore {title}</Button></div>
        </article>)}
      </div>
    </section>
    <Principles />
    <section className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src="/cinematic/plates/insights.jpg" placement="left" />
      <div className={styles.split}>
        <div data-reveal><p className={styles.eyebrow}>Practice area information</p><h2>Frequently asked questions.</h2><Media src="/cinematic/plates/insights.jpg" className={styles.faqImage} reveal scroll /></div>
        <div className={styles.faqList} data-reveal>
          {[
            ['What does Lexora’s litigation practice cover?', practices[0].work],
            ['Does Lexora assist with property title verification?', practices[2].work],
            ['Does the firm handle arbitration and mediation?', practices[6].work],
            ['What legal services are available to MSMEs?', practices[3].work],
            ['Where is Lexora based?', '56, Opposite of Kumbhalkar College, Ganeshpeth, Nagpur 440018.'],
          ].map(([question, answer]) => <details key={question}><summary>{question}<span aria-hidden="true" /></summary><p>{answer}</p></details>)}
        </div>
      </div>
    </section>
  </>;
}

function Firm() {
  return <>
    <section id="firm-approach" className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src="/cinematic/plates/corridor.jpg" />
      <div className={styles.split}>
        <Media src="/cinematic/plates/hero.jpg" className={styles.featureImage} />
        <div className={styles.editorial} data-reveal>
          <p className={styles.eyebrow}>The firm</p><h2>Advice grounded in litigation.</h2>
          <p>The firm brings together over 31 years of senior litigation experience and a dynamic team of young professionals trained in research, drafting, compliance and execution.</p>
          <p>Lexora functions as a structured legal institution with defined practice areas, partner-led responsibilities and standardized internal systems.</p>
          <Button href="/team" secondary>Meet the partners</Button>
        </div>
      </div>
    </section>
    <section className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src="/cinematic/plates/rotunda.jpg" placement="full" />
      <SectionTitle label="Our philosophy" title="Mission and vision." />
      <div className={styles.missionGrid}>
        <Media src="/cinematic/plates/rotunda.jpg" className={styles.missionImage} />
        <div data-reveal className={styles.missionPanel}><p className={styles.eyebrow}>Mission</p><h3>Compliance, clarity and accountability.</h3><ul><li>Strong emphasis on compliance and risk mitigation</li><li>Clear communication and transparency</li><li>Time-bound delivery and professional accountability</li></ul></div>
        <div data-reveal className={styles.missionPanel}><p className={styles.eyebrow}>Vision</p><h3>Practical, enforceable advice.</h3><ul><li>Senior leadership with over three decades of experience</li><li>Litigation-backed and compliance-oriented approach</li><li>Direct partner involvement in every significant matter</li></ul></div>
      </div>
    </section>
    <Principles />
  </>;
}

function Team() {
  return <>
    <section id="partners" className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src="/cinematic/plates/rotunda.jpg" placement="full" />
      <SectionTitle label="The partners" title="Partner-led responsibilities." description="The firm brings together senior litigation experience and professionals trained in research, drafting, compliance and execution." />
      <div className={styles.partnerGrid}>
        {partners.map(({ slug, name, role, image, quote, bio, education }, index) => <article key={slug} id={slug} className={styles.partnerCard} data-reveal style={{ '--delay': index * 110 + 'ms' }}>
          <Media src={image} alt={name} position="center top" />
          <div className={styles.partnerInfo}><p className={styles.eyebrow}>{role}</p><h3>{name}</h3><p className={styles.partnerBio}>{bio}</p><p className={styles.partnerEducation}>{education}</p>{quote && <blockquote>“{quote}”</blockquote>}</div>
        </article>)}
      </div>
    </section>
    <section className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src="/cinematic/plates/hero.jpg" placement="left" />
      <div className={styles.split}>
        <Media src="/cinematic/plates/firm.jpg" className={styles.featureImage} />
        <div className={styles.editorial} data-reveal><p className={styles.eyebrow}>Our approach</p><h2>Direct involvement in significant matters.</h2><p>Responsibilities are defined across practice areas, with senior partner involvement in critical matters and clear communication throughout the work.</p><Button href="/practice-areas" secondary>Explore practice areas</Button></div>
      </div>
    </section>
  </>;
}

function Article({ article, featured = false }) {
  const { slug, category, title, image, intro, body, practice } = article;
  return <article id={slug} className={featured ? styles.featuredArticle : styles.blogCard} data-reveal>
    <Media src={image} />
    <div className={styles.articleCopy}>
      <p className={styles.eyebrow}>{category}</p><h3>{title}</h3><p>{intro}</p>
      <details className={styles.articleDetails}><summary>Read the insight <span aria-hidden="true" /></summary>{body.map(paragraph => <p key={paragraph}>{paragraph}</p>)}<a href={'/practice-areas/' + practice}>Related practice area</a></details>
    </div>
  </article>;
}

function Blogs() {
  return <section id="articles" className={styles.section + ' ' + styles.ambientSection}>
    <SectionBackdrop src="/cinematic/plates/insights.jpg" placement="right" />
    <SectionTitle label="Lexora insights" title="Latest articles." />
    <Article article={articles[0]} featured />
    <div className={styles.blogGrid}>{articles.slice(1).map(article => <Article key={article.slug} article={article} />)}</div>
  </section>;
}

function Contact() {
  const { streetAddress, city, postalCode, phone, telephone, email, directions } = firmContact;
  return <>
    <section id="contact-enquiry" className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src="/cinematic/plates/firm.jpg" placement="left" />
      <div className={styles.contactLayout}>
        <div className={styles.contactDetails} data-reveal="left">
          <p className={styles.eyebrow}>Ganeshpeth, Nagpur</p>
          <h2>Get in touch.</h2>
          <p>The firm can be contacted using the details below or the enquiry form.</p>
          <div className={styles.contactMethods}>
            <div><h3>Office address</h3><address>{streetAddress}<br />{city}, Maharashtra {postalCode}</address></div>
            <div><h3>Telephone</h3><a href={'tel:' + telephone}>{phone}</a></div>
            <div><h3>Email</h3><a href={'mailto:' + email}>{email}</a></div>
          </div>
          <a href={directions} target="_blank" rel="noreferrer" className={styles.buttonSecondary}>Get directions</a>
        </div>
        <div id="contact-form" className={styles.contactFormCard} data-reveal="right">
          <h2>Send an enquiry.</h2>
          <LandingContactForm topics={practices.map(({ title }) => title)} />
        </div>
      </div>
    </section>
    <section className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src="/cinematic/plates/contact.jpg" placement="full" />
      <div className={styles.contactLocation}>
        <Media src="/cinematic/plates/contact.jpg" className={styles.featureImage} reveal scroll />
        <div data-reveal="right" className={styles.editorial}>
          <p className={styles.eyebrow}>Office location</p><h2>Lexora in Nagpur.</h2>
          <p>{streetAddress}, {city} {postalCode}. View the directions for the office on Google Maps.</p>
          <Button href={directions} secondary>View office location</Button>
        </div>
      </div>
    </section>
  </>;
}

function PracticeDetail({ practice }) {
  const { slug, title, overview, detailImage, services, process, checklist, faq, reference } = practice;
  const related = practice.related.map(slug => practices.find(item => item.slug === slug));
  const dossier = ['litigation', 'banking', 'government'].includes(slug);
  const consultation = ['arbitration', 'family'].includes(slug);
  const layout = dossier ? styles.dossier : consultation ? styles.consultation : styles.transaction;
  const sections = [
    ['practice-overview', 'Overview'],
    ['practice-services', 'Scope of work'],
    ['practice-process', 'How we work'],
    ['practice-documents', 'Getting started'],
    ['practice-faqs', 'FAQs'],
  ];
  return <>
    <nav className={styles.practiceNavigation} aria-label={title + ' page sections'}>
      {sections.map(([id, text]) => <a key={id} href={'#' + id}>{text}</a>)}
      <a href="/contact">Contact</a>
    </nav>
    <section id="practice-overview" className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src={practice.faqImage} placement="left" />
      <div className={styles.breadcrumb}><a href="/practice-areas">Practice areas</a><span aria-hidden="true">/</span><span>{title}</span></div>
      <div className={styles.practiceIntro}>
        <div className={styles.editorial} data-reveal="left">
          <p className={styles.eyebrow}>About the practice</p><h2>{practice.headline}</h2>
          {overview.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          <Button href="#practice-services" secondary>Explore the scope of work</Button>
        </div>
        <Media src={detailImage} className={styles.introImage} reveal scroll />
      </div>
    </section>
    <section id="practice-services" className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src={practice.detailImage} placement="right" />
      <SectionTitle label={title} title="Scope of legal work." />
      <div className={styles.serviceLayout + ' ' + layout}>
        <Media src={practice.image} className={styles.serviceImage} reveal scroll />
        <div className={styles.serviceGrid}>
          {services.map(([heading, copy], index) => <article key={heading} data-reveal={dossier ? 'right' : 'up'} className={styles.serviceCard} style={{ '--delay': (index % 2) * 90 + 'ms' }}>
            <div className={styles.serviceCardCopy}><h3>{heading}</h3><p>{copy}</p></div>
          </article>)}
        </div>
      </div>
    </section>
    <section id="practice-process" className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src="/cinematic/plates/firm.jpg" placement="full" />
      <SectionTitle label="Our approach" title="How the work is organised." description="The stages below describe the general approach. The nature and scope of the matter determine the work involved." />
      <div className={styles.processPanel}>
        <Media src="/cinematic/plates/firm.jpg" className={styles.processImage} reveal scroll />
        <div className={styles.processSteps}>
          {process.map(([heading, copy], index) => <article key={heading} data-reveal="right" style={{ '--delay': index * 75 + 'ms' }}>
            <h3>{heading}</h3><p>{copy}</p>
          </article>)}
        </div>
      </div>
    </section>
    <section id="practice-documents" className={styles.section}>
      <div className={styles.documentPanel}>
        <SectionBackdrop src={practice.faqImage} placement="right" />
        <div data-reveal="left" className={styles.editorial}>
          <p className={styles.eyebrow}>Initial discussion</p><h2>Information relevant to the matter.</h2>
          <p>The following records may be useful when discussing the matter. The exact documents depend on the circumstances and agreed scope. Please arrange an appropriate channel with the firm before sharing confidential or sensitive records.</p>
          <Button href="/contact" secondary>Contact Lexora</Button>
        </div>
        <div className={styles.documentList} data-reveal="right">{checklist.map(item => <p key={item}>{item}</p>)}</div>
      </div>
    </section>
    <section id="practice-faqs" className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src={practice.faqImage} placement="left" />
      <div className={styles.faqLayout}>
        <div className={styles.faqSide} data-reveal="left"><p className={styles.eyebrow}>{title}</p><h2>Frequently asked questions.</h2><Media src={practice.faqImage} className={styles.faqImage} reveal scroll /><p className={styles.reference}>Official reference<br /><a href={reference[1]} target="_blank" rel="noreferrer">{reference[0]}</a></p></div>
        <div className={styles.faqList} data-reveal>
          {faq.map(([question, answer]) => <details key={question}><summary>{question}<span aria-hidden="true" /></summary><p>{answer}</p></details>)}
        </div>
      </div>
    </section>
    <section className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src="/cinematic/plates/hero.jpg" placement="full" />
      <SectionTitle label="Practice areas" title="Explore other areas of work." />
      <div className={styles.practiceGrid}>
        {related.map(item => <article className={styles.practiceCard} key={item.slug} data-reveal>
          <Media src={item.image} /><div className={styles.cardContent}><h3>{item.title}</h3><p>{item.work}</p><Button href={'/practice-areas/' + item.slug} secondary>Explore {item.title}</Button></div>
        </article>)}
      </div>
    </section>
  </>;
}

function StructuredData({ path, practice }) {
  const route = practice ? '/practice-areas/' + practice.slug : path;
  const label = practice ? practice.title : pages[path].label;
  const breadcrumbs = [{ '@type': 'ListItem', position: 1, name: 'Lexora', item: SITE_URL }];
  if (practice) breadcrumbs.push({ '@type': 'ListItem', position: 2, name: 'Practice areas', item: SITE_URL + '/practice-areas' });
  breadcrumbs.push({ '@type': 'ListItem', position: breadcrumbs.length + 1, name: label, item: SITE_URL + route });
  const graph = [{ '@type': 'BreadcrumbList', itemListElement: breadcrumbs }];
  if (practice) graph.push({
    '@type': 'Service', name: practice.title, description: practice.work, url: SITE_URL + route,
    areaServed: { '@type': 'City', name: 'Nagpur' },
    provider: { '@id': firmSchema['@id'] },
  }, {
    '@type': 'FAQPage', mainEntity: practice.faq.map(([question, answer]) => ({
      '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer },
    })),
  });
  if (path === '/contact') graph.push({
    '@type': 'ContactPage', name: 'Contact Lexora in Nagpur', url: SITE_URL + route,
    mainEntity: { '@id': firmSchema['@id'] },
  });
  if (path === '/firm') graph.push({
    '@type': 'AboutPage', name: 'The Firm', url: SITE_URL + route, mainEntity: { '@id': firmSchema['@id'] },
  });
  if (path === '/team') graph.push(...partners.map(partner => ({
    '@type': 'Person', name: partner.name, jobTitle: partner.role,
    description: partner.bio + ' ' + partner.education,
    url: SITE_URL + '/team#' + partner.slug,
    image: SITE_URL + partner.image, worksFor: { '@id': firmSchema['@id'] },
  })));
  if (path === '/blogs') graph.push({
    '@type': 'CollectionPage', name: 'Lexora legal insights', url: SITE_URL + route,
    about: { '@id': firmSchema['@id'] },
  });
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c') }} />;
}

function Footer({ contactPage }) {
  return <footer className={styles.footer} id="contact">
    {!contactPage && <div className={styles.footerLead}>
      <SectionBackdrop src="/cinematic/plates/contact.jpg" placement="full" />
      <Media src="/cinematic/plates/contact.jpg" />
      <div data-reveal><p className={styles.eyebrow}>Ganeshpeth, Nagpur</p><h2>Contact Lexora.</h2><p>56, Opposite of Kumbhalkar College<br />Ganeshpeth, Nagpur 440018</p><Button href="/contact">Contact the firm</Button></div>
    </div>}
    <div className={styles.footerLinks}>
      <a href={cinematicHome} className={styles.footerBrand}><img src="/media/logo.png" alt="Lexora Advocates and Consultants" width="200" height="42" loading="lazy" /></a>
      <nav aria-label="Footer navigation">{landingLinks.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}</nav>
      <div><a href="tel:+917304916240">+91 73049 16240</a><a href="mailto:lexoraconsultants@gmail.com">lexoraconsultants@gmail.com</a><a href="https://www.google.com/maps/dir/?api=1&destination=56%2C+Opposite+Kumbhalkar+College%2C+Ganeshpeth%2C+Nagpur+440018" target="_blank" rel="noreferrer">Get directions</a></div>
    </div>
    <div className={styles.footerBase}><span>Lexora Advocates &amp; Consultants</span><a href="#top">Back to top</a></div>
  </footer>;
}

export default function LandingPage({ path, practice }) {
  const page = practice ? { label: 'Practice areas / ' + practice.title, title: practice.title + ' in Nagpur.', description: practice.work, image: practice.image, position: 'center', action: 'Explore this practice', anchor: 'practice-overview', practice: true } : pages[path];
  const Content = { '/practice-areas': PracticeAreas, '/firm': Firm, '/team': Team, '/blogs': Blogs, '/contact': Contact }[path];
  return <div className={'cine ' + styles.page} id="top" data-lexora-landing>
    <link rel="stylesheet" href="/cinematic/cinematic.css" />
    <StructuredData path={path} practice={practice} />
    <header className={styles.header}>
      <a href={cinematicHome} className={styles.brand}><img src="/media/logo.png" alt="Lexora Advocates and Consultants" width="200" height="42" /></a>
      <LandingNavigation active={path} />
      <a href={path === '/contact' ? '#contact-form' : '/contact'} className={styles.headerContact}>Speak with us</a>
    </header>
    <main tabIndex={-1}>
      <Hero page={page} />
      {practice ? <PracticeDetail practice={practice} /> : <Content />}
    </main>
    <Footer contactPage={path === '/contact'} />
    <LandingMotion />
  </div>;
}

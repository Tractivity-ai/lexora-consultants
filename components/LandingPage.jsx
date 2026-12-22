import LandingNavigation, { cinematicHome, landingLinks } from './LandingNavigation';
import LandingMotion from './LandingMotion';
import { practices } from './practiceContent';
import { getPage, getPractices, getPrinciples, getPosts } from '../content/read';
import { SITE_URL, firmContact, firmSchema } from './siteInfo';
import LandingButton from './LandingButton';
import SiteImage from './SiteImage';
import RichContent, { plainText, getRichHeadings } from './RichContent';
import LandingContactForm from './LandingContactForm';
import styles from './Landing.module.css';
import '../public/cinematic/cinematic.css';

export { practices };
const metadataBase = new URL(SITE_URL);

export async function pageMetadata(path) {
  return contentMetadata(await getPage(path), path);
}

function contentMetadata(page, path, type = 'website') {
  const title = page.seoTitle || page.title + ' | Lexora Advocates & Consultants';
  const description = page.seoDescription || page.description || page.work || page.intro;
  return {
    metadataBase, title, description, alternates: { canonical: page.canonical || path },
    robots: { index: !page.noindex, follow: true },
    openGraph: { title: page.socialTitle || title, description: page.socialDescription || description, type, url: path, images: [{ url: page.socialImage || page.image, alt: page.imageAlt || page.label || page.title }] },
    twitter: { card: 'summary_large_image', title: page.socialTitle || title, description: page.socialDescription || description, images: [page.socialImage || page.image] },
  };
}
export function practiceMetadata(practice) {
  return contentMetadata(practice, '/practice-areas/' + practice.slug);
}
export function landingMetadata(page) {
  return contentMetadata(page, '/pages/' + page.slug);
}
export function postMetadata(article) {
  return contentMetadata(article, '/blogs/' + article.slug, 'article');
}

const Button = LandingButton;

function Media({ src, alt = '', className = '', position, priority = false, reveal = false, scroll = false, sizes = '(max-width: 767px) 100vw, 75vw' }) {
  return <div className={[styles.media, className].filter(Boolean).join(' ')} data-reveal={reveal ? 'image' : undefined} data-scroll-image={scroll || undefined}>
    <SiteImage src={src} alt={alt} position={position} eager={priority} sizes={sizes} />
  </div>;
}

function Hero({ page }) {
  return <section className={styles.hero} aria-labelledby="page-title">
    <Media src={page.image} alt={page.imageAlt || ""} position={page.position} className={styles.heroImage} priority sizes="max(100vw, 179vh)" />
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
    <SiteImage src={src} sizes="100vw" />
  </div>;
}

function SectionTitle({ label, title, description }) {
  return <div className={styles.sectionTitle} data-reveal>
    <div><p className={styles.eyebrow}>{label}</p><h2>{title}</h2></div>
    {description && <p>{description}</p>}
  </div>;
}

function Principles({ principles }) {
  return <section className={styles.section + ' ' + styles.ambientSection} aria-labelledby="practice-approach">
    <SectionBackdrop src="/cinematic/plates/rotunda.jpg" placement="full" />
    <div className={styles.imageBand} data-reveal>
      <Media src="/cinematic/plates/firm.jpg" />
      <div className={styles.bandCopy}>
        <p className={styles.eyebrow}>Our approach</p>
        <h2 id="practice-approach">{principles.title}</h2>
        <div className={styles.principleList}>
          {principles.items.map(({ title, copy }) => <article key={title}><h3>{title}</h3><RichContent value={copy} className={styles.richContent} /></article>)}
        </div>
        <Button href="/firm" secondary>About the firm</Button>
      </div>
    </div>
  </section>;
}

function PracticeAreas({ page, practices, principles }) {
  return <>
    <section id="practice-directory" className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src="/cinematic/plates/hero.jpg" />
      <SectionTitle label="Legal services in Nagpur" title={page.directoryTitle} description={page.directoryDescription} />
      <nav className={styles.anchorNav} aria-label="Practice area index" data-reveal>{practices.map(({ slug, title }) => <a key={slug} href={'#' + slug}>{title}</a>)}</nav>
      <div className={styles.practiceGrid}>
        {practices.map(({ slug, title, image, imageAlt, work }, index) => <article id={slug} key={slug} className={styles.practiceCard} data-reveal style={{ '--delay': (index % 3) * 85 + 'ms' }}>
          <Media src={image} alt={imageAlt || ""} sizes="(max-width: 767px) 100vw, 33vw" />
          <div className={styles.cardContent}><h3>{title}</h3><p>{work}</p><Button href={'/practice-areas/' + slug} secondary>Explore {title}</Button></div>
        </article>)}
      </div>
    </section>
    <Principles principles={principles} />
    <section className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src="/cinematic/plates/insights.jpg" placement="left" />
      <div className={styles.split}>
        <div data-reveal><p className={styles.eyebrow}>Practice area information</p><h2>{page.faqTitle}</h2><Media src="/cinematic/plates/insights.jpg" className={styles.faqImage} reveal scroll /></div>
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

function Firm({ page, principles }) {
  return <>
    <section id="firm-approach" className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src="/cinematic/plates/corridor.jpg" />
      <div className={styles.split}>
        <Media src="/cinematic/plates/hero.jpg" className={styles.featureImage} />
        <div className={styles.editorial} data-reveal>
          <p className={styles.eyebrow}>The firm</p><h2>{page.approachTitle}</h2>
          <RichContent value={page.approachBody} className={styles.richContent} />
          <Button href="/team" secondary>Meet the partners</Button>
        </div>
      </div>
    </section>
    <section className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src="/cinematic/plates/rotunda.jpg" placement="full" />
      <SectionTitle label="Our philosophy" title="Mission and vision." />
      <div className={styles.missionGrid}>
        <Media src="/cinematic/plates/rotunda.jpg" className={styles.missionImage} />
        <div data-reveal className={styles.missionPanel}><p className={styles.eyebrow}>Mission</p><h3>{page.missionTitle}</h3><ul>{page.missionItems.map((item, index) => <li key={index}>{item}</li>)}</ul></div>
        <div data-reveal className={styles.missionPanel}><p className={styles.eyebrow}>Vision</p><h3>{page.visionTitle}</h3><ul>{page.visionItems.map((item, index) => <li key={index}>{item}</li>)}</ul></div>
      </div>
    </section>
    <Principles principles={principles} />
  </>;
}

function Team({ page }) {
  return <>
    <section id="partners" className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src="/cinematic/plates/rotunda.jpg" placement="full" />
      <SectionTitle label="The partners" title={page.partnersTitle} description={page.partnersDescription} />
      <div className={styles.partnerGrid}>
        {page.partners.map(({ slug, name, role, image, quote, bio, education }, index) => <article key={slug} id={slug} className={styles.partnerCard} data-reveal style={{ '--delay': index * 110 + 'ms' }}>
          <Media src={image} alt={name} position="center top" sizes="(max-width: 767px) 200vw, 64vw" />
          <div className={styles.partnerInfo}><p className={styles.eyebrow}>{role}</p><h3>{name}</h3><RichContent value={bio} className={styles.partnerBio + " " + styles.richContent} /><p className={styles.partnerEducation}>{education}</p>{quote && <blockquote>“{quote}”</blockquote>}</div>
        </article>)}
      </div>
    </section>
    <section className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src="/cinematic/plates/hero.jpg" placement="left" />
      <div className={styles.split}>
        <Media src="/cinematic/plates/firm.jpg" className={styles.featureImage} />
        <div className={styles.editorial} data-reveal><p className={styles.eyebrow}>Our approach</p><h2>{page.approachTitle}</h2><p>{page.approachCopy}</p><Button href="/practice-areas" secondary>Explore practice areas</Button></div>
      </div>
    </section>
  </>;
}

function Article({ article, featured = false }) {
  const { slug, category, title, image, intro, body, practice } = article;
  return <article id={slug} className={featured ? styles.featuredArticle : styles.blogCard} data-reveal>
    <Media src={image} alt={article.imageAlt || ""} sizes="(max-width: 767px) 100vw, 50vw" />
    <div className={styles.articleCopy}>
      <p className={styles.eyebrow}>{category}</p><h3>{title}</h3><p>{intro}</p>
      <Button href={'/blogs/' + slug} secondary>Read the insight</Button>
    </div>
  </article>;
}

function Blogs({ page, articles }) {
  return <section id="articles" className={styles.section + ' ' + styles.ambientSection}>
    <SectionBackdrop src="/cinematic/plates/insights.jpg" placement="right" />
    <SectionTitle label="Lexora insights" title={page.articlesTitle} />
    {articles.length ? <Article article={articles[0]} featured /> : <p>No articles have been published yet.</p>}
    <div className={styles.blogGrid}>{articles.slice(1).map(article => <Article key={article.slug} article={article} />)}</div>
  </section>;
}

function Contact({ page, practices }) {
  const { streetAddress, city, postalCode, phone, telephone, email, directions } = firmContact;
  return <>
    <section id="contact-enquiry" className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src="/cinematic/plates/firm.jpg" placement="left" />
      <div className={styles.contactLayout}>
        <div className={styles.contactDetails} data-reveal="left">
          <p className={styles.eyebrow}>Ganeshpeth, Nagpur</p>
          <h2>{page.contactTitle}</h2>
          <p>{page.contactCopy}</p>
          <div className={styles.contactMethods}>
            <div><h3>Office address</h3><address>{streetAddress}<br />{city}, Maharashtra {postalCode}</address></div>
            <div><h3>Telephone</h3><a href={'tel:' + telephone}>{phone}</a></div>
            <div><h3>Email</h3><a href={'mailto:' + email}>{email}</a></div>
          </div>
          <a href={directions} target="_blank" rel="noreferrer" className={styles.buttonSecondary}>Get directions</a>
        </div>
        <div id="contact-form" className={styles.contactFormCard} data-reveal="right">
          <h2>{page.formTitle}</h2>
          <LandingContactForm topics={practices.map(({ title }) => title)} />
        </div>
      </div>
    </section>
    <section className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src="/cinematic/plates/contact.jpg" placement="full" />
      <div className={styles.contactLocation}>
        <Media src="/cinematic/plates/contact.jpg" className={styles.featureImage} reveal scroll />
        <div data-reveal="right" className={styles.editorial}>
          <p className={styles.eyebrow}>Office location</p><h2>{page.locationTitle}</h2>
          <p>{streetAddress}, {city} {postalCode}. View the directions for the office on Google Maps.</p>
          <Button href={directions} secondary>View office location</Button>
        </div>
      </div>
    </section>
  </>;
}

function PracticeDetail({ practice, practices }) {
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
          <RichContent value={overview} className={styles.richContent} />
          <Button href="#practice-services" secondary>Explore the scope of work</Button>
        </div>
        <Media src={detailImage} alt={practice.detailAlt || ""} className={styles.introImage} reveal scroll />
      </div>
    </section>
    <section id="practice-services" className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src={practice.detailImage} placement="right" />
      <SectionTitle label={title} title="Scope of legal work." />
      <div className={styles.serviceLayout + ' ' + layout}>
        <Media src={practice.image} alt={practice.imageAlt || ""} className={styles.serviceImage} reveal scroll />
        <div className={styles.serviceGrid}>
          {services.map(([heading, copy], index) => <article key={heading} data-reveal={dossier ? 'right' : 'up'} className={styles.serviceCard} style={{ '--delay': (index % 2) * 90 + 'ms' }}>
            <div className={styles.serviceCardCopy}><h3>{heading}</h3><RichContent value={copy} className={styles.richContent} /></div>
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
            <h3>{heading}</h3><RichContent value={copy} className={styles.richContent} />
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
        <div className={styles.faqSide} data-reveal="left"><p className={styles.eyebrow}>{title}</p><h2>Frequently asked questions.</h2><Media src={practice.faqImage} alt={practice.faqAlt || ""} className={styles.faqImage} reveal scroll /><p className={styles.reference}>Official reference<br /><a href={reference[1]} target="_blank" rel="noreferrer">{reference[0]}</a></p></div>
        <div className={styles.faqList} data-reveal>
          {faq.map(([question, answer]) => <details key={question}><summary>{question}<span aria-hidden="true" /></summary><RichContent value={answer} className={styles.richContent} /></details>)}
        </div>
      </div>
    </section>
    <section className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src="/cinematic/plates/hero.jpg" placement="full" />
      <SectionTitle label="Practice areas" title="Explore other areas of work." />
      <div className={styles.practiceGrid}>
        {related.map(item => <article className={styles.practiceCard} key={item.slug} data-reveal>
          <Media src={item.image} alt={item.imageAlt || ""} sizes="(max-width: 767px) 100vw, 33vw" /><div className={styles.cardContent}><h3>{item.title}</h3><p>{item.work}</p><Button href={'/practice-areas/' + item.slug} secondary>Explore {item.title}</Button></div>
        </article>)}
      </div>
    </section>
  </>;
}

function StructuredData({ path, practice, page, article, customPage }) {
  if ((article || practice || page).schemaEnabled === false) return null;
  const route = practice ? '/practice-areas/' + practice.slug : article ? '/blogs/' + article.slug : path;
  const label = practice ? practice.title : article ? article.title : customPage ? customPage.title : page.label;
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
      '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: plainText(answer) },
    })),
  });
  if (path === '/contact') graph.push({
    '@type': 'ContactPage', name: 'Contact Lexora in Nagpur', url: SITE_URL + route,
    mainEntity: { '@id': firmSchema['@id'] },
  });
  if (path === '/firm') graph.push({
    '@type': 'AboutPage', name: 'The Firm', url: SITE_URL + route, mainEntity: { '@id': firmSchema['@id'] },
  });
  if (path === '/team') graph.push(...page.partners.map(partner => ({
    '@type': 'Person', name: partner.name, jobTitle: partner.role,
    description: plainText(partner.bio) + ' ' + partner.education,
    url: SITE_URL + '/team#' + partner.slug,
    image: SITE_URL + partner.image, worksFor: { '@id': firmSchema['@id'] },
  })));
  if (customPage) {
    graph.push({ '@type': 'WebPage', name: customPage.title, description: customPage.description, url: SITE_URL + route, about: { '@id': firmSchema['@id'] } });
    if (customPage.faq?.length) graph.push({ '@type': 'FAQPage', mainEntity: customPage.faq.map(({heading,copy})=>({ '@type': 'Question', name: heading, acceptedAnswer: { '@type': 'Answer', text: plainText(copy) } })) });
  }
  if (article) graph.push({ '@type': 'Article', headline: article.title, description: article.intro, image: new URL(article.image, SITE_URL).href, url: SITE_URL + route, ...(article.author ? { author: { '@type': 'Person', name: article.author } } : {}), ...(article.publishAt ? { datePublished: article.publishAt } : {}), ...(article.updatedAt ? { dateModified: article.updatedAt } : {}) });
  else if (path === '/blogs') graph.push({
    '@type': 'CollectionPage', name: 'Lexora legal insights', url: SITE_URL + route,
    about: { '@id': firmSchema['@id'] },
  });
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c') }} />;
}

function ArticleSidebar({ article, practices, articles }) {
  const headings = getRichHeadings(article.body);
  const primary = practices.find(item => item.slug === article.practice);
  const practiceLinks = [...new Set([article.practice, ...(primary?.related || []), ...practices.map(item => item.slug)])].map(slug => practices.find(item => item.slug === slug)).filter(Boolean).slice(0,4);
  const otherPosts = articles.filter(post => post.slug !== article.slug);
  const selected = otherPosts.filter(post => article.relatedPosts?.includes(post.slug) || post.practice === article.practice);
  const relatedPosts = [...new Map([...selected, ...otherPosts].map(post => [post.slug, post])).values()].slice(0,3);
  return <aside className={styles.articleSidebar} aria-label="Related information">
    <nav aria-label="Article sections" className={styles.sidebarGroup}>
      {headings.length > 0 && <><h2>In this article</h2><ul>{headings.map(heading => <li key={heading.id} data-level={heading.level}><a href={'#' + heading.id}>{heading.label}</a></li>)}</ul></>}
    </nav>
    <nav aria-label="Internal practice area links" className={styles.sidebarGroup}>
      <h2>Related practice areas</h2>
      <ul>{practiceLinks.map(practice => <li key={practice.slug}><a href={'/practice-areas/' + practice.slug}>{practice.title}</a></li>)}</ul>
      <a className={styles.sidebarMore} href="/practice-areas">All practice areas</a>
    </nav>
    <nav aria-label="Related legal insights" className={styles.sidebarGroup}>
      <h2>More insights</h2>
      <ul>{relatedPosts.map(post => <li key={post.slug}><a href={'/blogs/' + post.slug}>{post.title}</a></li>)}</ul>
      <a className={styles.sidebarMore} href="/blogs">All insights</a>
    </nav>
    <nav aria-label="Firm information" className={styles.sidebarGroup}>
      <h2>Lexora</h2><ul><li><a href="/firm">The firm</a></li><li><a href="/team">Meet the partners</a></li><li><a href="/contact">Contact</a></li></ul>
    </nav>
  </aside>;
}

function BlogDetail({ article, articles, practices }) {
  return <section id="blog-article" className={styles.section + ' ' + styles.longformSection}>
    <div className={styles.breadcrumb}><a href="/blogs">Blogs &amp; Insights</a><span aria-hidden="true">/</span><span>{article.title}</span></div>
    <div className={styles.blogReadingGrid}>
      <div className={styles.editorial} data-reveal>
        {(article.author || article.reviewer || article.publishAt) && <p className={styles.articleByline}>{[article.author && 'By ' + article.author, article.reviewer && 'Reviewed by ' + article.reviewer, article.publishAt && new Date(article.publishAt).toLocaleDateString('en-IN', { year:'numeric',month:'long',day:'numeric',timeZone:'Asia/Kolkata' })].filter(Boolean).join(' · ')}</p>}
        <RichContent value={article.body} className={styles.richContent} anchorHeadings />
        {article.tags?.length > 0 && <div className={styles.articleTags}>{article.tags.map(tag => <span key={tag}>{tag}</span>)}</div>}
        <div className={styles.articleActions}>
          <Button href={'/practice-areas/' + article.practice} secondary>Related practice area</Button>
          <Button href="/blogs" secondary>All insights</Button>
        </div>
      </div>
      <ArticleSidebar article={article} practices={practices} articles={articles} />
    </div>
  </section>;
}

function AdditionalLanding({ page, practices }) {
  const overviewImage = page.introImage || page.introImagePath || page.image;
  const related = (page.relatedPractices || ['litigation','property','corporate']).map(slug => practices.find(item => item.slug === slug)).filter(Boolean);
  const sections = [
    ['landing-overview','Overview',true],
    ['landing-services','Scope of work',page.services?.length > 0],
    ['landing-content','Information',true],
    ['landing-process','Our approach',page.process?.length > 0],
    ['landing-faqs','FAQs',page.faq?.length > 0],
    ['landing-related','Related practices',related.length > 0],
  ].filter(([, ,visible]) => visible);
  return <>
    <nav className={styles.practiceNavigation} aria-label={page.title + ' page sections'}>{sections.map(([id,label])=><a key={id} href={'#' + id}>{label}</a>)}<a href="/contact">Contact</a></nav>
    <section id="landing-overview" className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src={page.image} placement="left" />
      <div className={styles.breadcrumb}><a href="/practice-areas">Practice areas</a><span aria-hidden="true">/</span><span>{page.title}</span></div>
      <div className={styles.practiceIntro}>
        <div className={styles.editorial} data-reveal="left">
          <p className={styles.eyebrow}>{page.label}</p><h2>{page.introHeading || page.sectionHeading || page.title}</h2>
          {plainText(page.introCopy) ? <RichContent value={page.introCopy} className={styles.richContent}/> : <p>{page.description}</p>}
          <Button href={page.services?.length ? '#landing-services' : '#landing-content'} secondary>Explore the information</Button>
        </div>
        <Media src={overviewImage} alt={page.introImageAlt || page.imageAlt || ''} className={styles.introImage} reveal scroll />
      </div>
    </section>
    {page.services?.length > 0 && <section id="landing-services" className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src={overviewImage} placement="right"/>
      <SectionTitle label={page.label} title="Scope of work."/>
      <div className={styles.serviceLayout + ' ' + styles.transaction}>
        <Media src={page.image} alt={page.imageAlt || ''} className={styles.serviceImage} reveal scroll/>
        <div className={styles.serviceGrid}>{page.services.map(({heading,copy},index)=><article key={heading} data-reveal="up" className={styles.serviceCard} style={{'--delay':(index%2)*90+'ms'}}><div className={styles.serviceCardCopy}><h3>{heading}</h3><RichContent value={copy} className={styles.richContent}/></div></article>)}</div>
      </div>
    </section>}
    <section id="landing-content" className={styles.section + ' ' + styles.longformSection}>
      <div className={styles.editorial} data-reveal>
        {page.sectionHeading && <h2>{page.sectionHeading}</h2>}
        <RichContent value={page.body} className={styles.richContent} />
        <Button href="/contact" secondary>Contact the firm</Button>
      </div>
    </section>
    {page.process?.length > 0 && <section id="landing-process" className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src="/cinematic/plates/firm.jpg" placement="full"/>
      <SectionTitle label="Our approach" title="How the work is organised."/>
      <div className={styles.processPanel}>
        <Media src="/cinematic/plates/firm.jpg" className={styles.processImage} reveal scroll/>
        <div className={styles.processSteps}>{page.process.map(({heading,copy},index)=><article key={heading} data-reveal="right" style={{'--delay':index*75+'ms'}}><h3>{heading}</h3><RichContent value={copy} className={styles.richContent}/></article>)}</div>
      </div>
    </section>}
    {page.faq?.length > 0 && <section id="landing-faqs" className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src={page.image} placement="left" />
      <div className={styles.faqLayout}>
        <div className={styles.faqSide} data-reveal="left"><p className={styles.eyebrow}>{page.label}</p><h2>Frequently asked questions.</h2><Media src={page.image} alt={page.imageAlt || ''} className={styles.faqImage} reveal scroll /></div>
        <div className={styles.faqList} data-reveal>{page.faq.map(({heading,copy})=><details key={heading}><summary>{heading}<span aria-hidden="true" /></summary><RichContent value={copy} className={styles.richContent} /></details>)}</div>
      </div>
    </section>}
    {related.length > 0 && <section id="landing-related" className={styles.section + ' ' + styles.ambientSection}>
      <SectionBackdrop src="/cinematic/plates/hero.jpg" placement="full"/>
      <SectionTitle label="Practice areas" title="Explore other areas of work."/>
      <div className={styles.practiceGrid}>{related.map(item=><article className={styles.practiceCard} key={item.slug} data-reveal><Media src={item.image} alt={item.imageAlt || ''} sizes="(max-width: 767px) 100vw, 33vw" /><div className={styles.cardContent}><h3>{item.title}</h3><p>{item.work}</p><Button href={'/practice-areas/' + item.slug} secondary>Explore {item.title}</Button></div></article>)}</div>
    </section>}
  </>;
}

function Footer({ contactPage }) {
  return <footer className={styles.footer} id="contact">
    {!contactPage && <div className={styles.footerLead}>
      <SectionBackdrop src="/cinematic/plates/contact.jpg" placement="full" />
      <Media src="/cinematic/plates/contact.jpg" />
      <div data-reveal><p className={styles.eyebrow}>Ganeshpeth, Nagpur</p><h2>Contact Lexora.</h2><p>56, Opposite of Kumbhalkar College<br />Ganeshpeth, Nagpur 440018</p><Button href="/contact">Contact the firm</Button></div>
    </div>}
    <div className={styles.footerLinks}>
      <a href={cinematicHome} className={styles.footerBrand}><img src="/cinematic/web/logo.webp" alt="Lexora Advocates and Consultants" width="200" height="42" loading="lazy" /></a>
      <nav aria-label="Footer navigation">{landingLinks.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}</nav>
      <div><a href="tel:+917304916240">+91 73049 16240</a><a href="mailto:lexoraconsultants@gmail.com">lexoraconsultants@gmail.com</a><a href="https://www.google.com/maps/dir/?api=1&destination=56%2C+Opposite+Kumbhalkar+College%2C+Ganeshpeth%2C+Nagpur+440018" target="_blank" rel="noreferrer">Get directions</a></div>
    </div>
    <div className={styles.footerBase}><span>Lexora Advocates &amp; Consultants</span><a href="#top">Back to top</a></div>
  </footer>;
}

export default async function LandingPage({ path, practice, article, pageOverride, customPage }) {
  const [storedPage, practiceList, principles, articles] = await Promise.all([customPage ? Promise.resolve(customPage) : getPage(path), getPractices(), getPrinciples(), path === "/blogs" ? getPosts() : []]);
  const pageData = pageOverride || storedPage;
  const page = practice ? { label: 'Practice areas / ' + practice.title, title: practice.heroHeading || practice.title + ' in Nagpur.', description: practice.work, image: practice.image, imageAlt: practice.imageAlt, position: 'center', action: 'Explore this practice', anchor: 'practice-overview', practice: true } : article ? { label: article.category, title: article.title, description: article.intro, image: article.image, imageAlt: article.imageAlt, action: "Read the article", anchor: "blog-article" } : pageData;
  const Content = { '/practice-areas': PracticeAreas, '/firm': Firm, '/team': Team, '/blogs': Blogs, '/contact': Contact }[path];
  return <div className={'cine ' + styles.page} id="top" data-lexora-landing>
    <StructuredData path={path} practice={practice} page={pageData} article={article} customPage={customPage} />
    <header className={styles.header}>
      <a href={cinematicHome} className={styles.brand}><img src="/cinematic/web/logo.webp" alt="Lexora Advocates and Consultants" width="200" height="42" /></a>
      <LandingNavigation active={path} />
      <a href={path === '/contact' ? '#contact-form' : '/contact'} className={styles.headerContact}>Speak with us</a>
    </header>
    <main tabIndex={-1}>
      <Hero page={page} />
      {practice ? <PracticeDetail practice={practice} practices={practiceList} /> : article ? <BlogDetail article={article} articles={articles} practices={practiceList} /> : customPage ? <AdditionalLanding page={customPage} practices={practiceList} /> : <Content page={pageData} practices={practiceList} principles={principles} articles={articles} />}
    </main>
    <Footer contactPage={path === '/contact'} />
    <LandingMotion />
  </div>;
}

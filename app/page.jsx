import BriefMotion from './brief-motion';

function FooterIcon({ name }) {
  return <img className="footer-icon" src={`/icons/${name}.svg`} alt="" width="19" height="19" loading="lazy" />;
}

export default function HomePage() {
  return <>
    <dialog id="notice" className="notice" aria-labelledby="notice-title">
    <img className="lockup" src="/media/logo.png" alt="Lexora Advocates & Consultants" />
    <h2 id="notice-title">Before you proceed.</h2>
    <p>Under the rules of the Bar Council of India, advocates are not permitted to solicit work or advertise. By proceeding, you confirm that you seek information about Lexora Advocates &amp; Consultants of your own accord and that the firm has not solicited or induced your visit.</p>
    <p>The information on this site is for general information. It does not constitute legal advice or create an advocate-client relationship.</p>
    <div className="notice-actions"><button className="pill solid" id="accept">I Accept &amp; Proceed</button><button className="plain" id="decline">I Do Not Accept</button></div>
    <p id="declined" role="status" hidden>You have chosen not to proceed. You may close this page or reconsider above.</p>
  </dialog>
  <div className="opening" id="opening" aria-hidden="true">
    <div className="opening-letters"><span></span><span></span><span></span><span></span><span></span><span></span></div>
    <img className="opening-logo lockup" src="/media/logo.png" alt="" />
  </div>
  <header className="site-head" id="site-head">
    <div className="head-main"><a href="#home" className="brand"><img className="lockup" src="/media/logo.png" alt="Lexora Advocates & Consultants" /></a><button className="menu-toggle plain" id="menu-open" aria-controls="menu">Menu <span className="menu-mark" aria-hidden="true"></span></button></div>
  </header>
  <dialog className="menu" id="menu" aria-label="Main menu">
    <div className="menu-top"><img className="lockup" src="/media/logo.png" alt="Lexora" /><button className="plain" id="menu-close">Close <span aria-hidden="true">×</span></button></div>
    <div className="menu-content"><nav aria-label="Main"><a href="#home">Home</a><a href="#practice">Practice areas</a><a href="#about">The firm</a><a href="#mission">Mission and Vision</a><a href="#partners">The partners</a><a href="#blogs">Blogs</a><a href="#contact">Contact</a></nav><img src="/media/chamber.jpg" loading="lazy" alt="" /></div>
  </dialog>
  <main id="main">
    <section id="home" className="hero">
      <div className="hero-media" aria-hidden="true"><div className="hero-shot">
        <img className="justice-poster" src="/media/justice-hero.webp" fetchPriority="high" alt="" />
        <video id="justice-video" muted playsInline preload="none" poster="/media/justice-hero.webp" />
        <div className="hero-dust">
          {Array.from({ length: 16 }, (_, index) => <span key={index} style={{
            '--dust-x': `${10 + (index * 37) % 81}%`,
            '--dust-lift': `${28 + (index * 11) % 46}px`,
            '--dust-drift': `${(index * 17) % 73 - 36}px`,
            '--dust-period': `${4.8 + (index * 13) % 29 / 10}s`,
            '--dust-delay': `${(index * 7) % 24 / 10}s`,
            '--dust-size': `${index % 4 === 0 ? 2 : 1}px`,
          }} />)}
        </div>
      </div></div>
      <div className="hero-copy"><div className="label file-tab">The Brief</div><h1><span><span>Committed to protecting</span></span>{' '}<span><span>your rights with precision and dedication.</span></span></h1><p>Every opinion we write must stand the test of law if challenged tomorrow.</p><a className="pill magnetic" href="#contact"><span className="roll"><span>Book a consultation</span><span aria-hidden="true">Book a consultation</span></span><span className="chip" aria-hidden="true">↗</span></a></div>
      <a className="hero-scroll label" href="#practice"><span className="hero-scroll-track" aria-hidden="true"><span></span></span><span>Explore the brief</span><span aria-hidden="true">↓</span></a>
    </section>
    <section id="practice" className="practice section">
      <div className="section-head"><span className="label">Case index</span><h2>Practice areas.</h2></div>
      <div className="practice-window"><div className="practice-rail" id="practice-rail"></div></div>
      <div className="practice-foot"><div className="progress" aria-hidden="true"><span></span></div><button className="plain" id="card-prev" aria-label="Previous practice">←</button><button className="plain" id="card-next" aria-label="Next practice">→</button></div>
    </section>
    <section id="about" className="about section" aria-labelledby="firm-title">
      <div className="firm-scene" aria-hidden="true"><img src="/media/firm-interior.webp" loading="lazy" alt="" /></div>
      <div className="about-lead"><span className="label">The firm</span><h2 id="firm-title"><span><span>Advice grounded</span></span><span><span>in litigation.</span></span></h2><p>The firm brings together over 31 years of senior litigation experience and a dynamic team of young professionals trained in research, drafting, compliance, and execution.</p><p>LEXORA functions as a structured legal institution rather than a traditional chamber practice, with defined practice areas, partner-led responsibilities, and standardized internal systems.</p></div>
      <div className="firm-dossier"><h3 className="label">How we work</h3><ul className="principles"><li><span>Compliance and risk mitigation</span></li><li><span>Clear communication</span></li><li><span>Time-bound delivery</span></li><li><span>Senior partner involvement</span></li><li><span>Advice rooted in practical litigation experience</span></li></ul></div>
    </section>
    <section id="mission" className="mission section" aria-labelledby="mission-title">
      <div className="section-head"><span className="label">Our approach</span><h2 id="mission-title">Mission and Vision.</h2></div>
      <div className="mission-layout">
        <div className="mission-shot" aria-hidden="true"><div className="mission-aperture"><img className="mission-image" src="/media/mission-archive.webp" width="1560" height="878" alt="" loading="lazy" /></div></div>
        <div className="mission-copy">
          <article className="mission-panel"><span className="label">Mission</span><h3>We follow a clear, client-focused philosophy:</h3><ul><li>Strong emphasis on compliance and risk mitigation</li><li>Clear communication and transparency with clients</li><li>Time-bound delivery and professional accountability</li><li>Senior partner involvement in all critical matters</li><li>Advice rooted in practical litigation experience</li></ul></article>
          <article className="mission-panel"><span className="label">Vision</span><h3>What clients can expect.</h3><ul><li>Strong senior leadership with over three decades of experience</li><li>Litigation-backed and practically enforceable advice</li><li>Institutional and compliance-oriented approach</li><li>Clear communication and transparent fee structures</li><li>Direct partner involvement in every significant matter</li></ul></article>
          <p className="mission-coda">At LEXORA, the law is not treated as theory; it is applied as a solution.</p>
        </div>
      </div>
    </section>
    <section id="partners" className="exhibits section" aria-labelledby="partners-title">
      <div className="section-head"><span className="label">Exhibits</span><h2 id="partners-title">Meet the partners.</h2></div>
      <div className="exhibit-deck">
        <article className="exhibit exhibit-a active" aria-labelledby="partner-a">
          <div className="exhibit-visual"><div className="exhibit-backdrop" aria-hidden="true" /><div className="exhibit-portrait"><img src="/media/shahid.webp" loading="lazy" alt="" /></div><div className="exhibit-matte" aria-hidden="true" /></div>
          <div className="exhibit-sheet"><span className="clip" aria-hidden="true"></span><span className="label exhibit-id">Exhibit A</span><h3 id="partner-a"><span>Adv. Shahid</span> <span>Raza</span></h3><p>Senior Partner</p><blockquote>Every opinion is argued against first.</blockquote></div>
        </article>
        <article className="exhibit exhibit-b" aria-labelledby="partner-b">
          <div className="exhibit-visual"><div className="exhibit-backdrop" aria-hidden="true" /><div className="exhibit-portrait"><img src="/media/shreyash.webp" loading="lazy" alt="" /></div><div className="exhibit-matte" aria-hidden="true" /></div>
          <div className="exhibit-sheet"><span className="clip" aria-hidden="true"></span><span className="label exhibit-id">Exhibit B</span><h3 id="partner-b"><span>Adv. Shreyash</span> <span>Kumbhalkar</span></h3><p>Founding Partner</p><blockquote>Advice built to hold when challenged.</blockquote></div>
        </article>
        <article className="exhibit exhibit-c" aria-labelledby="partner-c">
          <div className="exhibit-visual"><div className="exhibit-backdrop" aria-hidden="true" /><div className="exhibit-portrait"><img src="/media/adesh.webp" loading="lazy" alt="" /></div><div className="exhibit-matte" aria-hidden="true" /></div>
          <div className="exhibit-sheet"><span className="clip" aria-hidden="true"></span><span className="label exhibit-id">Exhibit C</span><h3 id="partner-c"><span>Adv. Adesh</span> <span>Thakur</span></h3><p>Founding Partner</p><blockquote>Prepared for the hearing long before it.</blockquote></div>
        </article>
      </div>
      <div className="exhibit-controls" role="group" aria-label="Choose a partner"><div className="exhibit-track" aria-hidden="true"><span></span></div><button aria-controls="partner-a" aria-label="Show Adv. Shahid Raza, Exhibit A">A</button><button aria-controls="partner-b" aria-label="Show Adv. Shreyash Kumbhalkar, Exhibit B">B</button><button aria-controls="partner-c" aria-label="Show Adv. Adesh Thakur, Exhibit C">C</button></div>
    </section>
    <section id="blogs" className="blogs section" aria-labelledby="blogs-title">
      <div className="section-head"><span className="label">Insights</span><h2 id="blogs-title">Blogs.</h2></div>
      <article className="blog-feature" aria-labelledby="trending-title">
        <div className="blog-feature-media"><picture><img src="/media/blog-property.webp" alt="" width="1440" height="810" loading="lazy" /></picture></div>
        <div className="blog-feature-copy"><span className="label">Trending article · Editor’s pick</span><h3 id="trending-title">What a property review covers.</h3><p>Title, land records and the finer points of a transfer.</p><details><summary>Read the article<span aria-hidden="true">↗</span></summary><p>Lexora’s property practice includes title verification, land search reports, encumbrance checks and conveyancing.</p></details></div>
      </article>
      <div className="blog-grid">
        <article><div className="blog-thumb"><picture><img src="/media/blog-contracts.webp" alt="" width="1200" height="676" loading="lazy" /></picture></div><details><summary>Commercial contracts and legal risk<span aria-hidden="true">↗</span></summary><p>The corporate and MSME practice covers commercial contracts, employment advisory, legal risk assessment and ongoing advice.</p></details></article>
        <article><div className="blog-thumb"><picture><img src="/media/blog-arbitration.webp" alt="" width="1200" height="676" loading="lazy" /></picture></div><details><summary>Arbitration and settlement<span aria-hidden="true">↗</span></summary><p>The firm’s work spans arbitration clauses, proceedings and hearings, alongside mediation, settlement and enforcement.</p></details></article>
      </div>
    </section>
  </main>
  <footer id="contact" className="contact site-footer section" aria-labelledby="contact-title">
    <div className="footer-lead"><div className="section-head"><span className="label">Contact</span><h2 id="contact-title">Get in touch.</h2></div><a className="pill magnetic" href="mailto:lexoraconsultants@gmail.com?subject=Consultation%20enquiry"><span className="roll"><span>Book a consultation</span><span aria-hidden="true">Book a consultation</span></span><span className="chip" aria-hidden="true">↗</span></a></div>
    <div className="footer-directory">
      <div><span className="label">Visit</span><address>56, Opposite of Kumbhalkar College<br />Ganeshpeth, Nagpur 440018</address><a className="footer-external footer-map" href="https://www.google.com/maps/dir/?api=1&amp;destination=56%2C+Opposite+Kumbhalkar+College%2C+Ganeshpeth%2C+Nagpur+440018" target="_blank" rel="noreferrer"><FooterIcon name="googlemaps" /> <span><strong>Get directions</strong><small>Google Maps</small></span><span aria-hidden="true">↗</span></a></div>
      <div><span className="label">Call or write</span><a href="tel:+917304916240">7304916240</a><a href="mailto:lexoraconsultants@gmail.com">lexoraconsultants@gmail.com</a><a className="footer-external footer-social" href="https://wa.me/917304916240" target="_blank" rel="noreferrer"><FooterIcon name="whatsapp" /> WhatsApp</a></div>
      <nav aria-label="Lexora social media"><span className="label">Follow</span><div><a className="footer-external footer-social" href="https://www.instagram.com/lexora_adv/" target="_blank" rel="noreferrer"><FooterIcon name="instagram" /> Instagram</a><a className="footer-external footer-social" href="https://in.linkedin.com/in/lexora-advocates-and-consultants" target="_blank" rel="noreferrer"><FooterIcon name="linkedin" /> LinkedIn</a></div></nav>
      <nav aria-label="Footer navigation"><span className="label">Explore</span><div><a href="#practice">Practice Areas</a><a href="#about">The Firm</a><a href="#mission">Mission and Vision</a><a href="#partners">Meet the Partners</a><a href="#blogs">Blogs</a></div></nav>
    </div>
    <div className="footer-base"><a href="#home" aria-label="Lexora home"><img className="footer-logo lockup" src="/media/logo.png" loading="lazy" alt="Lexora Advocates & Consultants" /></a><a href="#home" className="label">Back to top <span aria-hidden="true">↑</span></a></div>
  </footer>
  <span className="view-cursor" aria-hidden="true">View</span>
    <BriefMotion />
  </>;
}

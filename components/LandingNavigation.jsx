import styles from './Landing.module.css';
import { practices } from './practiceContent';

export const cinematicHome = '/cinematic';

export const landingLinks = [
  { href: '/practice-areas', label: 'Practice areas' },
  { href: '/firm', label: 'The firm' },
  { href: '/team', label: 'The team' },
  { href: '/blogs', label: 'Blogs' },
  { href: '/contact', label: 'Contact' },
];

function PracticeMenu({ active }) {
  return <details className={styles.practiceMenu}>
    <summary className={active?.startsWith('/practice-areas') ? styles.activePractice : undefined}>
      Practice areas <span className={styles.practiceMark} aria-hidden="true" />
    </summary>
    <div className={styles.practiceMenuPanel}>
      <a className={styles.practiceMenuOverview} href="/practice-areas" aria-current={active === '/practice-areas' ? 'page' : undefined}>All practice areas</a>
      <div className={styles.practiceMenuGrid}>
        {practices.map(({ slug, title }) => <a key={slug} href={'/practice-areas/' + slug} aria-current={active === '/practice-areas/' + slug ? 'page' : undefined}>{title}</a>)}
      </div>
    </div>
  </details>;
}

export default function LandingNavigation({ active }) {
  const links = [{ href: cinematicHome, label: 'Home' }, ...landingLinks];
  const renderLink = ({ href, label }) => href === '/practice-areas'
    ? <PracticeMenu key={href} active={active} />
    : <a key={href} href={href} aria-current={active === href ? 'page' : undefined}>{label}</a>;
  return <nav className={styles.navigation} aria-label="Main navigation">
    <div className={styles.desktopLinks}>
      {links.filter(({ href }) => href !== '/contact').map(renderLink)}
    </div>
    <details className={styles.mobileMenu}>
      <summary>Menu <span aria-hidden="true" className={styles.menuMark} /></summary>
      <div className={styles.menuPanel}>
        {links.map(renderLink)}
      </div>
    </details>
  </nav>;
}

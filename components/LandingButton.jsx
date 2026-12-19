import styles from './Landing.module.css';

export default function LandingButton({ href, children, secondary = false, className = '' }) {
  return <a href={href} className={[secondary ? styles.buttonSecondary : styles.button, className].filter(Boolean).join(' ')}>
    <span>{children}</span>
  </a>;
}

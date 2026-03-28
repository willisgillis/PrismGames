import { Link } from 'react-router-dom'
import styles from '../../styles/components/Footer.module.css'

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.columns}>
          <div className={styles.column}>
            <h4 className={styles.heading}>Our Games</h4>
            <ul>
              <li><Link to="/" className={styles.link}>All Puzzles</Link></li>
              <li><Link to="/facets" className={styles.link}>Daily Challenge</Link></li>
            </ul>
          </div>
          <div className={styles.column}>
            <h4 className={styles.heading}>Learn More</h4>
            <ul>
              <li><Link to="/facets?tutorial=1" className={styles.link}>How to Play</Link></li>
              <li><Link to="/about" className={styles.link}>About Us</Link></li>
            </ul>
          </div>
          <div className={styles.column}>
            <h4 className={styles.heading}>Connect</h4>
            <ul>
              <li><a href="https://x.com" target="_blank" rel="noopener noreferrer" className={styles.link}>Twitter</a></li>
              <li><a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className={styles.link}>Instagram</a></li>
            </ul>
          </div>
        </div>
        <div className={styles.bottom}>
          <span className={styles.copyright}>
            &copy; {new Date().getFullYear()} Prism Games
          </span>
          <div className={styles.legal}>
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

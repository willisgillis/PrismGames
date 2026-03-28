import styles from '../../styles/components/Footer.module.css'

const FOOTER_LINKS = {
  'Our Games': ['All Puzzles', 'Daily Challenge', 'Archive'],
  'Learn More': ['How to Play', 'About Us', 'Blog'],
  Connect: ['Twitter', 'Instagram', 'Newsletter'],
}

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.columns}>
          {Object.entries(FOOTER_LINKS).map(([section, links]) => (
            <div key={section} className={styles.column}>
              <h4 className={styles.heading}>{section}</h4>
              <ul>
                {links.map((link) => (
                  <li key={link}>
                    <a href="#" className={styles.link}>
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className={styles.bottom}>
          <span className={styles.copyright}>
            &copy; {new Date().getFullYear()} Prism Games
          </span>
          <div className={styles.legal}>
            <a href="#">Privacy</a>
            <a href="#">Terms</a>
          </div>
        </div>
      </div>
    </footer>
  )
}

import Logo from '../ui/Logo'
import styles from '../../styles/components/Navbar.module.css'

export default function Navbar() {
  return (
    <nav className={styles.nav}>
      <div className={styles.inner}>
        <Logo />
        <div className={styles.actions} />
      </div>
    </nav>
  )
}

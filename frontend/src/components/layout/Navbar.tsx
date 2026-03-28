import Logo from '../ui/Logo'
import Button from '../ui/Button'
import styles from '../../styles/components/Navbar.module.css'

export default function Navbar() {
  return (
    <nav className={styles.nav}>
      <div className={styles.inner}>
        <Logo />
        <div className={styles.actions}>
          <Button variant="ghost" size="sm">
            Log In
          </Button>
          <Button variant="secondary" size="sm">
            Sign Up
          </Button>
        </div>
      </div>
    </nav>
  )
}

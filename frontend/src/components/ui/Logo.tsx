import { Link } from 'react-router-dom'
import styles from '../../styles/components/Logo.module.css'

export default function Logo() {
  return (
    <Link to="/" className={styles.logo}>
      Pr<em>i</em>sm
    </Link>
  )
}

import { useToday } from '../../hooks/useToday'
import styles from '../../styles/components/Hero.module.css'

export default function Hero() {
  const today = useToday()

  return (
    <section className={styles.hero}>
      <h1 className={styles.headline}>
        One puzzle a day.
        <br />
        No more, no less.
      </h1>
      <p className={styles.date}>{today}</p>
    </section>
  )
}

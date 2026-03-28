import { useToday } from '../../hooks/useToday'
import styles from '../../styles/components/Hero.module.css'

export default function Hero() {
  const today = useToday()

  return (
    <section className={styles.hero}>
      <h1 className={styles.headline}>
        Daily puzzles worth
        <br />
        thinking about
      </h1>
      <p className={styles.date}>{today}</p>
    </section>
  )
}

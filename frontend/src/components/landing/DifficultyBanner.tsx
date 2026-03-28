import styles from '../../styles/components/DifficultyBanner.module.css'

export default function DifficultyBanner() {
  return (
    <section className={styles.banner}>
      <div className={styles.inner}>
        <p className={styles.text}>
          Puzzles start easy on Monday and build to devilishly difficult by Sunday.
          <br />
          <span className={styles.sub}>
            Fair warning: even our simplest puzzles demand focus, but make these a daily
            ritual and you&apos;ll be amazed by your progress in just a few weeks.
          </span>
        </p>
      </div>
    </section>
  )
}

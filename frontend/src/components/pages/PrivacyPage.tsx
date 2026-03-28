import styles from '../../styles/components/StaticPage.module.css'

export default function PrivacyPage() {
  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>Privacy Policy</h1>
      <p className={styles.meta}>Last updated: March 28, 2026</p>

      <h2 className={styles.subheading}>What We Collect</h2>
      <p className={styles.text}>
        Your game progress (completed puzzles, streaks, and solve times) is
        stored locally in your browser using localStorage. This data never
        leaves your device and is not sent to any server.
      </p>

      <h2 className={styles.subheading}>Cookies</h2>
      <p className={styles.text}>
        We do not use cookies for tracking or advertising. Your browser may
        store technical data required for the site to function.
      </p>

      <h2 className={styles.subheading}>Analytics</h2>
      <p className={styles.text}>
        We may use privacy-respecting analytics to understand aggregate usage
        patterns (e.g., how many people play each day). We do not track
        individual users or sell data to third parties.
      </p>

      <h2 className={styles.subheading}>Third Parties</h2>
      <p className={styles.text}>
        We do not share your information with third parties. There are no ads,
        no trackers, and no social media pixels on this site.
      </p>

      <h2 className={styles.subheading}>Your Data</h2>
      <p className={styles.text}>
        Since all game data is stored in your browser, you can delete it at any
        time by clearing your browser&rsquo;s local storage. We have no copy of
        it.
      </p>

      <h2 className={styles.subheading}>Contact</h2>
      <p className={styles.text}>
        Questions about this policy? Reach out to us through our social channels
        linked in the footer.
      </p>
    </div>
  )
}

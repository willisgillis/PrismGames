import styles from '../../styles/components/StaticPage.module.css'

export default function TermsPage() {
  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>Terms of Service</h1>
      <p className={styles.meta}>Last updated: March 28, 2026</p>

      <h2 className={styles.subheading}>1. Acceptance</h2>
      <p className={styles.text}>
        By using Prism Games, you agree to these terms. If you don&rsquo;t
        agree, you&rsquo;re free to close the tab &mdash; no hard feelings.
      </p>

      <h2 className={styles.subheading}>2. The Service</h2>
      <p className={styles.text}>
        Prism Games provides free daily puzzle games accessible through your web
        browser. We reserve the right to modify, update, or discontinue any game
        or feature at any time.
      </p>

      <h2 className={styles.subheading}>3. Your Account</h2>
      <p className={styles.text}>
        We don&rsquo;t currently require accounts. Your game progress is stored
        locally in your browser. If you clear your browser data, your progress
        will be lost &mdash; we cannot recover it.
      </p>

      <h2 className={styles.subheading}>4. Acceptable Use</h2>
      <p className={styles.text}>
        Use the site for its intended purpose: solving puzzles and having a good
        time. Don&rsquo;t attempt to reverse-engineer the puzzle generation,
        scrape the site, or interfere with other users&rsquo; experience.
      </p>

      <h2 className={styles.subheading}>5. Intellectual Property</h2>
      <p className={styles.text}>
        All puzzles, game mechanics, designs, and content on Prism Games are our
        intellectual property. You&rsquo;re welcome to share your results, but
        please don&rsquo;t reproduce or redistribute the games themselves.
      </p>

      <h2 className={styles.subheading}>6. Limitation of Liability</h2>
      <p className={styles.text}>
        Prism Games is provided &ldquo;as is&rdquo; without warranty. We are not
        liable for any damages arising from your use of the site, including but
        not limited to cold coffee, missed meetings, or lost sleep due to
        puzzle addiction.
      </p>

      <h2 className={styles.subheading}>7. Changes</h2>
      <p className={styles.text}>
        We may update these terms from time to time. Continued use of the site
        constitutes acceptance of the updated terms.
      </p>
    </div>
  )
}

import styles from '../../styles/components/StaticPage.module.css'

export default function AboutPage() {
  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>About Us</h1>

      <p className={styles.text}>
        Prism Games was founded on a radical premise: what if instead of
        doomscrolling at 7 AM, you did something that made your brain feel
        things? Wild concept, we know.
      </p>

      <p className={styles.text}>
        We build daily puzzles that are deceptively simple to learn and
        unreasonably satisfying to solve. The kind of thing you open &ldquo;for
        just a minute&rdquo; and then suddenly it&rsquo;s been forty-five and
        your coffee is cold. You&rsquo;re welcome. Or sorry. Depends on the
        coffee.
      </p>

      <h2 className={styles.subheading}>Our Philosophy</h2>

      <p className={styles.text}>
        We think puzzles should respect your time and your intelligence. We also
        think they should be beautiful, because life is too short for ugly
        interfaces.
      </p>

      <p className={styles.text}>
        Every puzzle has exactly one solution. We verify this with math, not
        vibes. If you&rsquo;re stuck, it&rsquo;s not because we messed up
        &mdash; it&rsquo;s because we believe in you more than you believe in
        yourself right now.
      </p>

      <h2 className={styles.subheading}>The Team</h2>

      <p className={styles.text}>
        We&rsquo;re a small team that runs on curiosity, strong opinions about
        color palettes, and an unhealthy number of spreadsheets about constraint
        satisfaction algorithms. We genuinely enjoy arguing about whether a 6x6
        grid is more fun than a 7x7. This is what we chose to do with our
        finite time on Earth.
      </p>

      <p className={styles.text}>
        Got thoughts? Found a bug? Want to tell us about your streak?
        We&rsquo;d love to hear from you. Seriously. We don&rsquo;t get out
        much.
      </p>
    </div>
  )
}

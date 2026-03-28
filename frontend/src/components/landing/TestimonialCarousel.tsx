import { useRef } from 'react'
import { testimonials } from '../../data/testimonials'
import { useCarousel } from '../../hooks/useCarousel'
import DotPagination from '../ui/DotPagination'
import styles from '../../styles/components/TestimonialCarousel.module.css'

export default function TestimonialCarousel() {
  const { active, goTo } = useCarousel(testimonials.length)
  const touchStartX = useRef<number | null>(null)
  const current = testimonials[active]

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return
    const deltaX = e.changedTouches[0].clientX - touchStartX.current
    if (Math.abs(deltaX) > 50) {
      goTo(deltaX < 0 ? active + 1 : active - 1)
    }
    touchStartX.current = null
  }

  return (
    <section
      className={styles.section}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className={styles.inner}>
        <div className={styles.quoteIcon}>&ldquo;</div>
        <blockquote className={styles.quote}>
          <p className={styles.text}>
            {current.quote.split(current.gameName).map((part, i, arr) =>
              i < arr.length - 1 ? (
                <span key={i}>
                  {part}
                  <strong className={styles.gameName}>{current.gameName}</strong>
                </span>
              ) : (
                <span key={i}>{part}</span>
              ),
            )}
          </p>
          <footer className={styles.attribution}>
            &mdash; {current.author}, {current.detail}
          </footer>
        </blockquote>
      </div>
      <DotPagination count={testimonials.length} active={active} onSelect={goTo} />
    </section>
  )
}

import { Link } from 'react-router-dom'
import type { Game, DayProgress } from '../../types'
import Button from '../ui/Button'
import WeeklyTracker from './WeeklyTracker'
import styles from '../../styles/components/GameCard.module.css'

interface GameCardProps {
  game: Game
  liveProgress?: DayProgress[]
}

export default function GameCard({ game, liveProgress }: GameCardProps) {
  const isComingSoon = game.status === 'coming-soon'

  return (
    <article className={`${styles.card} ${isComingSoon ? styles.comingSoon : ''}`}>
      <div className={styles.illustration} style={{ backgroundColor: game.color }}>
        {game.slug === 'facets' ? (
          <div className={styles.facetsMath}>
            <span className={styles.mathSymbol}>+</span>
            <span className={styles.mathSymbol}>−</span>
            <span className={styles.mathSymbol}>×</span>
            <span className={styles.mathSymbol}>÷</span>
          </div>
        ) : (
          <span className={styles.icon}>{isComingSoon ? '?' : game.title.charAt(0)}</span>
        )}
      </div>

      <div className={styles.body}>
        <h3 className={styles.title}>{game.title}</h3>
        <p className={styles.description}>{game.description}</p>

        <div className={styles.cta}>
          {isComingSoon ? (
            <Button variant="secondary" size="md" disabled>
              Coming Soon
            </Button>
          ) : (
            <Link to={`/${game.slug}`} className={styles.ctaLink}>
              <Button variant="primary" size="md">
                Play Today&apos;s Puzzle
              </Button>
            </Link>
          )}
        </div>

        <div className={styles.trackerWrap}>
          <WeeklyTracker progress={liveProgress ?? game.progress} />
        </div>

        {!isComingSoon && (
          <div className={styles.links}>
            <Link to={`/${game.slug}`} className={styles.link}>
              More Puzzles
            </Link>
            <Link to={`/${game.slug}?tutorial=1`} className={styles.link}>
              How to Play
            </Link>
          </div>
        )}
      </div>
    </article>
  )
}

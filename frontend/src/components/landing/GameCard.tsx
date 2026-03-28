import type { Game } from '../../types'
import Button from '../ui/Button'
import WeeklyTracker from './WeeklyTracker'
import styles from '../../styles/components/GameCard.module.css'

interface GameCardProps {
  game: Game
}

export default function GameCard({ game }: GameCardProps) {
  const isComingSoon = game.status === 'coming-soon'

  return (
    <article className={`${styles.card} ${isComingSoon ? styles.comingSoon : ''}`}>
      <div className={styles.illustration} style={{ backgroundColor: game.color }}>
        <span className={styles.icon}>{isComingSoon ? '?' : game.title.charAt(0)}</span>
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
            <Button variant="primary" size="md">
              Play Today&apos;s Puzzle
            </Button>
          )}
        </div>

        <div className={styles.trackerWrap}>
          <WeeklyTracker progress={game.progress} />
        </div>

        {!isComingSoon && (
          <div className={styles.links}>
            <a href="#" className={styles.link}>
              More Puzzles
            </a>
            <a href="#" className={styles.link}>
              How to Play
            </a>
          </div>
        )}
      </div>
    </article>
  )
}

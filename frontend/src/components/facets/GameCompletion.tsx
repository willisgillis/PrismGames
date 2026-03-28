import type { Difficulty } from '../../games/facets'
import Button from '../ui/Button'
import ShareResult from './ShareResult'
import styles from '../../styles/components/GameCompletion.module.css'

interface GameCompletionProps {
  puzzleNumber: number
  difficulty: Difficulty
  timerText: string
}

export default function GameCompletion({
  puzzleNumber,
  difficulty,
  timerText,
}: GameCompletionProps) {
  return (
    <div className={styles.overlay}>
      <div className={styles.card}>
        <h2 className={styles.heading}>Puzzle Complete</h2>
        <p className={styles.time}>{timerText}</p>
        <p className={styles.meta}>
          {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} &middot; Facets #{puzzleNumber}
        </p>
        <div className={styles.actions}>
          <ShareResult
            puzzleNumber={puzzleNumber}
            difficulty={difficulty}
            timerText={timerText}
          />
          <Button variant="secondary" size="md" disabled>
            See You Tomorrow
          </Button>
        </div>
      </div>
    </div>
  )
}

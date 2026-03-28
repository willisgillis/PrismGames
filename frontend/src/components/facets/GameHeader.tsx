import type { Difficulty } from '../../games/facets'
import styles from '../../styles/components/GameHeader.module.css'

interface GameHeaderProps {
  puzzleNumber: number
  difficulty: Difficulty
  timerText: string
  canUndo: boolean
  canRedo: boolean
  onUndo: () => void
  onRedo: () => void
  onReset: () => void
  onHelp: () => void
}

export default function GameHeader({
  puzzleNumber,
  difficulty,
  timerText,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onReset,
  onHelp,
}: GameHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.info}>
        <h1 className={styles.title}>Facets</h1>
        <span className={styles.puzzleNum}>
          #{puzzleNumber} &middot; {difficulty}
        </span>
      </div>

      <div className={styles.controls}>
        <span className={styles.timer}>{timerText}</span>

        <div className={styles.btnGroup}>
          <button
            className={`${styles.iconBtn} ${!canUndo ? styles.iconBtnDisabled : ''}`}
            onClick={onUndo}
            disabled={!canUndo}
            aria-label="Undo"
            title="Undo"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="1 4 1 10 7 10" />
              <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
            </svg>
          </button>
          <button
            className={`${styles.iconBtn} ${!canRedo ? styles.iconBtnDisabled : ''}`}
            onClick={onRedo}
            disabled={!canRedo}
            aria-label="Redo"
            title="Redo"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="23 4 23 10 17 10" />
              <path d="M20.49 15a9 9 0 1 1-2.13-9.36L23 10" />
            </svg>
          </button>
          <button
            className={styles.iconBtn}
            onClick={onReset}
            aria-label="Reset puzzle"
            title="Reset"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
            </svg>
          </button>
          <button
            className={styles.iconBtn}
            onClick={onHelp}
            aria-label="How to play"
            title="How to Play"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  )
}

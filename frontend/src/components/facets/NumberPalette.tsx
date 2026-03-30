import type { CellValue } from '../../games/facets'
import styles from '../../styles/components/NumberPalette.module.css'

interface NumberPaletteProps {
  size: number
  isNotesMode: boolean
  onSelectNumber: (value: CellValue | null) => void
  onToggleNotes: () => void
  disabled?: boolean
}

export default function NumberPalette({
  size,
  isNotesMode,
  onSelectNumber,
  onToggleNotes,
  disabled = false,
}: NumberPaletteProps) {
  return (
    <div className={styles.palette}>
      <div className={styles.numbers}>
        {Array.from({ length: size }, (_, i) => (
          <button
            key={i + 1}
            className={styles.numBtn}
            onClick={() => onSelectNumber(i + 1)}
            disabled={disabled}
            aria-label={`Place ${i + 1}`}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <div className={styles.actions}>
        <button
          className={`${styles.actionBtn} ${styles.eraser}`}
          onClick={() => onSelectNumber(null)}
          disabled={disabled}
          aria-label="Erase"
          title="Erase"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.9-9.9c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21" />
            <path d="M22 21H7" />
            <path d="m5 11 9 9" />
          </svg>
        </button>
        <button
          className={`${styles.actionBtn} ${isNotesMode ? styles.notesActive : ''}`}
          onClick={onToggleNotes}
          disabled={disabled}
          aria-label={isNotesMode ? 'Notes mode on' : 'Notes mode off'}
          title="Notes"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
            <path d="m15 5 4 4" />
          </svg>
        </button>
      </div>
    </div>
  )
}

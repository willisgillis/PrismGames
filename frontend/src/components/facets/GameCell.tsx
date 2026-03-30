import styles from '../../styles/components/GameCell.module.css'

interface GameCellProps {
  value: number | null
  pencilMarks: number[]
  isGiven: boolean
  isSelected: boolean
  isSolved: boolean
  hasConflict: boolean
  cageLabel: string | null
  cageColorIndex: number
  gridSize: number
  thickTop: boolean
  thickRight: boolean
  thickBottom: boolean
  thickLeft: boolean
  onClick: () => void
}

export default function GameCell({
  value,
  pencilMarks,
  isGiven,
  isSelected,
  isSolved,
  hasConflict,
  cageLabel,
  cageColorIndex: _cageColorIndex,
  gridSize,
  thickTop,
  thickRight,
  thickBottom,
  thickLeft,
  onClick,
}: GameCellProps) {
  const classNames = [
    styles.cell,
    isGiven ? styles.given : '',
    isSelected ? styles.selected : '',
    isSolved ? styles.solved : '',
    hasConflict ? styles.conflict : '',
    thickTop ? styles.thickTop : '',
    thickRight ? styles.thickRight : '',
    thickBottom ? styles.thickBottom : '',
    thickLeft ? styles.thickLeft : '',
  ].filter(Boolean).join(' ')

  return (
    <button
      className={classNames}
      onClick={onClick}
      disabled={isSolved}
      aria-label={
        value !== null
          ? `${value}${isGiven ? ' (given)' : ''}`
          : 'Empty cell'
      }
    >
      {cageLabel && (
        <span className={styles.cageLabel}>{cageLabel}</span>
      )}
      {value !== null ? (
        <span className={`${styles.value} ${isGiven ? styles.givenValue : ''}`}>
          {value}
        </span>
      ) : pencilMarks.length > 0 ? (
        <div
          className={styles.pencilGrid}
          style={{ '--pencil-cols': Math.ceil(Math.sqrt(gridSize)) } as React.CSSProperties}
        >
          {Array.from({ length: gridSize }, (_, i) => (
            <span key={i} className={styles.pencilMark}>
              {pencilMarks.includes(i + 1) ? i + 1 : ''}
            </span>
          ))}
        </div>
      ) : null}
    </button>
  )
}

import { COLORS } from '../../games/facets'
import type { ColorIndex } from '../../games/facets'
import styles from '../../styles/components/GameCell.module.css'

interface GameCellProps {
  color: ColorIndex | null
  isPrefilled: boolean
  isSelected: boolean
  isSolved: boolean
  thickTop: boolean
  thickRight: boolean
  thickBottom: boolean
  thickLeft: boolean
  onClick: () => void
}

export default function GameCell({
  color,
  isPrefilled,
  isSelected,
  isSolved,
  thickTop,
  thickRight,
  thickBottom,
  thickLeft,
  onClick,
}: GameCellProps) {
  const classNames = [
    styles.cell,
    isPrefilled ? styles.prefilled : '',
    isSelected ? styles.selected : '',
    isSolved ? styles.solved : '',
    thickTop ? styles.thickTop : '',
    thickRight ? styles.thickRight : '',
    thickBottom ? styles.thickBottom : '',
    thickLeft ? styles.thickLeft : '',
  ]
    .filter(Boolean)
    .join(' ')

  const bg = color !== null ? COLORS[color].hex : undefined

  return (
    <button
      className={classNames}
      style={bg ? { backgroundColor: bg } : undefined}
      onClick={onClick}
      disabled={isPrefilled || isSolved}
      aria-label={
        color !== null
          ? `${COLORS[color].name}${isPrefilled ? ' (given)' : ''}`
          : 'Empty cell'
      }
    />
  )
}

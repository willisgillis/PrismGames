import type { FacetsPuzzle, ColorIndex } from '../../games/facets'
import { countStripes } from '../../games/facets'
import styles from '../../styles/components/EdgeClues.module.css'

interface EdgeCluesProps {
  puzzle: FacetsPuzzle
  grid: (ColorIndex | null)[][]
  direction: 'top' | 'bottom' | 'left' | 'right'
}

export default function EdgeClues({ puzzle, grid, direction }: EdgeCluesProps) {
  const { size, rowStripes, colStripes } = puzzle
  const isHorizontal = direction === 'top' || direction === 'bottom'
  const count = size

  const clues = isHorizontal ? colStripes : rowStripes

  // Check if each clue is satisfied
  const isSatisfied = (index: number): boolean => {
    if (isHorizontal) {
      // Column clue
      const col = Array.from({ length: size }, (_, r) => grid[r][index])
      if (col.some(c => c === null)) return false
      return countStripes(col as number[]) === colStripes[index]
    } else {
      // Row clue
      const row = grid[index]
      if (row.some(c => c === null)) return false
      return countStripes(row as number[]) === rowStripes[index]
    }
  }

  const isRow = direction === 'left' || direction === 'right'

  return (
    <div
      className={isRow ? styles.clueCol : styles.clueRow}
      style={{ '--grid-size': size } as React.CSSProperties}
    >
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className={`${styles.clue} ${isSatisfied(i) ? styles.satisfied : ''}`}
        >
          {clues[i]}
        </span>
      ))}
    </div>
  )
}

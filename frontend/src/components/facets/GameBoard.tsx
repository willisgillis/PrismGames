import type { FacetsPuzzle, CellValue } from '../../games/facets'
import { CAGE_COLORS } from '../../games/facets'
import GameCell from './GameCell'
import styles from '../../styles/components/GameBoard.module.css'

interface GameBoardProps {
  puzzle: FacetsPuzzle
  grid: (CellValue | null)[][]
  pencilMarks: number[][][]
  isSolved: boolean
  selectedCell: { row: number; col: number } | null
  conflicts: Set<string>
  onCellClick: (row: number, col: number) => void
}

export default function GameBoard({
  puzzle,
  grid,
  pencilMarks,
  isSolved,
  selectedCell,
  conflicts,
  onCellClick,
}: GameBoardProps) {
  const { size, cages, cageGrid } = puzzle

  // Precompute: which cell gets the cage label (top-left cell of each cage)
  const cageLabelCell = new Map<number, string>()
  for (const cage of cages) {
    let topLeft = cage.cells[0]
    for (const c of cage.cells) {
      if (c.row < topLeft.row || (c.row === topLeft.row && c.col < topLeft.col)) {
        topLeft = c
      }
    }
    const label = cage.operation === null
      ? `${cage.target}`
      : `${cage.target}${cage.operation}`
    cageLabelCell.set(cage.id, `${topLeft.row},${topLeft.col}:${label}`)
  }

  const isGivenCell = (r: number, c: number) =>
    cages.some(
      cage => cage.operation === null && cage.cells.length === 1 &&
        cage.cells[0].row === r && cage.cells[0].col === c
    )

  return (
    <div
      className={styles.board}
      style={{ '--grid-size': size } as React.CSSProperties}
    >
      {Array.from({ length: size }, (_, r) =>
        Array.from({ length: size }, (_, c) => {
          const cageId = cageGrid[r][c]
          const labelEntry = cageLabelCell.get(cageId)
          const cellKey = `${r},${c}`
          let cageLabel: string | null = null
          if (labelEntry) {
            const [coords, label] = labelEntry.split(':')
            if (coords === cellKey) cageLabel = label
          }

          return (
            <GameCell
              key={cellKey}
              value={grid[r][c]}
              pencilMarks={pencilMarks[r][c]}
              isGiven={isGivenCell(r, c)}
              isSelected={selectedCell?.row === r && selectedCell?.col === c}
              isSolved={isSolved}
              hasConflict={conflicts.has(cellKey)}
              cageLabel={cageLabel}
              cageColorIndex={cageId % CAGE_COLORS.length}
              gridSize={size}
              thickTop={r === 0 || cageGrid[r - 1][c] !== cageId}
              thickRight={c === size - 1 || cageGrid[r][c + 1] !== cageId}
              thickBottom={r === size - 1 || cageGrid[r + 1]?.[c] !== cageId}
              thickLeft={c === 0 || cageGrid[r][c - 1] !== cageId}
              onClick={() => onCellClick(r, c)}
            />
          )
        })
      )}
    </div>
  )
}

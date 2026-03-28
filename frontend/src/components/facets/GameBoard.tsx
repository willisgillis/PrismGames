import type { FacetsPuzzle, ColorIndex } from '../../games/facets'
import GameCell from './GameCell'
import styles from '../../styles/components/GameBoard.module.css'

interface GameBoardProps {
  puzzle: FacetsPuzzle
  grid: (ColorIndex | null)[][]
  isSolved: boolean
  onCellClick: (row: number, col: number) => void
  selectedCell: { row: number; col: number } | null
}

export default function GameBoard({
  puzzle,
  grid,
  isSolved,
  onCellClick,
  selectedCell,
}: GameBoardProps) {
  const { size, regionGrid, prefilled } = puzzle

  const isPrefilledCell = (r: number, c: number) =>
    prefilled.some(p => p.row === r && p.col === c)

  return (
    <div
      className={styles.board}
      style={{ '--grid-size': size } as React.CSSProperties}
    >
      {Array.from({ length: size }, (_, r) =>
        Array.from({ length: size }, (_, c) => {
          const region = regionGrid[r][c]
          return (
            <GameCell
              key={`${r}-${c}`}
              color={grid[r][c]}
              isPrefilled={isPrefilledCell(r, c)}
              isSelected={selectedCell?.row === r && selectedCell?.col === c}
              isSolved={isSolved}
              thickTop={r === 0 || regionGrid[r - 1][c] !== region}
              thickRight={c === size - 1 || regionGrid[r][c + 1] !== region}
              thickBottom={r === size - 1 || regionGrid[r + 1]?.[c] !== region}
              thickLeft={c === 0 || regionGrid[r][c - 1] !== region}
              onClick={() => onCellClick(r, c)}
            />
          )
        })
      )}
    </div>
  )
}

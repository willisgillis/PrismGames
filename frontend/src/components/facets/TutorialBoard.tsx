import { useState } from 'react'
import styles from '../../styles/components/TutorialBoard.module.css'

interface TutorialBoardProps {
  onSolved: () => void
}

// 3x3 Tutorial puzzle
// Solution:
//   1 3 2
//   3 2 1
//   2 1 3
//
// Cages:
//   Cage 0: (0,0) single → target 1
//   Cage 1: (0,1)+(0,2) → target 5+ (3+2)
//   Cage 2: (1,0)+(1,1) → target 5+ (3+2)
//   Cage 3: (1,2) single → target 1
//   Cage 4: (2,0)+(2,1)+(2,2) → target 6+ (2+1+3)

const TUTORIAL_SOLUTION = [
  [1, 3, 2],
  [3, 2, 1],
  [2, 1, 3],
]

const TUTORIAL_CAGES = [
  { cells: [[0, 0]], label: '1', given: true },
  { cells: [[0, 1], [0, 2]], label: '5+', given: false },
  { cells: [[1, 0], [1, 1]], label: '5+', given: false },
  { cells: [[1, 2]], label: '1', given: true },
  { cells: [[2, 0], [2, 1], [2, 2]], label: '6+', given: false },
]

const CAGE_MAP = [
  [0, 1, 1],
  [2, 2, 3],
  [4, 4, 4],
]

export default function TutorialBoard({ onSolved }: TutorialBoardProps) {
  const size = 3
  const [grid, setGrid] = useState<(number | null)[][]>(() => {
    const g: (number | null)[][] = Array.from({ length: size }, () => Array(size).fill(null))
    g[0][0] = 1
    g[1][2] = 1
    return g
  })
  const [selectedCell, setSelectedCell] = useState<[number, number] | null>(null)
  const [solved, setSolved] = useState(false)

  const isGiven = (r: number, c: number) =>
    (r === 0 && c === 0) || (r === 1 && c === 2)

  const handleCellClick = (r: number, c: number) => {
    if (isGiven(r, c) || solved) return
    setSelectedCell([r, c])
  }

  const handleNumberClick = (n: number) => {
    if (!selectedCell || solved) return
    const [r, c] = selectedCell
    if (isGiven(r, c)) return

    const newGrid = grid.map(row => [...row])
    newGrid[r][c] = n

    setGrid(newGrid)

    let allFilled = true
    let correct = true
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        if (newGrid[i][j] === null) allFilled = false
        if (newGrid[i][j] !== null && newGrid[i][j] !== TUTORIAL_SOLUTION[i][j]) correct = false
      }
    }
    if (allFilled && correct) {
      setSolved(true)
      setTimeout(onSolved, 800)
    }
  }

  const cageLabelAt = (r: number, c: number): string | null => {
    const cageIdx = CAGE_MAP[r][c]
    const cage = TUTORIAL_CAGES[cageIdx]
    const topLeft = cage.cells[0]
    if (topLeft[0] === r && topLeft[1] === c) return cage.label
    return null
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.miniBoard}>
        {Array.from({ length: size }, (_, r) =>
          Array.from({ length: size }, (_, c) => {
            const cageId = CAGE_MAP[r][c]
            const label = cageLabelAt(r, c)
            const value = grid[r][c]
            const given = isGiven(r, c)
            const selected = selectedCell?.[0] === r && selectedCell?.[1] === c

            return (
              <button
                key={`${r}-${c}`}
                className={[
                  styles.miniCell,
                  given ? styles.given : '',
                  selected ? styles.selected : '',
                  r === 0 || CAGE_MAP[r - 1][c] !== cageId ? styles.thickTop : '',
                  c === size - 1 || CAGE_MAP[r][c + 1] !== cageId ? styles.thickRight : '',
                  r === size - 1 || CAGE_MAP[r + 1]?.[c] !== cageId ? styles.thickBottom : '',
                  c === 0 || CAGE_MAP[r][c - 1] !== cageId ? styles.thickLeft : '',
                ].filter(Boolean).join(' ')}
                onClick={() => handleCellClick(r, c)}
                disabled={given || solved}
              >
                {label && <span className={styles.cageLabel}>{label}</span>}
                {value !== null && (
                  <span className={`${styles.cellValue} ${given ? styles.givenValue : ''}`}>
                    {value}
                  </span>
                )}
              </button>
            )
          })
        )}
      </div>

      <div className={styles.miniPalette}>
        {[1, 2, 3].map(n => (
          <button
            key={n}
            className={styles.miniNumBtn}
            onClick={() => handleNumberClick(n)}
            disabled={solved}
          >
            {n}
          </button>
        ))}
      </div>

      {solved && <p className={styles.success}>You got it!</p>}
    </div>
  )
}

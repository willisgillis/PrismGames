import { useState } from 'react'
import { COLORS, countStripes } from '../../games/facets'
import type { ColorIndex } from '../../games/facets'
import styles from '../../styles/components/TutorialBoard.module.css'

interface TutorialBoardProps {
  onSolved: () => void
}

// A simple 3x3 tutorial puzzle with 3 colors and 3 regions
// Region layout:
//   0 0 1
//   0 1 1
//   2 2 2
// Solution:
//   0 1 2
//   2 0 1
//   1 2 0
const TUTORIAL_REGIONS = [
  [0, 0, 1],
  [0, 1, 1],
  [2, 2, 2],
]

const TUTORIAL_SOLUTION: ColorIndex[][] = [
  [0, 1, 2],
  [2, 0, 1],
  [1, 2, 0],
]

const TUTORIAL_PREFILLED = [
  { row: 0, col: 0, color: 0 },
  { row: 1, col: 2, color: 1 },
  { row: 2, col: 1, color: 2 },
]

const TUTORIAL_ROW_STRIPES = TUTORIAL_SOLUTION.map(row => countStripes(row))
const TUTORIAL_COL_STRIPES = [0, 1, 2].map(c =>
  countStripes(TUTORIAL_SOLUTION.map(row => row[c]))
)

export default function TutorialBoard({ onSolved }: TutorialBoardProps) {
  const size = 3
  const [grid, setGrid] = useState<(ColorIndex | null)[][]>(() => {
    const g: (ColorIndex | null)[][] = Array.from({ length: size }, () =>
      Array(size).fill(null)
    )
    for (const pf of TUTORIAL_PREFILLED) {
      g[pf.row][pf.col] = pf.color
    }
    return g
  })
  const [selectedColor, setSelectedColor] = useState<ColorIndex>(0)
  const [solved, setSolved] = useState(false)

  const isPrefilled = (r: number, c: number) =>
    TUTORIAL_PREFILLED.some(p => p.row === r && p.col === c)

  const handleCellClick = (r: number, c: number) => {
    if (isPrefilled(r, c) || solved) return
    const newGrid = grid.map(row => [...row])
    newGrid[r][c] = selectedColor

    // Check solution
    let allFilled = true
    let correct = true
    for (let i = 0; i < size; i++) {
      for (let j = 0; j < size; j++) {
        if (newGrid[i][j] === null) allFilled = false
        if (newGrid[i][j] !== null && newGrid[i][j] !== TUTORIAL_SOLUTION[i][j]) {
          correct = false
        }
      }
    }

    setGrid(newGrid)
    if (allFilled && correct) {
      setSolved(true)
      setTimeout(onSolved, 800)
    }
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.boardArea}>
        {/* Top clues */}
        <div className={styles.topClues}>
          {TUTORIAL_COL_STRIPES.map((s, i) => (
            <span key={i} className={styles.clue}>{s}</span>
          ))}
        </div>

        {/* Left clues */}
        <div className={styles.leftClues}>
          {TUTORIAL_ROW_STRIPES.map((s, i) => (
            <span key={i} className={styles.clue}>{s}</span>
          ))}
        </div>

        {/* Board */}
        <div className={styles.miniBoard}>
          {Array.from({ length: size }, (_, r) =>
            Array.from({ length: size }, (_, c) => {
              const region = TUTORIAL_REGIONS[r][c]
              const color = grid[r][c]
              const pf = isPrefilled(r, c)
              return (
                <button
                  key={`${r}-${c}`}
                  className={[
                    styles.miniCell,
                    pf ? styles.prefilled : '',
                    r === 0 || TUTORIAL_REGIONS[r - 1][c] !== region ? styles.thickTop : '',
                    c === size - 1 || TUTORIAL_REGIONS[r][c + 1] !== region ? styles.thickRight : '',
                    r === size - 1 || TUTORIAL_REGIONS[r + 1]?.[c] !== region ? styles.thickBottom : '',
                    c === 0 || TUTORIAL_REGIONS[r][c - 1] !== region ? styles.thickLeft : '',
                  ].filter(Boolean).join(' ')}
                  style={color !== null ? { backgroundColor: COLORS[color].hex } : undefined}
                  onClick={() => handleCellClick(r, c)}
                  disabled={pf || solved}
                />
              )
            })
          )}
        </div>
      </div>

      {/* Mini palette */}
      <div className={styles.miniPalette}>
        {Array.from({ length: size }, (_, i) => (
          <button
            key={i}
            className={`${styles.miniSwatch} ${selectedColor === i ? styles.selected : ''}`}
            style={{ backgroundColor: COLORS[i].hex }}
            onClick={() => setSelectedColor(i)}
          />
        ))}
      </div>

      {solved && <p className={styles.success}>You got it!</p>}
    </div>
  )
}

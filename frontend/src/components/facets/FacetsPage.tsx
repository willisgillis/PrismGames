import { useState, useCallback, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { Difficulty } from '../../games/facets'
import { useSpectrumPuzzle } from '../../hooks/useSpectrumPuzzle'
import { useSpectrumGame } from '../../hooks/useSpectrumGame'
import { useSpectrumTimer } from '../../hooks/useSpectrumTimer'
import { usePlayerStats } from '../../hooks/usePlayerStats'
import GameHeader from './GameHeader'
import GameBoard from './GameBoard'
import EdgeClues from './EdgeClues'
import ColorPalette from './ColorPalette'
import GameCompletion from './GameCompletion'
import HowToPlay from './HowToPlay'
import styles from '../../styles/components/FacetsPage.module.css'

/** Mon-Thu = medium (6x6), Fri-Sun = hard (7x7) */
function getTodaysDifficulty(): Difficulty {
  // Get the current day in EST/EDT
  const estDate = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' })
  const day = new Date(estDate + 'T12:00:00').getDay() // 0=Sun, 1=Mon, ..., 6=Sat
  if (day >= 1 && day <= 4) return 'medium' // Mon-Thu
  return 'hard' // Fri, Sat, Sun
}

export default function FacetsPage() {
  const [searchParams] = useSearchParams()
  const [showTutorial, setShowTutorial] = useState(false)
  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number } | null>(null)
  const difficulty = getTodaysDifficulty()
  const { puzzle, loading } = useSpectrumPuzzle(difficulty)

  // Show tutorial on first visit
  useEffect(() => {
    const seen = localStorage.getItem('facets-tutorial-seen')
    const tutorialParam = searchParams.get('tutorial')
    if (!seen || tutorialParam === '1') {
      setShowTutorial(true)
    }
  }, [searchParams])

  if (loading || !puzzle) {
    return (
      <div className={styles.page}>
        <div className={styles.loading}>Generating puzzle...</div>
      </div>
    )
  }

  return <FacetsGameView
    key={puzzle.dateSeed}
    puzzle={puzzle}
    difficulty={difficulty}
    showTutorial={showTutorial}
    setShowTutorial={setShowTutorial}
    selectedCell={selectedCell}
    setSelectedCell={setSelectedCell}
  />
}

function FacetsGameView({
  puzzle,
  difficulty,
  showTutorial,
  setShowTutorial,
  selectedCell,
  setSelectedCell,
}: {
  puzzle: NonNullable<ReturnType<typeof useSpectrumPuzzle>['puzzle']>
  difficulty: Difficulty
  showTutorial: boolean
  setShowTutorial: (v: boolean) => void
  selectedCell: { row: number; col: number } | null
  setSelectedCell: (v: { row: number; col: number } | null) => void
}) {
  const {
    grid,
    selectedColor,
    isSolved,
    canUndo,
    canRedo,
    selectColor,
    placeColor,
    undo,
    redo,
    reset,
  } = useSpectrumGame(puzzle)

  const { formatted: timerText, elapsed } = useSpectrumTimer(
    !isSolved,
    `facets-timer-${puzzle.dateSeed}`
  )

  const { recordCompletion } = usePlayerStats()
  const recordedRef = useRef(false)

  // Record completion when puzzle is solved
  useEffect(() => {
    if (isSolved && !recordedRef.current) {
      recordedRef.current = true
      const dateStr = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' })
      recordCompletion(dateStr, difficulty, elapsed)
    }
  }, [isSolved, difficulty, elapsed, recordCompletion])

  const handleCellClick = useCallback(
    (row: number, col: number) => {
      setSelectedCell({ row, col })
      placeColor(row, col)
    },
    [placeColor, setSelectedCell]
  )

  const handleReset = useCallback(() => {
    reset()
    setSelectedCell(null)
  }, [reset, setSelectedCell])

  return (
    <div className={styles.page}>
      <GameHeader
        puzzleNumber={puzzle.puzzleNumber}
        difficulty={difficulty}
        timerText={timerText}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={undo}
        onRedo={redo}
        onReset={handleReset}
        onHelp={() => setShowTutorial(true)}
      />

      <div className={styles.boardArea} style={{ '--grid-size': puzzle.size } as React.CSSProperties}>
        <div className={styles.topClues}>
          <EdgeClues puzzle={puzzle} grid={grid} direction="top" />
        </div>
        <div className={styles.leftClues}>
          <EdgeClues puzzle={puzzle} grid={grid} direction="left" />
        </div>
        <div className={styles.board}>
          <GameBoard
            puzzle={puzzle}
            grid={grid}
            isSolved={isSolved}
            onCellClick={handleCellClick}
            selectedCell={selectedCell}
          />
        </div>
        <div className={styles.rightClues}>
          <EdgeClues puzzle={puzzle} grid={grid} direction="right" />
        </div>
        <div className={styles.bottomClues}>
          <EdgeClues puzzle={puzzle} grid={grid} direction="bottom" />
        </div>
        <div className={styles.palette}>
          <ColorPalette
            size={puzzle.size}
            selectedColor={selectedColor}
            onSelectColor={selectColor}
            disabled={isSolved}
          />
        </div>
      </div>

      {isSolved && (
        <GameCompletion
          puzzleNumber={puzzle.puzzleNumber}
          difficulty={difficulty}
          timerText={timerText}
        />
      )}

      {showTutorial && <HowToPlay onClose={() => setShowTutorial(false)} />}
    </div>
  )
}

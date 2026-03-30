import { useState, useCallback, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useSpectrumPuzzle } from '../../hooks/useSpectrumPuzzle'
import { useSpectrumGame } from '../../hooks/useSpectrumGame'
import { useSpectrumTimer } from '../../hooks/useSpectrumTimer'
import { usePlayerStats } from '../../hooks/usePlayerStats'
import GameHeader from './GameHeader'
import GameBoard from './GameBoard'
import NumberPalette from './NumberPalette'
import GameCompletion from './GameCompletion'
import HowToPlay from './HowToPlay'
import styles from '../../styles/components/FacetsPage.module.css'

export default function FacetsPage() {
  const [searchParams] = useSearchParams()
  const [showTutorial, setShowTutorial] = useState(false)
  const { puzzle, loading } = useSpectrumPuzzle()

  useEffect(() => {
    const seen = localStorage.getItem('facets-tutorial-seen-v2')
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
    showTutorial={showTutorial}
    setShowTutorial={setShowTutorial}
  />
}

function FacetsGameView({
  puzzle,
  showTutorial,
  setShowTutorial,
}: {
  puzzle: NonNullable<ReturnType<typeof useSpectrumPuzzle>['puzzle']>
  showTutorial: boolean
  setShowTutorial: (v: boolean) => void
}) {
  const {
    grid,
    pencilMarks,
    selectedCell,
    isNotesMode,
    isSolved,
    canUndo,
    canRedo,
    conflicts,
    selectCell,
    placeNumber,
    toggleNotes,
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

  useEffect(() => {
    if (isSolved && !recordedRef.current) {
      recordedRef.current = true
      const dateStr = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' })
      recordCompletion(dateStr, puzzle.difficulty, elapsed)
    }
  }, [isSolved, puzzle.difficulty, elapsed, recordCompletion])

  const handleCellClick = useCallback(
    (row: number, col: number) => selectCell(row, col),
    [selectCell]
  )

  return (
    <div className={styles.page}>
      <GameHeader
        puzzleNumber={puzzle.puzzleNumber}
        difficulty={puzzle.difficulty}
        timerText={timerText}
        canUndo={canUndo}
        canRedo={canRedo}
        onUndo={undo}
        onRedo={redo}
        onReset={reset}
        onHelp={() => setShowTutorial(true)}
      />

      <div className={styles.boardArea}>
        <div className={styles.board}>
          <GameBoard
            puzzle={puzzle}
            grid={grid}
            pencilMarks={pencilMarks}
            isSolved={isSolved}
            selectedCell={selectedCell}
            conflicts={conflicts}
            onCellClick={handleCellClick}
          />
        </div>
        <div className={styles.palette}>
          <NumberPalette
            size={puzzle.size}
            isNotesMode={isNotesMode}
            onSelectNumber={placeNumber}
            onToggleNotes={toggleNotes}
            disabled={isSolved}
          />
        </div>
      </div>

      {isSolved && (
        <GameCompletion
          puzzleNumber={puzzle.puzzleNumber}
          difficulty={puzzle.difficulty}
          timerText={timerText}
        />
      )}

      {showTutorial && <HowToPlay onClose={() => setShowTutorial(false)} />}
    </div>
  )
}

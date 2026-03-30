import { useReducer, useCallback, useEffect } from 'react'
import type { FacetsPuzzle, CellValue, GameAction } from '../games/facets'
import { MAX_UNDO_STACK } from '../games/facets'

interface State {
  grid: (CellValue | null)[][]
  pencilMarks: number[][][]  // pencilMarks[r][c] = sorted array of candidate values
  selectedCell: { row: number; col: number } | null
  isNotesMode: boolean
  undoStack: GameAction[]
  redoStack: GameAction[]
  isSolved: boolean
}

type Action =
  | { type: 'SELECT_CELL'; row: number; col: number }
  | { type: 'PLACE_NUMBER'; value: CellValue | null }
  | { type: 'TOGGLE_NOTES' }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'RESET' }
  | { type: 'RESTORE'; grid: (CellValue | null)[][]; pencilMarks: number[][][] }

function isGiven(puzzle: FacetsPuzzle, row: number, col: number): boolean {
  return puzzle.cages.some(
    cage => cage.operation === null && cage.cells.length === 1 &&
      cage.cells[0].row === row && cage.cells[0].col === col
  )
}

function checkSolved(grid: (CellValue | null)[][], puzzle: FacetsPuzzle): boolean {
  const { size, cages } = puzzle

  // All cells must be filled
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === null) return false
    }
  }

  // Each row has 1..N exactly once
  for (let r = 0; r < size; r++) {
    const seen = new Set<CellValue>()
    for (let c = 0; c < size; c++) {
      const v = grid[r][c]!
      if (v < 1 || v > size || seen.has(v)) return false
      seen.add(v)
    }
  }

  // Each column has 1..N exactly once
  for (let c = 0; c < size; c++) {
    const seen = new Set<CellValue>()
    for (let r = 0; r < size; r++) {
      const v = grid[r][c]!
      if (seen.has(v)) return false
      seen.add(v)
    }
  }

  // Each cage satisfies its constraint
  for (const cage of cages) {
    const vals = cage.cells.map(cell => grid[cell.row][cell.col]!)
    if (cage.operation === null) {
      if (vals[0] !== cage.target) return false
      continue
    }
    switch (cage.operation) {
      case '+':
        if (vals.reduce((a, b) => a + b, 0) !== cage.target) return false
        break
      case '×':
        if (vals.reduce((a, b) => a * b, 1) !== cage.target) return false
        break
      case '-':
        if (Math.abs(vals[0] - vals[1]) !== cage.target) return false
        break
      case '÷': {
        const max = Math.max(vals[0], vals[1])
        const min = Math.min(vals[0], vals[1])
        if (min === 0 || max % min !== 0 || max / min !== cage.target) return false
        break
      }
    }
  }

  return true
}

function createEmptyGrid(puzzle: FacetsPuzzle): (CellValue | null)[][] {
  const grid: (CellValue | null)[][] = Array.from({ length: puzzle.size }, () =>
    Array(puzzle.size).fill(null)
  )
  // Fill single-cell cage givens
  for (const cage of puzzle.cages) {
    if (cage.operation === null && cage.cells.length === 1) {
      const { row, col } = cage.cells[0]
      grid[row][col] = cage.target
    }
  }
  return grid
}

function createEmptyPencilMarks(size: number): number[][][] {
  return Array.from({ length: size }, () =>
    Array.from({ length: size }, () => [])
  )
}

function createReducer(puzzle: FacetsPuzzle) {
  return function reducer(state: State, action: Action): State {
    switch (action.type) {
      case 'SELECT_CELL': {
        const { row, col } = action
        if (state.selectedCell?.row === row && state.selectedCell?.col === col) {
          return { ...state, selectedCell: null }
        }
        return { ...state, selectedCell: { row, col } }
      }

      case 'PLACE_NUMBER': {
        if (!state.selectedCell) return state
        const { row, col } = state.selectedCell
        if (isGiven(puzzle, row, col)) return state
        if (state.isSolved) return state

        if (state.isNotesMode) {
          const val = action.value
          if (val === null) {
            const prevMarks = [...state.pencilMarks[row][col]]
            if (prevMarks.length === 0) return state
            const newPencilMarks = state.pencilMarks.map(r => r.map(c => [...c]))
            newPencilMarks[row][col] = []
            const gameAction: GameAction = { kind: 'pencil', row, col, prevMarks, newMarks: [] }
            return {
              ...state,
              pencilMarks: newPencilMarks,
              undoStack: [...state.undoStack, gameAction].slice(-MAX_UNDO_STACK),
              redoStack: [],
            }
          }
          const prevMarks = [...state.pencilMarks[row][col]]
          const newMarks = prevMarks.includes(val)
            ? prevMarks.filter(m => m !== val)
            : [...prevMarks, val].sort((a, b) => a - b)
          const newPencilMarks = state.pencilMarks.map(r => r.map(c => [...c]))
          newPencilMarks[row][col] = newMarks
          const newGrid = state.grid.map(r => [...r])
          newGrid[row][col] = null
          const gameAction: GameAction = { kind: 'pencil', row, col, prevMarks, newMarks }
          return {
            ...state,
            grid: newGrid,
            pencilMarks: newPencilMarks,
            undoStack: [...state.undoStack, gameAction].slice(-MAX_UNDO_STACK),
            redoStack: [],
          }
        }

        const prevValue = state.grid[row][col]
        const newValue = action.value
        if (prevValue === newValue) return state

        const newGrid = state.grid.map(r => [...r])
        newGrid[row][col] = newValue
        const newPencilMarks = state.pencilMarks.map(r => r.map(c => [...c]))
        newPencilMarks[row][col] = []

        const gameAction: GameAction = { kind: 'place', row, col, prevValue, newValue }
        const isSolved = newValue !== null && checkSolved(newGrid, puzzle)

        return {
          ...state,
          grid: newGrid,
          pencilMarks: newPencilMarks,
          undoStack: [...state.undoStack, gameAction].slice(-MAX_UNDO_STACK),
          redoStack: [],
          isSolved,
        }
      }

      case 'TOGGLE_NOTES':
        return { ...state, isNotesMode: !state.isNotesMode }

      case 'UNDO': {
        if (state.undoStack.length === 0) return state
        const last = state.undoStack[state.undoStack.length - 1]
        const newGrid = state.grid.map(r => [...r])
        const newPencilMarks = state.pencilMarks.map(r => r.map(c => [...c]))

        if (last.kind === 'place') {
          newGrid[last.row][last.col] = last.prevValue
        } else {
          newPencilMarks[last.row][last.col] = [...last.prevMarks]
        }

        return {
          ...state,
          grid: newGrid,
          pencilMarks: newPencilMarks,
          undoStack: state.undoStack.slice(0, -1),
          redoStack: [...state.redoStack, last],
          isSolved: false,
        }
      }

      case 'REDO': {
        if (state.redoStack.length === 0) return state
        const next = state.redoStack[state.redoStack.length - 1]
        const newGrid = state.grid.map(r => [...r])
        const newPencilMarks = state.pencilMarks.map(r => r.map(c => [...c]))

        if (next.kind === 'place') {
          newGrid[next.row][next.col] = next.newValue
        } else {
          newPencilMarks[next.row][next.col] = [...next.newMarks]
        }

        const isSolved = checkSolved(newGrid, puzzle)

        return {
          ...state,
          grid: newGrid,
          pencilMarks: newPencilMarks,
          undoStack: [...state.undoStack, next],
          redoStack: state.redoStack.slice(0, -1),
          isSolved,
        }
      }

      case 'RESET':
        return {
          ...state,
          grid: createEmptyGrid(puzzle),
          pencilMarks: createEmptyPencilMarks(puzzle.size),
          selectedCell: null,
          undoStack: [],
          redoStack: [],
          isSolved: false,
          isNotesMode: false,
        }

      case 'RESTORE':
        return {
          ...state,
          grid: action.grid,
          pencilMarks: action.pencilMarks,
          isSolved: checkSolved(action.grid, puzzle),
        }

      default:
        return state
    }
  }
}

function storageKey(puzzle: FacetsPuzzle): string {
  return `facets-state-${puzzle.dateSeed}`
}

export function useSpectrumGame(puzzle: FacetsPuzzle) {
  const reducer = createReducer(puzzle)

  const initialState: State = {
    grid: createEmptyGrid(puzzle),
    pencilMarks: createEmptyPencilMarks(puzzle.size),
    selectedCell: null,
    isNotesMode: false,
    undoStack: [],
    redoStack: [],
    isSolved: false,
  }

  const [state, dispatch] = useReducer(reducer, initialState)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey(puzzle))
      if (saved) {
        const { grid, pencilMarks } = JSON.parse(saved)
        dispatch({ type: 'RESTORE', grid, pencilMarks: pencilMarks ?? createEmptyPencilMarks(puzzle.size) })
      }
    } catch { /* ignore */ }
  }, [puzzle])

  useEffect(() => {
    try {
      localStorage.setItem(storageKey(puzzle), JSON.stringify({
        grid: state.grid,
        pencilMarks: state.pencilMarks,
      }))
    } catch { /* ignore */ }
  }, [state.grid, state.pencilMarks, puzzle])

  const selectCell = useCallback((row: number, col: number) => {
    dispatch({ type: 'SELECT_CELL', row, col })
  }, [])

  const placeNumber = useCallback((value: CellValue | null) => {
    dispatch({ type: 'PLACE_NUMBER', value })
  }, [])

  const toggleNotes = useCallback(() => {
    dispatch({ type: 'TOGGLE_NOTES' })
  }, [])

  const undo = useCallback(() => dispatch({ type: 'UNDO' }), [])
  const redo = useCallback(() => dispatch({ type: 'REDO' }), [])
  const reset = useCallback(() => {
    dispatch({ type: 'RESET' })
    try { localStorage.removeItem(storageKey(puzzle)) } catch { /* ignore */ }
  }, [puzzle])

  // Find conflicts (duplicate numbers in same row/column)
  const conflicts = new Set<string>()
  for (let r = 0; r < puzzle.size; r++) {
    const seen = new Map<CellValue, number>()
    for (let c = 0; c < puzzle.size; c++) {
      const v = state.grid[r][c]
      if (v !== null) {
        if (seen.has(v)) {
          conflicts.add(`${r},${c}`)
          conflicts.add(`${r},${seen.get(v)!}`)
        }
        seen.set(v, c)
      }
    }
  }
  for (let c = 0; c < puzzle.size; c++) {
    const seen = new Map<CellValue, number>()
    for (let r = 0; r < puzzle.size; r++) {
      const v = state.grid[r][c]
      if (v !== null) {
        if (seen.has(v)) {
          conflicts.add(`${r},${c}`)
          conflicts.add(`${seen.get(v)!},${c}`)
        }
        seen.set(v, r)
      }
    }
  }

  return {
    grid: state.grid,
    pencilMarks: state.pencilMarks,
    selectedCell: state.selectedCell,
    isNotesMode: state.isNotesMode,
    isSolved: state.isSolved,
    canUndo: state.undoStack.length > 0,
    canRedo: state.redoStack.length > 0,
    conflicts,
    selectCell,
    placeNumber,
    toggleNotes,
    undo,
    redo,
    reset,
  }
}

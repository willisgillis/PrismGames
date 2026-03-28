import { useReducer, useCallback, useEffect } from 'react'
import type { FacetsPuzzle, ColorIndex, GameAction } from '../games/facets'
import { countStripes, MAX_UNDO_STACK } from '../games/facets'

interface State {
  grid: (ColorIndex | null)[][]
  selectedColor: ColorIndex | null
  undoStack: GameAction[]
  redoStack: GameAction[]
  isSolved: boolean
}

type Action =
  | { type: 'PLACE_COLOR'; row: number; col: number }
  | { type: 'SELECT_COLOR'; color: ColorIndex | null }
  | { type: 'UNDO' }
  | { type: 'REDO' }
  | { type: 'RESET' }
  | { type: 'RESTORE'; grid: (ColorIndex | null)[][] }

function isPrefilled(puzzle: FacetsPuzzle, row: number, col: number): boolean {
  return puzzle.prefilled.some(p => p.row === row && p.col === col)
}

function checkSolved(grid: (ColorIndex | null)[][], puzzle: FacetsPuzzle): boolean {
  const { size, regionGrid, rowStripes, colStripes } = puzzle

  // All cells must be filled
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === null) return false
    }
  }

  // Check region constraint: each region has exactly one of each color
  const regionColors = new Map<number, Set<ColorIndex>>()
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const region = regionGrid[r][c]
      if (!regionColors.has(region)) regionColors.set(region, new Set())
      const color = grid[r][c]!
      if (regionColors.get(region)!.has(color)) return false // duplicate
      regionColors.get(region)!.add(color)
    }
  }

  // Check stripe counts
  for (let r = 0; r < size; r++) {
    const row = grid[r] as ColorIndex[]
    if (countStripes(row) !== rowStripes[r]) return false
  }
  for (let c = 0; c < size; c++) {
    const col = Array.from({ length: size }, (_, r) => grid[r][c] as ColorIndex)
    if (countStripes(col) !== colStripes[c]) return false
  }

  return true
}

function createReducer(puzzle: FacetsPuzzle) {
  return function reducer(state: State, action: Action): State {
    switch (action.type) {
      case 'PLACE_COLOR': {
        const { row, col } = action
        if (isPrefilled(puzzle, row, col)) return state
        if (state.isSolved) return state

        const prevColor = state.grid[row][col]
        const newColor = state.selectedColor

        // No change
        if (prevColor === newColor) return state

        const newGrid = state.grid.map(r => [...r])
        newGrid[row][col] = newColor

        const gameAction: GameAction = { row, col, prevColor, newColor }
        const undoStack = [...state.undoStack, gameAction].slice(-MAX_UNDO_STACK)

        const isSolved = checkSolved(newGrid, puzzle)

        return {
          ...state,
          grid: newGrid,
          undoStack,
          redoStack: [],
          isSolved,
        }
      }

      case 'SELECT_COLOR':
        return { ...state, selectedColor: action.color }

      case 'UNDO': {
        if (state.undoStack.length === 0) return state
        const lastAction = state.undoStack[state.undoStack.length - 1]
        const newGrid = state.grid.map(r => [...r])
        newGrid[lastAction.row][lastAction.col] = lastAction.prevColor

        return {
          ...state,
          grid: newGrid,
          undoStack: state.undoStack.slice(0, -1),
          redoStack: [...state.redoStack, lastAction],
          isSolved: false,
        }
      }

      case 'REDO': {
        if (state.redoStack.length === 0) return state
        const nextAction = state.redoStack[state.redoStack.length - 1]
        const newGrid = state.grid.map(r => [...r])
        newGrid[nextAction.row][nextAction.col] = nextAction.newColor

        const isSolved = checkSolved(newGrid, puzzle)

        return {
          ...state,
          grid: newGrid,
          undoStack: [...state.undoStack, nextAction],
          redoStack: state.redoStack.slice(0, -1),
          isSolved,
        }
      }

      case 'RESET': {
        const grid = createEmptyGrid(puzzle)
        return {
          grid,
          selectedColor: 0,
          undoStack: [],
          redoStack: [],
          isSolved: false,
        }
      }

      case 'RESTORE':
        return {
          ...state,
          grid: action.grid,
          isSolved: checkSolved(action.grid, puzzle),
        }

      default:
        return state
    }
  }
}

function createEmptyGrid(puzzle: FacetsPuzzle): (ColorIndex | null)[][] {
  const grid: (ColorIndex | null)[][] = Array.from({ length: puzzle.size }, () =>
    Array(puzzle.size).fill(null)
  )
  for (const pf of puzzle.prefilled) {
    grid[pf.row][pf.col] = pf.color
  }
  return grid
}

function storageKey(puzzle: FacetsPuzzle): string {
  return `facets-state-${puzzle.dateSeed}`
}

export function useSpectrumGame(puzzle: FacetsPuzzle) {
  const reducer = createReducer(puzzle)

  const initialState: State = {
    grid: createEmptyGrid(puzzle),
    selectedColor: 0,
    undoStack: [],
    redoStack: [],
    isSolved: false,
  }

  const [state, dispatch] = useReducer(reducer, initialState)

  // Restore saved state on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey(puzzle))
      if (saved) {
        const grid = JSON.parse(saved)
        dispatch({ type: 'RESTORE', grid })
      }
    } catch {
      // ignore parse errors
    }
  }, [puzzle])

  // Persist grid on every change
  useEffect(() => {
    try {
      localStorage.setItem(storageKey(puzzle), JSON.stringify(state.grid))
    } catch {
      // ignore storage errors
    }
  }, [state.grid, puzzle])

  const selectColor = useCallback((color: ColorIndex | null) => {
    dispatch({ type: 'SELECT_COLOR', color })
  }, [])

  const placeColor = useCallback((row: number, col: number) => {
    dispatch({ type: 'PLACE_COLOR', row, col })
  }, [])

  const undo = useCallback(() => dispatch({ type: 'UNDO' }), [])
  const redo = useCallback(() => dispatch({ type: 'REDO' }), [])
  const reset = useCallback(() => {
    dispatch({ type: 'RESET' })
    try { localStorage.removeItem(storageKey(puzzle)) } catch { /* ignore */ }
  }, [puzzle])

  return {
    grid: state.grid,
    selectedColor: state.selectedColor,
    isSolved: state.isSolved,
    canUndo: state.undoStack.length > 0,
    canRedo: state.redoStack.length > 0,
    selectColor,
    placeColor,
    undo,
    redo,
    reset,
  }
}

/** 1-indexed number placed in a cell. For an N-sized puzzle, valid values are 1..N */
export type CellValue = number

/** Grid coordinate */
export interface Coord {
  row: number
  col: number
}

/** Arithmetic operation for a cage */
export type CageOperation = '+' | '-' | '×' | '÷'

/** A cage (group of cells) with a target and operation */
export interface Cage {
  id: number
  cells: Coord[]
  target: number
  operation: CageOperation | null  // null for single-cell cages (just show the number)
}

export type Difficulty = 'easy' | 'medium' | 'hard'

/** Immutable puzzle definition, generated once per day */
export interface FacetsPuzzle {
  size: number
  cages: Cage[]
  /** Which cage each cell belongs to: cageGrid[row][col] = cage.id */
  cageGrid: number[][]
  solution: CellValue[][]
  difficulty: Difficulty
  dateSeed: string
  puzzleNumber: number
}

/** Mutable game state tracking player progress */
export interface GameState {
  puzzle: FacetsPuzzle
  grid: (CellValue | null)[][]
  pencilMarks: Set<CellValue>[][]
  selectedCell: Coord | null
  undoStack: GameAction[]
  redoStack: GameAction[]
  isSolved: boolean
  isNotesMode: boolean
  elapsedSeconds: number
  isTimerRunning: boolean
}

export type GameAction =
  | { kind: 'place'; row: number; col: number; prevValue: CellValue | null; newValue: CellValue | null }
  | { kind: 'pencil'; row: number; col: number; prevMarks: number[]; newMarks: number[] }

export interface SolveResult {
  status: 'unique' | 'multiple' | 'none'
  solution: CellValue[][] | null
  solutionCount: number
}

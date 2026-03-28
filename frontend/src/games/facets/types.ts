/** 0-indexed color identifier. For an N-sized puzzle, valid values are 0..N-1 */
export type ColorIndex = number

/** Grid coordinate */
export interface Coord {
  row: number
  col: number
}

/** Unique identifier for a region (0-indexed) */
export type RegionId = number

export type Difficulty = 'easy' | 'medium' | 'hard'

/** Immutable puzzle definition, generated once per day+difficulty */
export interface FacetsPuzzle {
  size: number
  regionGrid: RegionId[][]
  rowStripes: number[]
  colStripes: number[]
  prefilled: PrefilledCell[]
  solution: ColorIndex[][]
  difficulty: Difficulty
  dateSeed: string
  puzzleNumber: number
}

export interface PrefilledCell {
  row: number
  col: number
  color: ColorIndex
}

/** Mutable game state tracking player progress */
export interface GameState {
  puzzle: FacetsPuzzle
  grid: (ColorIndex | null)[][]
  selectedColor: ColorIndex | null
  undoStack: GameAction[]
  redoStack: GameAction[]
  isSolved: boolean
  elapsedSeconds: number
  isTimerRunning: boolean
}

export interface GameAction {
  row: number
  col: number
  prevColor: ColorIndex | null
  newColor: ColorIndex | null
}

/** Solver cell state during constraint propagation */
export interface SolverCell {
  row: number
  col: number
  region: RegionId
  possibleColors: Set<ColorIndex>
  assigned: ColorIndex | null
}

export interface SolveResult {
  status: 'unique' | 'multiple' | 'none'
  solution: ColorIndex[][] | null
  solutionCount: number
}

export interface DeductionStep {
  technique: 'naked_single' | 'hidden_single' | 'region_elimination' | 'stripe_forced'
  cell: Coord
  color: ColorIndex
  action: 'assign' | 'eliminate'
  explanation: string
}

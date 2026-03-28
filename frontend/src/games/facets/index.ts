export { generatePuzzle } from './generator'
export { solve, countStripes, getNextHint } from './solver'
export { COLORS, DIFFICULTY_CONFIG, MAX_UNDO_STACK } from './constants'
export type {
  FacetsPuzzle,
  GameState,
  GameAction,
  Difficulty,
  ColorIndex,
  Coord,
  PrefilledCell,
  DeductionStep,
  SolveResult,
} from './types'

import type { Difficulty } from './types'

/**
 * Cage background colors — used to visually distinguish adjacent cages.
 * Subtle pastels that don't compete with the placed numbers.
 */
export const CAGE_COLORS = [
  '#fef3c7', // warm yellow
  '#dbeafe', // light blue
  '#dcfce7', // light green
  '#fce7f3', // light pink
  '#e0e7ff', // lavender
  '#fed7aa', // peach
  '#d1fae5', // mint
  '#ede9fe', // soft violet
  '#fef9c3', // pale lemon
  '#cffafe', // cyan tint
  '#f3e8ff', // light purple
  '#fecaca', // light coral
] as const

export const DIFFICULTY_CONFIG: Record<Difficulty, {
  size: number
  /** Target distribution of cage sizes: [singles%, doubles%, triples%, quads%] */
  cageDist: [number, number, number, number]
}> = {
  easy:   { size: 4, cageDist: [0.25, 0.50, 0.25, 0.00] },
  medium: { size: 5, cageDist: [0.16, 0.48, 0.28, 0.08] },
  hard:   { size: 6, cageDist: [0.12, 0.44, 0.32, 0.12] },
}

/** Grid size for each day of week (0=Sun, 1=Mon, ..., 6=Sat) */
export const DAY_SIZE: Record<number, number> = {
  1: 4, // Mon
  2: 4, // Tue
  3: 5, // Wed
  4: 5, // Thu
  5: 6, // Fri
  6: 6, // Sat
  0: 7, // Sun (boss puzzle)
}

export const MAX_GENERATION_ATTEMPTS = 20
export const MAX_SOLVER_NODES = 50_000
export const MAX_UNDO_STACK = 200

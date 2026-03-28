import type { Difficulty } from './types'

export const COLORS = [
  { name: 'Terracotta', hex: '#c2410c' },
  { name: 'Denim',      hex: '#2563eb' },
  { name: 'Fern',       hex: '#16a34a' },
  { name: 'Goldenrod',  hex: '#ca8a04' },
  { name: 'Plum',       hex: '#7c3aed' },
  { name: 'Rose',       hex: '#e11d48' },
  { name: 'Slate',      hex: '#475569' },
] as const

export const DIFFICULTY_CONFIG: Record<Difficulty, {
  size: number
  minPrefills: number
  maxPrefills: number
}> = {
  easy:   { size: 5, minPrefills: 8,  maxPrefills: 10 },
  medium: { size: 6, minPrefills: 12, maxPrefills: 15 },
  hard:   { size: 7, minPrefills: 16, maxPrefills: 20 },
}

export const MAX_GENERATION_ATTEMPTS = 20
export const MAX_SOLVER_NODES = 15_000
export const MAX_UNDO_STACK = 200

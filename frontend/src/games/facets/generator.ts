import type { CellValue, Difficulty, FacetsPuzzle, Cage, CageOperation, Coord } from './types'
import { SeededRNG } from './rng'
import { DIFFICULTY_CONFIG, DAY_SIZE, MAX_GENERATION_ATTEMPTS } from './constants'
import { generateCages, buildCageGrid } from './cageGenerator'
import { solve } from './solver'

/** Generate a random valid Latin square (each row and column has 1..N exactly once) */
function generateLatinSquare(size: number, rng: SeededRNG): CellValue[][] {
  // Start with a trivial Latin square, then shuffle
  const grid: CellValue[][] = Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => ((r + c) % size) + 1)
  )

  // Shuffle rows
  rng.shuffle(grid)

  // Shuffle columns
  const colOrder = Array.from({ length: size }, (_, i) => i)
  rng.shuffle(colOrder)
  const shuffled = grid.map(row => colOrder.map(c => row[c]))

  // Relabel values randomly
  const valueMap = Array.from({ length: size }, (_, i) => i + 1)
  rng.shuffle(valueMap)
  return shuffled.map(row => row.map(v => valueMap[v - 1]))
}

/** Compute all valid (operation, target) pairs for a set of cell values */
function possibleCageClues(
  values: CellValue[]
): Array<{ op: CageOperation | null; target: number }> {
  if (values.length === 1) {
    return [{ op: null, target: values[0] }]
  }

  const results: Array<{ op: CageOperation | null; target: number }> = []

  // Addition: always valid for any cage size
  const sum = values.reduce((a, b) => a + b, 0)
  results.push({ op: '+', target: sum })

  // Multiplication: always valid for any cage size
  const product = values.reduce((a, b) => a * b, 1)
  results.push({ op: '×', target: product })

  // Subtraction: only for 2-cell cages (|a - b|)
  if (values.length === 2) {
    results.push({ op: '-', target: Math.abs(values[0] - values[1]) })
  }

  // Division: only for 2-cell cages where one divides the other evenly
  if (values.length === 2) {
    const [a, b] = values
    const max = Math.max(a, b)
    const min = Math.min(a, b)
    if (min > 0 && max % min === 0) {
      results.push({ op: '÷', target: max / min })
    }
  }

  return results
}

/** Assign operations and targets to cages based on the solution */
function assignCageClues(
  cageCells: Coord[][],
  solution: CellValue[][],
  rng: SeededRNG
): Cage[] {
  return cageCells.map((cells, id) => {
    const values = cells.map(c => solution[c.row][c.col])
    const options = possibleCageClues(values)
    const chosen = rng.pick(options)
    return {
      id,
      cells,
      target: chosen.target,
      operation: chosen.op,
    }
  })
}

/** Compute a deterministic puzzle number from a date string */
function puzzleNumber(dateStr: string): number {
  const epoch = new Date('2026-03-28').getTime()
  const current = new Date(dateStr).getTime()
  return Math.floor((current - epoch) / (24 * 60 * 60 * 1000)) + 1
}

/** Get grid size for a given date string */
function getSizeForDate(dateStr: string): number {
  const day = new Date(dateStr + 'T12:00:00').getDay() // 0=Sun
  return DAY_SIZE[day] ?? 5
}

/** Map grid size to difficulty label */
function sizeToDifficulty(size: number): Difficulty {
  if (size <= 4) return 'easy'
  if (size <= 5) return 'medium'
  return 'hard'
}

/**
 * Generate a complete, verified KenKen puzzle for a given date.
 * Deterministic: same date always produces the same puzzle.
 */
export function generatePuzzle(dateString: string): FacetsPuzzle {
  const size = getSizeForDate(dateString)
  const difficulty = sizeToDifficulty(size)
  const seed = `facets-${dateString}-${size}`
  const rng = new SeededRNG(seed)
  const config = DIFFICULTY_CONFIG[difficulty]

  for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
    // Step 1: Generate a valid Latin square
    const solution = generateLatinSquare(size, rng)

    // Step 2: Partition grid into cages
    const cageCells = generateCages(size, config.cageDist, rng)

    // Step 3: Assign operations and targets
    const cages = assignCageClues(cageCells, solution, rng)
    const cageGrid = buildCageGrid(size, cageCells)

    // Step 4: Build puzzle and verify uniqueness
    const puzzle: FacetsPuzzle = {
      size,
      cages,
      cageGrid,
      solution,
      difficulty,
      dateSeed: seed,
      puzzleNumber: puzzleNumber(dateString),
    }

    const result = solve(puzzle, 2)
    if (result.status === 'unique') return puzzle

    // If multiple solutions, try with different cages (same Latin square)
    // by continuing the loop (rng state advances, producing different cages)
  }

  // Fallback: generate with all single-cell cages to force uniqueness
  const solution = generateLatinSquare(size, rng)
  const cageCells: Coord[][] = []
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      cageCells.push([{ row: r, col: c }])
    }
  }
  const cages = assignCageClues(cageCells, solution, rng)
  const cageGrid = buildCageGrid(size, cageCells)

  return {
    size,
    cages,
    cageGrid,
    solution,
    difficulty,
    dateSeed: seed,
    puzzleNumber: puzzleNumber(dateString),
  }
}

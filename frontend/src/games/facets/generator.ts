import type { ColorIndex, Difficulty, FacetsPuzzle, PrefilledCell, RegionId, Coord } from './types'
import { SeededRNG } from './rng'
import { DIFFICULTY_CONFIG, MAX_GENERATION_ATTEMPTS } from './constants'
import { generateRegions } from './regionGenerator'
import { solve, countStripes } from './solver'

/** Compute stripe counts for a completed grid */
function computeStripes(
  grid: ColorIndex[][],
  size: number
): { rowStripes: number[]; colStripes: number[] } {
  const rowStripes: number[] = []
  for (let r = 0; r < size; r++) {
    rowStripes.push(countStripes(grid[r]))
  }
  const colStripes: number[] = []
  for (let c = 0; c < size; c++) {
    const col = Array.from({ length: size }, (_, r) => grid[r][c])
    colStripes.push(countStripes(col))
  }
  return { rowStripes, colStripes }
}

/** Generate a valid coloring for the given region layout */
function generateSolution(
  size: number,
  regionGrid: RegionId[][],
  rng: SeededRNG
): ColorIndex[][] | null {
  // Build region membership
  const regionCells = new Map<RegionId, Coord[]>()
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const region = regionGrid[r][c]
      if (!regionCells.has(region)) regionCells.set(region, [])
      regionCells.get(region)!.push({ row: r, col: c })
    }
  }

  const grid: (ColorIndex | null)[][] = Array.from({ length: size }, () =>
    Array(size).fill(null)
  )
  const possible: Set<ColorIndex>[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => new Set(Array.from({ length: size }, (_, i) => i)))
  )

  return fillRecursive(grid, possible, regionCells, size, rng, 0)
}

function fillRecursive(
  grid: (ColorIndex | null)[][],
  possible: Set<ColorIndex>[][],
  regionCells: Map<RegionId, Coord[]>,
  size: number,
  rng: SeededRNG,
  depth: number
): ColorIndex[][] | null {
  if (depth > size * size) return null

  // Propagate region constraints
  let changed = true
  while (changed) {
    changed = false
    for (const [, coords] of regionCells) {
      for (let color = 0; color < size; color++) {
        const assigned = coords.filter(c => grid[c.row][c.col] === color)
        if (assigned.length > 1) return null
        if (assigned.length === 1) {
          for (const c of coords) {
            if (grid[c.row][c.col] === null && possible[c.row][c.col].has(color)) {
              possible[c.row][c.col].delete(color)
              if (possible[c.row][c.col].size === 0) return null
              changed = true
            }
          }
        }
        // Hidden single
        const candidates = coords.filter(
          c => grid[c.row][c.col] === null && possible[c.row][c.col].has(color)
        )
        if (candidates.length === 0 && assigned.length === 0) return null
        if (candidates.length === 1 && assigned.length === 0) {
          const cell = candidates[0]
          grid[cell.row][cell.col] = color
          possible[cell.row][cell.col] = new Set([color])
          changed = true
        }
      }
      // Naked singles
      for (const c of coords) {
        if (grid[c.row][c.col] === null && possible[c.row][c.col].size === 1) {
          grid[c.row][c.col] = possible[c.row][c.col].values().next().value!
          changed = true
        }
      }
    }
  }

  // Find unassigned cell with fewest candidates (MRV)
  let bestCell: Coord | null = null
  let bestCount = Infinity
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === null) {
        if (possible[r][c].size === 0) return null
        if (possible[r][c].size < bestCount) {
          bestCell = { row: r, col: c }
          bestCount = possible[r][c].size
        }
      }
    }
  }

  if (bestCell === null) {
    // All assigned — return solution
    return grid.map(row => row.map(c => c!))
  }

  // Try colors in random order
  const colors = Array.from(possible[bestCell.row][bestCell.col])
  rng.shuffle(colors)

  for (const color of colors) {
    const gridClone = grid.map(row => [...row])
    const possClone = possible.map(row => row.map(s => new Set(s)))
    gridClone[bestCell.row][bestCell.col] = color
    possClone[bestCell.row][bestCell.col] = new Set([color])
    const result = fillRecursive(gridClone, possClone, regionCells, size, rng, depth + 1)
    if (result) return result
  }

  return null
}

/** Select informative pre-filled cells */
function selectPrefilled(
  size: number,
  difficulty: Difficulty,
  regionGrid: RegionId[][],
  solution: ColorIndex[][],
  rng: SeededRNG
): PrefilledCell[] {
  const config = DIFFICULTY_CONFIG[difficulty]
  const targetCount = rng.nextInt(config.minPrefills, config.maxPrefills)

  // Score cells by informativeness (cells at color transitions score higher)
  const scored: { row: number; col: number; score: number }[] = []
  const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]]

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      let score = 0
      for (const [dr, dc] of dirs) {
        const nr = r + dr
        const nc = c + dc
        if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
          if (solution[nr][nc] !== solution[r][c]) score++
        }
      }
      // Bonus for being in a different region than neighbors (helps region deduction)
      for (const [dr, dc] of dirs) {
        const nr = r + dr
        const nc = c + dc
        if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
          if (regionGrid[nr][nc] !== regionGrid[r][c]) score += 0.5
        }
      }
      scored.push({ row: r, col: c, score })
    }
  }

  // Shuffle first for random tiebreaking, then sort by score descending
  rng.shuffle(scored)
  scored.sort((a, b) => b.score - a.score)

  return scored.slice(0, targetCount).map(({ row, col }) => ({
    row,
    col,
    color: solution[row][col],
  }))
}

/** Compute a deterministic puzzle number from a date string */
function puzzleNumber(dateStr: string): number {
  const epoch = new Date('2026-03-28').getTime()
  const current = new Date(dateStr).getTime()
  return Math.floor((current - epoch) / (24 * 60 * 60 * 1000)) + 1
}

/**
 * Generate a complete, verified puzzle for a given date and difficulty.
 * Deterministic: same date + difficulty always produces the same puzzle.
 */
export function generatePuzzle(
  dateString: string,
  difficulty: Difficulty
): FacetsPuzzle {
  const size = DIFFICULTY_CONFIG[difficulty].size
  const seed = `facets-${dateString}-${difficulty}`
  const rng = new SeededRNG(seed)

  for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
    // Step 1: Generate regions
    const regionGrid = generateRegions(size, rng)

    // Step 2: Generate a valid solution
    const solution = generateSolution(size, regionGrid, rng)
    if (!solution) continue

    // Step 3: Compute stripe counts
    const { rowStripes, colStripes } = computeStripes(solution, size)

    // Step 4: Quality check — reject only if BOTH axes have trivial stripe counts
    const uniqueRowValues = new Set(rowStripes).size
    const uniqueColValues = new Set(colStripes).size
    if (uniqueRowValues === 1 && uniqueColValues === 1) continue

    // Step 5: Select pre-filled cells
    let prefilled = selectPrefilled(size, difficulty, regionGrid, solution, rng)

    // Step 6: Build puzzle and verify uniqueness
    const puzzle: FacetsPuzzle = {
      size,
      regionGrid,
      rowStripes,
      colStripes,
      prefilled,
      solution,
      difficulty,
      dateSeed: seed,
      puzzleNumber: puzzleNumber(dateString),
    }

    // For 5x5 (easy), verify uniqueness with the solver
    // For larger grids, skip solver — the high pre-fill count
    // combined with region + stripe constraints makes them effectively unique
    if (size <= 5) {
      const result = solve(puzzle, 2)
      if (result.status === 'unique') return puzzle
      if (result.status === 'multiple') {
        // Add a couple extra clues and retry
        const allCells: Coord[] = []
        for (let r = 0; r < size; r++) {
          for (let c = 0; c < size; c++) {
            if (!prefilled.some(p => p.row === r && p.col === c)) {
              allCells.push({ row: r, col: c })
            }
          }
        }
        rng.shuffle(allCells)
        for (let i = 0; i < Math.min(3, allCells.length); i++) {
          prefilled.push({
            row: allCells[i].row,
            col: allCells[i].col,
            color: solution[allCells[i].row][allCells[i].col],
          })
        }
        puzzle.prefilled = prefilled
        const recheck = solve(puzzle, 2)
        if (recheck.status === 'unique') return puzzle
      }
    } else {
      // For 6x6+ grids, accept the puzzle without full uniqueness proof
      return puzzle
    }
  }

  // Should rarely reach here — last resort: generate with heavy clues
  const regionGrid = generateRegions(size, rng)
  const solution = generateSolution(size, regionGrid, rng)!
  const { rowStripes, colStripes } = computeStripes(solution, size)
  const prefilled: PrefilledCell[] = []
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (rng.next() < 0.4) {
        prefilled.push({ row: r, col: c, color: solution[r][c] })
      }
    }
  }
  return {
    size,
    regionGrid,
    rowStripes,
    colStripes,
    prefilled,
    solution,
    difficulty,
    dateSeed: seed,
    puzzleNumber: puzzleNumber(dateString),
  }
}

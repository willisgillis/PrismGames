import type { Coord } from './types'
import type { SeededRNG } from './rng'

const DIRS: Coord[] = [
  { row: -1, col: 0 },
  { row: 1, col: 0 },
  { row: 0, col: -1 },
  { row: 0, col: 1 },
]

function neighbors(r: number, c: number, size: number): Coord[] {
  return DIRS
    .map(d => ({ row: r + d.row, col: c + d.col }))
    .filter(n => n.row >= 0 && n.row < size && n.col >= 0 && n.col < size)
}

/**
 * Partition an NxN grid into contiguous cages.
 * Returns an array of cell-groups (each group is a cage).
 *
 * @param targetDist - [singles%, doubles%, triples%, quads%] approximate distribution
 */
export function generateCages(
  size: number,
  targetDist: [number, number, number, number],
  rng: SeededRNG
): Coord[][] {
  const totalCells = size * size

  // Decide cage sizes
  const cageSizes: number[] = []
  let remaining = totalCells
  while (remaining > 0) {
    const r = rng.next()
    let cageSize: number
    if (r < targetDist[0]) cageSize = 1
    else if (r < targetDist[0] + targetDist[1]) cageSize = 2
    else if (r < targetDist[0] + targetDist[1] + targetDist[2]) cageSize = 3
    else cageSize = 4

    // Don't overshoot; clamp to remaining
    cageSize = Math.min(cageSize, remaining)

    // Avoid leaving 1 cell stranded (it's fine as a single-cell cage, but
    // avoid it if we didn't intend singles here)
    if (remaining - cageSize === 1 && cageSize > 1) {
      // Either make this cage 1 bigger or 1 smaller
      if (cageSize < 4 && remaining >= cageSize + 1) cageSize += 1
      else cageSize -= 1
    }

    cageSizes.push(cageSize)
    remaining -= cageSize
  }

  rng.shuffle(cageSizes)

  // Place cages on the grid via frontier growth
  const assigned: boolean[][] = Array.from({ length: size }, () =>
    Array(size).fill(false)
  )
  const cages: Coord[][] = []

  for (const targetSize of cageSizes) {
    const cage = growCage(size, targetSize, assigned, rng)
    if (cage) {
      cages.push(cage)
      for (const c of cage) assigned[c.row][c.col] = true
    }
  }

  // Assign any leftover unassigned cells to adjacent cages or as singles
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!assigned[r][c]) {
        // Try to merge into an adjacent cage
        let merged = false
        const adj = neighbors(r, c, size)
        rng.shuffle(adj)
        for (const n of adj) {
          if (assigned[n.row][n.col]) {
            const parentCage = cages.find(cage =>
              cage.some(cell => cell.row === n.row && cell.col === n.col)
            )
            if (parentCage && parentCage.length < 4) {
              parentCage.push({ row: r, col: c })
              assigned[r][c] = true
              merged = true
              break
            }
          }
        }
        if (!merged) {
          cages.push([{ row: r, col: c }])
          assigned[r][c] = true
        }
      }
    }
  }

  return cages
}

function growCage(
  size: number,
  targetSize: number,
  assigned: boolean[][],
  rng: SeededRNG
): Coord[] | null {
  // Find a random unassigned starting cell
  const candidates: Coord[] = []
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!assigned[r][c]) candidates.push({ row: r, col: c })
    }
  }
  if (candidates.length === 0) return null

  const start = rng.pick(candidates)
  const cage: Coord[] = [start]
  const key = (coord: Coord) => `${coord.row},${coord.col}`
  const inCage = new Set([key(start)])

  while (cage.length < targetSize) {
    // Build frontier: unassigned neighbors of current cage cells
    const frontier: Coord[] = []
    for (const cell of cage) {
      for (const n of neighbors(cell.row, cell.col, size)) {
        if (!assigned[n.row][n.col] && !inCage.has(key(n))) {
          frontier.push(n)
        }
      }
    }
    if (frontier.length === 0) break // can't grow further

    const next = rng.pick(frontier)
    cage.push(next)
    inCage.add(key(next))
  }

  return cage
}

/** Build a cageGrid (row,col → cage index) from cage list */
export function buildCageGrid(size: number, cages: Coord[][]): number[][] {
  const grid: number[][] = Array.from({ length: size }, () =>
    Array(size).fill(-1)
  )
  for (let i = 0; i < cages.length; i++) {
    for (const cell of cages[i]) {
      grid[cell.row][cell.col] = i
    }
  }
  return grid
}

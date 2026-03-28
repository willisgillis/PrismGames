import type { RegionId } from './types'
import type { SeededRNG } from './rng'

interface Coord {
  row: number
  col: number
}

const DIRS: Coord[] = [
  { row: -1, col: 0 },
  { row: 1, col: 0 },
  { row: 0, col: -1 },
  { row: 0, col: 1 },
]

function neighbors(r: number, c: number, size: number): Coord[] {
  const result: Coord[] = []
  for (const d of DIRS) {
    const nr = r + d.row
    const nc = c + d.col
    if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
      result.push({ row: nr, col: nc })
    }
  }
  return result
}

/** Check that a region's cells are contiguous via flood-fill */
function isConnected(cells: Coord[]): boolean {
  if (cells.length <= 1) return true
  const key = (r: number, c: number) => `${r},${c}`
  const cellSet = new Set(cells.map(c => key(c.row, c.col)))
  const visited = new Set<string>()
  const queue: Coord[] = [cells[0]]
  visited.add(key(cells[0].row, cells[0].col))

  while (queue.length > 0) {
    const curr = queue.shift()!
    for (const d of DIRS) {
      const nr = curr.row + d.row
      const nc = curr.col + d.col
      const k = key(nr, nc)
      if (cellSet.has(k) && !visited.has(k)) {
        visited.add(k)
        queue.push({ row: nr, col: nc })
      }
    }
  }
  return visited.size === cells.length
}

/** Check that a region spans more than one row AND more than one column */
function spansMultipleAxes(cells: Coord[]): boolean {
  if (cells.length <= 1) return true
  const rows = new Set(cells.map(c => c.row))
  const cols = new Set(cells.map(c => c.col))
  return rows.size > 1 && cols.size > 1
}

/**
 * Generate N regions of N cells each on an NxN grid.
 * Regions are connected and span multiple rows and columns.
 */
export function generateRegions(size: number, rng: SeededRNG): RegionId[][] {
  for (let attempt = 0; attempt < 30; attempt++) {
    const result = tryGenerateRegions(size, rng)
    if (result) return result
  }
  // Fallback: simple row-based regions (always valid but less interesting)
  return fallbackRegions(size)
}

function tryGenerateRegions(size: number, rng: SeededRNG): RegionId[][] | null {
  const grid: RegionId[][] = Array.from({ length: size }, () =>
    Array(size).fill(-1)
  )
  const regionCount = size
  const targetSize = size

  // Phase 1: Place seed cells with spatial distribution
  const seeds = selectSeeds(size, rng)
  if (seeds.length < regionCount) return null

  const regionCells: Coord[][] = Array.from({ length: regionCount }, () => [])
  const frontiers: Set<string>[] = Array.from({ length: regionCount }, () => new Set())
  const key = (r: number, c: number) => `${r},${c}`

  for (let i = 0; i < regionCount; i++) {
    const s = seeds[i]
    grid[s.row][s.col] = i
    regionCells[i].push(s)
    for (const n of neighbors(s.row, s.col, size)) {
      if (grid[n.row][n.col] === -1) {
        frontiers[i].add(key(n.row, n.col))
      }
    }
  }

  // Phase 2: Grow regions simultaneously
  let unassigned = size * size - regionCount
  let stuckCount = 0

  while (unassigned > 0 && stuckCount < 100) {
    // Find eligible regions (need more cells and have frontier)
    const eligible: number[] = []
    let minSize = Infinity
    for (let i = 0; i < regionCount; i++) {
      if (regionCells[i].length < targetSize && frontiers[i].size > 0) {
        eligible.push(i)
        minSize = Math.min(minSize, regionCells[i].length)
      }
    }

    if (eligible.length === 0) {
      stuckCount++
      break
    }

    // Prioritize smallest regions
    const smallest = eligible.filter(i => regionCells[i].length === minSize)
    const region = rng.pick(smallest)

    // Pick a random unassigned cell from this region's frontier
    const frontierArr = Array.from(frontiers[region])
    rng.shuffle(frontierArr)

    let placed = false
    for (const cellKey of frontierArr) {
      const [rStr, cStr] = cellKey.split(',')
      const r = parseInt(rStr)
      const c = parseInt(cStr)
      if (grid[r][c] !== -1) {
        frontiers[region].delete(cellKey)
        continue
      }

      grid[r][c] = region
      regionCells[region].push({ row: r, col: c })
      frontiers[region].delete(cellKey)

      // Add new neighbors to frontier
      for (const n of neighbors(r, c, size)) {
        if (grid[n.row][n.col] === -1) {
          frontiers[region].add(key(n.row, n.col))
        }
      }

      // Remove from other frontiers
      for (let i = 0; i < regionCount; i++) {
        if (i !== region) frontiers[i].delete(cellKey)
      }

      unassigned--
      placed = true
      break
    }

    if (!placed) stuckCount++
  }

  // Check: all cells assigned and correct sizes
  if (unassigned > 0) return null
  for (let i = 0; i < regionCount; i++) {
    if (regionCells[i].length !== targetSize) return null
  }

  // Phase 3: Validate
  for (let i = 0; i < regionCount; i++) {
    if (!isConnected(regionCells[i])) return null
    if (!spansMultipleAxes(regionCells[i])) return null
  }

  return grid
}

function selectSeeds(size: number, rng: SeededRNG): Coord[] {
  const allCells: Coord[] = []
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      allCells.push({ row: r, col: c })
    }
  }
  rng.shuffle(allCells)

  const minDist = Math.max(1, Math.floor(size * 0.35))
  const seeds: Coord[] = []

  for (const cell of allCells) {
    const farEnough = seeds.every(
      s => Math.abs(s.row - cell.row) + Math.abs(s.col - cell.col) >= minDist
    )
    if (farEnough) {
      seeds.push(cell)
      if (seeds.length === size) break
    }
  }

  // Relax constraint if needed
  if (seeds.length < size) {
    for (const cell of allCells) {
      if (!seeds.some(s => s.row === cell.row && s.col === cell.col)) {
        seeds.push(cell)
        if (seeds.length === size) break
      }
    }
  }

  return seeds
}

function fallbackRegions(size: number): RegionId[][] {
  // Create regions that snake through the grid for guaranteed validity
  const grid: RegionId[][] = Array.from({ length: size }, () =>
    Array(size).fill(0)
  )
  const cells: Coord[] = []
  for (let r = 0; r < size; r++) {
    if (r % 2 === 0) {
      for (let c = 0; c < size; c++) cells.push({ row: r, col: c })
    } else {
      for (let c = size - 1; c >= 0; c--) cells.push({ row: r, col: c })
    }
  }
  for (let i = 0; i < cells.length; i++) {
    grid[cells[i].row][cells[i].col] = Math.floor(i / size)
  }
  return grid
}

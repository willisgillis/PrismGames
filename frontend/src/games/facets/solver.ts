import type { CellValue, FacetsPuzzle, SolveResult, Cage } from './types'
import { MAX_SOLVER_NODES } from './constants'

interface SolverState {
  grid: (CellValue | null)[][]
  possible: Set<CellValue>[][]
  size: number
  nodeCount: number
}

function createState(puzzle: FacetsPuzzle): SolverState {
  const { size } = puzzle
  const grid: (CellValue | null)[][] = Array.from({ length: size }, () =>
    Array(size).fill(null)
  )
  const possible: Set<CellValue>[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () =>
      new Set(Array.from({ length: size }, (_, i) => i + 1))
    )
  )

  // Apply single-cell cage givens
  for (const cage of puzzle.cages) {
    if (cage.cells.length === 1 && cage.operation === null) {
      const { row, col } = cage.cells[0]
      grid[row][col] = cage.target
      possible[row][col] = new Set([cage.target])
    }
  }

  return { grid, possible, size, nodeCount: 0 }
}

function cloneState(s: SolverState): SolverState {
  return {
    grid: s.grid.map(row => [...row]),
    possible: s.possible.map(row => row.map(set => new Set(set))),
    size: s.size,
    nodeCount: s.nodeCount,
  }
}

/** Assign a value to a cell and propagate Latin square constraints */
function assign(state: SolverState, row: number, col: number, val: CellValue): boolean {
  state.grid[row][col] = val
  state.possible[row][col] = new Set([val])

  // Remove val from same row and column
  for (let i = 0; i < state.size; i++) {
    if (i !== col && state.possible[row][i].has(val)) {
      state.possible[row][i].delete(val)
      if (state.possible[row][i].size === 0) return false
    }
    if (i !== row && state.possible[i][col].has(val)) {
      state.possible[i][col].delete(val)
      if (state.possible[i][col].size === 0) return false
    }
  }
  return true
}

/** Check if a cage's values can still reach the target */
function cageValid(cage: Cage, state: SolverState): boolean {
  const values = cage.cells.map(c => state.grid[c.row][c.col])
  const allFilled = values.every(v => v !== null)

  if (!allFilled) return true // can't verify yet — remain optimistic

  const nums = values as CellValue[]
  return evaluateCage(nums, cage)
}

/** Check if a set of numbers satisfies a cage's constraint */
function evaluateCage(nums: CellValue[], cage: Cage): boolean {
  if (cage.operation === null) {
    return nums.length === 1 && nums[0] === cage.target
  }

  switch (cage.operation) {
    case '+':
      return nums.reduce((a, b) => a + b, 0) === cage.target
    case '\u00d7':
      return nums.reduce((a, b) => a * b, 1) === cage.target
    case '-': {
      if (nums.length !== 2) return false
      return Math.abs(nums[0] - nums[1]) === cage.target
    }
    case '\u00f7': {
      if (nums.length !== 2) return false
      const [a, b] = nums
      const max = Math.max(a, b)
      const min = Math.min(a, b)
      return min > 0 && max / min === cage.target && max % min === 0
    }
  }
}

/** Propagate constraints: naked singles + Latin square elimination + cage arithmetic */
function propagate(state: SolverState, puzzle: FacetsPuzzle): boolean {
  let changed = true
  while (changed) {
    changed = false

    // Naked singles
    for (let r = 0; r < state.size; r++) {
      for (let c = 0; c < state.size; c++) {
        if (state.grid[r][c] === null && state.possible[r][c].size === 1) {
          const val = state.possible[r][c].values().next().value!
          if (!assign(state, r, c, val)) return false
          changed = true
        }
      }
    }

    // Hidden singles in rows
    for (let r = 0; r < state.size; r++) {
      for (let v = 1; v <= state.size; v++) {
        const cols: number[] = []
        let alreadyPlaced = false
        for (let c = 0; c < state.size; c++) {
          if (state.grid[r][c] === v) { alreadyPlaced = true; break }
          if (state.grid[r][c] === null && state.possible[r][c].has(v)) cols.push(c)
        }
        if (alreadyPlaced) continue
        if (cols.length === 0) return false
        if (cols.length === 1) {
          if (!assign(state, r, cols[0], v)) return false
          changed = true
        }
      }
    }

    // Hidden singles in columns
    for (let c = 0; c < state.size; c++) {
      for (let v = 1; v <= state.size; v++) {
        const rows: number[] = []
        let alreadyPlaced = false
        for (let r = 0; r < state.size; r++) {
          if (state.grid[r][c] === v) { alreadyPlaced = true; break }
          if (state.grid[r][c] === null && state.possible[r][c].has(v)) rows.push(r)
        }
        if (alreadyPlaced) continue
        if (rows.length === 0) return false
        if (rows.length === 1) {
          if (!assign(state, rows[0], c, v)) return false
          changed = true
        }
      }
    }

    // Cage arithmetic elimination: for cages with few empty cells,
    // eliminate values that can't possibly complete the cage
    for (const cage of puzzle.cages) {
      if (cage.operation === null) continue
      const filledCount = cage.cells.filter(c => state.grid[c.row][c.col] !== null).length
      const emptyCount = cage.cells.length - filledCount
      if (emptyCount === 0) {
        if (!cageValid(cage, state)) return false
        continue
      }
      if (emptyCount > 2) continue // too many combos to check efficiently

      // For 1-2 empty cells: test each candidate value
      for (const cell of cage.cells) {
        if (state.grid[cell.row][cell.col] !== null) continue
        const toRemove: CellValue[] = []
        for (const v of state.possible[cell.row][cell.col]) {
          if (!canCompleteCage(cage, state, cell, v)) {
            toRemove.push(v)
          }
        }
        for (const v of toRemove) {
          state.possible[cell.row][cell.col].delete(v)
          if (state.possible[cell.row][cell.col].size === 0) return false
          changed = true
        }
      }
    }
  }
  return true
}

/** Check if fixing one cell to a value allows any valid cage completion */
function canCompleteCage(
  cage: Cage,
  state: SolverState,
  fixedCell: { row: number; col: number },
  fixedValue: CellValue
): boolean {
  const emptyCells = cage.cells.filter(
    c => state.grid[c.row][c.col] === null && !(c.row === fixedCell.row && c.col === fixedCell.col)
  )

  if (emptyCells.length === 0) {
    // This is the last empty cell — check directly
    const nums = cage.cells.map(c =>
      c.row === fixedCell.row && c.col === fixedCell.col
        ? fixedValue
        : state.grid[c.row][c.col]!
    )
    return evaluateCage(nums, cage)
  }

  // One more empty cell besides fixedCell — enumerate its possibilities
  if (emptyCells.length === 1) {
    const other = emptyCells[0]
    for (const v of state.possible[other.row][other.col]) {
      const nums = cage.cells.map(c => {
        if (c.row === fixedCell.row && c.col === fixedCell.col) return fixedValue
        if (c.row === other.row && c.col === other.col) return v
        return state.grid[c.row][c.col]!
      })
      if (evaluateCage(nums, cage)) return true
    }
    return false
  }

  // More than 1 additional empty cell — skip (can't efficiently enumerate)
  return true
}

/** Solve a puzzle, finding up to maxSolutions solutions */
export function solve(puzzle: FacetsPuzzle, maxSolutions: number = 2): SolveResult {
  const state = createState(puzzle)
  const solutions: CellValue[][][] = []
  solveBacktrack(state, puzzle, solutions, maxSolutions)

  return {
    status:
      solutions.length === 0 ? 'none'
        : solutions.length === 1 ? 'unique'
        : 'multiple',
    solution: solutions[0] ?? null,
    solutionCount: solutions.length,
  }
}

function solveBacktrack(
  state: SolverState,
  puzzle: FacetsPuzzle,
  solutions: CellValue[][][],
  maxSolutions: number
): void {
  if (solutions.length >= maxSolutions) return
  if (state.nodeCount > MAX_SOLVER_NODES) return
  state.nodeCount++

  if (!propagate(state, puzzle)) return

  // Find unassigned cell with fewest candidates (MRV)
  let bestRow = -1, bestCol = -1, bestCount = Infinity
  for (let r = 0; r < state.size; r++) {
    for (let c = 0; c < state.size; c++) {
      if (state.grid[r][c] === null) {
        if (state.possible[r][c].size < bestCount) {
          bestRow = r
          bestCol = c
          bestCount = state.possible[r][c].size
        }
      }
    }
  }

  if (bestRow === -1) {
    // All filled — verify all cages
    const allValid = puzzle.cages.every(cage => cageValid(cage, state))
    if (allValid) {
      solutions.push(state.grid.map(row => row.map(v => v!)))
    }
    return
  }

  if (bestCount === 0) return // dead end

  const candidates = Array.from(state.possible[bestRow][bestCol]).sort()
  for (const v of candidates) {
    const snapshot = cloneState(state)
    if (assign(snapshot, bestRow, bestCol, v)) {
      solveBacktrack(snapshot, puzzle, solutions, maxSolutions)
    }
  }
}

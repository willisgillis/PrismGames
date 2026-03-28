import type { ColorIndex, FacetsPuzzle, SolveResult, SolverCell, RegionId, Coord, DeductionStep } from './types'
import { MAX_SOLVER_NODES } from './constants'

interface SolverState {
  cells: SolverCell[][]
  size: number
  regionCells: Map<RegionId, Coord[]>
  nodeCount: number
}

function createSolverState(puzzle: FacetsPuzzle): SolverState {
  const { size, regionGrid } = puzzle
  const regionCells = new Map<RegionId, Coord[]>()
  const cells: SolverCell[][] = []

  for (let r = 0; r < size; r++) {
    cells[r] = []
    for (let c = 0; c < size; c++) {
      const region = regionGrid[r][c]
      cells[r][c] = {
        row: r,
        col: c,
        region,
        possibleColors: new Set(Array.from({ length: size }, (_, i) => i)),
        assigned: null,
      }
      if (!regionCells.has(region)) regionCells.set(region, [])
      regionCells.get(region)!.push({ row: r, col: c })
    }
  }

  // Apply prefilled cells
  for (const pf of puzzle.prefilled) {
    cells[pf.row][pf.col].assigned = pf.color
    cells[pf.row][pf.col].possibleColors = new Set([pf.color])
  }

  return { cells, size, regionCells, nodeCount: 0 }
}

function cloneState(state: SolverState): SolverState {
  const cells: SolverCell[][] = []
  for (let r = 0; r < state.size; r++) {
    cells[r] = []
    for (let c = 0; c < state.size; c++) {
      const orig = state.cells[r][c]
      cells[r][c] = {
        ...orig,
        possibleColors: new Set(orig.possibleColors),
      }
    }
  }
  return {
    cells,
    size: state.size,
    regionCells: state.regionCells, // immutable, shared
    nodeCount: state.nodeCount,
  }
}

/** Propagate all constraints. Returns false if contradiction found. */
function propagate(state: SolverState, puzzle: FacetsPuzzle): boolean {
  let changed = true
  while (changed) {
    changed = false

    // Region constraints
    for (const [, coords] of state.regionCells) {
      for (let color = 0; color < state.size; color++) {
        // Find cells in this region assigned this color
        const assignedCells = coords.filter(
          c => state.cells[c.row][c.col].assigned === color
        )
        if (assignedCells.length > 1) return false // conflict

        if (assignedCells.length === 1) {
          // Remove this color from all other cells in region
          for (const c of coords) {
            const cell = state.cells[c.row][c.col]
            if (cell.assigned !== color && cell.possibleColors.has(color)) {
              cell.possibleColors.delete(color)
              if (cell.possibleColors.size === 0) return false
              changed = true
            }
          }
        }

        // Hidden single: only one cell in region can hold this color
        const candidates = coords.filter(c => {
          const cell = state.cells[c.row][c.col]
          return cell.assigned === null && cell.possibleColors.has(color)
        })
        const alreadyAssigned = assignedCells.length === 1

        if (candidates.length === 0 && !alreadyAssigned) return false
        if (candidates.length === 1 && !alreadyAssigned) {
          const cell = state.cells[candidates[0].row][candidates[0].col]
          cell.assigned = color
          cell.possibleColors = new Set([color])
          changed = true
        }
      }
    }

    // Naked singles
    for (let r = 0; r < state.size; r++) {
      for (let c = 0; c < state.size; c++) {
        const cell = state.cells[r][c]
        if (cell.assigned === null) {
          if (cell.possibleColors.size === 0) return false
          if (cell.possibleColors.size === 1) {
            cell.assigned = cell.possibleColors.values().next().value!
            changed = true
          }
        }
      }
    }

    // Stripe constraints (for rows/columns with few unassigned cells)
    if (propagateStripes(state, puzzle)) {
      changed = true
    }
  }
  return true
}

/** Try to eliminate colors based on stripe count constraints */
function propagateStripes(state: SolverState, puzzle: FacetsPuzzle): boolean {
  let changed = false
  const { size } = state

  // Check rows
  for (let r = 0; r < size; r++) {
    const target = puzzle.rowStripes[r]
    const line = Array.from({ length: size }, (_, c) => state.cells[r][c])
    if (eliminateByStripes(line, target)) changed = true
  }

  // Check columns
  for (let c = 0; c < size; c++) {
    const target = puzzle.colStripes[c]
    const line = Array.from({ length: size }, (_, r) => state.cells[r][c])
    if (eliminateByStripes(line, target)) changed = true
  }

  return changed
}

/**
 * For a line (row or column) with a target stripe count,
 * eliminate colors from unassigned cells that would make the stripe count impossible.
 */
function eliminateByStripes(line: SolverCell[], target: number): boolean {
  let changed = false
  const unassigned = line.filter(c => c.assigned === null)

  // Only attempt when very few unassigned cells remain (performance critical)
  if (unassigned.length === 0 || unassigned.length > 2) return false

  if (unassigned.length === 1) {
    // One cell left: try each color and check stripe count
    const cell = unassigned[0]
    const idx = line.indexOf(cell)
    const toRemove: ColorIndex[] = []

    for (const color of cell.possibleColors) {
      const testLine = line.map(c => c.assigned)
      testLine[idx] = color
      if (countStripes(testLine as ColorIndex[]) !== target) {
        toRemove.push(color)
      }
    }

    for (const color of toRemove) {
      cell.possibleColors.delete(color)
      changed = true
    }
  } else if (unassigned.length === 2) {
    // For 2 unassigned: for each cell+color combo,
    // check if there EXISTS any completion that achieves the target
    for (const cell of unassigned) {
      const toRemove: ColorIndex[] = []
      for (const color of cell.possibleColors) {
        if (!canAchieveTarget(line, cell, color, unassigned, target)) {
          toRemove.push(color)
        }
      }
      for (const color of toRemove) {
        cell.possibleColors.delete(color)
        changed = true
      }
    }
  }

  return changed
}

/** Check if fixing one cell to a color allows ANY valid stripe completion */
function canAchieveTarget(
  line: SolverCell[],
  fixedCell: SolverCell,
  fixedColor: ColorIndex,
  allUnassigned: SolverCell[],
  target: number
): boolean {
  const others = allUnassigned.filter(c => c !== fixedCell)
  const indices = others.map(c => line.indexOf(c))
  const fixedIdx = line.indexOf(fixedCell)

  // Build base line with known assignments
  const baseLine = line.map(c => c.assigned)
  baseLine[fixedIdx] = fixedColor

  // Get candidate arrays for remaining cells
  const candidateArrays = others.map(c => Array.from(c.possibleColors))

  // Enumerate all combinations (bounded by 3 cells * 7 colors max = manageable)
  return enumerateCombinations(baseLine, indices, candidateArrays, 0, target)
}

function enumerateCombinations(
  line: (ColorIndex | null)[],
  indices: number[],
  candidates: ColorIndex[][],
  depth: number,
  target: number
): boolean {
  if (depth === indices.length) {
    // All cells filled, check stripe count
    return countStripes(line as ColorIndex[]) === target
  }

  for (const color of candidates[depth]) {
    line[indices[depth]] = color
    if (enumerateCombinations(line, indices, candidates, depth + 1, target)) {
      line[indices[depth]] = null // restore
      return true
    }
  }
  line[indices[depth]] = null // restore
  return false
}

/** Count contiguous same-color groups in a fully-assigned line */
export function countStripes(line: ColorIndex[]): number {
  if (line.length === 0) return 0
  let count = 1
  for (let i = 1; i < line.length; i++) {
    if (line[i] !== line[i - 1]) count++
  }
  return count
}

/** Solve a puzzle, finding up to maxSolutions solutions */
export function solve(puzzle: FacetsPuzzle, maxSolutions: number = 2): SolveResult {
  const state = createSolverState(puzzle)
  const solutions: ColorIndex[][][] = []

  solveBacktrack(state, puzzle, solutions, maxSolutions)

  return {
    status:
      solutions.length === 0
        ? 'none'
        : solutions.length === 1
          ? 'unique'
          : 'multiple',
    solution: solutions[0] ?? null,
    solutionCount: solutions.length,
  }
}

function solveBacktrack(
  state: SolverState,
  puzzle: FacetsPuzzle,
  solutions: ColorIndex[][][],
  maxSolutions: number
): void {
  if (solutions.length >= maxSolutions) return
  if (state.nodeCount > MAX_SOLVER_NODES) return

  state.nodeCount++

  // Propagate
  if (!propagate(state, puzzle)) return

  // Check if all assigned
  let bestCell: SolverCell | null = null
  let bestCount = Infinity

  for (let r = 0; r < state.size; r++) {
    for (let c = 0; c < state.size; c++) {
      const cell = state.cells[r][c]
      if (cell.assigned === null) {
        if (cell.possibleColors.size === 0) return // dead end
        if (cell.possibleColors.size < bestCount) {
          bestCell = cell
          bestCount = cell.possibleColors.size
        }
      }
    }
  }

  if (bestCell === null) {
    // All cells assigned — verify stripe counts
    const grid = extractGrid(state)
    if (verifyStripes(grid, puzzle)) {
      solutions.push(grid)
    }
    return
  }

  // Branch on the cell with fewest candidates (MRV)
  const colors = Array.from(bestCell.possibleColors).sort()
  for (const color of colors) {
    const snapshot = cloneState(state)
    const cell = snapshot.cells[bestCell.row][bestCell.col]
    cell.assigned = color
    cell.possibleColors = new Set([color])
    solveBacktrack(snapshot, puzzle, solutions, maxSolutions)
  }
}

function extractGrid(state: SolverState): ColorIndex[][] {
  return Array.from({ length: state.size }, (_, r) =>
    Array.from({ length: state.size }, (_, c) => state.cells[r][c].assigned!)
  )
}

function verifyStripes(grid: ColorIndex[][], puzzle: FacetsPuzzle): boolean {
  const size = grid.length
  for (let r = 0; r < size; r++) {
    if (countStripes(grid[r]) !== puzzle.rowStripes[r]) return false
  }
  for (let c = 0; c < size; c++) {
    const col = Array.from({ length: size }, (_, r) => grid[r][c])
    if (countStripes(col) !== puzzle.colStripes[c]) return false
  }
  return true
}

/** Get a hint for the current game state */
export function getNextHint(
  puzzle: FacetsPuzzle,
  currentGrid: (ColorIndex | null)[][]
): DeductionStep | null {
  const size = puzzle.size
  const regionCells = new Map<RegionId, Coord[]>()

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const region = puzzle.regionGrid[r][c]
      if (!regionCells.has(region)) regionCells.set(region, [])
      regionCells.get(region)!.push({ row: r, col: c })
    }
  }

  // Build candidate sets from current state
  const possible: Set<ColorIndex>[][] = Array.from({ length: size }, (_, r) =>
    Array.from({ length: size }, (_, c) => {
      if (currentGrid[r][c] !== null) return new Set([currentGrid[r][c]!])
      return new Set(Array.from({ length: size }, (_, i) => i))
    })
  )

  // Apply region elimination
  for (const [, coords] of regionCells) {
    const assigned = new Set<ColorIndex>()
    for (const c of coords) {
      if (currentGrid[c.row][c.col] !== null) {
        assigned.add(currentGrid[c.row][c.col]!)
      }
    }
    for (const c of coords) {
      if (currentGrid[c.row][c.col] === null) {
        for (const color of assigned) {
          possible[c.row][c.col].delete(color)
        }
      }
    }
  }

  // Find naked single
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (currentGrid[r][c] === null && possible[r][c].size === 1) {
        const color = possible[r][c].values().next().value!
        return {
          technique: 'naked_single',
          cell: { row: r, col: c },
          color,
          action: 'assign',
          explanation: `This cell can only be one color — all others are eliminated by its region.`,
        }
      }
    }
  }

  // Find hidden single in region
  for (const [, coords] of regionCells) {
    for (let color = 0; color < size; color++) {
      const alreadyPlaced = coords.some(c => currentGrid[c.row][c.col] === color)
      if (alreadyPlaced) continue
      const candidates = coords.filter(
        c => currentGrid[c.row][c.col] === null && possible[c.row][c.col].has(color)
      )
      if (candidates.length === 1) {
        return {
          technique: 'hidden_single',
          cell: candidates[0],
          color,
          action: 'assign',
          explanation: `This is the only cell in its region that can hold this color.`,
        }
      }
    }
  }

  return null
}

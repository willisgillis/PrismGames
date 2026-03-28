import { useState, useEffect } from 'react'
import type { FacetsPuzzle, Difficulty } from '../games/facets'
import { generatePuzzle } from '../games/facets'

/** Get today's date in EST/EDT (America/New_York) as YYYY-MM-DD */
function getTodayEST(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' })
}

export function useSpectrumPuzzle(difficulty: Difficulty) {
  const [puzzle, setPuzzle] = useState<FacetsPuzzle | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    const dateStr = getTodayEST()
    const cacheKey = `facets-puzzle-${dateStr}-${difficulty}`

    try {
      const cached = localStorage.getItem(cacheKey)
      if (cached) {
        setPuzzle(JSON.parse(cached))
        setLoading(false)
        return
      }
    } catch { /* ignore */ }

    // Generate puzzle (runs in <500ms)
    const generated = generatePuzzle(dateStr, difficulty)
    setPuzzle(generated)
    setLoading(false)

    try {
      localStorage.setItem(cacheKey, JSON.stringify(generated))
    } catch { /* ignore */ }
  }, [difficulty])

  return { puzzle, loading }
}

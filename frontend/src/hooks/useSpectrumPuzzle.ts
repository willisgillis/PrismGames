import { useState, useEffect } from 'react'
import type { FacetsPuzzle } from '../games/facets'
import { generatePuzzle } from '../games/facets'

function getTodayEST(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' })
}

export function useSpectrumPuzzle() {
  const [puzzle, setPuzzle] = useState<FacetsPuzzle | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    const dateStr = getTodayEST()
    const cacheKey = `facets-puzzle-${dateStr}`

    try {
      const cached = localStorage.getItem(cacheKey)
      if (cached) {
        setPuzzle(JSON.parse(cached))
        setLoading(false)
        return
      }
    } catch { /* ignore */ }

    const generated = generatePuzzle(dateStr)
    setPuzzle(generated)
    setLoading(false)

    try {
      localStorage.setItem(cacheKey, JSON.stringify(generated))
    } catch { /* ignore */ }
  }, [])

  return { puzzle, loading }
}

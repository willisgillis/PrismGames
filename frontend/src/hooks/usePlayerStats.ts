import { useState, useCallback, useEffect } from 'react'

const STORAGE_KEY = 'facets-player-stats'

export interface CompletionRecord {
  date: string       // YYYY-MM-DD in EST
  difficulty: string
  timeSeconds: number
}

export interface PlayerStats {
  completions: CompletionRecord[]
  currentStreak: number
  bestStreak: number
}

function getDefaultStats(): PlayerStats {
  return {
    completions: [],
    currentStreak: 0,
    bestStreak: 0,
  }
}

function loadStats(): PlayerStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return getDefaultStats()
}

function saveStats(stats: PlayerStats) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stats))
  } catch { /* ignore */ }
}

/** Get today's date string in EST */
function getTodayEST(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' })
}

/** Get yesterday's date string in EST */
function getYesterdayEST(): string {
  const now = new Date()
  const estNow = new Date(now.toLocaleString('en-US', { timeZone: 'America/New_York' }))
  estNow.setDate(estNow.getDate() - 1)
  return estNow.toLocaleDateString('en-CA')
}

/** Recalculate streak from completion history */
function calculateStreak(completions: CompletionRecord[]): { current: number; best: number } {
  if (completions.length === 0) return { current: 0, best: 0 }

  const dates = new Set(completions.map(c => c.date))
  const today = getTodayEST()
  const yesterday = getYesterdayEST()

  // Current streak: count backwards from today (or yesterday if not yet completed today)
  let current = 0
  let checkDate = dates.has(today) ? today : yesterday

  if (!dates.has(today) && !dates.has(yesterday)) {
    // Streak is broken
    current = 0
  } else {
    const d = new Date(checkDate + 'T12:00:00')
    while (dates.has(d.toISOString().split('T')[0])) {
      current++
      d.setDate(d.getDate() - 1)
    }
  }

  // Best streak: scan all dates
  const sortedDates = Array.from(dates).sort()
  let best = 0
  let run = 1
  for (let i = 1; i < sortedDates.length; i++) {
    const prev = new Date(sortedDates[i - 1] + 'T12:00:00')
    const curr = new Date(sortedDates[i] + 'T12:00:00')
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / (86400000))
    if (diffDays === 1) {
      run++
    } else {
      best = Math.max(best, run)
      run = 1
    }
  }
  best = Math.max(best, run, current)

  return { current, best }
}

export function usePlayerStats() {
  const [stats, setStats] = useState<PlayerStats>(loadStats)

  // Sync state to localStorage whenever it changes
  useEffect(() => {
    saveStats(stats)
  }, [stats])

  const recordCompletion = useCallback((date: string, difficulty: string, timeSeconds: number) => {
    setStats(prev => {
      // Don't record duplicate completions for the same date
      if (prev.completions.some(c => c.date === date)) return prev

      const completions = [...prev.completions, { date, difficulty, timeSeconds }]
      const { current, best } = calculateStreak(completions)

      return {
        completions,
        currentStreak: current,
        bestStreak: best,
      }
    })
  }, [])

  const isCompletedToday = stats.completions.some(c => c.date === getTodayEST())

  /** Get completion status for the current week (Mon-Sun) */
  const getWeekProgress = useCallback(() => {
    const now = new Date()
    const estNow = new Date(now.toLocaleString('en-US', { timeZone: 'America/New_York' }))
    const today = getTodayEST()

    // Find Monday of this week
    const dayOfWeek = estNow.getDay() // 0=Sun
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
    const monday = new Date(estNow)
    monday.setDate(monday.getDate() + mondayOffset)

    const completedDates = new Set(stats.completions.map(c => c.date))
    const days = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'] as const

    return days.map((day, i) => {
      const d = new Date(monday)
      d.setDate(d.getDate() + i)
      const dateStr = d.toLocaleDateString('en-CA')

      let status: 'completed' | 'missed' | 'current' | 'upcoming'
      if (dateStr === today) {
        status = completedDates.has(dateStr) ? 'completed' : 'current'
      } else if (dateStr < today) {
        status = completedDates.has(dateStr) ? 'completed' : 'missed'
      } else {
        status = 'upcoming'
      }

      return { day, status }
    })
  }, [stats.completions])

  return {
    stats,
    recordCompletion,
    isCompletedToday,
    getWeekProgress,
  }
}

import { useState, useEffect, useRef, useCallback } from 'react'

export function useSpectrumTimer(isRunning: boolean, storageKey: string) {
  const [elapsed, setElapsed] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const startRef = useRef<number>(Date.now())

  // Restore saved time
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey)
      if (saved) {
        const seconds = parseInt(saved, 10)
        if (!isNaN(seconds)) setElapsed(seconds)
      }
    } catch { /* ignore */ }
  }, [storageKey])

  // Timer interval
  useEffect(() => {
    if (isRunning) {
      startRef.current = Date.now() - elapsed * 1000
      intervalRef.current = setInterval(() => {
        const now = Date.now()
        const secs = Math.floor((now - startRef.current) / 1000)
        setElapsed(secs)
      }, 250)
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [isRunning]) // eslint-disable-line react-hooks/exhaustive-deps

  // Persist timer
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, String(elapsed))
    } catch { /* ignore */ }
  }, [elapsed, storageKey])

  // Pause on visibility change
  useEffect(() => {
    function handleVisibility() {
      if (document.hidden && intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      } else if (!document.hidden && isRunning) {
        startRef.current = Date.now() - elapsed * 1000
        intervalRef.current = setInterval(() => {
          const secs = Math.floor((Date.now() - startRef.current) / 1000)
          setElapsed(secs)
        }, 250)
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [isRunning, elapsed])

  const formatted = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, '0')}`

  const resetTimer = useCallback(() => {
    setElapsed(0)
    startRef.current = Date.now()
    try { localStorage.removeItem(storageKey) } catch { /* ignore */ }
  }, [storageKey])

  return { elapsed, formatted, resetTimer }
}

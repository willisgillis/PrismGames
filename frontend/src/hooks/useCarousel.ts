import { useState, useEffect, useCallback, useRef } from 'react'

export function useCarousel(itemCount: number, autoAdvanceMs = 6000) {
  const [active, setActive] = useState(0)
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined)
  const pausedRef = useRef(false)

  const goTo = useCallback(
    (index: number) => {
      setActive(((index % itemCount) + itemCount) % itemCount)
      pausedRef.current = true
      clearTimeout(timeoutRef.current)
      // Resume auto-advance after 10s of inactivity
      timeoutRef.current = setTimeout(() => {
        pausedRef.current = false
      }, 10000)
    },
    [itemCount],
  )

  const next = useCallback(() => {
    setActive((prev) => (prev + 1) % itemCount)
  }, [itemCount])

  useEffect(() => {
    if (itemCount <= 1) return

    const interval = setInterval(() => {
      if (!pausedRef.current) {
        next()
      }
    }, autoAdvanceMs)

    return () => {
      clearInterval(interval)
      clearTimeout(timeoutRef.current)
    }
  }, [itemCount, autoAdvanceMs, next])

  return { active, goTo, next }
}

import { useState, useCallback } from 'react'
import type { Difficulty } from '../../games/facets'
import Button from '../ui/Button'
import styles from '../../styles/components/ShareResult.module.css'

interface ShareResultProps {
  puzzleNumber: number
  difficulty: Difficulty
  timerText: string
}

export default function ShareResult({
  puzzleNumber,
  difficulty,
  timerText,
}: ShareResultProps) {
  const [copied, setCopied] = useState(false)

  const handleShare = useCallback(async () => {
    const today = new Date().toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    })
    const text = [
      `Prism - Facets #${puzzleNumber}`,
      `${difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} | ${timerText}`,
      today,
    ].join('\n')

    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback for older browsers
    }
  }, [puzzleNumber, difficulty, timerText])

  return (
    <div className={styles.wrapper}>
      <Button variant="secondary" size="md" onClick={handleShare}>
        {copied ? 'Copied!' : 'Share Result'}
      </Button>
    </div>
  )
}

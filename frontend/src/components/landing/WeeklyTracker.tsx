import type { DayProgress } from '../../types'
import styles from '../../styles/components/WeeklyTracker.module.css'

interface WeeklyTrackerProps {
  progress: DayProgress[]
}

export default function WeeklyTracker({ progress }: WeeklyTrackerProps) {
  return (
    <div className={styles.tracker}>
      {progress.map(({ day, status }) => (
        <div key={day} className={`${styles.day} ${styles[status]}`}>
          <span className={styles.label}>{day}</span>
        </div>
      ))}
    </div>
  )
}

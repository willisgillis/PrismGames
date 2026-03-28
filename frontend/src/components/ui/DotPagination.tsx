import styles from '../../styles/components/DotPagination.module.css'

interface DotPaginationProps {
  count: number
  active: number
  onSelect: (index: number) => void
}

export default function DotPagination({ count, active, onSelect }: DotPaginationProps) {
  return (
    <div className={styles.dots}>
      {Array.from({ length: count }, (_, i) => (
        <button
          key={i}
          className={`${styles.dot} ${i === active ? styles.active : ''}`}
          onClick={() => onSelect(i)}
          aria-label={`Go to slide ${i + 1}`}
        />
      ))}
    </div>
  )
}

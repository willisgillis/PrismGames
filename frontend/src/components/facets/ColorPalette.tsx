import type { ColorIndex } from '../../games/facets'
import { COLORS } from '../../games/facets'
import styles from '../../styles/components/ColorPalette.module.css'

interface ColorPaletteProps {
  size: number
  selectedColor: ColorIndex | null
  onSelectColor: (color: ColorIndex | null) => void
  disabled?: boolean
}

export default function ColorPalette({
  size,
  selectedColor,
  onSelectColor,
  disabled = false,
}: ColorPaletteProps) {
  return (
    <div className={styles.palette}>
      {Array.from({ length: size }, (_, i) => (
        <button
          key={i}
          className={`${styles.swatch} ${selectedColor === i ? styles.selected : ''}`}
          style={{ backgroundColor: COLORS[i].hex }}
          onClick={() => onSelectColor(i)}
          disabled={disabled}
          aria-label={COLORS[i].name}
        />
      ))}
      <button
        className={`${styles.swatch} ${styles.eraser} ${selectedColor === null ? styles.selected : ''}`}
        onClick={() => onSelectColor(null)}
        disabled={disabled}
        aria-label="Eraser"
      />
    </div>
  )
}

import { useState } from 'react'
import { COLORS } from '../../games/facets'
import Button from '../ui/Button'
import TutorialBoard from './TutorialBoard'
import styles from '../../styles/components/HowToPlay.module.css'

interface HowToPlayProps {
  onClose: () => void
}

const TOTAL_STEPS = 5

export default function HowToPlay({ onClose }: HowToPlayProps) {
  const [step, setStep] = useState(0)

  const next = () => {
    if (step < TOTAL_STEPS - 1) setStep(s => s + 1)
    else {
      localStorage.setItem('facets-tutorial-seen', '1')
      onClose()
    }
  }

  const back = () => {
    if (step > 0) setStep(s => s - 1)
  }

  const skip = () => {
    localStorage.setItem('facets-tutorial-seen', '1')
    onClose()
  }

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.stepHeader}>
          <span className={styles.stepLabel}>
            Step {step + 1} of {TOTAL_STEPS}
          </span>
          <button className={styles.skipBtn} onClick={skip}>
            Skip
          </button>
        </div>

        <div className={styles.content}>
          {step === 0 && (
            <>
              <h3 className={styles.heading}>Fill the Grid</h3>
              <p className={styles.description}>
                Every cell in the grid must be painted with a color. Tap a color
                from the palette, then tap cells to fill them.
              </p>
              <div className={styles.exampleGrid}>
                {[0, 1, 2, 0, 1, 2, 0, 1, 2].map((color, i) => (
                  <div
                    key={i}
                    className={styles.exampleCell}
                    style={{ backgroundColor: COLORS[color].hex }}
                  />
                ))}
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <h3 className={styles.heading}>One of Each per Region</h3>
              <p className={styles.description}>
                The grid is divided into outlined regions. Each region must
                contain exactly one cell of each color. No repeats within a
                region.
              </p>
              <div className={styles.regionExample}>
                <div className={styles.exampleGrid}>
                  {[0, 0, 1, 0, 1, 1, 2, 2, 2].map((region, i) => (
                    <div
                      key={i}
                      className={styles.exampleCell}
                      style={{
                        backgroundColor: 'var(--surface)',
                        borderWidth: '2px',
                        borderColor: region === 0 ? COLORS[0].hex : region === 1 ? COLORS[1].hex : COLORS[2].hex,
                      }}
                    />
                  ))}
                </div>
                <p className={styles.annotation}>
                  Each outlined group gets one of each color
                </p>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h3 className={styles.heading}>Read the Stripe Clues</h3>
              <p className={styles.description}>
                Numbers along the edges tell you how many contiguous color
                groups (&ldquo;stripes&rdquo;) appear in that row or column.
              </p>
              <div className={styles.stripeDemo}>
                <div className={styles.clueNumber}>3</div>
                <div className={styles.exampleRow}>
                  {[0, 0, 1, 1, 2].map((c, i) => (
                    <div
                      key={i}
                      className={styles.exampleCell}
                      style={{ backgroundColor: COLORS[c].hex }}
                    />
                  ))}
                </div>
              </div>
              <p className={styles.annotation}>
                3 stripes: one terracotta group, one denim group, one fern group
              </p>
            </>
          )}

          {step === 3 && (
            <>
              <h3 className={styles.heading}>Stripe Counting Examples</h3>
              <div className={styles.examples}>
                <div className={styles.stripeDemo}>
                  <div className={styles.clueNumber}>2</div>
                  <div className={styles.exampleRow}>
                    {[0, 0, 0, 1, 1].map((c, i) => (
                      <div
                        key={i}
                        className={styles.exampleCell}
                        style={{ backgroundColor: COLORS[c].hex }}
                      />
                    ))}
                  </div>
                </div>
                <p className={styles.annotation}>
                  2 stripes: one terracotta group, one denim group
                </p>
                <div className={styles.stripeDemo}>
                  <div className={styles.clueNumber}>4</div>
                  <div className={styles.exampleRow}>
                    {[0, 1, 0, 2, 1].map((c, i) => (
                      <div
                        key={i}
                        className={styles.exampleCell}
                        style={{ backgroundColor: COLORS[c].hex }}
                      />
                    ))}
                  </div>
                </div>
                <p className={styles.annotation}>
                  4 stripes: colors alternate creating four groups
                </p>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <h3 className={styles.heading}>Try It!</h3>
              <p className={styles.description}>
                Solve this mini puzzle to get the hang of it.
              </p>
              <TutorialBoard onSolved={next} />
            </>
          )}
        </div>

        <div className={styles.footer}>
          <Button
            variant="ghost"
            size="sm"
            onClick={back}
            disabled={step === 0}
          >
            Back
          </Button>
          <div className={styles.stepDots}>
            {Array.from({ length: TOTAL_STEPS }, (_, i) => (
              <span
                key={i}
                className={`${styles.dot} ${i === step ? styles.dotActive : ''}`}
              />
            ))}
          </div>
          <Button variant="primary" size="sm" onClick={next}>
            {step === TOTAL_STEPS - 1 ? 'Start Playing' : 'Next'}
          </Button>
        </div>
      </div>
    </div>
  )
}

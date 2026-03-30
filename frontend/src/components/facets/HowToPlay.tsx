import { useState } from 'react'
import Button from '../ui/Button'
import TutorialBoard from './TutorialBoard'
import styles from '../../styles/components/HowToPlay.module.css'

interface HowToPlayProps {
  onClose: () => void
}

const TOTAL_STEPS = 3

export default function HowToPlay({ onClose }: HowToPlayProps) {
  const [step, setStep] = useState(0)

  const next = () => {
    if (step < TOTAL_STEPS - 1) setStep(s => s + 1)
    else {
      localStorage.setItem('facets-tutorial-seen-v2', '1')
      onClose()
    }
  }

  const back = () => {
    if (step > 0) setStep(s => s - 1)
  }

  const skip = () => {
    localStorage.setItem('facets-tutorial-seen-v2', '1')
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
                Place the numbers 1 to N in every row and column. Each number
                appears exactly once per row and once per column — just like
                Sudoku.
              </p>
              <div className={styles.exampleGrid}>
                {[1, 2, 3, 3, 1, 2, 2, 3, 1].map((n, i) => (
                  <div key={i} className={styles.exampleCell} style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'var(--font-body)', fontSize: '1.125rem', fontWeight: 600,
                    color: 'var(--ink)', backgroundColor: 'var(--surface)',
                  }}>
                    {n}
                  </div>
                ))}
              </div>
            </>
          )}

          {step === 1 && (
            <>
              <h3 className={styles.heading}>Match the Cage Math</h3>
              <p className={styles.description}>
                Cells are grouped into colored cages. Each cage shows a target
                number and an operation (+, −, ×, ÷). The numbers inside each
                cage must produce the target using that operation.
              </p>
              <div className={styles.examples}>
                <div className={styles.stripeDemo}>
                  <div className={styles.clueNumber}>8+</div>
                  <div className={styles.exampleRow}>
                    {[3, 5].map((n, i) => (
                      <div key={i} className={styles.exampleCell} style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontFamily: 'var(--font-body)', fontSize: '1.125rem', fontWeight: 600,
                        color: 'var(--ink)', backgroundColor: '#dbeafe',
                      }}>
                        {n}
                      </div>
                    ))}
                  </div>
                </div>
                <p className={styles.annotation}>3 + 5 = 8</p>
                <div className={styles.stripeDemo}>
                  <div className={styles.clueNumber}>12×</div>
                  <div className={styles.exampleRow}>
                    {[2, 3, 2].map((n, i) => (
                      <div key={i} className={styles.exampleCell} style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontFamily: 'var(--font-body)', fontSize: '1.125rem', fontWeight: 600,
                        color: 'var(--ink)', backgroundColor: '#dcfce7',
                      }}>
                        {n}
                      </div>
                    ))}
                  </div>
                </div>
                <p className={styles.annotation}>2 × 3 × 2 = 12</p>
              </div>
            </>
          )}

          {step === 2 && (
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
          <Button variant="ghost" size="sm" onClick={back} disabled={step === 0}>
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

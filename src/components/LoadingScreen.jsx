import { useEffect, useState } from 'react'
import { personalInfo } from '../data/portfolio'
import styles from './LoadingScreen.module.css'

const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

export default function LoadingScreen({ onDone }) {
  const [phase, setPhase] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'done'
      : 'printing',
  )
  const [label, setLabel] = useState(personalInfo.name)

  useEffect(() => {
    if (phase === 'done') {
      onDone?.()
      return
    }

    const target = personalInfo.name
    let step = 0
    const scramble = setInterval(() => {
      step += 1
      const locked = Math.floor((step / 12) * target.length)
      const next = target
        .split('')
        .map((char, idx) => {
          if (char === ' ') return ' '
          if (idx < locked) return char
          return glyphs[(step * 7 + idx * 3) % glyphs.length]
        })
        .join('')
      setLabel(next)
      if (locked >= target.length) clearInterval(scramble)
    }, 36)

    const liftTimer = setTimeout(() => setPhase('lifting'), 560)
    const doneTimer = setTimeout(() => {
      setPhase('done')
      onDone?.()
    }, 980)

    return () => {
      clearInterval(scramble)
      clearTimeout(liftTimer)
      clearTimeout(doneTimer)
    }
  }, [onDone, phase])

  if (phase === 'done') return null

  return (
    <div
      className={`${styles.curtain} ${phase === 'lifting' ? styles.lifting : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading broadsheet edition"
      onClick={() => {
        setPhase('lifting')
        setTimeout(() => {
          setPhase('done')
          onDone?.()
        }, 260)
      }}
    >
      <div className={styles.sheet}>
        <div className={styles.topRule}>
          <span>Vol. III, Issue 04</span>
          <span>Digital Broadsheet</span>
        </div>

        <p className={styles.masthead}>{label}</p>

        <div className={styles.progressTrack} aria-hidden="true">
          <div className={styles.progressFill} />
        </div>

        <div className={styles.bottomRow}>
          <span>Loading broadsheet edition…</span>
          <span className={styles.skip}>Click anywhere to continue</span>
        </div>
      </div>
    </div>
  )
}

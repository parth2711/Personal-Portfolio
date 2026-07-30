import { useState, useEffect, useRef } from 'react'
import styles from './WelcomeScreen.module.css'

export default function WelcomeScreen({ onComplete }) {
  const [fadeOut, setFadeOut] = useState(false)
  const [progress, setProgress] = useState(0)
  const frameRef = useRef()

  useEffect(() => {
    const start = performance.now()
    const duration = 2400

    const tick = (now) => {
      const elapsed = now - start
      const pct = Math.min(elapsed / duration, 1)
      // easeOutExpo for a satisfying ramp-up then settle
      const eased = pct === 1 ? 1 : 1 - Math.pow(2, -10 * pct)
      setProgress(Math.round(eased * 100))

      if (pct < 1) {
        frameRef.current = requestAnimationFrame(tick)
      }
    }

    frameRef.current = requestAnimationFrame(tick)

    const timer1 = setTimeout(() => {
      setFadeOut(true)
    }, 2800)

    const timer2 = setTimeout(() => {
      onComplete()
    }, 3500)

    return () => {
      cancelAnimationFrame(frameRef.current)
      clearTimeout(timer1)
      clearTimeout(timer2)
    }
  }, [onComplete])

  const nameLetters = 'Parth Jangir'.split('')

  return (
    <div className={`${styles.welcome} ${fadeOut ? styles.fadeOut : ''}`}>
      <div className={styles.content}>
        {/* Decorative top rule */}
        <div className={styles.topRule}>
          <span className={styles.ruleOrn}>✦</span>
          <span className={styles.ruleLine}></span>
          <span className={styles.ruleOrn}>✦</span>
        </div>

        <div className={styles.masthead}>
          <div className={styles.vol}>VOL. 2026 — PORTFOLIO EDITION</div>
        </div>

        <h1 className={styles.headline}>
          <span className={styles.welcomeText}>Welcome to the</span>
          <span className={styles.nameRow}>
            {nameLetters.map((char, i) => (
              <span
                key={i}
                className={styles.letter}
                style={{ animationDelay: `${0.3 + i * 0.06}s` }}
              >
                {char === ' ' ? '\u00A0' : char}
              </span>
            ))}
          </span>
          <span className={styles.welcomeText}>Newsletter</span>
        </h1>

        <div className={styles.subhead}>
          <span>Software Engineer</span>
          <span className={styles.dot}>◆</span>
          <span>Full Stack & ML</span>
        </div>

        <div className={styles.quote}>
          "Building end-to-end products, one commit at a time"
        </div>

        {/* Progress section */}
        <div className={styles.progressSection}>
          <div className={styles.progressTrack}>
            <div
              className={styles.progressFill}
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <div className={styles.progressInfo}>
            <span className={styles.loadingLabel}>
              Loading your edition
              <span className={styles.ellipsis}></span>
            </span>
            <span className={styles.progressPct}>{progress}%</span>
          </div>
        </div>
      </div>
    </div>
  )
}

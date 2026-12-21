import { useRef, useState } from 'react'
import styles from './TiltedCard.module.css'

export default function TiltedCard({
  children,
  backContent,
  className = '',
  maxTilt = 4,
}) {
  const cardRef = useRef(null)
  const frameRef = useRef(null)
  const [flipped, setFlipped] = useState(false)

  function handleMove(event) {
    if (flipped || event.pointerType === 'touch') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width - 0.5
    const py = (event.clientY - rect.top) / rect.height - 0.5
    const rx = (-py * maxTilt * 2).toFixed(2)
    const ry = (px * maxTilt * 2).toFixed(2)

    cancelAnimationFrame(frameRef.current)
    frameRef.current = requestAnimationFrame(() => {
      el.style.setProperty('--rx', `${rx}deg`)
      el.style.setProperty('--ry', `${ry}deg`)
    })
  }

  function handleLeave() {
    const el = cardRef.current
    if (!el) return
    cancelAnimationFrame(frameRef.current)
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
  }

  function toggleFlip(next) {
    handleLeave()
    setFlipped(next)
  }

  return (
    <div
      ref={cardRef}
      className={`${styles.scene} ${className}`}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      <div className={`${styles.inner} ${flipped ? styles.flipped : ''}`}>
        <div className={styles.front} aria-hidden={flipped}>
          {children}
          {backContent && (
            <button
              type="button"
              className={styles.flipBtn}
              onClick={() => toggleFlip(true)}
              tabIndex={flipped ? -1 : 0}
            >
              Architecture notes
            </button>
          )}
        </div>

        {backContent && (
          <div className={styles.back} aria-hidden={!flipped}>
            {backContent}
            <button
              type="button"
              className={styles.flipBtn}
              onClick={() => toggleFlip(false)}
              tabIndex={flipped ? 0 : -1}
            >
              Back to overview
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

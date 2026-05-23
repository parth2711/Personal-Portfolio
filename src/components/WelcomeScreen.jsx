import { useState, useEffect } from 'react'
import styles from './WelcomeScreen.module.css'

export default function WelcomeScreen({ onComplete }) {
  const [fadeOut, setFadeOut] = useState(false)

  useEffect(() => {
    const timer1 = setTimeout(() => {
      setFadeOut(true)
    }, 2500)

    const timer2 = setTimeout(() => {
      onComplete()
    }, 3200)

    return () => {
      clearTimeout(timer1)
      clearTimeout(timer2)
    }
  }, [onComplete])

  return (
    <div className={`${styles.welcome} ${fadeOut ? styles.fadeOut : ''}`}>
      <div className={styles.content}>
        <div className={styles.masthead}>
          <div className={styles.vol}>VOL. 2026</div>
          <div className={styles.divider}></div>
        </div>

        <h1 className={styles.headline}>
          Welcome to the
          <span className={styles.name}>Parth Jangir</span>
          Newsletter
        </h1>

        <div className={styles.subhead}>
          <span>Portfolio Edition</span>
          <span className={styles.dot}>◆</span>
          <span>Software Engineer</span>
          <span className={styles.dot}>◆</span>
          <span>Full Stack & ML</span>
        </div>

        <div className={styles.quote}>
          Building end-to-end products, one commit at a time
        </div>

        <div className={styles.loading}>
          <div className={styles.loadingBar}></div>
          <div className={styles.loadingText}>Loading your edition...</div>
        </div>
      </div>
    </div>
  )
}

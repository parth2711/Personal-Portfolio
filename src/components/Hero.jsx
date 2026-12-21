import { useEffect, useState } from 'react'
import { personalInfo } from '../data/portfolio'
import Projects from './Projects'
import SplitText from './ui/SplitText'
import styles from './Hero.module.css'

const issueDate = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
}).format(new Date())

const candidMottos = [
  'All the Code, Models and Contests Fit to Print',
  'TypeError: sleep is not a function',
  'Compiled on the first try (it was a CSS edit).',
  'Shipped from VIT Bhopal and Bhilai.',
]

function formatIST() {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date())
}

export default function Hero({ onNavigate, onUnlock, extraEdition }) {
  const [istTime, setIstTime] = useState(formatIST)
  const [statusExpanded, setStatusExpanded] = useState(false)
  const [mottoIndex, setMottoIndex] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setIstTime(formatIST()), 1000)
    return () => clearInterval(id)
  }, [])

  function handleMastheadClick(event) {
    if (event.detail >= 3) {
      const next = (mottoIndex + 1) % candidMottos.length
      setMottoIndex(next === 0 ? 1 : next)
      onUnlock?.('masthead', 'OFF THE RECORD', 'Triple-clicked the masthead for candid press notes.')
    }
  }

  return (
    <div className={styles.cover}>
      {extraEdition && (
        <div className={styles.extraBanner} role="status">
          <span>EXTRA EDITION</span>
          <span>PRESSROOM SECRET MODE ACTIVE</span>
        </div>
      )}

      <header className={styles.masthead}>
        <div className={styles.ears}>
          <div className={styles.earBox}>
            <span>Vol. III, Issue 04</span>
            <span>{personalInfo.location}, {istTime} IST</span>
          </div>
          <p className={styles.motto}>{candidMottos[mottoIndex]}</p>
          <div className={`${styles.earBox} ${styles.earRight}`}>
            <button
              type="button"
              className={styles.statusPill}
              aria-expanded={statusExpanded}
              onClick={() => setStatusExpanded((v) => !v)}
            >
              Open to Internships
            </button>
            <a href={personalInfo.resumeUrl} target="_blank" rel="noreferrer">View Résumé (PDF)</a>
          </div>
        </div>

        {statusExpanded && (
          <p className={styles.statusWire} role="status">
            <strong>Status note:</strong> B.Tech CSE (AI and ML) at VIT Bhopal, building DevAct and ML pipelines, available for Summer 2026 internships.
          </p>
        )}

        <h1 onClick={handleMastheadClick} title="Parth Jangir">
          <SplitText text={personalInfo.name} delay={0.45} />
        </h1>

        <div className={styles.imprint}>
          <span>{issueDate}</span>
          <span className={styles.imprintCenter}>Computer Science &amp; Engineering (AI &amp; ML)</span>
          <nav className={styles.jumpLinks} aria-label="Quick section links">
            <button type="button" onClick={() => onNavigate(1)}>Projects Desk</button>
            <button type="button" onClick={() => onNavigate(2)}>Dossier</button>
            <button type="button" onClick={() => onNavigate(3)}>Dispatch</button>
          </nav>
        </div>
      </header>

      <Projects onNavigate={onNavigate} onUnlock={onUnlock} />
    </div>
  )
}

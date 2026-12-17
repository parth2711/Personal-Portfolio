import { personalInfo } from '../data/portfolio'
import Projects from './Projects'
import styles from './Hero.module.css'

const issueDate = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
}).format(new Date())

export default function Hero({ onNavigate }) {
  return (
    <div className={styles.cover}>
      <header className={styles.masthead}>
        <div className={styles.ears}>
          <div className={styles.earBox}>
            <span>Vol. III · Issue 04</span>
            <span>{personalInfo.location} · VIT Bhopal</span>
          </div>
          <p className={styles.motto}>All the Code, Models &amp; Contests Fit to Print</p>
          <div className={`${styles.earBox} ${styles.earRight}`}>
            <span>Interactive Broadsheet</span>
            <a href={personalInfo.resumeUrl} download>Download Résumé (PDF)</a>
          </div>
        </div>

        <h1>{personalInfo.name}</h1>

        <div className={styles.imprint}>
          <span>{issueDate}</span>
          <span className={styles.imprintCenter}>Computer Science &amp; Engineering (AI &amp; ML)</span>
          <nav className={styles.jumpLinks} aria-label="Quick section links">
            <button type="button" onClick={() => onNavigate(1)}>Sec. B: Projects</button>
            <button type="button" onClick={() => onNavigate(2)}>Sec. C: Dossier</button>
            <button type="button" onClick={() => onNavigate(3)}>Sec. D: Dispatch</button>
          </nav>
        </div>
      </header>

      <Projects onNavigate={onNavigate} />
    </div>
  )
}

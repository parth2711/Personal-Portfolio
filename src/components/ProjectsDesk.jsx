import { useMemo, useState } from 'react'
import { personalInfo, projects } from '../data/portfolio'
import styles from './ProjectsDesk.module.css'

const categories = ['All', 'Web Systems', 'AI & Vision', 'ML Prototypes']

const sampleMessages = [
  'URGENT! You have won a FREE voucher. Click now to claim your prize!',
  'Hey, are we still meeting at the VIT lab at 4 pm to test the FastAPI route?',
  'Limited offer: Reply WIN to 80055 for instant cash reward.',
]

const spamSignals = [
  { term: 'free', weight: 1.8 },
  { term: 'win', weight: 1.7 },
  { term: 'won', weight: 1.6 },
  { term: 'urgent', weight: 1.5 },
  { term: 'claim', weight: 1.6 },
  { term: 'prize', weight: 1.7 },
  { term: 'cash', weight: 1.5 },
  { term: 'offer', weight: 1.2 },
  { term: 'click', weight: 1.3 },
  { term: 'reply', weight: 1.0 },
  { term: 'voucher', weight: 1.4 },
  { term: 'reward', weight: 1.4 },
]

function analyzeSms(text) {
  const lower = text.toLowerCase()
  const matched = spamSignals.filter(({ term }) => new RegExp(`\\b${term}\\b`, 'i').test(lower))
  const hasDigitsCode = /\b\d{4,6}\b/.test(text)
  const exclamations = (text.match(/!/g) || []).length
  const rawScore =
    matched.reduce((sum, item) => sum + item.weight, 0) +
    (hasDigitsCode ? 0.6 : 0) +
    Math.min(1.2, exclamations * 0.4)

  const probability = Math.min(98, Math.max(4, Math.round((1 / (1 + Math.exp(-(rawScore - 1.5)))) * 100)))
  const label = probability >= 55 ? 'SPAM' : 'HAM'
  return {
    label,
    probability,
    matched: matched.map((m) => m.term),
    hasDigitsCode,
    exclamations,
  }
}

export default function ProjectsDesk({ highlightTech, onClearHighlight }) {
  const [category, setCategory] = useState('All')
  const [expandedId, setExpandedId] = useState('devact')
  const [smsText, setSmsText] = useState(sampleMessages[0])

  const filtered = useMemo(() => {
    return projects.filter((project) => {
      const catMatch = category === 'All' || project.category === category
      const techMatch = !highlightTech || project.stack.some(
        (tech) => tech.toLowerCase() === highlightTech.toLowerCase(),
      )
      return catMatch && techMatch
    })
  }, [category, highlightTech])

  const smsResult = useMemo(() => analyzeSms(smsText), [smsText])

  return (
    <section className="sheet-section" aria-labelledby="projects-desk-title">
      <header className="section-masthead">
        <div className="section-kicker-bar">
          <span>Section B · Engineering &amp; Machine Learning</span>
          <span>5 Shipped Repositories</span>
        </div>
        <div className={styles.titleRow}>
          <h2 id="projects-desk-title" className="section-title">Projects Desk</h2>
          <div className={styles.filters} role="tablist" aria-label="Filter projects by domain">
            {categories.map((item) => {
              const count = item === 'All'
                ? projects.length
                : projects.filter((p) => p.category === item).length
              return (
                <button
                  key={item}
                  type="button"
                  role="tab"
                  aria-selected={category === item}
                  className={category === item ? styles.filterActive : styles.filterBtn}
                  onClick={() => setCategory(item)}
                >
                  {item} ({count})
                </button>
              )
            })}
          </div>
        </div>
      </header>

      {highlightTech && (
        <div className={styles.filterBanner} role="status">
          <span>
            Cross-reference active: showing projects built with <strong>{highlightTech}</strong>
          </span>
          <button type="button" onClick={onClearHighlight}>Clear filter</button>
        </div>
      )}

      <div className={styles.columns}>
        <div className={styles.dispatchGrid}>
          {filtered.map((project) => {
            const isOpen = expandedId === project.id
            return (
              <article key={project.id} className={styles.card}>
                <div className={styles.cardTop}>
                  <span className={styles.kicker}>{project.kicker}</span>
                  <span className={styles.catBadge}>{project.category}</span>
                </div>
                <h3>{project.headline}</h3>
                <p className={styles.projectName}>{project.title}</p>
                <p className={styles.summary}>{project.description}</p>

                <ul className={styles.stackList} aria-label={`${project.title} technology stack`}>
                  {project.stack.map((tech) => (
                    <li
                      key={tech}
                      className={
                        highlightTech && tech.toLowerCase() === highlightTech.toLowerCase()
                          ? styles.stackHighlight
                          : undefined
                      }
                    >
                      {tech}
                    </li>
                  ))}
                </ul>

                <div className={styles.cardActions}>
                  <button
                    type="button"
                    className={styles.archToggle}
                    aria-expanded={isOpen}
                    onClick={() => setExpandedId(isOpen ? null : project.id)}
                  >
                    {isOpen ? 'Hide architecture −' : 'Architecture notes +'}
                  </button>
                  <a href={project.github} target="_blank" rel="noreferrer">
                    {project.github === personalInfo.github ? 'GitHub profile ↗' : 'Repository ↗'}
                  </a>
                </div>

                {isOpen && (
                  <p className={styles.archBox}>
                    <strong>Pipeline:</strong> {project.architecture}
                  </p>
                )}
              </article>
            )
          })}
        </div>

        <aside className={styles.lab} aria-label="Interactive SMS Spam Classifier preview">
          <div className={styles.labHeader}>
            <p className={styles.kicker}>Interactive Press Lab</p>
            <h3>Live SMS Classifier Desk</h3>
            <p className={styles.labNote}>
              Browser heuristic preview modeled on Parth’s Streamlit linear SVM project trained on the UCI SMS Spam Collection.
            </p>
          </div>

          <div className={styles.sampleRow}>
            <span>Samples:</span>
            {sampleMessages.map((msg, idx) => (
              <button
                key={idx}
                type="button"
                className={smsText === msg ? styles.sampleActive : styles.sampleBtn}
                onClick={() => setSmsText(msg)}
              >
                Dispatch #{idx + 1}
              </button>
            ))}
          </div>

          <label htmlFor="sms-lab-input" className={styles.labLabel}>Test an incoming SMS</label>
          <textarea
            id="sms-lab-input"
            className={styles.labInput}
            rows="3"
            value={smsText}
            onChange={(e) => setSmsText(e.target.value)}
            placeholder="Type any message to inspect spam signal tokens…"
          />

          <div className={styles.verdictBox} aria-live="polite">
            <div className={styles.verdictTop}>
              <span className={styles.verdictStamp} data-spam={smsResult.label === 'SPAM'}>
                {smsResult.label}
              </span>
              <span className={styles.verdictScore}>
                Spam likelihood: <strong>{smsResult.probability}%</strong>
              </span>
            </div>
            <div className={styles.meterTrack} aria-hidden="true">
              <div className={styles.meterFill} style={{ width: `${smsResult.probability}%` }} />
            </div>
            <p className={styles.signalInfo}>
              {smsResult.matched.length > 0
                ? `Flagged tokens: ${smsResult.matched.join(', ')}`
                : 'No high-weight promotional tokens detected.'}
              {smsResult.exclamations > 0 ? ` · ${smsResult.exclamations} exclamation(s)` : ''}
              {smsResult.hasDigitsCode ? ' · numeric shortcode' : ''}
            </p>
          </div>

          <a
            className={styles.labLink}
            href="https://github.com/parth2711/Spam-Email-Classification"
            target="_blank"
            rel="noreferrer"
          >
            Inspect full scikit-learn &amp; Streamlit repo ↗
          </a>
        </aside>
      </div>
    </section>
  )
}


import { useState } from 'react'
import { personalInfo, projects } from '../data/portfolio'
import styles from './Projects.module.css'

// Committer dates on DevAct's main branch during March 2026.
const marchCommits = { 8: 45, 21: 8, 22: 21, 29: 9, 30: 8, 31: 2 }

function CommitFigure() {
  const [selectedDay, setSelectedDay] = useState(8)
  const selectedCount = marchCommits[selectedDay] || 0

  return (
    <figure className={styles.figure}>
      <div className={styles.figureHeader}>
        <figcaption>DevAct commits · March 2026</figcaption>
        <span className={styles.telemetryReadout} aria-live="polite">
          March {selectedDay}: <strong>{selectedCount} {selectedCount === 1 ? 'commit' : 'commits'}</strong>
        </span>
      </div>
      <div className={styles.chart} role="group" aria-label="93 commits in March 2026. Select a day to inspect commit count.">
        {Array.from({ length: 31 }, (_, index) => {
          const day = index + 1
          const count = marchCommits[day] || 0
          const active = selectedDay === day
          return (
            <button
              key={day}
              type="button"
              className={`${styles.barBtn} ${active ? styles.barActive : ''}`}
              onMouseEnter={() => setSelectedDay(day)}
              onFocus={() => setSelectedDay(day)}
              onClick={() => setSelectedDay(day)}
              aria-label={`March ${day}: ${count} commits`}
              aria-pressed={active}
            >
              <span
                className={styles.barFill}
                style={{ height: count ? `${Math.max(10, (count / 45) * 100)}%` : '3px' }}
                data-empty={count === 0}
              />
            </button>
          )
        })}
      </div>
      <div className={styles.axis}>
        <span>1 March</span>
        <span>Total: 93 commits · Hover or tap bars</span>
        <span>31 March</span>
      </div>
      <a href="https://github.com/parth2711/devact/commits/main/?since=2026-03-01&until=2026-04-01" target="_blank" rel="noreferrer">
        Source: DevAct commit history ↗
      </a>
    </figure>
  )
}

export default function Projects({ onNavigate }) {
  const lead = projects.find((p) => p.id === 'devact') || projects[0]
  const hydro = projects.find((p) => p.id === 'hydromind') || projects[1]
  const secondary = projects.filter((p) => p.id !== lead.id && p.id !== hydro.id)

  return (
    <div className={styles.broadsheet}>
      <article className={styles.lead}>
        <p className={styles.kicker}>{lead.kicker}</p>
        <h2>{lead.headline}</h2>
        <p className={styles.deck}>
          Unifying GitHub contribution streams and competitive programming standings into a single editorial-linked practice loop.
        </p>

        <div className={styles.leadBody}>
          <p className={styles.dropCap}>{lead.description}</p>
          <p>{lead.architecture}</p>
        </div>

        <blockquote className={styles.pullQuote}>
          “Every missed contest problem carries its own post-mortem — DevAct connects the miss directly to its editorial.”
        </blockquote>

        <div className={styles.source}>
          <span>Stack: {lead.stack.join(' · ')}</span>
          <a href={lead.github} target="_blank" rel="noreferrer">View repository ↗</a>
        </div>

        <CommitFigure />
      </article>

      <section className={styles.centerColumn} aria-label="Featured dispatches and project briefs">
        <article className={styles.featureStory}>
          <p className={styles.kicker}>{hydro.kicker}</p>
          <h3>{hydro.headline}</h3>
          <p>{hydro.description}</p>
          <p className={styles.mutedNote}>{hydro.architecture}</p>
          <div className={styles.metaRow}>
            <span>{hydro.stack.join(' · ')}</span>
            <a href={hydro.github} target="_blank" rel="noreferrer">View repository ↗</a>
          </div>
        </article>

        <div className={styles.briefsHead}>
          <span className={styles.kicker}>Wire Briefs</span>
          <button type="button" className={styles.inlineAction} onClick={() => onNavigate(1)}>
            Open Full Projects Desk →
          </button>
        </div>

        <div className={styles.briefList}>
          {secondary.map((project) => (
            <article key={project.id} className={styles.brief}>
              <div className={styles.briefTop}>
                <h4>{project.title}</h4>
                <span>{project.stack.slice(0, 3).join(' · ')}</span>
              </div>
              <p>{project.description}</p>
              <a href={project.github} target="_blank" rel="noreferrer" aria-label={`${project.title} on GitHub`}>
                {project.github === personalInfo.github ? 'GitHub profile ↗' : 'View repository ↗'}
              </a>
            </article>
          ))}
        </div>
      </section>

      <aside className={styles.rail} aria-label="Editor profile and issue index">
        <section className={styles.profile}>
          <div className={styles.monogramRow}>
            <span className={styles.monogram} aria-hidden="true">PJ</span>
            <div>
              <h2 className={styles.kicker}>About the Author</h2>
              <p className={styles.byline}>{personalInfo.university}</p>
            </div>
          </div>
          <p>
            I study computer science at VIT Bhopal (AI &amp; ML). I write developer tools in JavaScript and build classification models in Python.
          </p>
          <div className={styles.profileLinks}>
            <a href={personalInfo.github} target="_blank" rel="noreferrer">GitHub ↗</a>
            <a href={personalInfo.codeforces} target="_blank" rel="noreferrer">Codeforces ↗</a>
            <a href={personalInfo.leetcode} target="_blank" rel="noreferrer">LeetCode ↗</a>
          </div>
        </section>

        <section className={styles.indexBox} aria-label="Inside this issue">
          <h2 className={styles.kicker}>Inside This Edition</h2>
          <button type="button" className={styles.indexItem} onClick={() => onNavigate(1)}>
            <span className={styles.indexPage}>P. 02</span>
            <div>
              <strong>Projects &amp; ML Lab</strong>
              <p>Filterable engineering archive plus an interactive live SMS Spam classifier preview.</p>
            </div>
          </button>
          <button type="button" className={styles.indexItem} onClick={() => onNavigate(2)}>
            <span className={styles.indexPage}>P. 03</span>
            <div>
              <strong>Dossier &amp; Daily Byte</strong>
              <p>Academic record, cross-referenced skill matrix, certifications, and margin quiz.</p>
            </div>
          </button>
          <button type="button" className={styles.indexItem} onClick={() => onNavigate(3)}>
            <span className={styles.indexPage}>P. 04</span>
            <div>
              <strong>Dispatch &amp; Classifieds</strong>
              <p>Send a telegram message, copy email, or start a live shared-reading session.</p>
            </div>
          </button>
        </section>
      </aside>
    </div>
  )
}

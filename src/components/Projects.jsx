import { useEffect, useState } from 'react'
import { personalInfo, projects } from '../data/portfolio'
import DecryptedText from './ui/DecryptedText'
import styles from './Projects.module.css'

const devactStages = [
  {
    id: 'sync',
    label: '01 Sync Feeds',
    title: 'GitHub & Contest Aggregation',
    detail: 'Pulls GitHub contribution activity alongside competitive programming contest standings into a single Express API backed by MongoDB.',
  },
  {
    id: 'triage',
    label: '02 Missed Queue',
    title: 'Automated Weakness Triage',
    detail: 'Isolates unsolved or skipped contest problems from recent rounds and queues them into an actionable practice checklist.',
  },
  {
    id: 'editorial',
    label: '03 Editorial Link',
    title: 'Direct Post-Mortem Loop',
    detail: 'Pairs every queued problem directly with its official editorial so upsolving happens immediately without tab-hunting.',
  },
]

function DevActExplorer() {
  const [stageIdx, setStageIdx] = useState(0)
  const [recentCommits, setRecentCommits] = useState(null)

  useEffect(() => {
    let cancelled = false
    fetch('https://api.github.com/repos/parth2711/devact/commits?per_page=4')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data) && data.length > 0) {
          setRecentCommits(
            data.slice(0, 4).map((item) => ({
              sha: item.sha?.slice(0, 7) || '',
              msg: (item.commit?.message || '').split('\n')[0],
              date: item.commit?.author?.date?.slice(0, 10) || '',
            })),
          )
        }
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [])

  const active = devactStages[stageIdx]

  return (
    <figure className={styles.figure}>
      <div className={styles.figureHeader}>
        <figcaption>How DevAct Works</figcaption>
        <span className={styles.telemetryReadout}>Interactive Pipeline</span>
      </div>

      <div className={styles.stageTabs} role="tablist" aria-label="DevAct pipeline stages">
        {devactStages.map((stage, idx) => (
          <button
            key={stage.id}
            type="button"
            role="tab"
            aria-selected={stageIdx === idx}
            className={stageIdx === idx ? styles.stageTabActive : styles.stageTab}
            onClick={() => setStageIdx(idx)}
          >
            {stage.label}
          </button>
        ))}
      </div>

      <div className={styles.stagePanel} role="tabpanel">
        <h4>{active.title}</h4>
        <p>{active.detail}</p>
      </div>

      {recentCommits && (
        <ul className={styles.liveCommits} aria-label="Latest DevAct commits from GitHub">
          {recentCommits.map((c) => (
            <li key={c.sha}>
              <code>{c.sha}</code>
              <span>{c.msg}</span>
              <time>{c.date}</time>
            </li>
          ))}
        </ul>
      )}

      <a href="https://github.com/parth2711/devact" target="_blank" rel="noreferrer">
        Source: DevAct repository
      </a>
    </figure>
  )
}

export default function Projects({ onNavigate, onUnlock }) {
  const [rawNote, setRawNote] = useState(false)
  const lead = projects.find((p) => p.id === 'devact') || projects[0]
  const hydro = projects.find((p) => p.id === 'hydromind') || projects[1]
  const secondary = projects.filter((p) => p.id !== lead.id && p.id !== hydro.id)

  return (
    <div className={styles.broadsheet}>
      <article className={styles.lead}>
        <p className={styles.sectionLabel}>{lead.title}</p>
        <h2>{lead.headline}</h2>
        <p className={styles.deck}>
          Unifying GitHub contribution streams and competitive programming standings into a single editorial-linked practice loop.
        </p>

        <div className={styles.leadBody}>
          <p className={styles.dropCap}>{lead.description}</p>
          <p>{lead.architecture}</p>
        </div>

        <button
          type="button"
          className={styles.pullQuoteBtn}
          aria-pressed={rawNote}
          onClick={() => {
            const next = !rawNote
            setRawNote(next)
            if (next) onUnlock?.('devnote', 'EDITOR’S MARGIN', 'Uncovered the candid behind-the-scenes note.')
          }}
        >
          <span>
            {rawNote
              ? '“Honest reason: I got tired of bombing Div. 2 C, closing the tab, and forgetting to read the editorial.”'
              : '“Every missed contest problem carries its own post-mortem — DevAct connects the miss directly to its editorial.”'}
          </span>
          <small>{rawNote ? 'Switch back to print edition quote' : 'Click for the candid note'}</small>
        </button>

        <div className={styles.source}>
          <span>Stack: {lead.stack.join(', ')}</span>
          <a href={lead.github} target="_blank" rel="noreferrer">View repository</a>
        </div>

        <DevActExplorer />
      </article>

      <section className={styles.centerColumn} aria-label="Featured dispatches and project briefs">
        <article className={styles.featureStory}>
          <p className={styles.sectionLabel}>{hydro.title}</p>
          <h3>{hydro.headline}</h3>
          <p>{hydro.description}</p>
          <p className={styles.mutedNote}>{hydro.architecture}</p>
          <div className={styles.metaRow}>
            <span>{hydro.stack.join(', ')}</span>
            <a href={hydro.github} target="_blank" rel="noreferrer">View repository</a>
          </div>
        </article>

        <div className={styles.briefsHead}>
          <span className={styles.sectionLabel}>More Projects</span>
          <button type="button" className={styles.inlineAction} onClick={() => onNavigate(1)}>
            Open Projects Desk
          </button>
        </div>

        <div className={styles.briefList}>
          {secondary.map((project) => (
            <article key={project.id} className={styles.brief}>
              <div className={styles.briefTop}>
                <h4>{project.title}</h4>
                <span>{project.stack.slice(0, 3).join(', ')}</span>
              </div>
              <p>{project.description}</p>
              <a href={project.github} target="_blank" rel="noreferrer" aria-label={`${project.title} on GitHub`}>
                {project.github === personalInfo.github ? 'GitHub profile' : 'View repository'}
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
              <h2 className={styles.sectionLabel}>About the Author</h2>
              <p className={styles.byline}>{personalInfo.university}</p>
            </div>
          </div>
          <p>
            I study computer science at VIT Bhopal (AI and ML). I write developer tools in JavaScript and build classification models in Python.
          </p>
          <div className={styles.profileLinks}>
            <a href={personalInfo.github} target="_blank" rel="noreferrer">GitHub</a>
            <a href={personalInfo.codeforces} target="_blank" rel="noreferrer">Codeforces</a>
            <a href={personalInfo.leetcode} target="_blank" rel="noreferrer">LeetCode</a>
          </div>
        </section>

        <section className={styles.indexBox} aria-label="Inside this issue">
          <h2 className={styles.sectionLabel}>Inside This Edition</h2>
          <button type="button" className={styles.indexRow} onClick={() => onNavigate(1)}>
            <strong><DecryptedText text="Projects Desk" /></strong>
            <p>Filterable engineering archive and interactive SMS classifier preview.</p>
          </button>
          <button type="button" className={styles.indexRow} onClick={() => onNavigate(2)}>
            <strong><DecryptedText text="Dossier & Skills" /></strong>
            <p>Academic record, cross-referenced skill matrix, certifications, and CS challenge wire.</p>
          </button>
          <button type="button" className={styles.indexRow} onClick={() => onNavigate(3)}>
            <strong><DecryptedText text="Dispatch & Contact" /></strong>
            <p>Send a message, copy email, or start a shared reading session.</p>
          </button>
        </section>
      </aside>
    </div>
  )
}

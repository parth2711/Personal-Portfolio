import { personalInfo, projects } from '../data/portfolio'
import styles from './Projects.module.css'

// Committer dates on DevAct's main branch during March 2026.
const marchCommits = { 8: 45, 21: 8, 22: 21, 29: 9, 30: 8, 31: 2 }

function CommitFigure() {
  return (
    <figure className={styles.figure}>
      <figcaption>DevAct commits in March 2026</figcaption>
      <div className={styles.chart} role="img" aria-label="93 commits in March. The busiest day was March 8 with 45 commits.">
        {Array.from({ length: 31 }, (_, index) => {
          const count = marchCommits[index + 1] || 0
          return <span key={index} style={{ height: (count / 45 * 100) + '%' }} />
        })}
      </div>
      <div className={styles.axis}><span>1 March</span><span>31 March</span></div>
      <a href="https://github.com/parth2711/devact/commits/main/?since=2026-03-01&until=2026-04-01" target="_blank" rel="noreferrer">Source: DevAct commit history</a>
    </figure>
  )
}

function Brief({ project }) {
  return (
    <article className={styles.brief}>
      <h3>{project.title}</h3>
      <p>{project.description}</p>
      <a href={project.github} target="_blank" rel="noreferrer" aria-label={project.title + ' on GitHub'}>
        {project.github === personalInfo.github ? 'GitHub profile' : 'View repository'}
      </a>
    </article>
  )
}

export default function Projects() {
  const [lead, ...briefs] = projects.filter((project) => project.featured)
  const others = projects.filter((project) => !project.featured)
  return (
    <div className={styles.columns}>
      <article className={styles.lead}>
        <p className={styles.kicker}>{lead.title} / Developer tools</p>
        <h2>A second look at missed contest problems</h2>
        <p className={styles.story}>{lead.description}</p>
        <div className={styles.source}><span>{lead.stack.join(', ')}</span><a href={lead.github} target="_blank" rel="noreferrer">View repository</a></div>
        <CommitFigure />
      </article>
      <aside className={styles.rail} aria-label="Profile and other projects">
        <section className={styles.profile}>
          <h2 className={styles.kicker}>About the author</h2>
          <p>I study computer science at VIT Bhopal. I write developer tools in JavaScript and build classification models in Python.</p>
        </section>
        <h2 className={styles.kicker}>More projects</h2>
        {briefs.map((project) => <Brief key={project.title} project={project} />)}
        <details className={styles.more}>
          <summary>Project archive ({others.length})</summary>
          {others.map((project) => <Brief key={project.title} project={project} />)}
        </details>
      </aside>
    </div>
  )
}

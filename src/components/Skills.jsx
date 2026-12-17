import { useState } from 'react'
import { projects, skillGroups } from '../data/portfolio'
import styles from './Skills.module.css'

export default function Skills({ onInspectTech }) {
  const [selectedToken, setSelectedToken] = useState('React')

  const matchingProjects = projects.filter((project) =>
    project.stack.some((item) => item.toLowerCase() === selectedToken.toLowerCase()),
  )

  return (
    <section aria-labelledby="skills-title" className={styles.wrap}>
      <h3 id="skills-title" className="subheading">Capabilities Index</h3>
      <p className={styles.hint}>Select any token to cross-reference projects.</p>

      <dl className={styles.list}>
        {skillGroups.map((group) => (
          <div key={group.name} className={styles.group}>
            <dt>{group.name}</dt>
            <dd>{group.detail}</dd>
            <div className={styles.tokenRow}>
              {group.tokens.map((token) => (
                <button
                  key={token}
                  type="button"
                  className={selectedToken === token ? styles.tokenActive : styles.tokenBtn}
                  onClick={() => setSelectedToken(token)}
                  aria-pressed={selectedToken === token}
                >
                  {token}
                </button>
              ))}
            </div>
          </div>
        ))}
      </dl>

      <div className={styles.crossRef} aria-live="polite">
        <span className={styles.crossLabel}>Cross-reference · {selectedToken}</span>
        {matchingProjects.length > 0 ? (
          <div className={styles.crossBody}>
            <p>
              Featured in <strong>{matchingProjects.map((p) => p.title).join(', ')}</strong>.
            </p>
            {onInspectTech && (
              <button
                type="button"
                className={styles.jumpBtn}
                onClick={() => onInspectTech(selectedToken)}
              >
                Inspect in Projects Desk →
              </button>
            )}
          </div>
        ) : (
          <p className={styles.crossEmpty}>
            Core foundation across coursework, algorithmic rounds, and systems practice.
          </p>
        )}
      </div>
    </section>
  )
}

import { useEffect, useState } from 'react'
import styles from './Navbar.module.css'

export default function Navbar({ currentPage, onNavigate, sections }) {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark')
  const [paused, setPaused] = useState(() => document.documentElement.dataset.ambient === 'paused')

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    try { localStorage.setItem('theme', dark ? 'dark' : 'light') } catch { /* Keep the theme for this visit. */ }
  }, [dark])

  function toggleMotion() {
    const next = paused ? 'moving' : 'paused'
    document.documentElement.dataset.ambient = next
    setPaused(!paused)
    try { localStorage.setItem('ambient', next) } catch { /* Keep the setting for this visit. */ }
  }

  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <button className={styles.brand} type="button" onClick={() => onNavigate(0)} aria-label="Front page" title="Front page">
          <span aria-hidden="true" />
        </button>
        <nav aria-label="Portfolio sections" className={styles.nav}>
          {sections.map((label, index) => (
            <button key={label} type="button" aria-current={index === currentPage ? 'page' : undefined} onClick={() => onNavigate(index)}>
              {label}
            </button>
          ))}
        </nav>
        <div className={styles.preferences}>
        <button type="button" className={styles.motion} onClick={toggleMotion}
          aria-label={paused ? 'Resume background motion' : 'Pause background motion'}
          title={paused ? 'Resume background motion' : 'Pause background motion'}>
          <span data-paused={paused} aria-hidden="true" />
        </button>
        <button type="button" className={styles.theme} onClick={() => setDark(!dark)} aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}>
          <span aria-hidden="true" />
        </button>
        </div>
      </div>
    </header>
  )
}

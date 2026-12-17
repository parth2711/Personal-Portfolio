import { useEffect, useState } from 'react'
import { isSoundMuted, setSoundMuted } from '../audio/paperSound'
import styles from './Navbar.module.css'

export default function Navbar({ currentPage, onNavigate, sections }) {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark')
  const [paused, setPaused] = useState(() => document.documentElement.dataset.ambient === 'paused')
  const [muted, setMuted] = useState(() => isSoundMuted())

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

  function toggleSound() {
    const next = !muted
    setMuted(next)
    setSoundMuted(next)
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
              <span className={styles.secIndex}>0{index + 1}</span>
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className={styles.preferences}>
          <button
            type="button"
            className={styles.sound}
            onClick={toggleSound}
            aria-label={muted ? 'Enable paper sound' : 'Mute paper sound'}
            title={muted ? 'Enable paper flip sound' : 'Mute paper flip sound'}
            aria-pressed={!muted}
          >
            <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M3 8v4h3.5L11 15.5v-11L6.5 8H3z" />
              {muted ? (
                <path d="M14 7.5l4 5m0-5l-4 5" />
              ) : (
                <>
                  <path d="M14 7.5a3.5 3.5 0 0 1 0 5" />
                  <path d="M16.2 5.2a6.5 6.5 0 0 1 0 9.6" />
                </>
              )}
            </svg>
          </button>

          <button
            type="button"
            className={styles.motion}
            onClick={toggleMotion}
            aria-label={paused ? 'Resume background motion' : 'Pause background motion'}
            title={paused ? 'Resume ambient daylight' : 'Pause ambient daylight'}
          >
            <span data-paused={paused} aria-hidden="true" />
          </button>

          <button
            type="button"
            className={styles.theme}
            onClick={() => setDark(!dark)}
            aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={dark ? 'Morning Paper (Light)' : 'Night Press (Dark)'}
          >
            <span aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  )
}

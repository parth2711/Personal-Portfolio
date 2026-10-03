import { useState, useEffect } from 'react'
import { personalInfo } from '../data/portfolio'
import styles from './Navbar.module.css'

const NAV = ['About','Skills','Projects','Certifications','Contact']
const SECTION_MAP = {
  'About': 1,
  'Skills': 2,
  'Projects': 3,
  'Certifications': 4,
  'Contact': 5,
}

export default function Navbar({ currentPage, onNavigate, sections }) {
  const [open, setOpen] = useState(false)
  const [dark, setDark] = useState(() => {
    return localStorage.getItem('theme') === 'dark'
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  const go = label => {
    const pageIdx = SECTION_MAP[label]
    if (pageIdx !== undefined && onNavigate) {
      onNavigate(pageIdx)
    }
    setOpen(false)
  }

  return (
    <nav className={styles.nav}>

      {/* Main nav row */}
      <div className={styles.main}>
        <div
          className={styles.logo}
          onClick={() => onNavigate && onNavigate(0)}
        >
          Parth Jangir
        </div>

        <ul className={`${styles.links} ${open ? styles.open : ''}`}>
          {NAV.map(l => (
            <li key={l}>
              <button
                className={`${styles.link} ${SECTION_MAP[l] === currentPage ? styles.linkActive : ''}`}
                onClick={() => go(l)}
              >
                {l}
              </button>
            </li>
          ))}
        </ul>

        <a href={personalInfo.resumeUrl} download className={styles.resume}>
          Resume ↓
        </a>

        <button
          className={styles.themeToggle}
          onClick={() => setDark(d => !d)}
          aria-label="Toggle dark mode"
          title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {dark ? '☀' : '☾'}
        </button>

        <button
          className={`${styles.burger} ${open ? styles.burgerOpen : ''}`}
          onClick={() => setOpen(o => !o)}
        >
          <span/><span/><span/>
        </button>
      </div>
    </nav>
  )
}

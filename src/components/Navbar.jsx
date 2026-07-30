import { useState, useEffect } from 'react'
import { personalInfo } from '../data/portfolio'
import styles from './Navbar.module.css'

const NAV = ['About','Skills','Projects','Certifications','Contact']

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [dark, setDark] = useState(() => {
    return localStorage.getItem('theme') === 'dark'
  })

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 80)
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  const go = id => {
    document.getElementById(id.toLowerCase())?.scrollIntoView({ behavior: 'smooth' })
    setOpen(false)
  }

  return (
    <nav className={`${styles.nav} ${scrolled ? styles.scrolled : ''}`}>

      {/* Main nav row */}
      <div className={styles.main}>
        <div
          className={styles.logo}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          Parth Jangir
        </div>

        <ul className={`${styles.links} ${open ? styles.open : ''}`}>
          {NAV.map(l => (
            <li key={l}>
              <button className={styles.link} onClick={() => go(l)}>{l}</button>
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

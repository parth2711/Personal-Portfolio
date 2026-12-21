import { useEffect, useMemo, useRef, useState } from 'react'
import emailjs from '@emailjs/browser'
import {
  certifications,
  education,
  personalInfo,
  profiles,
  projects,
  skillGroups,
} from '../data/portfolio'
import { playSwitchClickSound } from '../audio/paperSound'
import ClickSpark from './ui/ClickSpark'
import DecryptedText from './ui/DecryptedText'
import DotGrid, { BG_MODES } from './ui/DotGrid'
import GlareHover from './ui/GlareHover'
import Magnet from './ui/Magnet'
import NightIcon from './ui/NightIcon'
import PillNav from './ui/PillNav'
import RotatingText from './ui/RotatingText'
import SplitText from './ui/SplitText'
import TiltedCard from './ui/TiltedCard'
import { BombIcon } from './BombBlast'
import styles from './NightPortfolio.module.css'

const categories = ['All', 'Web Systems', 'AI & Vision', 'ML Prototypes']
const quickCommands = ['neofetch', 'ls', 'cat about.txt', 'lights', 'theme stars', 'play', 'clear']
const rotatingDisciplines = [
  'Developer Tooling',
  'Computer Vision',
  'Transformer Models',
  'Full-Stack Systems',
]

const navSections = [
  { id: 'night-hero', label: 'Overview' },
  { id: 'night-terminal', label: 'Terminal' },
  { id: 'night-projects', label: 'Projects' },
  { id: 'night-arsenal', label: 'Arsenal' },
  { id: 'night-contact', label: 'Contact' },
]

const virtualFiles = {
  'about.txt': [
    `${personalInfo.name} — ${personalInfo.role}`,
    `University: ${personalInfo.university} (2024 to 2028)`,
    `Location: ${personalInfo.location}`,
    'Interests: Football, table tennis, and Codeforces rounds.',
  ],
  'projects.json': projects.map((p) => `${p.title} [${p.category}] -> ${p.stack.join(', ')}`),
  'skills.md': skillGroups.map((g) => `# ${g.name}: ${g.detail}`),
  'secret.log': [
    'Night Owl protocol verified.',
    'Try Ctrl+K anywhere or triple-click the Newspaper masthead.',
  ],
  'resume.pdf': [`Document path: ${personalInfo.resumeUrl} (run "open resume" to view).`],
}

const allCommands = [
  'help', 'ls', 'cat', 'neofetch', 'grep', 'open', 'theme', 'lights', 'whoami', 'date', 'play', 'gazette', 'clear',
]

function formatIST() {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(new Date())
}

function MovingTargetShooter({ onHighScore }) {
  const arenaRef = useRef(null)
  const targetElsRef = useRef([])
  const targetsStateRef = useRef([])
  const endTimeRef = useRef(0)
  const scoreRef = useRef(0)
  const onHighScoreRef = useRef(onHighScore)
  onHighScoreRef.current = onHighScore

  const [active, setActive] = useState(false)
  const [speedMode, setSpeedMode] = useState('normal')
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(0)
  const [shots, setShots] = useState(0)
  const [timeLeft, setTimeLeft] = useState(12.0)
  const [hits, setHits] = useState([])

  // Fixed 12-second timer completely independent of score
  useEffect(() => {
    if (!active) return
    endTimeRef.current = performance.now() + 12000
    setTimeLeft(12.0)

    const timerId = setInterval(() => {
      const remaining = Math.max(0, (endTimeRef.current - performance.now()) / 1000)
      setTimeLeft(Number(remaining.toFixed(1)))
      if (remaining <= 0) {
        clearInterval(timerId)
        setActive(false)
        const finalScore = scoreRef.current
        setBest((prev) => Math.max(prev, finalScore))
        if (finalScore >= 10) onHighScoreRef.current?.()
      }
    }, 80)

    return () => clearInterval(timerId)
  }, [active])

  // Pure DOM-transform requestAnimationFrame loop (zero React re-renders per frame)
  useEffect(() => {
    if (!active) return
    const arena = arenaRef.current
    if (!arena) return

    const size = 44
    const maxW = Math.max(120, arena.clientWidth - size)
    const maxH = Math.max(120, arena.clientHeight - size)
    const baseSpeed = speedMode === 'fast' ? 175 : 105

    targetsStateRef.current = Array.from({ length: 3 }, () => {
      const angle = Math.random() * Math.PI * 2
      const speed = baseSpeed * (0.82 + Math.random() * 0.36)
      return {
        x: 16 + Math.random() * (maxW - 32),
        y: 16 + Math.random() * (maxH - 32),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
      }
    })

    let frameId = null
    let last = performance.now()

    function step(now) {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const curW = Math.max(120, arena.clientWidth - size)
      const curH = Math.max(120, arena.clientHeight - size)

      targetsStateRef.current.forEach((t, idx) => {
        t.x += t.vx * dt
        t.y += t.vy * dt
        if (t.x <= 8) {
          t.x = 8
          t.vx = Math.abs(t.vx)
        } else if (t.x >= curW - 8) {
          t.x = curW - 8
          t.vx = -Math.abs(t.vx)
        }
        if (t.y <= 8) {
          t.y = 8
          t.vy = Math.abs(t.vy)
        } else if (t.y >= curH - 8) {
          t.y = curH - 8
          t.vy = -Math.abs(t.vy)
        }

        const el = targetElsRef.current[idx]
        if (el) {
          el.style.transform = `translate3d(${t.x.toFixed(1)}px, ${t.y.toFixed(1)}px, 0)`
        }
      })

      frameId = requestAnimationFrame(step)
    }

    frameId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frameId)
  }, [active, speedMode])

  function startGame() {
    scoreRef.current = 0
    setScore(0)
    setShots(0)
    setActive(true)
  }

  function shootTarget(idx, event) {
    event.stopPropagation()
    if (!active) return
    scoreRef.current += 1
    setScore(scoreRef.current)
    setShots((s) => s + 1)

    const arena = arenaRef.current
    if (arena) {
      const rect = arena.getBoundingClientRect()
      const hitId = `${Date.now()}-${Math.random()}`
      setHits((prev) => [
        ...prev.slice(-4),
        { id: hitId, x: event.clientX - rect.left, y: event.clientY - rect.top },
      ])
      setTimeout(() => {
        setHits((prev) => prev.filter((h) => h.id !== hitId))
      }, 300)

      const maxW = Math.max(120, arena.clientWidth - 44)
      const maxH = Math.max(120, arena.clientHeight - 44)
      const baseSpeed = speedMode === 'fast' ? 175 : 105
      const angle = Math.random() * Math.PI * 2
      const speed = baseSpeed * (0.85 + Math.random() * 0.32)
      const t = targetsStateRef.current[idx]
      if (t) {
        t.x = 16 + Math.random() * (maxW - 32)
        t.y = 16 + Math.random() * (maxH - 32)
        t.vx = Math.cos(angle) * speed
        t.vy = Math.sin(angle) * speed
      }
    }
  }

  const accuracy = shots > 0 ? Math.round((score / shots) * 100) : 100

  return (
    <div className={styles.arcadeBox}>
      <div className={styles.arcadeHead}>
        <div className={styles.arcadeTitleGroup}>
          <span>Moving Target Range (12s)</span>
          <div className={styles.speedToggle}>
            <button
              type="button"
              className={speedMode === 'normal' ? styles.speedActive : styles.speedBtn}
              onClick={() => setSpeedMode('normal')}
              disabled={active}
            >
              Normal
            </button>
            <button
              type="button"
              className={speedMode === 'fast' ? styles.speedActive : styles.speedBtn}
              onClick={() => setSpeedMode('fast')}
              disabled={active}
            >
              Fast
            </button>
          </div>
        </div>
        <div className={styles.arcadeStats}>
          <span>Score: {score}</span>
          <span>Accuracy: {accuracy}%</span>
          <span>Best: {best}</span>
          <span>{timeLeft.toFixed(1)}s</span>
        </div>
      </div>

      <div
        ref={arenaRef}
        className={`${styles.arena} ${styles.gunCursor}`}
        onClick={() => {
          if (active) setShots((s) => s + 1)
        }}
      >
        {hits.map((h) => (
          <span
            key={h.id}
            className={styles.hitFlash}
            style={{ left: `${h.x}px`, top: `${h.y}px` }}
            aria-hidden="true"
          />
        ))}

        {active ? (
          [0, 1, 2].map((idx) => (
            <button
              key={idx}
              ref={(el) => { targetElsRef.current[idx] = el }}
              type="button"
              className={styles.movingTarget}
              onClick={(e) => shootTarget(idx, e)}
              aria-label="Shoot moving target"
            >
              <span className={styles.targetCore} aria-hidden="true" />
            </button>
          ))
        ) : (
          <div className={styles.arenaIdle}>
            <p>
              {shots > 0
                ? `Time up — ${score} hits in 12 seconds (${accuracy}% accuracy).`
                : 'Aim and shoot as many moving targets as possible in 12 seconds.'}
            </p>
            <button type="button" className={styles.primaryBtn} onClick={startGame}>
              {shots > 0 ? 'Play Again' : 'Start 12s Drill'}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default function NightPortfolio({
  onExitNightMode,
  onOpenPalette,
  onUnlock,
  unlockedCount,
  totalSecrets,
  externalSection,
  onClearExternalSection,
  externalTech,
  onClearExternalTech,
  onDetonate,
}) {
  const rootRef = useRef(null)
  const termEndRef = useRef(null)
  const flashlightRef = useRef(null)
  const flashlightFrameRef = useRef(null)
  const scrollLockRef = useRef(0)

  const initialBeamRef = useRef({ x: '50vw', y: '50vh' })
  const [activeNav, setActiveNav] = useState('night-hero')
  const [bgMode, setBgMode] = useState('dots')
  const [lightsOff, setLightsOff] = useState(false)
  const [istTime, setIstTime] = useState(formatIST)
  const [category, setCategory] = useState('All')
  const [selectedTech, setSelectedTech] = useState(null)
  const [termTab, setTermTab] = useState('shell')
  const [termInput, setTermInput] = useState('')
  const [history, setHistory] = useState([])
  const [historyIdx, setHistoryIdx] = useState(-1)
  const [termLines, setTermLines] = useState([
    { type: 'sys', text: 'NIGHT EDITION SHELL — type "help", "neofetch", "ls", or press Tab to autocomplete' },
  ])
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [formStatus, setFormStatus] = useState('idle')

  useEffect(() => {
    const id = setInterval(() => setIstTime(formatIST()), 1000)
    return () => clearInterval(id)
  }, [])

  // 60fps pointer tracking for flashlight beam when lights are off
  useEffect(() => {
    if (!lightsOff) return
    const overlay = flashlightRef.current
    if (!overlay) return
    overlay.style.setProperty('--fx', initialBeamRef.current.x)
    overlay.style.setProperty('--fy', initialBeamRef.current.y)

    function moveBeam(clientX, clientY) {
      cancelAnimationFrame(flashlightFrameRef.current)
      flashlightFrameRef.current = requestAnimationFrame(() => {
        overlay.style.setProperty('--fx', `${clientX}px`)
        overlay.style.setProperty('--fy', `${clientY}px`)
      })
    }

    function onPointerMove(e) {
      moveBeam(e.clientX, e.clientY)
    }

    function onTouchMove(e) {
      if (e.touches[0]) moveBeam(e.touches[0].clientX, e.touches[0].clientY)
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('touchmove', onTouchMove, { passive: true })
    return () => {
      cancelAnimationFrame(flashlightFrameRef.current)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('touchmove', onTouchMove)
    }
  }, [lightsOff])

  useEffect(() => {
    termEndRef.current?.scrollIntoView({ block: 'nearest' })
  }, [termLines])

  function scrollToSection(id) {
    setActiveNav(id)
    scrollLockRef.current = performance.now() + 650
    rootRef.current?.querySelector(`#${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // Handle commands triggered from Ctrl+K
  useEffect(() => {
    if (!externalSection?.id) return
    scrollToSection(externalSection.id)
    onClearExternalSection?.()
  }, [externalSection, onClearExternalSection])

  useEffect(() => {
    if (!externalTech) return
    setCategory('All')
    setSelectedTech(externalTech)
    onClearExternalTech?.()
  }, [externalTech, onClearExternalTech])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (performance.now() < scrollLockRef.current) return
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveNav(entry.target.id)
        }
      },
      { root, rootMargin: '-32% 0px -56% 0px', threshold: 0 },
    )
    navSections.forEach(({ id }) => {
      const el = root.querySelector(`#${id}`)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [])

  function runTerminalCommand(raw) {
    const trimmed = raw.trim()
    if (!trimmed) return
    setHistory((prev) => [trimmed, ...prev.slice(0, 29)])
    setHistoryIdx(-1)

    const [cmdRaw, ...rest] = trimmed.split(/\s+/)
    const cmd = cmdRaw.toLowerCase()
    const arg = rest.join(' ')
    const append = (entries) => setTermLines((prev) => [...prev, { type: 'in', text: `parth@night:~$ ${trimmed}` }, ...entries])

    if (cmd === 'clear') {
      setTermLines([])
      return
    }
    if (cmd === 'help') {
      append([
        { type: 'out', text: 'ls | cat <file> | grep <term> | open <project|resume> | neofetch' },
        { type: 'out', text: 'theme <dots|waves|stars|grid|threads> | lights | whoami | date | play | gazette | clear' },
      ])
      return
    }
    if (cmd === 'ls') {
      append([{ type: 'accent', text: Object.keys(virtualFiles).join('   ') }])
      return
    }
    if (cmd === 'cat') {
      if (!arg) {
        append([{ type: 'err', text: 'Usage: cat <filename> (try: cat about.txt)' }])
        return
      }
      const key = Object.keys(virtualFiles).find((k) => k.toLowerCase() === arg.toLowerCase())
      if (!key) {
        append([{ type: 'err', text: `cat: ${arg}: No such file` }])
        return
      }
      if (key === 'secret.log') {
        onUnlock?.('nightowl', 'SHELL EXPLORER', 'Inspected secret.log inside the Night Edition shell.')
      }
      append(virtualFiles[key].map((line) => ({ type: 'out', text: line })))
      return
    }
    if (cmd === 'neofetch') {
      append([
        { type: 'sys', text: `${personalInfo.name} @ ${personalInfo.university}` },
        { type: 'out', text: 'Degree     B.Tech CSE (AI and ML), 2024 to 2028' },
        { type: 'out', text: 'Languages  Java, C++, Python, JavaScript, C' },
        { type: 'out', text: 'Frameworks React, Node.js, FastAPI, TensorFlow, scikit-learn' },
        { type: 'out', text: 'Practice   200+ solved across LeetCode and Codeforces' },
      ])
      return
    }
    if (cmd === 'grep') {
      if (!arg) {
        append([{ type: 'err', text: 'Usage: grep <keyword> (example: grep Python)' }])
        return
      }
      const q = arg.toLowerCase()
      const matches = [
        ...projects
          .filter((p) => `${p.title} ${p.description} ${p.stack.join(' ')}`.toLowerCase().includes(q))
          .map((p) => `[project] ${p.title}: ${p.stack.join(', ')}`),
        ...skillGroups
          .filter((g) => `${g.name} ${g.detail}`.toLowerCase().includes(q))
          .map((g) => `[skill] ${g.name}: ${g.detail}`),
        ...certifications
          .filter((c) => `${c.title} ${c.issuer} ${c.topics.join(' ')}`.toLowerCase().includes(q))
          .map((c) => `[cert] ${c.title} (${c.issuer})`),
      ]
      append(
        matches.length
          ? matches.map((text) => ({ type: 'accent', text }))
          : [{ type: 'out', text: `No matches found for "${arg}".` }],
      )
      return
    }
    if (cmd === 'open') {
      if (!arg) {
        append([{ type: 'err', text: 'Usage: open <project name | resume>' }])
        return
      }
      if (arg.toLowerCase() === 'resume') {
        window.open(personalInfo.resumeUrl, '_blank', 'noreferrer')
        append([{ type: 'accent', text: 'Opened résumé PDF.' }])
        return
      }
      const match = projects.find((p) => p.title.toLowerCase().includes(arg.toLowerCase()))
      if (!match) {
        append([{ type: 'err', text: `Project "${arg}" not found.` }])
        return
      }
      setSelectedTech(match.stack[0])
      scrollToSection('night-projects')
      append([{ type: 'accent', text: `${match.title}: ${match.architecture}` }])
      return
    }
    if (cmd === 'theme') {
      const validIds = BG_MODES.map((m) => m.id)
      if (validIds.includes(arg)) {
        setBgMode(arg)
        append([{ type: 'accent', text: `Canvas background switched to ${arg}.` }])
      } else {
        const curIdx = validIds.indexOf(bgMode)
        const next = validIds[(curIdx + 1) % validIds.length]
        setBgMode(next)
        append([{ type: 'accent', text: `Canvas background cycled to ${next}.` }])
      }
      return
    }
    if (cmd === 'lights') {
      const next = arg === 'on' ? false : arg === 'off' ? true : !lightsOff
      setLightsOff(next)
      append([{ type: 'accent', text: next ? 'Lights cut. Move your cursor to sweep the flashlight.' : 'Lights restored.' }])
      return
    }
    if (cmd === 'whoami') {
      append([{ type: 'out', text: `${personalInfo.name} (${personalInfo.email})` }])
      return
    }
    if (cmd === 'date') {
      append([{ type: 'out', text: `${new Date().toDateString()}, ${istTime} IST` }])
      return
    }
    if (cmd === 'play') {
      setTermTab('arcade')
      append([{ type: 'accent', text: 'Switched to 12s Moving Target Range.' }])
      return
    }
    if (cmd === 'gazette' || cmd === 'newspaper') {
      onExitNightMode()
      return
    }

    append([{ type: 'err', text: `Command not found: ${cmd}. Type "help".` }])
  }

  function handleTerminalKeyDown(event) {
    if (event.key === 'Tab') {
      event.preventDefault()
      const parts = termInput.split(/\s+/)
      if (parts.length <= 1) {
        const prefix = (parts[0] || '').toLowerCase()
        const match = allCommands.find((c) => c.startsWith(prefix))
        if (match) setTermInput(`${match} `)
      } else if (parts[0].toLowerCase() === 'cat') {
        const prefix = (parts[1] || '').toLowerCase()
        const match = Object.keys(virtualFiles).find((f) => f.toLowerCase().startsWith(prefix))
        if (match) setTermInput(`cat ${match}`)
      }
    } else if (event.key === 'ArrowUp') {
      if (!history.length) return
      event.preventDefault()
      const next = Math.min(history.length - 1, historyIdx + 1)
      setHistoryIdx(next)
      setTermInput(history[next])
    } else if (event.key === 'ArrowDown') {
      if (historyIdx < 0) return
      event.preventDefault()
      const next = historyIdx - 1
      setHistoryIdx(next)
      setTermInput(next >= 0 ? history[next] : '')
    }
  }

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const catOk = category === 'All' || project.category === category
      const techOk = !selectedTech || project.stack.some((t) => t.toLowerCase() === selectedTech.toLowerCase())
      return catOk && techOk
    })
  }, [category, selectedTech])

  async function sendDispatch(event) {
    event.preventDefault()
    if (formStatus === 'sending') return
    const form = event.currentTarget
    const fields = new FormData(form)
    const message = {
      from_name: fields.get('name').trim(),
      from_email: fields.get('email').trim(),
      message: fields.get('message').trim(),
    }
    if (!message.from_name || !message.message) {
      setFormStatus('empty')
      return
    }
    setFormStatus('sending')
    try {
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        message,
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
      )
      form.reset()
      setFormStatus('sent')
    } catch {
      setFormStatus('error')
    }
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(personalInfo.email)
      setCopiedEmail(true)
      setTimeout(() => setCopiedEmail(false), 2400)
    } catch {
      window.location.href = `mailto:${personalInfo.email}`
    }
  }

  return (
    <ClickSpark color="#e2e8f0" sparkCount={8} className={styles.sparkWrap}>
      <div
        ref={rootRef}
        className={`${styles.nightRoot} ${lightsOff ? styles.flashlightCursor : ''}`}
      >
        <DotGrid mode={bgMode} className={styles.bgCanvas} />

        {lightsOff && (
          <div
            ref={flashlightRef}
            className={styles.flashlightOverlay}
            aria-hidden="true"
          />
        )}

        <header className={styles.topbar}>
          <div className={styles.topbarBar}>
            <button type="button" className={styles.brand} onClick={() => scrollToSection('night-hero')}>
              <NightIcon size={18} className={styles.brandIcon} />
              <span>Parth Jangir</span>
              <time className={styles.navClock}>{istTime} IST</time>
            </button>

            <PillNav items={navSections} activeId={activeNav} onSelect={scrollToSection} />

            <div className={styles.topActions}>
              <div className={styles.bgSwitch} role="group" aria-label="Background animation">
                {BG_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    className={bgMode === m.id ? styles.bgSwitchActive : styles.bgSwitchBtn}
                    onClick={() => setBgMode(m.id)}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <button type="button" className={styles.cmdPill} onClick={onOpenPalette} title="Command Palette (Ctrl+K)">
                <span>Search</span>
                <kbd>Ctrl K</kbd>
              </button>

              <GlareHover className={styles.exitGlare}>
                <button type="button" className={styles.exitBtn} onClick={onExitNightMode}>
                  Gazette
                </button>
              </GlareHover>
            </div>
          </div>
        </header>

        {/* Hanging basement pull-chain light switch on the right end */}
        <button
          type="button"
          className={`${styles.pullChain} ${lightsOff ? styles.pullChainDark : ''}`}
          onClick={(e) => {
            initialBeamRef.current = { x: `${e.clientX}px`, y: `${e.clientY}px` }
            playSwitchClickSound()
            setLightsOff((l) => !l)
          }}
          aria-pressed={lightsOff}
          aria-label={lightsOff ? 'Pull chain to turn lights on' : 'Pull chain to turn lights off'}
          title={lightsOff ? 'Pull to turn lights on' : 'Pull to turn off the lights'}
        >
          <span className={styles.chainSocket} aria-hidden="true" />
          <span className={styles.chainCord} aria-hidden="true" />
          <span className={styles.chainPull} aria-hidden="true" />
        </button>

        <main className={styles.container}>
          {/* HERO */}
          <section id="night-hero" className={styles.hero}>
            <div className={styles.heroMeta}>
              <span>{personalInfo.location}, {personalInfo.university}</span>
              <span>Secrets Found: {unlockedCount}/{totalSecrets}</span>
            </div>

            <h1 className={styles.heroTitle}>
              <SplitText text={personalInfo.name} delay={0.05} />
            </h1>

            <p className={styles.heroSub}>
              Computer science student at VIT Bhopal building{' '}
              <RotatingText texts={rotatingDisciplines} className={styles.rotatingWord} />
            </p>

            <div className={styles.heroCtas}>
              <Magnet strength={0.2}>
                <GlareHover>
                  <button type="button" className={styles.primaryBtn} onClick={() => scrollToSection('night-projects')}>
                    Browse Projects
                  </button>
                </GlareHover>
              </Magnet>
              <Magnet strength={0.2}>
                <a className={styles.secondaryBtn} href={personalInfo.resumeUrl} target="_blank" rel="noreferrer">
                  View Résumé
                </a>
              </Magnet>
              <button type="button" className={styles.ghostBtn} onClick={() => scrollToSection('night-contact')}>
                Get in touch
              </button>
            </div>
          </section>

          {/* INTERACTIVE UNIX SHELL & MOVING TARGET GAME */}
          <section id="night-terminal" className={styles.section} aria-labelledby="terminal-heading">
            <div className={styles.sectionHead}>
              <h2 id="terminal-heading">Interactive Shell</h2>
              <div className={styles.modeTabs}>
                <button
                  type="button"
                  className={termTab === 'shell' ? styles.filterActive : styles.filterBtn}
                  onClick={() => setTermTab('shell')}
                >
                  Terminal
                </button>
                <button
                  type="button"
                  className={termTab === 'arcade' ? styles.filterActive : styles.filterBtn}
                  onClick={() => setTermTab('arcade')}
                >
                  Target Range
                </button>
              </div>
            </div>

            {termTab === 'shell' ? (
              <div className={styles.terminalWrap}>
                <div className={styles.quickCmds}>
                  {quickCommands.map((cmd) => (
                    <button key={cmd} type="button" onClick={() => runTerminalCommand(cmd)}>
                      {cmd}
                    </button>
                  ))}
                </div>

                <div className={styles.terminal}>
                  <div className={styles.termSubbar}>
                    <DecryptedText text="bash — parth@night: ~" animateOn="hover" />
                  </div>
                  <div className={styles.termBody} role="log" aria-live="polite">
                    {termLines.map((line, idx) => (
                      <p key={idx} className={styles[`term_${line.type}`]}>
                        {line.text}
                      </p>
                    ))}
                    <div ref={termEndRef} />
                  </div>
                  <form
                    className={styles.termPrompt}
                    onSubmit={(e) => {
                      e.preventDefault()
                      runTerminalCommand(termInput)
                      setTermInput('')
                    }}
                  >
                    <span className={styles.promptHost} aria-hidden="true">parth@night:~$</span>
                    <input
                      value={termInput}
                      onChange={(e) => setTermInput(e.target.value)}
                      onKeyDown={handleTerminalKeyDown}
                      placeholder="ls, cat about.txt, grep Python, neofetch, play (Tab to complete)"
                      aria-label="Interactive terminal input"
                    />
                  </form>
                </div>
              </div>
            ) : (
              <MovingTargetShooter
                onHighScore={() =>
                  onUnlock?.('nightowl', 'SHARPSHOOTER', 'Scored 10+ hits in the 12-second target range.')
                }
              />
            )}
          </section>

          {/* OPEN EDITORIAL PROJECTS */}
          <section id="night-projects" className={styles.section} aria-labelledby="night-projects-heading">
            <div className={styles.sectionHead}>
              <h2 id="night-projects-heading">Selected Projects</h2>
              <div className={styles.filterRow} role="tablist" aria-label="Filter projects">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={category === cat}
                    className={category === cat ? styles.filterActive : styles.filterBtn}
                    onClick={() => setCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
                {selectedTech && (
                  <button type="button" className={styles.clearFilter} onClick={() => setSelectedTech(null)}>
                    Tech: {selectedTech} ×
                  </button>
                )}
              </div>
            </div>

            <div className={styles.missionGrid}>
              {filteredProjects.map((project) => (
                <TiltedCard
                  key={project.id}
                  className={styles.tiltWrap}
                  maxTilt={4}
                  backContent={(
                    <div className={styles.projectBack}>
                      <div className={styles.missionTop}>
                        <span className={styles.missionCat}>{project.title}</span>
                        <a href={project.github} target="_blank" rel="noreferrer">
                          {project.github === personalInfo.github ? 'GitHub' : 'Repository'}
                        </a>
                      </div>
                      <h4>System Pipeline</h4>
                      <p className={styles.missionDesc}>{project.architecture}</p>
                      <p className={styles.techPlain}>{project.stack.join(', ')}</p>
                    </div>
                  )}
                >
                  <article className={styles.projectItem}>
                    <div className={styles.missionTop}>
                      <span className={styles.missionCat}>{project.category}</span>
                      <a href={project.github} target="_blank" rel="noreferrer">
                        {project.github === personalInfo.github ? 'GitHub' : 'Repository'}
                      </a>
                    </div>
                    <h3>{project.title}</h3>
                    <p className={styles.missionHeadline}>{project.headline}</p>
                    <p className={styles.missionDesc}>{project.description}</p>
                    <p className={styles.techPlain}>{project.stack.join(', ')}</p>
                  </article>
                </TiltedCard>
              ))}
            </div>
          </section>

          {/* ARSENAL & EDUCATION */}
          <section id="night-arsenal" className={styles.section} aria-labelledby="night-arsenal-heading">
            <div className={styles.sectionHead}>
              <h2 id="night-arsenal-heading">Tech Arsenal &amp; Education</h2>
            </div>

            <div className={styles.arsenalGrid}>
              <div className={styles.arsenalCol}>
                <h3>Core Technologies</h3>
                <div className={styles.skillGroups}>
                  {skillGroups.map((group) => (
                    <div key={group.name} className={styles.skillGroup}>
                      <strong>{group.name}</strong>
                      <p>{group.detail}</p>
                      <div className={styles.tokenList}>
                        {group.tokens.map((token) => (
                          <button
                            key={token}
                            type="button"
                            className={selectedTech === token ? styles.tokenSelected : styles.tokenBtn}
                            onClick={() => {
                              setSelectedTech((prev) => (prev === token ? null : token))
                              scrollToSection('night-projects')
                            }}
                          >
                            {token}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className={styles.dossierCol}>
                <div className={styles.ledgerBlock}>
                  <h3>Education</h3>
                  {education.map((ed) => (
                    <div key={ed.institution} className={styles.edItem}>
                      <strong>{ed.institution}</strong>
                      <p>{ed.degree}</p>
                      <span>{ed.period}</span>
                    </div>
                  ))}
                </div>

                <div className={styles.ledgerBlock}>
                  <h3>Certifications</h3>
                  {certifications.map((cert) => (
                    <div key={cert.title} className={styles.certItem}>
                      <div>
                        <strong>{cert.title}</strong>
                        <p>{cert.topics.join(', ')}</p>
                      </div>
                      <span>{cert.issuer}, {cert.year}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* CONTACT */}
          <section id="night-contact" className={styles.section} aria-labelledby="night-contact-heading">
            <div className={styles.sectionHead}>
              <h2 id="night-contact-heading">Send a Message</h2>
            </div>

            <div className={styles.contactGrid}>
              <form className={styles.contactForm} onSubmit={sendDispatch}>
                <div className={styles.formPair}>
                  <div>
                    <label htmlFor="night-name">Name</label>
                    <input id="night-name" name="name" required />
                  </div>
                  <div>
                    <label htmlFor="night-email">Email</label>
                    <input id="night-email" name="email" type="email" required />
                  </div>
                </div>
                <label htmlFor="night-message">Message</label>
                <textarea id="night-message" name="message" rows="4" required />
                <div className={styles.formFoot}>
                  <Magnet strength={0.2}>
                    <GlareHover>
                      <button type="submit" className={styles.primaryBtn} disabled={formStatus === 'sending'}>
                        {formStatus === 'sending' ? 'Sending…' : 'Send Message'}
                      </button>
                    </GlareHover>
                  </Magnet>
                  {formStatus === 'sent' && <span className={styles.okMsg}>Your message was sent successfully.</span>}
                  {formStatus === 'empty' && <span className={styles.errMsg}>Please enter both your name and a message.</span>}
                  {formStatus === 'error' && <span className={styles.errMsg}>Delivery failed — please email directly.</span>}
                </div>
              </form>

              <div className={styles.contactMeta}>
                <div className={styles.ledgerBlock}>
                  <h3>Direct Email</h3>
                  <div className={styles.emailRow}>
                    <a href={`mailto:${personalInfo.email}`}>{personalInfo.email}</a>
                    <button type="button" onClick={copyEmail}>
                      {copiedEmail ? 'Copied' : 'Copy address'}
                    </button>
                  </div>
                </div>

                <div className={styles.ledgerBlock}>
                  <h3>Profiles</h3>
                  <div className={styles.profileLinks}>
                    {profiles.map((prof) => (
                      <a key={prof.name} href={prof.url} target="_blank" rel="noreferrer">
                        <span>{prof.name}</span>
                        <small>{prof.handle}</small>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>

        <footer className={styles.footer}>
          <span>{personalInfo.name} — Night Edition</span>
          <button
            type="button"
            className={styles.bombBtn}
            onClick={onDetonate}
            aria-label="Detonate website"
            title="Self-destruct"
          >
            <BombIcon size={18} />
          </button>
          <button type="button" onClick={onExitNightMode}>
            Return to Newspaper Edition
          </button>
        </footer>
      </div>
    </ClickSpark>
  )
}

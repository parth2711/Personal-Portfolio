import { useEffect, useMemo, useRef, useState } from 'react'
import { personalInfo, projects } from '../data/portfolio'
import styles from './CommandPalette.module.css'

export default function CommandPalette({
  open,
  onClose,
  onNavigate,
  onNavigateNight,
  onInspectProject,
  onToggleTheme,
  onToggleSound,
  onToggleExtra,
  onToggleNightMode,
  nightMode,
  onUnlock,
  unlockedCount,
  totalSecrets,
}) {
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [feedback, setFeedback] = useState(null)
  const inputRef = useRef(null)

  useEffect(() => {
    if (!open) return
    setQuery('')
    setActiveIndex(0)
    setFeedback(null)
    requestAnimationFrame(() => inputRef.current?.focus())
  }, [open])

  const commands = useMemo(() => {
    const sectionItems = nightMode
      ? [
          { id: 'n-hero', group: 'Sections', label: 'Jump to Overview', hint: 'Top', run: () => { onNavigateNight('night-hero'); onClose() } },
          { id: 'n-term', group: 'Sections', label: 'Jump to Interactive Shell', hint: 'Terminal', run: () => { onNavigateNight('night-terminal'); onClose() } },
          { id: 'n-proj', group: 'Sections', label: 'Jump to Selected Projects', hint: 'Work', run: () => { onNavigateNight('night-projects'); onClose() } },
          { id: 'n-ars', group: 'Sections', label: 'Jump to Tech Arsenal & Education', hint: 'Skills', run: () => { onNavigateNight('night-arsenal'); onClose() } },
          { id: 'n-cont', group: 'Sections', label: 'Jump to Send a Message', hint: 'Contact', run: () => { onNavigateNight('night-contact'); onClose() } },
        ]
      : [
          { id: 'sec-0', group: 'Sections', label: 'Go to Front Page', hint: 'Page 1', run: () => { onNavigate(0); onClose() } },
          { id: 'sec-1', group: 'Sections', label: 'Go to Projects Desk', hint: 'Page 2', run: () => { onNavigate(1); onClose() } },
          { id: 'sec-2', group: 'Sections', label: 'Go to Dossier & Background', hint: 'Page 3', run: () => { onNavigate(2); onClose() } },
          { id: 'sec-3', group: 'Sections', label: 'Go to Dispatch & Contact', hint: 'Page 4', run: () => { onNavigate(3); onClose() } },
        ]

    const projectItems = projects.map((project) => ({
      id: `proj-${project.id}`,
      group: 'Projects',
      label: `Inspect ${project.title}`,
      hint: project.stack.slice(0, 2).join(', '),
      run: () => {
        onInspectProject(project.stack[0])
        onClose()
      },
    }))

    const actionItems = [
      {
        id: 'act-email',
        group: 'Actions',
        label: 'Copy email address',
        hint: personalInfo.email,
        run: async () => {
          try {
            await navigator.clipboard.writeText(personalInfo.email)
            setFeedback(`Copied ${personalInfo.email}`)
          } catch {
            window.location.href = `mailto:${personalInfo.email}`
          }
        },
      },
      {
        id: 'act-resume',
        group: 'Actions',
        label: 'View Résumé (PDF)',
        hint: 'PDF',
        run: () => {
          window.open(personalInfo.resumeUrl, '_blank', 'noreferrer')
          onClose()
        },
      },
      ...(!nightMode
        ? [
            {
              id: 'act-theme',
              group: 'Preferences',
              label: 'Toggle Light / Dark newsprint theme',
              hint: 'Theme',
              run: () => { onToggleTheme(); onClose() },
            },
            {
              id: 'act-sound',
              group: 'Preferences',
              label: 'Toggle paper-turn audio',
              hint: 'Audio',
              run: () => { onToggleSound(); onClose() },
            },
            {
              id: 'egg-extra',
              group: 'Pressroom',
              label: 'Toggle Extra Edition banner',
              hint: 'Secret',
              run: () => { onToggleExtra(); onClose() },
            },
          ]
        : [
            {
              id: 'egg-nightmode',
              group: 'Edition',
              label: 'Return to Newspaper Edition',
              hint: 'Gazette',
              run: () => { onToggleNightMode(); onClose() },
            },
          ]),
      {
        id: 'egg-coffee',
        group: 'Shell',
        label: 'brew --chai',
        hint: 'HTTP 418',
        run: () => {
          setFeedback('418 I’m a teapot — best served hot during Div. 2 contests.')
          onUnlock?.('palette', 'COMMAND EXPLORER', 'Found a hidden command inside Ctrl+K.')
        },
      },
    ]

    const base = [...sectionItems, ...projectItems, ...actionItems]
    const q = query.trim().toLowerCase()
    if (!q) return base
    return base.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q),
    )
  }, [
    nightMode,
    onClose,
    onInspectProject,
    onNavigate,
    onNavigateNight,
    onToggleExtra,
    onToggleNightMode,
    onToggleSound,
    onToggleTheme,
    onUnlock,
    query,
  ])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  if (!open) return null

  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((i) => (commands.length ? (i + 1) % commands.length : 0))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((i) => (commands.length ? (i - 1 + commands.length) % commands.length : 0))
    } else if (event.key === 'Enter' && commands[activeIndex]) {
      event.preventDefault()
      commands[activeIndex].run()
    }
  }

  return (
    <div
      className={styles.backdrop}
      data-night={nightMode}
      role="dialog"
      aria-modal="true"
      aria-label={nightMode ? 'Night Edition Command Palette' : 'Newsroom Command Desk'}
      onClick={onClose}
    >
      <div className={styles.modal} onClick={(e) => e.stopPropagation()} onKeyDown={handleKeyDown}>
        <div className={styles.header}>
          <span className={styles.title}>
            {nightMode ? 'Night Edition Command Palette' : 'Newsroom Index & Command Desk'}
          </span>
          <span className={styles.secrets}>{unlockedCount}/{totalSecrets} secrets</span>
        </div>

        <input
          ref={inputRef}
          className={styles.input}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={nightMode ? 'Jump to a section, project, or command…' : 'Type a section, project, action, or "brew --chai"…'}
          aria-label="Search commands"
        />

        {feedback && <p className={styles.feedback} role="status">{feedback}</p>}

        <ul className={styles.list} role="listbox">
          {commands.length === 0 ? (
            <li className={styles.empty}>No matching items. Try “DevAct”, “Arsenal”, or “brew”.</li>
          ) : (
            commands.map((item, idx) => (
              <li key={item.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={idx === activeIndex}
                  className={idx === activeIndex ? styles.itemActive : styles.item}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={item.run}
                >
                  <span className={styles.group}>{item.group}</span>
                  <span className={styles.label}>{item.label}</span>
                  <span className={styles.hint}>{item.hint}</span>
                </button>
              </li>
            ))
          )}
        </ul>

        <div className={styles.footer}>
          <span>↑↓ Navigate</span>
          <span>↵ Execute</span>
          <span>Esc Close</span>
        </div>
      </div>
    </div>
  )
}

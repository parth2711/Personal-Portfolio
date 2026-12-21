import { useCallback, useEffect, useRef, useState } from 'react'
import { isSoundMuted, playExplosionSound, setSoundMuted } from './audio/paperSound'
import { useSharedReading } from './reading/useSharedReading'
import { TOTAL_SECRETS, useEasterEggs } from './easterEggs/useEasterEggs'
import BombBlast, { AshField } from './components/BombBlast'
import LoadingScreen from './components/LoadingScreen'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import ProjectsDesk from './components/ProjectsDesk'
import About from './components/About'
import Contact from './components/Contact'
import PageBook from './components/PageBook'
import ReadingInvite from './components/ReadingInvite'
import CommandPalette from './components/CommandPalette'
import NightPortfolio from './components/NightPortfolio'
import NightIcon from './components/ui/NightIcon'
import styles from './App.module.css'

const sections = ['Front Page', 'Projects Desk', 'Dossier & Skills', 'Dispatch']

export default function App() {
  const reading = useSharedReading(sections.length)
  const stageRef = useRef(null)
  const [highlightTech, setHighlightTech] = useState(null)
  const [nightTargetSection, setNightTargetSection] = useState(null)
  const [nightFilterTech, setNightFilterTech] = useState(null)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [nightMode, setNightMode] = useState(false)
  const [switchingMode, setSwitchingMode] = useState(null)
  const [blastPhase, setBlastPhase] = useState('idle')
  const [blastOrigin, setBlastOrigin] = useState(null)
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark')
  const [paused, setPaused] = useState(() => document.documentElement.dataset.ambient === 'paused')
  const [muted, setMuted] = useState(() => isSoundMuted())
  const { unlocked, toast, dismissToast, extraEdition, setExtraEdition, unlock } = useEasterEggs()

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    try { localStorage.setItem('theme', dark ? 'dark' : 'light') } catch { /* Keep for session. */ }
  }, [dark])

  const toggleMotion = useCallback(() => {
    setPaused((prev) => {
      const nextPaused = !prev
      const val = nextPaused ? 'paused' : 'moving'
      document.documentElement.dataset.ambient = val
      try { localStorage.setItem('ambient', val) } catch { /* Keep for session. */ }
      return nextPaused
    })
  }, [])

  const toggleSound = useCallback(() => {
    setMuted((prev) => {
      const next = !prev
      setSoundMuted(next)
      return next
    })
  }, [])

  const switchNightMode = useCallback((enable) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setNightMode(enable)
      if (enable) unlock('nightmode', 'NIGHT EDITION', 'Switched to the interactive Night Edition portfolio.')
      return
    }
    setSwitchingMode(enable ? 'entering' : 'exiting')
    setTimeout(() => {
      setNightMode(enable)
      if (enable) unlock('nightmode', 'NIGHT EDITION', 'Switched to the interactive Night Edition portfolio.')
    }, 160)
    setTimeout(() => {
      setSwitchingMode(null)
    }, 500)
  }, [unlock])

  useEffect(() => {
    function onKeyDown(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPaletteOpen((prev) => !prev)
      } else if (
        event.key === '/' &&
        !paletteOpen &&
        !(event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable="true"]'))
      ) {
        event.preventDefault()
        setPaletteOpen(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [paletteOpen])

  function inspectTech(tech) {
    setHighlightTech(tech)
    reading.navigate(1)
  }

  function handleDetonate(event) {
    if (blastPhase !== 'idle') return
    const rect = event?.currentTarget?.getBoundingClientRect?.()
    const ox = rect ? rect.left + rect.width / 2 : window.innerWidth / 2
    const oy = rect ? rect.top + rect.height / 2 : window.innerHeight - 36
    setBlastOrigin({ x: ox, y: oy })
    playExplosionSound()
    setPaletteOpen(false)
    setBlastPhase('fusing')

    const stage = stageRef.current
    if (stage) {
      // Split visible headings & paragraphs into individual words so every word shatters apart
      const textBlocks = Array.from(stage.querySelectorAll('h1, h2, h3, h4, p, blockquote, figcaption'))
      textBlocks.forEach((block) => {
        if (block.closest('[aria-hidden="true"]')) return
        const br = block.getBoundingClientRect()
        if (br.bottom < -20 || br.top > window.innerHeight + 20) return
        const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT)
        const textNodes = []
        let node
        while ((node = walker.nextNode())) {
          if (node.nodeValue && node.nodeValue.trim()) textNodes.push(node)
        }
        textNodes.forEach((tNode) => {
          const frag = document.createDocumentFragment()
          const tokens = tNode.nodeValue.split(/(\s+)/)
          tokens.forEach((tok) => {
            if (!tok) return
            if (/^\s+$/.test(tok)) {
              frag.appendChild(document.createTextNode(tok))
            } else {
              const span = document.createElement('span')
              span.textContent = tok
              span.style.display = 'inline-block'
              span.dataset.blastWord = '1'
              frag.appendChild(span)
            }
          })
          tNode.parentNode?.replaceChild(frag, tNode)
        })
      })
    }

    const selector = '[data-blast-word="1"], header button, header a, li, dt, dd, input, textarea, label, button, a'
    const candidates = stage ? Array.from(stage.querySelectorAll(selector)) : []

    const candidateSet = new Set(candidates)
    const fragments = candidates
      .filter((el) => {
        if (el.closest('[aria-hidden="true"]')) return false
        let parent = el.parentElement
        while (parent && parent !== stage) {
          if (candidateSet.has(parent)) return false
          parent = parent.parentElement
        }
        return true
      })
      .map((el) => ({ el, r: el.getBoundingClientRect() }))
      .filter(({ r }) => r.width > 2 && r.height > 2 && r.bottom > -20 && r.top < window.innerHeight + 20)
      .slice(0, 260)

    setTimeout(() => {
      document.documentElement.dataset.detonating = 'true'
      setBlastPhase('exploding')

      const shells = stage
        ? Array.from(stage.querySelectorAll('main, footer, canvas, [class*="topbarBar"], [class*="stageFrame"], [class*="controls"]'))
        : []
      shells.forEach((shell) => {
        shell.animate(
          [
            { opacity: 1, transform: 'scale(1)' },
            { opacity: 0, transform: 'scale(0.88) translate3d(0, 60px, 0)' },
          ],
          { duration: 640, delay: 220, easing: 'ease-out', fill: 'forwards' },
        )
      })

      fragments.forEach(({ el, r }) => {
        const cx = r.left + r.width / 2
        const cy = r.top + r.height / 2
        const dx = cx - ox
        const dy = cy - oy
        const dist = Math.max(25, Math.hypot(dx, dy))
        const ux = dx / dist
        const uy = dy / dist
        const power = Math.max(0.65, 1.65 - dist / 1400)
        const speed = (680 + Math.random() * 780) * power
        const peakX = ux * speed * 0.55
        const peakY = uy * speed * 0.55 - (150 + Math.random() * 140)
        const endX = ux * speed * 1.35
        const endY = uy * speed * 1.35 + (420 + Math.random() * 320)
        const spin = (Math.random() - 0.5) * 460
        const flyScale = dist < 320 ? (1.25 + Math.random() * 0.5).toFixed(2) : (0.55 + Math.random() * 0.4).toFixed(2)
        const delay = Math.min(110, Math.round(dist * 0.08))

        el.animate(
          [
            { transform: 'translate3d(0, 0, 0) rotate(0deg) scale(1)', opacity: 1 },
            {
              transform: `translate3d(${peakX.toFixed(0)}px, ${peakY.toFixed(0)}px, 0) rotate(${(spin * 0.45).toFixed(1)}deg) scale(${flyScale})`,
              opacity: 1,
              offset: 0.34,
            },
            {
              transform: `translate3d(${endX.toFixed(0)}px, ${endY.toFixed(0)}px, 0) rotate(${spin.toFixed(1)}deg) scale(0.45)`,
              opacity: 0,
            },
          ],
          {
            duration: 1120 + Math.round(Math.random() * 320),
            delay,
            easing: 'cubic-bezier(0.14, 1, 0.3, 1)',
            fill: 'forwards',
          },
        )
      })
    }, 180)

    setTimeout(() => {
      delete document.documentElement.dataset.detonating
      setBlastPhase('wrecked')
    }, 1580)
  }

  if (blastPhase === 'wrecked') {
    return (
      <main className={styles.wreckedVoid}>
        <AshField />
        <div className={styles.wreckedBox}>
          <h1>Nothing left here.</h1>
          <p>Reload this browser tab to rebuild the website.</p>
        </div>
      </main>
    )
  }

  return (
    <>
      <div
        ref={stageRef}
        className={`${styles.blastStage} ${blastPhase === 'fusing'
            ? styles.fusing
            : blastPhase === 'exploding'
              ? styles.exploding
              : ''
          }`}
      >
        <LoadingScreen />

        {nightMode ? (
          <NightPortfolio
            onExitNightMode={() => switchNightMode(false)}
            onOpenPalette={() => setPaletteOpen(true)}
            onUnlock={unlock}
            unlockedCount={unlocked.length}
            totalSecrets={TOTAL_SECRETS}
            externalSection={nightTargetSection}
            onClearExternalSection={() => setNightTargetSection(null)}
            externalTech={nightFilterTech}
            onClearExternalTech={() => setNightFilterTech(null)}
            onDetonate={handleDetonate}
          />
        ) : (
          <>
            <Navbar
              currentPage={reading.page}
              onNavigate={reading.navigate}
              sections={sections}
              dark={dark}
              onToggleTheme={() => setDark((d) => !d)}
              paused={paused}
              onToggleMotion={toggleMotion}
              muted={muted}
              onToggleSound={toggleSound}
              onOpenPalette={() => setPaletteOpen(true)}
            />

            <PageBook
              currentPage={reading.page}
              onPageChange={reading.navigate}
              sections={sections}
              readingControl={<ReadingInvite reading={reading} />}
              onDetonate={handleDetonate}
            >
              <Hero onNavigate={reading.navigate} onUnlock={unlock} extraEdition={extraEdition} />
              <ProjectsDesk
                highlightTech={highlightTech}
                onClearHighlight={() => setHighlightTech(null)}
                onEnterNightMode={() => switchNightMode(true)}
              />
              <About onInspectTech={inspectTech} />
              <Contact unlockedCount={unlocked.length} totalSecrets={TOTAL_SECRETS} />
            </PageBook>
          </>
        )}

        <CommandPalette
          open={paletteOpen}
          onClose={() => setPaletteOpen(false)}
          onNavigate={(page) => reading.navigate(page)}
          onNavigateNight={(sectionId) => setNightTargetSection({ id: sectionId, ts: Date.now() })}
          onInspectProject={(tech) => {
            if (nightMode) {
              setNightFilterTech(tech)
              setNightTargetSection({ id: 'night-projects', ts: Date.now() })
            } else {
              inspectTech(tech)
            }
          }}
          onToggleTheme={() => setDark((d) => !d)}
          onToggleSound={toggleSound}
          onToggleExtra={() => setExtraEdition((e) => !e)}
          onToggleNightMode={() => switchNightMode(!nightMode)}
          nightMode={nightMode}
          onUnlock={unlock}
          unlockedCount={unlocked.length}
          totalSecrets={TOTAL_SECRETS}
        />

        {switchingMode && (
          <div className={styles.modeCurtain} aria-hidden="true">
            <div className={styles.curtainInner}>
              <NightIcon size={34} />
              <span>{switchingMode === 'entering' ? 'Loading Night Edition…' : 'Returning to Gazette…'}</span>
            </div>
          </div>
        )}

        {toast && (
          <div className={styles.toast} role="status" aria-live="polite">
            <div className={styles.toastBody}>
              <span className={styles.toastKicker}>
                {toast.title} ({toast.count}/{toast.total})
              </span>
              <span className={styles.toastDetail}>{toast.detail}</span>
            </div>
            <button type="button" className={styles.toastClose} onClick={dismissToast} aria-label="Dismiss notification">
              ×
            </button>
          </div>
        )}
      </div>
      {(blastPhase === 'fusing' || blastPhase === 'exploding') && <BombBlast origin={blastOrigin} />}
    </>
  )
}

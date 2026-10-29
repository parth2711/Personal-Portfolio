import { useState, useEffect, useRef, useCallback } from 'react'
import styles from './PageBook.module.css'

const SECTION_TITLES = [
  'Front Page',
  'About & Background',
  'Technical Skills',
  'Featured Projects',
  'Certifications',
  'Contact & Dispatch',
  'Colophon & Archive',
]

const ANIM_DURATION = 550 // ms — matches CSS

// Synthesized paper rustle (Web Audio)
function playPaperSound() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    const len = Math.floor(ctx.sampleRate * 0.4)
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1

    const src = ctx.createBufferSource()
    src.buffer = buf

    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.setValueAtTime(1200, ctx.currentTime)
    bp.frequency.exponentialRampToValueAtTime(650, ctx.currentTime + 0.38)
    bp.Q.value = 0.9

    const g = ctx.createGain()
    g.gain.setValueAtTime(0.001, ctx.currentTime)
    g.gain.linearRampToValueAtTime(0.045, ctx.currentTime + 0.07)
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.38)

    src.connect(bp).connect(g).connect(ctx.destination)
    src.start()
    src.stop(ctx.currentTime + 0.4)
  } catch { /* autoplay policy */ }
}

export default function PageBook({ children, currentPage, onPageChange }) {
  const pages = Array.isArray(children) ? children : [children]
  const totalPages = pages.length

  const [isAnimating, setIsAnimating] = useState(false)
  const [animDir, setAnimDir] = useState(null) // 'next' | 'prev'
  const [fromPage, setFromPage] = useState(currentPage)
  const [toPage, setToPage] = useState(currentPage)
  const [displayPage, setDisplayPage] = useState(currentPage)
  const [soundEnabled, setSoundEnabled] = useState(true)

  const activeInnerRef = useRef(null)
  const containerRef = useRef(null)
  const touchStartY = useRef(0)
  const touchStartX = useRef(0)
  const lastWheelTime = useRef(0)
  const accDelta = useRef(0)

  // Keep displayPage in sync when not animating
  useEffect(() => {
    if (!isAnimating) setDisplayPage(currentPage)
  }, [currentPage, isAnimating])

  // ─── Turn trigger ───
  const goToPage = useCallback((target, direction) => {
    if (isAnimating) return
    if (target < 0 || target >= totalPages) return
    if (target === displayPage) return

    const dir = direction || (target > displayPage ? 'next' : 'prev')

    // Instantly update navbar (0 ms latency)
    onPageChange(target)

    if (soundEnabled) playPaperSound()

    setFromPage(displayPage)
    setToPage(target)
    setAnimDir(dir)
    setIsAnimating(true)

    // End animation in the same render frame as state commit → no blink
    setTimeout(() => {
      setDisplayPage(target)
      setIsAnimating(false)
      setAnimDir(null)
      accDelta.current = 0
      if (activeInnerRef.current) activeInnerRef.current.scrollTop = 0
    }, ANIM_DURATION)
  }, [isAnimating, displayPage, totalPages, soundEnabled, onPageChange])

  const nextPage = useCallback(() => {
    if (displayPage < totalPages - 1) goToPage(displayPage + 1, 'next')
  }, [displayPage, totalPages, goToPage])

  const prevPage = useCallback(() => {
    if (displayPage > 0) goToPage(displayPage - 1, 'prev')
  }, [displayPage, goToPage])

  // ─── Wheel handler (natural scroll inside pages, turn at boundaries) ───
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const onWheel = (e) => {
      if (isAnimating) { e.preventDefault(); return }

      const inner = activeInnerRef.current
      const now = Date.now()
      if (now - lastWheelTime.current > 350) accDelta.current = 0
      lastWheelTime.current = now

      if (!inner) return

      const maxScroll = inner.scrollHeight - inner.clientHeight
      const scrollable = maxScroll > 15

      if (e.deltaY > 0) {
        if (scrollable && inner.scrollTop < maxScroll - 8) { accDelta.current = 0; return }
        e.preventDefault()
        accDelta.current += e.deltaY
        if (accDelta.current > 42) { accDelta.current = 0; nextPage() }
      } else if (e.deltaY < 0) {
        if (scrollable && inner.scrollTop > 8) { accDelta.current = 0; return }
        e.preventDefault()
        accDelta.current += e.deltaY
        if (accDelta.current < -42) { accDelta.current = 0; prevPage() }
      }
    }

    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [isAnimating, nextPage, prevPage])

  // ─── Touch swipe ───
  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const onStart = (e) => {
      touchStartY.current = e.touches[0].clientY
      touchStartX.current = e.touches[0].clientX
    }

    const onEnd = (e) => {
      if (isAnimating) return
      const dy = touchStartY.current - e.changedTouches[0].clientY
      const dx = touchStartX.current - e.changedTouches[0].clientX

      // Horizontal swipe takes priority (more natural for page turn)
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 40) {
        if (dx > 0) nextPage(); else prevPage()
      } else if (Math.abs(dy) > 50) {
        const inner = activeInnerRef.current
        if (!inner) return
        const max = inner.scrollHeight - inner.clientHeight
        if (dy > 0 && inner.scrollTop >= max - 10) nextPage()
        else if (dy < 0 && inner.scrollTop <= 10) prevPage()
      }
    }

    el.addEventListener('touchstart', onStart, { passive: true })
    el.addEventListener('touchend', onEnd, { passive: true })
    return () => { el.removeEventListener('touchstart', onStart); el.removeEventListener('touchend', onEnd) }
  }, [isAnimating, nextPage, prevPage])

  // ─── Keyboard ───
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'PageDown') { e.preventDefault(); nextPage() }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'PageUp') { e.preventDefault(); prevPage() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [nextPage, prevPage])

  return (
    <div ref={containerRef} className={styles.bookContainer}>

      {/* Running Folio */}
      <div className={styles.pageFolio}>
        <span>The Parth Jangir Chronicle</span>
        <span className={styles.pageFolioCenter}>
          Section {String(displayPage + 1).padStart(2, '0')} &mdash; {SECTION_TITLES[displayPage] || 'Portfolio'}
        </span>
        <span>Late City Edition</span>
      </div>

      {/* ─── Page Stage ─── */}
      <div className={styles.bookStage}>

        {/* === NOT ANIMATING: single static page === */}
        {!isAnimating && (
          <div className={styles.pageStatic}>
            <div ref={activeInnerRef} className={styles.pageInner}>
              {pages[displayPage]}
            </div>
          </div>
        )}

        {/* === ANIMATING NEXT: current page sweeps right→left, next page underneath === */}
        {isAnimating && animDir === 'next' && (
          <>
            {/* Under layer: next page already sitting beneath */}
            <div className={styles.pageUnder}>
              <div className={styles.pageInner}>{pages[toPage]}</div>
              <div className={styles.underShadow} />
            </div>

            {/* Turning page: current page sweeping away */}
            <div className={`${styles.turningPage} ${styles.turnNext}`}>
              <div className={styles.pageInner}>{pages[fromPage]}</div>
            </div>

            {/* Fold crease shadow sweeping in sync */}
            <div className={`${styles.foldLine} ${styles.foldLineNext}`} />
            <div className={`${styles.paperEdge} ${styles.paperEdgeNext}`} />
          </>
        )}

        {/* === ANIMATING PREV: previous page sweeps left→right back on top === */}
        {isAnimating && animDir === 'prev' && (
          <>
            {/* Under layer: current page underneath */}
            <div className={styles.pageUnder}>
              <div className={styles.pageInner}>{pages[fromPage]}</div>
              <div className={styles.underShadow} />
            </div>

            {/* Turning page: previous page sweeping back in */}
            <div className={`${styles.turningPage} ${styles.turnPrev}`}>
              <div className={styles.pageInner}>{pages[toPage]}</div>
            </div>

            {/* Fold crease shadow sweeping in sync */}
            <div className={`${styles.foldLine} ${styles.foldLinePrev}`} />
            <div className={`${styles.paperEdge} ${styles.paperEdgePrev}`} />
          </>
        )}

      </div>

      {/* ─── Dog-Ear Corner Turners ─── */}
      {displayPage < totalPages - 1 && !isAnimating && (
        <div className={styles.dogEarNext} onClick={nextPage} title="Turn to next page" role="button" tabIndex={0}>
          <div className={styles.dogEarFoldNext} />
          <span className={styles.dogEarTextNext}>Turn →</span>
        </div>
      )}
      {displayPage > 0 && !isAnimating && (
        <div className={styles.dogEarPrev} onClick={prevPage} title="Turn to previous page" role="button" tabIndex={0}>
          <div className={styles.dogEarFoldPrev} />
          <span className={styles.dogEarTextPrev}>← Prev</span>
        </div>
      )}

      {/* ─── Page Indicator Dots ─── */}
      <div className={styles.pageIndicator}>
        {pages.map((_, i) => (
          <button
            key={i}
            className={`${styles.dot} ${i === displayPage ? styles.dotActive : ''}`}
            onClick={() => goToPage(i)}
            disabled={isAnimating}
            aria-label={`Go to ${SECTION_TITLES[i] || `Page ${i + 1}`}`}
          >
            <span className={styles.dotTooltip}>{SECTION_TITLES[i] || `Page ${i + 1}`}</span>
          </button>
        ))}
      </div>

      {/* ─── Scroll Hint ─── */}
      {displayPage === 0 && !isAnimating && (
        <div className={styles.scrollHint}>
          <span className={styles.scrollText}>Scroll or click corner to turn</span>
          <span className={styles.scrollArrow}>↓</span>
        </div>
      )}

      {/* ─── Edition Footer Bar ─── */}
      <footer className={styles.editionBar}>
        <div className={styles.editionMeta}>
          <span className={styles.editionTitle}>The Parth Jangir Chronicle</span>
          <span className={styles.editionDivider}>◆</span>
          <span className={styles.editionPageNum}>
            Page {displayPage + 1} of {totalPages} &mdash; {SECTION_TITLES[displayPage]}
          </span>
        </div>
        <div className={styles.editionCenter}>
          <span>Use <span className={styles.keyHint}>↑</span> <span className={styles.keyHint}>↓</span> or <span className={styles.keyHint}>Scroll</span></span>
        </div>
        <div className={styles.editionActions}>
          <button className={styles.soundBtn} onClick={() => setSoundEnabled(s => !s)} aria-label="Toggle sound">
            {soundEnabled ? '🔊 Sound' : '🔇 Mute'}
          </button>
          <button className={styles.navBtn} onClick={prevPage} disabled={displayPage === 0 || isAnimating}>← Prev</button>
          <button className={styles.navBtn} onClick={nextPage} disabled={displayPage === totalPages - 1 || isAnimating}>Next →</button>
        </div>
      </footer>

    </div>
  )
}

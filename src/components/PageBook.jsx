import { Children, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import PaperTurn from './PaperTurn'
import { BombIcon } from './BombBlast'
import styles from './PageBook.module.css'

const edgeTolerance = 2

function canScroll(sheet, direction) {
  if (!sheet) return false
  return direction > 0
    ? sheet.scrollHeight - sheet.clientHeight - sheet.scrollTop > edgeTolerance
    : sheet.scrollTop > edgeTolerance
}

function isEditing(target) {
  return target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"]')
}

export default function PageBook({ children, currentPage, onPageChange, sections, readingControl, onDetonate }) {
  const [visiblePage, setVisiblePage] = useState(currentPage)
  const [turn, setTurn] = useState(null)
  const stageRef = useRef(null)
  const sheets = useRef([])
  const turnController = useRef(null)
  const drag = useRef(null)
  const restoreFocus = useRef(false)
  const touch = useRef(null)
  const wheel = useRef({ delta: 0, time: 0, consumed: false })
  const pageCount = sections.length
  const turningPage = turn && (turn.forward ? turn.from : turn.to)

  const changePage = useCallback((direction) => {
    const target = visiblePage + direction
    if (!turn && target >= 0 && target < pageCount) onPageChange(target)
  }, [onPageChange, pageCount, turn, visiblePage])

  useLayoutEffect(() => {
    if (turn || currentPage === visiblePage) return

    restoreFocus.current = sheets.current[visiblePage]?.contains(document.activeElement)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisiblePage(currentPage)
      return
    }
    setTurn({
      from: visiblePage,
      to: currentPage,
      forward: currentPage > visiblePage,
      interactive: false,
      tiltRad: 9.5 * Math.PI / 180,
    })
  }, [currentPage, turn, visiblePage])

  useLayoutEffect(() => {
    if (!turn && currentPage === visiblePage && restoreFocus.current) {
      stageRef.current?.focus({ preventScroll: true })
      restoreFocus.current = false
    }
  }, [currentPage, turn, visiblePage])

  const completeTurn = useCallback((committed = true) => {
    if (!turn) return
    const target = turn.to
    setTurn(null)
    if (committed) {
      setVisiblePage(target)
      if (target !== currentPage) onPageChange(target)
    }
  }, [currentPage, onPageChange, turn])

  // Interactive drag-to-turn from corners or outer paper edges
  const moveCornerDrag = useCallback((event) => {
    const state = drag.current
    if (!state || event.pointerId !== state.pointerId) return
    const now = performance.now()
    const dt = Math.max(8, now - state.lastTime)
    state.vx = (event.clientX - state.lastX) / dt
    state.lastX = event.clientX
    state.lastTime = now

    const dx = event.clientX - state.startX
    const u = state.forward
      ? Math.max(0.02, Math.min(0.985, -dx / state.width + 0.03))
      : Math.max(0.02, Math.min(0.985, 0.94 - dx / state.width))

    turnController.current?.setProgress(u)
  }, [])

  const endCornerDrag = useCallback((event) => {
    const state = drag.current
    if (!state || event.pointerId !== state.pointerId) return
    drag.current = null
    window.removeEventListener('pointermove', moveCornerDrag)
    window.removeEventListener('pointerup', endCornerDrag)
    window.removeEventListener('pointercancel', endCornerDrag)

    const ctrl = turnController.current
    if (!ctrl) {
      setTurn(null)
      return
    }

    const elapsed = performance.now() - state.startTime
    const moved = Math.hypot(event.clientX - state.startX, event.clientY - state.startY)
    const u = ctrl.getProgress()

    let willCommit
    if (moved < 8 && elapsed < 320) {
      willCommit = true
    } else if (state.forward) {
      willCommit = u > 0.28 || state.vx < -0.38
    } else {
      willCommit = u < 0.72 || state.vx > 0.38
    }

    const targetU = state.forward ? (willCommit ? 1 : 0) : (willCommit ? 0 : 1)
    ctrl.release(targetU, willCommit)
  }, [moveCornerDrag])

  useEffect(() => () => {
    window.removeEventListener('pointermove', moveCornerDrag)
    window.removeEventListener('pointerup', endCornerDrag)
    window.removeEventListener('pointercancel', endCornerDrag)
  }, [endCornerDrag, moveCornerDrag])

  function beginCornerDrag(direction, event) {
    if (turn || drag.current || event.button !== 0) return
    const target = visiblePage + direction
    if (target < 0 || target >= pageCount) return

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onPageChange(target)
      return
    }

    const stage = stageRef.current
    if (!stage) return
    const rect = stage.getBoundingClientRect()
    const grabRatio = Math.max(0.15, Math.min(0.88, (event.clientY - rect.top) / Math.max(1, rect.height)))
    const tiltRad = (4.5 + grabRatio * 8) * Math.PI / 180
    const forward = direction > 0

    drag.current = {
      pointerId: event.pointerId,
      forward,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastTime: performance.now(),
      startTime: performance.now(),
      vx: 0,
      width: Math.max(260, rect.width * 0.72),
    }

    window.addEventListener('pointermove', moveCornerDrag)
    window.addEventListener('pointerup', endCornerDrag)
    window.addEventListener('pointercancel', endCornerDrag)

    setTurn({
      from: visiblePage,
      to: target,
      forward,
      interactive: true,
      initialU: forward ? 0.03 : 0.94,
      tiltRad,
    })
  }

  useEffect(() => {
    function handleKey(event) {
      if (
        event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
        event.shiftKey || isEditing(event.target)
      ) return

      const sheet = sheets.current[visiblePage]
      switch (event.key) {
        case 'ArrowLeft':
        case 'ArrowRight': {
          const target = currentPage + (event.key === 'ArrowLeft' ? -1 : 1)
          if (target < 0 || target >= pageCount || event.repeat) return
          event.preventDefault()
          onPageChange(target)
          break
        }
        case 'ArrowUp':
        case 'ArrowDown':
        case 'PageUp':
        case 'PageDown': {
          if (turn) return
          const direction = event.key.endsWith('Up') ? -1 : 1
          event.preventDefault()
          if (canScroll(sheet, direction)) {
            const distance = event.key.startsWith('Page') ? sheet.clientHeight * 0.9 : 48
            sheet.scrollTop += distance * direction
          } else if (!event.repeat && visiblePage + direction >= 0 && visiblePage + direction < pageCount) {
            onPageChange(visiblePage + direction)
          }
          break
        }
        default:
          break
      }
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [currentPage, onPageChange, pageCount, turn, visiblePage])

  function handleWheel(event) {
    if (isEditing(event.target) || event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return

    const gesture = wheel.current
    const direction = Math.sign(event.deltaY)
    if (event.timeStamp - gesture.time > 180 || gesture.direction !== direction) {
      gesture.delta = 0
      gesture.consumed = false
    }
    gesture.time = event.timeStamp
    gesture.direction = direction

    if (turn || gesture.consumed) return
    if (canScroll(sheets.current[visiblePage], direction)) {
      gesture.consumed = true
      return
    }
    gesture.delta += Math.abs(event.deltaY) * (event.deltaMode ? 32 : 1)
    if (gesture.delta < 55) return

    gesture.consumed = true
    changePage(direction)
  }

  function startTouch(event) {
    touch.current = null
    if (turn || drag.current || event.touches.length !== 1 || isEditing(event.target)) return
    if (event.target instanceof Element && event.target.closest(`.${styles.cornerCue}, .${styles.edgeZone}`)) return

    const { clientX, clientY, identifier } = event.touches[0]
    const sheet = sheets.current[visiblePage]
    touch.current = {
      clientX, clientY, identifier,
      atTop: !canScroll(sheet, -1),
      atBottom: !canScroll(sheet, 1),
    }
  }

  function endTouch(event) {
    const start = touch.current
    touch.current = null
    const end = event.changedTouches[0]
    if (turn || !start || end.identifier !== start.identifier) return

    const dx = start.clientX - end.clientX
    const dy = start.clientY - end.clientY
    if (Math.abs(dx) > 1.25 * Math.abs(dy) && Math.abs(dx) > 54) {
      changePage(Math.sign(dx))
    } else if (Math.abs(dy) > Math.abs(dx) && ((dy > 72 && start.atBottom) || (dy < -72 && start.atTop))) {
      changePage(Math.sign(dy))
    }
  }

  const pagesAhead = pageCount - 1 - visiblePage

  return (
    <div className={styles.reader}>
      <div className={styles.stageFrame} style={{ '--pages-ahead': pagesAhead }}>
        <main
          ref={stageRef}
          id="portfolio"
          className={styles.stage}
          data-turning={Boolean(turn)}
          aria-label={sections[visiblePage]}
          tabIndex={-1}
          onWheel={handleWheel}
          onTouchStart={startTouch}
          onTouchEnd={endTouch}
          onTouchCancel={() => { touch.current = null }}
        >
          {Children.map(children, (page, index) => {
            const shown = index === visiblePage || index === turn?.to
            const interactiveSheet = !turn && index === visiblePage

            return (
              <div
                className={index === turningPage ? `${styles.sheet} ${styles.turningSheet}` : styles.sheet}
                hidden={!shown}
                inert={interactiveSheet ? undefined : ''}
              >
                <div ref={(element) => { sheets.current[index] = element }} className={styles.sheetFace}>
                  {page}
                </div>
              </div>
            )
          })}

          {visiblePage > 0 && (
            <>
              <div
                className={`${styles.edgeZone} ${styles.edgeLeft}`}
                onPointerDown={(e) => beginCornerDrag(-1, e)}
                aria-hidden="true"
              />
              <button
                type="button"
                className={`${styles.cornerCue} ${styles.cornerPrev}`}
                aria-label="Drag or click corner to turn to previous page"
                title="Drag or click for previous page"
                onPointerDown={(e) => beginCornerDrag(-1, e)}
                onClick={(e) => {
                  if (e.detail === 0) changePage(-1)
                }}
              >
                <span className={styles.cornerDogEar} aria-hidden="true" />
              </button>
            </>
          )}

          {visiblePage < pageCount - 1 && (
            <>
              <div
                className={`${styles.edgeZone} ${styles.edgeRight}`}
                onPointerDown={(e) => beginCornerDrag(1, e)}
                aria-hidden="true"
              />
              <button
                type="button"
                className={`${styles.cornerCue} ${styles.cornerNext}`}
                aria-label="Drag or click corner to turn to next page"
                title="Drag or click corner for next page"
                onPointerDown={(e) => beginCornerDrag(1, e)}
                onClick={(e) => {
                  if (e.detail === 0) changePage(1)
                }}
              >
                <span className={styles.cornerDogEar} aria-hidden="true" />
              </button>
            </>
          )}

          {turn && (
            <PaperTurn
              sheets={sheets}
              page={turningPage}
              forward={turn.forward}
              interactive={turn.interactive}
              initialU={turn.initialU}
              tiltRad={turn.tiltRad}
              controllerRef={turnController}
              onComplete={completeTurn}
            />
          )}
        </main>
      </div>

      <nav className={styles.controls} aria-label="Page controls">
        <p className={styles.folio} aria-live="polite" aria-atomic="true">
          <span className={styles.pageNumber}>Page {visiblePage + 1} of {pageCount}</span>
          <span className={styles.sectionName}>{sections[visiblePage]}</span>
          <span className={styles.dragHint}>Drag page corner or press ← →</span>
        </p>
        {readingControl}
        <div className={styles.pageDots} aria-label="Jump to page">
          {sections.map((title, index) => (
            <button
              key={title}
              type="button"
              className={styles.pageDot}
              aria-label={`Page ${index + 1}: ${title}`}
              aria-current={index === visiblePage ? 'page' : undefined}
              onClick={() => onPageChange(index)}
            >
              {index + 1}
            </button>
          ))}
        </div>
        <div className={styles.buttons}>
          <button
            type="button"
            className={styles.bombFolio}
            onClick={onDetonate}
            aria-label="Detonate website"
            title="Self-destruct"
          >
            <BombIcon size={15} />
          </button>
          <button type="button" aria-label="Previous page" onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 0}>
            <span aria-hidden="true">←</span> <span>Previous</span>
          </button>
          <button type="button" aria-label="Next page" onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === pageCount - 1}>
            <span>Next</span> <span aria-hidden="true">→</span>
          </button>
        </div>
      </nav>
    </div>
  )
}

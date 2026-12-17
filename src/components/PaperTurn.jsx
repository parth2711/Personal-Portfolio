import { useLayoutEffect, useRef } from 'react'
import { playPaperTurnSound } from '../audio/paperSound'
import styles from './PaperTurn.module.css'

const bandCount = 24
const turnDuration = 600
const releaseDuration = 340
const angleStep = Math.PI / bandCount
const edgeOverlap = 0.65

function clipAtFold(points, edge, keepRight) {
  const clipped = []
  for (let index = 0; index < points.length; index++) {
    const point = points[index]
    const previous = points[(index + points.length - 1) % points.length]
    const inside = keepRight ? point.x >= edge : point.x <= edge
    const previousInside = keepRight ? previous.x >= edge : previous.x <= edge
    if (inside !== previousInside) {
      const denom = point.x - previous.x
      const portion = denom === 0 ? 0 : (edge - previous.x) / denom
      clipped.push({ x: edge, y: previous.y + (point.y - previous.y) * portion })
    }
    if (inside) clipped.push(point)
  }
  return clipped
}

function paperOutline(points, mapX, top) {
  if (!points.length) return 'polygon(0 0, 0 0, 0 0)'
  return `polygon(${points.map(({ x, y }) => `${mapX(x)}px ${y - top}px`).join(', ')})`
}

function createBand(index, content, radius, contentWidth, width, height) {
  const angle = index * angleStep
  const front = index < bandCount / 2
  const band = document.createElement('div')
  band.className = `${styles.band} ${front ? styles.front : styles.back}`
  band.style.width = `${2 * radius * Math.sin(angleStep / 2) + edgeOverlap}px`

  const shade = (a) => (front
    ? 0.015 + 0.34 * (1 - Math.cos(a)) ** 2
    : 0.04 + 0.14 * Math.sin(a) ** 2)
  const crestHighlight = front
    ? Math.max(0, Math.sin(angle * 1.45)) * 0.18
    : Math.max(0, Math.sin((angle - Math.PI / 2) * 1.2)) * 0.08

  band.style.setProperty('--shade-start', shade(angle).toFixed(4))
  band.style.setProperty('--shade-end', shade(angle + angleStep).toFixed(4))
  band.style.setProperty('--highlight', crestHighlight.toFixed(4))

  let ink = null
  if (front) {
    ink = document.createElement('div')
    ink.className = styles.ink
    ink.style.width = `${contentWidth}px`
    ink.style.height = `${height}px`
    ink.style.transformOrigin = `${width / 2}px ${height / 2}px`
    ink.append(content.cloneNode(true))
    band.append(ink)
  }

  return { band, ink, angle }
}

function easePaperTurn(t) {
  // Brisk initial paper peel followed by a gentle settle onto the desk.
  const smooth = t * t * (3 - 2 * t)
  const settle = 1 - Math.pow(1 - t, 2.5)
  return smooth * 0.35 + settle * 0.65
}

export default function PaperTurn({
  sheets,
  page,
  forward,
  interactive = false,
  tiltRad = 9.5 * Math.PI / 180,
  controllerRef,
  onComplete,
}) {
  const foldRef = useRef(null)
  const bandsRef = useRef(null)
  const shadowRef = useRef(null)
  const castRef = useRef(null)
  const backRef = useRef(null)

  useLayoutEffect(() => {
    const face = sheets.current[page]
    const flatSheet = face?.parentElement
    const width = flatSheet?.clientWidth || 0
    const height = face?.clientHeight || 0
    const layer = bandsRef.current
    const shadow = shadowRef.current
    const cast = castRef.current
    const back = backRef.current
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')

    if (!width || !height || !face?.firstElementChild || motion.matches) {
      onComplete(true)
      return
    }

    const radius = Math.max(24, Math.min(64, width * 0.062))
    const arcLength = Math.PI * radius
    const cosine = Math.cos(tiltRad)
    const sine = Math.sin(tiltRad)
    const centerX = width / 2
    const centerY = height / 2

    const corners = [[0, 0], [width, 0], [width, height], [0, height]].map(([x, y]) => ({
      x: centerX + (x - centerX) * cosine + (y - centerY) * sine,
      y: centerY - (x - centerX) * sine + (y - centerY) * cosine,
    }))
    const left = Math.min(...corners.map(({ x }) => x))
    const right = Math.max(...corners.map(({ x }) => x))
    const top = Math.min(...corners.map(({ y }) => y))
    const bottom = Math.max(...corners.map(({ y }) => y))
    foldRef.current.style.transform = `rotate(${tiltRad}rad)`

    const content = face.firstElementChild.cloneNode(true)
    content.removeAttribute('id')
    content.querySelectorAll('[id]').forEach((element) => element.removeAttribute('id'))
    const scrollTop = face.scrollTop

    const print = document.createElement('div')
    print.className = `${styles.ink} ${styles.bleedThrough}`
    print.style.width = `${face.clientWidth}px`
    print.style.height = `${height}px`
    print.style.transform = `translate(${right - centerX}px, ${centerY - top}px) scaleX(-1) rotate(${-tiltRad}rad) translate(${-centerX}px, ${-centerY - scrollTop}px)`
    print.append(content.cloneNode(true))
    back.append(print)

    const bands = Array.from({ length: bandCount }, (_, index) =>
      createBand(index, content, radius, face.clientWidth, width, height),
    )
    layer.append(...bands.map(({ band }) => band))

    for (const element of [shadow, cast, back, ...bands.map(({ band }) => band)]) {
      element.style.top = `${top}px`
      element.style.height = `${bottom - top}px`
    }
    shadow.style.width = `${radius * 2.15}px`
    cast.style.width = `${radius * 2.7}px`
    back.style.width = `${right - left}px`

    let currentU = forward ? 0 : 1

    function draw(u) {
      const clamped = Math.max(0, Math.min(1, u))
      currentU = clamped
      const crease = right - clamped * (right - left + 2.15 * radius)
      const topBoundary = centerX + (crease - centerX + centerY * sine) / cosine
      const bottomBoundary = topBoundary - height * sine / cosine
      flatSheet.style.clipPath = `polygon(0 0, ${Math.max(0, topBoundary)}px 0, ${Math.max(0, bottomBoundary)}px 100%, 0 100%)`

      shadow.style.transform = `translateX(${crease}px)`
      shadow.style.opacity = Math.min(1, Math.max(0, (right - crease) / radius))

      const liftArc = Math.sin(clamped * Math.PI)
      cast.style.transform = `translateX(${crease + radius * 0.35}px) scaleX(${0.75 + 0.55 * liftArc})`
      cast.style.opacity = (liftArc * 0.92).toFixed(3)

      for (const { band, ink, angle } of bands) {
        const start = Math.max(left, crease + radius * angle)
        const end = Math.min(right, crease + radius * (angle + angleStep))
        band.hidden = end - start < 0.05
        if (band.hidden) continue

        const startAngle = (start - crease) / radius
        const endAngle = (end - crease) / radius
        const pitch = (startAngle + endAngle) / 2
        const x = crease + radius * Math.sin(startAngle)
        const depth = radius * (1 - Math.cos(startAngle))
        const chord = 2 * radius * Math.sin((endAngle - startAngle) / 2)
        band.style.transform = `translate3d(${x}px, 0, ${depth}px) rotateY(${-pitch}rad)`
        const outline = clipAtFold(clipAtFold(corners, start, true), end + edgeOverlap, false)
        band.style.clipPath = paperOutline(outline, (coordU) => (coordU - start) * chord / (end - start), top)
        if (ink) {
          ink.style.transform = `translate(${-start}px, ${-top}px) rotate(${-tiltRad}rad) translateY(${-scrollTop}px)`
        }
      }

      const foldedLength = right - crease - arcLength
      back.hidden = foldedLength < 0.05
      if (!back.hidden) {
        const outline = clipAtFold(corners, crease + arcLength - edgeOverlap, true)
        back.style.clipPath = paperOutline(outline, (coordU) => right - coordU, top)
        back.style.transform = `translate3d(${crease - foldedLength}px, 0, ${radius * 2}px)`
      }
    }

    let frame = null

    function animateRange(fromU, toU, durationMs, willCommit) {
      cancelAnimationFrame(frame)
      let startTime = null
      const span = toU - fromU
      if (Math.abs(span) < 0.002) {
        draw(toU)
        onComplete(willCommit)
        return
      }
      function tick(now) {
        startTime ??= now
        const t = Math.min(1, (now - startTime) / durationMs)
        const eased = easePaperTurn(t)
        draw(fromU + span * eased)
        if (t >= 1) onComplete(willCommit)
        else frame = requestAnimationFrame(tick)
      }
      frame = requestAnimationFrame(tick)
    }

    if (controllerRef) {
      controllerRef.current = {
        setProgress(u) {
          cancelAnimationFrame(frame)
          draw(u)
        },
        getProgress() {
          return currentU
        },
        release(targetU, willCommit) {
          if (willCommit) playPaperTurnSound(0.9)
          const remainingRatio = Math.max(0.28, Math.abs(targetU - currentU))
          animateRange(currentU, targetU, Math.round(releaseDuration * remainingRatio + 110), willCommit)
        },
      }
    }

    draw(forward ? 0 : 1)

    if (!interactive) {
      playPaperTurnSound(1)
      animateRange(forward ? 0 : 1, forward ? 1 : 0, turnDuration, true)
    }

    const handleAbort = () => onComplete(true)
    motion.addEventListener('change', handleAbort)
    window.addEventListener('resize', handleAbort)

    return () => {
      cancelAnimationFrame(frame)
      if (controllerRef) controllerRef.current = null
      motion.removeEventListener('change', handleAbort)
      window.removeEventListener('resize', handleAbort)
      flatSheet.style.removeProperty('clip-path')
      layer.replaceChildren()
      back.replaceChildren()
    }
  }, [controllerRef, forward, interactive, onComplete, page, sheets, tiltRad])

  return (
    <div className={styles.turn} aria-hidden="true" inert="">
      <div className={styles.fold} ref={foldRef}>
        <div className={styles.castShadow} ref={castRef} />
        <div className={styles.shadow} ref={shadowRef} />
        <div className={styles.bands} ref={bandsRef} />
        <div className={styles.backLeaf} ref={backRef} />
      </div>
    </div>
  )
}

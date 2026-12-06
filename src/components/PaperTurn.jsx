import { useLayoutEffect, useRef } from 'react'
import styles from './PaperTurn.module.css'

const bandCount = 16
const turnDuration = 530
const angleStep = Math.PI / bandCount
const tilt = 9 * Math.PI / 180
const edgeOverlap = 0.55

function clipAtFold(points, edge, keepRight) {
  const clipped = []
  for (let index = 0; index < points.length; index++) {
    const point = points[index]
    const previous = points[(index + points.length - 1) % points.length]
    const inside = keepRight ? point.x >= edge : point.x <= edge
    const previousInside = keepRight ? previous.x >= edge : previous.x <= edge
    if (inside !== previousInside) {
      const portion = (edge - previous.x) / (point.x - previous.x)
      clipped.push({ x: edge, y: previous.y + (point.y - previous.y) * portion })
    }
    if (inside) clipped.push(point)
  }
  return clipped
}

function paperOutline(points, mapX, top) {
  return `polygon(${points.map(({ x, y }) => `${mapX(x)}px ${y - top}px`).join(', ')})`
}

function createBand(index, content, radius, contentWidth, width, height) {
  const angle = index * angleStep
  const front = index < bandCount / 2
  const band = document.createElement('div')
  band.className = `${styles.band} ${front ? styles.front : styles.back}`
  band.style.width = `${2 * radius * Math.sin(angleStep / 2) + edgeOverlap}px`

  const shade = (angle) => front
    ? 0.02 + 0.32 * (1 - Math.cos(angle)) ** 2
    : 0.035 + 0.13 * Math.sin(angle) ** 2
  band.style.setProperty('--shade-start', shade(angle))
  band.style.setProperty('--shade-end', shade(angle + angleStep))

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

export default function PaperTurn({ sheets, page, forward, onComplete }) {
  const foldRef = useRef(null)
  const bandsRef = useRef(null)
  const shadowRef = useRef(null)
  const backRef = useRef(null)

  useLayoutEffect(() => {
    const face = sheets.current[page]
    const flatSheet = face.parentElement
    const width = flatSheet.clientWidth
    const height = face.clientHeight
    const layer = bandsRef.current
    const shadow = shadowRef.current
    const back = backRef.current
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    if (!width || !height || motion.matches) {
      onComplete()
      return
    }

    const radius = Math.max(23, Math.min(58, width * 0.064))
    const arcLength = Math.PI * radius
    const cosine = Math.cos(tilt)
    const sine = Math.sin(tilt)
    const centerX = width / 2
    const centerY = height / 2
    // Store the paper's corners in coordinates aligned with the fold.
    const corners = [[0, 0], [width, 0], [width, height], [0, height]].map(([x, y]) => ({
      x: centerX + (x - centerX) * cosine + (y - centerY) * sine,
      y: centerY - (x - centerX) * sine + (y - centerY) * cosine,
    }))
    const left = Math.min(...corners.map(({ x }) => x))
    const right = Math.max(...corners.map(({ x }) => x))
    const top = Math.min(...corners.map(({ y }) => y))
    const bottom = Math.max(...corners.map(({ y }) => y))
    foldRef.current.style.transform = `rotate(${tilt}rad)`

    const content = face.firstElementChild.cloneNode(true)
    content.removeAttribute('id')
    content.querySelectorAll('[id]').forEach((element) => element.removeAttribute('id'))
    const scrollTop = face.scrollTop
    const print = document.createElement('div')
    print.className = `${styles.ink} ${styles.bleedThrough}`
    print.style.width = `${face.clientWidth}px`
    print.style.height = `${height}px`
    print.style.transform = `translate(${right - centerX}px, ${centerY - top}px) scaleX(-1) rotate(${-tilt}rad) translate(${-centerX}px, ${-centerY - scrollTop}px)`
    print.append(content.cloneNode(true))
    back.append(print)
    const bands = Array.from({ length: bandCount }, (_, index) =>
      createBand(index, content, radius, face.clientWidth, width, height),
    )
    layer.append(...bands.map(({ band }) => band))
    for (const element of [shadow, back, ...bands.map(({ band }) => band)]) {
      element.style.top = `${top}px`
      element.style.height = `${bottom - top}px`
    }
    shadow.style.width = `${radius * 2.1}px`
    back.style.width = `${right - left}px`

    function draw(progress) {
      const crease = right - progress * (right - left + 2.1 * radius)
      const topBoundary = centerX + (crease - centerX + centerY * sine) / cosine
      const bottomBoundary = topBoundary - height * sine / cosine
      flatSheet.style.clipPath = `polygon(0 0, ${Math.max(0, topBoundary)}px 0, ${Math.max(0, bottomBoundary)}px 100%, 0 100%)`

      shadow.style.transform = `translateX(${crease}px)`
      shadow.style.opacity = Math.min(1, (right - crease) / radius)

      for (const { band, ink, angle } of bands) {
        // Bend the paper around a moving cylinder. Each band spans a chord of its arc.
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
        band.style.clipPath = paperOutline(outline, (u) => (u - start) * chord / (end - start), top)
        if (ink) {
          ink.style.transform = `translate(${-start}px, ${-top}px) rotate(${-tilt}rad) translateY(${-scrollTop}px)`
        }
      }

      const foldedLength = right - crease - arcLength
      back.hidden = foldedLength < 0.05
      if (!back.hidden) {
        const outline = clipAtFold(corners, crease + arcLength - edgeOverlap, true)
        back.style.clipPath = paperOutline(outline, (u) => right - u, top)
        back.style.transform = `translate3d(${crease - foldedLength}px, 0, ${radius * 2}px)`
      }
    }

    let frame
    let startTime
    function animate(now) {
      startTime ??= now
      const time = Math.min(1, (now - startTime) / turnDuration)
      const progress = time * time * (3 - 2 * time)
      draw(forward ? progress : 1 - progress)

      if (time === 1) onComplete()
      else frame = requestAnimationFrame(animate)
    }

    draw(forward ? 0 : 1)
    frame = requestAnimationFrame(animate)
    motion.addEventListener('change', onComplete)
    window.addEventListener('resize', onComplete)
    return () => {
      cancelAnimationFrame(frame)
      motion.removeEventListener('change', onComplete)
      window.removeEventListener('resize', onComplete)
      flatSheet.style.removeProperty('clip-path')
      layer.replaceChildren()
      back.replaceChildren()
    }
  }, [forward, onComplete, page, sheets])

  return (
    <div className={styles.turn} aria-hidden="true" inert="">
      <div className={styles.fold} ref={foldRef}>
        <div className={styles.shadow} ref={shadowRef} />
        <div className={styles.bands} ref={bandsRef} />
        <div className={styles.backLeaf} ref={backRef} />
      </div>
    </div>
  )
}

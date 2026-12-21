import { useEffect, useRef } from 'react'

export const BG_MODES = [
  { id: 'dots', label: 'Dots' },
  { id: 'waves', label: 'Waves' },
  { id: 'stars', label: 'Stars' },
  { id: 'grid', label: 'Grid' },
  { id: 'threads', label: 'Threads' },
]

/**
 * ReactBits-inspired interactive Canvas2D background supporting
 * dots, waves, stars (constellation), grid (squares), and threads.
 */
export default function DotGrid({ mode = 'dots', className = '' }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let width = 0
    let height = 0
    let dpr = 1
    let frameId = null
    let pointer = { x: -9999, y: -9999, active: false }
    let shockwaves = []

    const spacing = 34
    let dots = []
    let stars = []

    function rebuildScene() {
      const rect = canvas.getBoundingClientRect()
      width = rect.width
      height = rect.height
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      dots = []
      const cols = Math.ceil(width / spacing) + 1
      const rows = Math.ceil(height / spacing) + 1
      const offsetX = (width - (cols - 1) * spacing) / 2
      const offsetY = (height - (rows - 1) * spacing) / 2
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const bx = offsetX + c * spacing
          const by = offsetY + r * spacing
          dots.push({ bx, by, x: bx, y: by, vx: 0, vy: 0 })
        }
      }

      const starCount = Math.min(85, Math.max(36, Math.floor((width * height) / 18000)))
      stars = Array.from({ length: starCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: 1 + Math.random() * 1.4,
      }))
    }

    function onPointerMove(event) {
      const rect = canvas.getBoundingClientRect()
      pointer = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
        active: true,
      }
    }

    function onPointerLeave() {
      pointer.active = false
    }

    function onPointerDown(event) {
      const rect = canvas.getBoundingClientRect()
      shockwaves.push({
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
        radius: 0,
        alpha: 1,
      })
      if (shockwaves.length > 4) shockwaves.shift()
    }

    rebuildScene()
    window.addEventListener('resize', rebuildScene)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerleave', onPointerLeave)
    window.addEventListener('pointerdown', onPointerDown, { passive: true })

    let time = 0

    function drawDots() {
      ctx.clearRect(0, 0, width, height)
      for (let i = shockwaves.length - 1; i >= 0; i--) {
        shockwaves[i].radius += 9
        shockwaves[i].alpha *= 0.94
        if (shockwaves[i].alpha < 0.03) shockwaves.splice(i, 1)
      }

      const influenceRadius = 150
      for (let i = 0; i < dots.length; i++) {
        const d = dots[i]
        let tx = d.bx
        let ty = d.by
        let boost = 0

        if (!reduced && pointer.active) {
          const dx = d.bx - pointer.x
          const dy = d.by - pointer.y
          const dist = Math.hypot(dx, dy)
          if (dist < influenceRadius && dist > 0.1) {
            const force = 1 - dist / influenceRadius
            tx += (dx / dist) * force * 14
            ty += (dy / dist) * force * 14
            boost = force
          }
        }

        for (let s = 0; s < shockwaves.length; s++) {
          const wave = shockwaves[s]
          const dx = d.bx - wave.x
          const dy = d.by - wave.y
          const dist = Math.hypot(dx, dy)
          const band = Math.abs(dist - wave.radius)
          if (band < 48 && dist > 0.1) {
            const push = (1 - band / 48) * wave.alpha * 16
            tx += (dx / dist) * push
            ty += (dy / dist) * push
            boost = Math.max(boost, (1 - band / 48) * wave.alpha)
          }
        }

        d.vx = (d.vx + (tx - d.x) * 0.18) * 0.72
        d.vy = (d.vy + (ty - d.y) * 0.18) * 0.72
        d.x += d.vx
        d.y += d.vy

        const alpha = 0.16 + boost * 0.68
        const radius = 1.2 + boost * 1.65
        ctx.fillStyle = boost > 0.25
          ? `rgba(226, 232, 240, ${alpha.toFixed(3)})`
          : `rgba(148, 163, 184, ${alpha.toFixed(3)})`
        ctx.beginPath()
        ctx.arc(d.x, d.y, radius, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    function drawWaves() {
      ctx.clearRect(0, 0, width, height)
      time += 0.014
      const lines = 12
      const stepX = 28

      for (let l = 0; l < lines; l++) {
        const baseY = (height / (lines + 1)) * (l + 1)
        const alpha = 0.08 + (l % 3) * 0.035
        ctx.strokeStyle = `rgba(186, 198, 218, ${alpha})`
        ctx.lineWidth = 1
        ctx.beginPath()
        for (let x = 0; x <= width + stepX; x += stepX) {
          let y =
            baseY +
            Math.sin(x * 0.0045 + time + l * 0.55) * 22 +
            Math.cos(x * 0.0022 - time * 0.7 + l) * 12
          if (!reduced && pointer.active) {
            const dx = x - pointer.x
            const dy = y - pointer.y
            const dist = Math.hypot(dx, dy)
            if (dist < 170) {
              y += ((1 - dist / 170) * (dy >= 0 ? 1 : -1)) * 22
            }
          }
          if (x === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.stroke()
      }
    }

    function drawStars() {
      ctx.clearRect(0, 0, width, height)
      const linkDist = 135
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i]
        if (!reduced) {
          s.x += s.vx
          s.y += s.vy
          if (s.x < 0 || s.x > width) s.vx *= -1
          if (s.y < 0 || s.y > height) s.vy *= -1
        }
        ctx.fillStyle = 'rgba(226, 232, 240, 0.55)'
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fill()

        for (let j = i + 1; j < stars.length; j++) {
          const b = stars[j]
          const dist = Math.hypot(s.x - b.x, s.y - b.y)
          if (dist < linkDist) {
            const alpha = (1 - dist / linkDist) * 0.22
            ctx.strokeStyle = `rgba(148, 163, 184, ${alpha.toFixed(3)})`
            ctx.lineWidth = 0.85
            ctx.beginPath()
            ctx.moveTo(s.x, s.y)
            ctx.lineTo(b.x, b.y)
            ctx.stroke()
          }
        }

        if (!reduced && pointer.active) {
          const pDist = Math.hypot(s.x - pointer.x, s.y - pointer.y)
          if (pDist < 175) {
            const alpha = (1 - pDist / 175) * 0.42
            ctx.strokeStyle = `rgba(147, 197, 253, ${alpha.toFixed(3)})`
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(s.x, s.y)
            ctx.lineTo(pointer.x, pointer.y)
            ctx.stroke()
          }
        }
      }
    }

    function drawSquares() {
      ctx.clearRect(0, 0, width, height)
      time += 0.35
      const size = 48
      const ox = (time % size) - size
      const oy = ((time * 0.65) % size) - size

      ctx.lineWidth = 1
      for (let x = ox; x < width + size; x += size) {
        for (let y = oy; y < height + size; y += size) {
          let highlight = 0
          if (!reduced && pointer.active) {
            const cx = x + size / 2
            const cy = y + size / 2
            const dist = Math.hypot(cx - pointer.x, cy - pointer.y)
            if (dist < 140) highlight = 1 - dist / 140
          }
          if (highlight > 0.05) {
            ctx.fillStyle = `rgba(147, 197, 253, ${(highlight * 0.14).toFixed(3)})`
            ctx.fillRect(x, y, size, size)
          }
          ctx.strokeStyle = highlight > 0.1
            ? `rgba(226, 232, 240, ${(0.08 + highlight * 0.25).toFixed(3)})`
            : 'rgba(148, 163, 184, 0.075)'
          ctx.strokeRect(x, y, size, size)
        }
      }
    }

    function drawThreads() {
      ctx.clearRect(0, 0, width, height)
      time += 0.018
      const count = 18
      const centerY = height * 0.5
      const stepX = 24

      for (let i = 0; i < count; i++) {
        const offset = (i - count / 2) * 7.5
        const alpha = 0.06 + (1 - Math.abs(i - count / 2) / (count / 2)) * 0.14
        ctx.strokeStyle = `rgba(203, 213, 225, ${alpha.toFixed(3)})`
        ctx.lineWidth = 1.05
        ctx.beginPath()

        for (let x = 0; x <= width + stepX; x += stepX) {
          const wave = Math.sin(x * 0.0038 + time + i * 0.28) * 34 + Math.cos(x * 0.006 - time * 0.8) * 14
          let y = centerY + offset + wave * (0.4 + (i / count) * 0.7)
          if (!reduced && pointer.active) {
            const dx = x - pointer.x
            const dy = y - pointer.y
            const dist = Math.hypot(dx, dy)
            if (dist < 180 && dist > 0.1) {
              const force = (1 - dist / 180) * 42
              y += dy >= 0 ? force : -force
            }
          }
          if (x === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.stroke()
      }
    }

    function tick() {
      if (mode === 'waves') drawWaves()
      else if (mode === 'stars') drawStars()
      else if (mode === 'grid') drawSquares()
      else if (mode === 'threads') drawThreads()
      else drawDots()

      if (!reduced) frameId = requestAnimationFrame(tick)
    }

    tick()

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', rebuildScene)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerleave', onPointerLeave)
      window.removeEventListener('pointerdown', onPointerDown)
    }
  }, [mode])

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
    />
  )
}

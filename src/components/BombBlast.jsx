import { useEffect, useRef } from 'react'

export function BombIcon({ size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="11" cy="14" r="7" />
      <path d="M15.5 8.5l2.5-2.5" />
      <path d="M18 6c1-1.5 2.5-1.5 3.5-1" />
      <path d="M19.5 2.5v2" />
      <path d="M21.5 4.5h-2" />
    </svg>
  )
}

export function AshField() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let w = window.innerWidth
    let h = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let frameId = null

    function resize() {
      w = window.innerWidth
      h = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(w * dpr)
      canvas.height = Math.floor(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize)

    const specks = Array.from({ length: 65 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vy: 0.3 + Math.random() * 0.65,
      vx: (Math.random() - 0.5) * 0.45,
      size: 1 + Math.random() * 2.2,
      alpha: 0.14 + Math.random() * 0.35,
    }))

    function tick() {
      ctx.clearRect(0, 0, w, h)
      for (const s of specks) {
        s.x += s.vx + Math.sin(s.y * 0.015) * 0.25
        s.y += s.vy
        if (s.y > h) {
          s.y = -4
          s.x = Math.random() * w
        }
        ctx.fillStyle = `rgba(190, 190, 198, ${s.alpha})`
        ctx.fillRect(s.x, s.y, s.size, s.size)
      }
      frameId = requestAnimationFrame(tick)
    }

    frameId = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 0,
      }}
    />
  )
}

export default function BombBlast({ origin }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const w = window.innerWidth
    const h = window.innerHeight
    canvas.width = Math.floor(w * dpr)
    canvas.height = Math.floor(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const ox = origin?.x ?? w / 2
    const oy = origin?.y ?? h - 40
    const start = performance.now()
    const impactDelay = 180

    const fuseSparks = []

    const sparks = Array.from({ length: 260 }, () => {
      const angle = Math.random() * Math.PI * 2
      const speed = 6 + Math.random() * 34
      return {
        x: ox,
        y: oy,
        px: ox,
        py: oy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 6,
        size: 1.5 + Math.random() * 4,
        life: 1,
        decay: 0.009 + Math.random() * 0.015,
        color: Math.random() > 0.6 ? '#ffffff' : Math.random() > 0.45 ? '#fde047' : Math.random() > 0.35 ? '#fb923c' : '#ef4444',
      }
    })

    const shards = Array.from({ length: 85 }, () => {
      const angle = Math.random() * Math.PI * 2
      const speed = 4 + Math.random() * 24
      return {
        x: ox,
        y: oy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 7,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.42,
        w: 7 + Math.random() * 18,
        h: 4 + Math.random() * 12,
        life: 1,
        decay: 0.007 + Math.random() * 0.009,
        color: Math.random() > 0.45 ? '#f4f4f6' : Math.random() > 0.4 ? '#3f3f46' : '#fb923c',
      }
    })

    const smokes = Array.from({ length: 38 }, () => {
      const angle = Math.random() * Math.PI * 2
      const speed = 1.5 + Math.random() * 8
      return {
        x: ox,
        y: oy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 3.2,
        r: 18 + Math.random() * 34,
        grow: 1.1 + Math.random() * 1.2,
        life: 1,
        decay: 0.008 + Math.random() * 0.007,
      }
    })

    let fireballR = 16
    let fireballA = 1
    let ring1R = 12
    let ring1A = 1
    let ring2R = 6
    let ring2A = 0.95
    let ring3R = 2
    let ring3A = 0.85
    let flashA = 0.92
    let frameId = null

    function draw(now) {
      const elapsed = now - start
      ctx.clearRect(0, 0, w, h)

      if (elapsed < impactDelay) {
        for (let i = 0; i < 4; i++) {
          const a = Math.random() * Math.PI * 2
          const sp = 2 + Math.random() * 5
          fuseSparks.push({
            x: ox,
            y: oy,
            vx: Math.cos(a) * sp,
            vy: Math.sin(a) * sp - 2,
            life: 1,
          })
        }
        for (let i = fuseSparks.length - 1; i >= 0; i--) {
          const f = fuseSparks[i]
          f.x += f.vx
          f.y += f.vy
          f.vy += 0.16
          f.life -= 0.08
          if (f.life <= 0) {
            fuseSparks.splice(i, 1)
            continue
          }
          ctx.fillStyle = `rgba(253, 224, 71, ${f.life})`
          ctx.fillRect(f.x, f.y, 3, 3)
        }
        const pulse = 10 + Math.sin(elapsed * 0.1) * 5
        ctx.fillStyle = 'rgba(239, 68, 68, 0.85)'
        ctx.beginPath()
        ctx.arc(ox, oy, pulse, 0, Math.PI * 2)
        ctx.fill()
        frameId = requestAnimationFrame(draw)
        return
      }

      // Blinding thermal flash
      if (flashA > 0.01) {
        ctx.fillStyle = `rgba(255, 248, 232, ${flashA.toFixed(3)})`
        ctx.fillRect(0, 0, w, h)
        flashA *= 0.8
      }

      // Expanding fireball core
      if (fireballA > 0.02) {
        const grad = ctx.createRadialGradient(ox, oy, 0, ox, oy, fireballR)
        grad.addColorStop(0, `rgba(255, 255, 255, ${fireballA.toFixed(3)})`)
        grad.addColorStop(0.28, `rgba(253, 224, 71, ${(fireballA * 0.92).toFixed(3)})`)
        grad.addColorStop(0.62, `rgba(234, 88, 12, ${(fireballA * 0.7).toFixed(3)})`)
        grad.addColorStop(1, 'rgba(127, 29, 29, 0)')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(ox, oy, fireballR, 0, Math.PI * 2)
        ctx.fill()
        fireballR += 26
        fireballA *= 0.91
      }

      // Smoke plumes
      for (const sm of smokes) {
        if (sm.life <= 0) continue
        sm.x += sm.vx
        sm.y += sm.vy
        sm.vx *= 0.96
        sm.vy *= 0.96
        sm.r += sm.grow
        sm.life -= sm.decay
        ctx.fillStyle = `rgba(48, 50, 58, ${Math.max(0, sm.life * 0.42).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(sm.x, sm.y, sm.r, 0, Math.PI * 2)
        ctx.fill()
      }

      // Triple supersonic shockwaves
      if (ring1A > 0.02) {
        ctx.strokeStyle = `rgba(255, 255, 255, ${ring1A.toFixed(3)})`
        ctx.lineWidth = 5
        ctx.beginPath()
        ctx.arc(ox, oy, ring1R, 0, Math.PI * 2)
        ctx.stroke()
        ring1R += 40
        ring1A *= 0.89
      }

      if (ring2A > 0.02) {
        ctx.strokeStyle = `rgba(251, 146, 60, ${ring2A.toFixed(3)})`
        ctx.lineWidth = 7
        ctx.beginPath()
        ctx.arc(ox, oy, ring2R, 0, Math.PI * 2)
        ctx.stroke()
        ring2R += 27
        ring2A *= 0.91
      }

      if (ring3A > 0.02) {
        ctx.strokeStyle = `rgba(239, 68, 68, ${ring3A.toFixed(3)})`
        ctx.lineWidth = 4
        ctx.beginPath()
        ctx.arc(ox, oy, ring3R, 0, Math.PI * 2)
        ctx.stroke()
        ring3R += 18
        ring3A *= 0.93
      }

      // Tumbling shards
      let alive = false
      for (const sh of shards) {
        if (sh.life <= 0) continue
        alive = true
        sh.x += sh.vx
        sh.y += sh.vy
        sh.vy += 0.36
        sh.vx *= 0.985
        sh.rot += sh.vrot
        sh.life -= sh.decay
        ctx.save()
        ctx.globalAlpha = Math.max(0, sh.life)
        ctx.translate(sh.x, sh.y)
        ctx.rotate(sh.rot)
        ctx.fillStyle = sh.color
        ctx.fillRect(-sh.w / 2, -sh.h / 2, sh.w, sh.h)
        ctx.restore()
      }

      // High-velocity spark streaks
      for (const sp of sparks) {
        if (sp.life <= 0) continue
        alive = true
        sp.px = sp.x
        sp.py = sp.y
        sp.x += sp.vx
        sp.y += sp.vy
        sp.vy += 0.3
        sp.vx *= 0.975
        sp.life -= sp.decay
        ctx.globalAlpha = Math.max(0, sp.life)
        ctx.strokeStyle = sp.color
        ctx.lineWidth = sp.size
        ctx.beginPath()
        ctx.moveTo(sp.px, sp.py)
        ctx.lineTo(sp.x, sp.y)
        ctx.stroke()
      }
      ctx.globalAlpha = 1

      if (alive || ring1A > 0.02 || ring2A > 0.02 || ring3A > 0.02 || flashA > 0.01) {
        frameId = requestAnimationFrame(draw)
      }
    }

    frameId = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frameId)
  }, [origin])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 120,
      }}
    />
  )
}

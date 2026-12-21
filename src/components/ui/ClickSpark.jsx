import { useEffect, useRef } from 'react'

export default function ClickSpark({ color = '#f4f4f6', sparkCount = 8, children, className = '' }) {
  const canvasRef = useRef(null)
  const sparksRef = useRef([])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frameId = null
    let dpr = 1

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(window.innerWidth * dpr)
      canvas.height = Math.floor(window.innerHeight * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize)

    function draw(now) {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      sparksRef.current = sparksRef.current.filter((spark) => {
        const elapsed = now - spark.start
        if (elapsed > 360) return false
        const progress = elapsed / 360
        const eased = 1 - Math.pow(1 - progress, 3)
        const dist = eased * 24
        const len = (1 - progress) * 8

        ctx.strokeStyle = color
        ctx.globalAlpha = 1 - progress
        ctx.lineWidth = 1.5
        ctx.beginPath()
        const x1 = spark.x + Math.cos(spark.angle) * dist
        const y1 = spark.y + Math.sin(spark.angle) * dist
        const x2 = spark.x + Math.cos(spark.angle) * (dist + len)
        const y2 = spark.y + Math.sin(spark.angle) * (dist + len)
        ctx.moveTo(x1, y1)
        ctx.lineTo(x2, y2)
        ctx.stroke()
        return true
      })
      ctx.globalAlpha = 1

      if (sparksRef.current.length > 0) {
        frameId = requestAnimationFrame(draw)
      } else {
        frameId = null
      }
    }

    function onClick(event) {
      if (reduced) return
      const now = performance.now()
      for (let i = 0; i < sparkCount; i++) {
        sparksRef.current.push({
          x: event.clientX,
          y: event.clientY,
          angle: (Math.PI * 2 * i) / sparkCount,
          start: now,
        })
      }
      if (!frameId) frameId = requestAnimationFrame(draw)
    }

    window.addEventListener('pointerdown', onClick, { passive: true })
    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointerdown', onClick)
    }
  }, [color, sparkCount])

  return (
    <div className={className} style={{ position: 'relative' }}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          inset: 0,
          width: '100vw',
          height: '100vh',
          pointerEvents: 'none',
          zIndex: 85,
        }}
      />
      {children}
    </div>
  )
}

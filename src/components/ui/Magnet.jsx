import { useRef } from 'react'

export default function Magnet({ children, strength = 0.24, className = '' }) {
  const ref = useRef(null)
  const frame = useRef(null)

  function handleMove(event) {
    const el = ref.current
    if (!el || event.pointerType === 'touch') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const rect = el.getBoundingClientRect()
    const dx = (event.clientX - (rect.left + rect.width / 2)) * strength
    const dy = (event.clientY - (rect.top + rect.height / 2)) * strength

    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      el.style.transition = 'transform 120ms cubic-bezier(0.22, 1, 0.36, 1)'
      el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`
    })
  }

  function handleLeave() {
    const el = ref.current
    if (!el) return
    cancelAnimationFrame(frame.current)
    el.style.transition = 'transform 360ms cubic-bezier(0.22, 1, 0.36, 1)'
    el.style.transform = 'translate3d(0, 0, 0)'
  }

  return (
    <span
      ref={ref}
      className={className}
      style={{ display: 'inline-flex', willChange: 'transform' }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
    >
      {children}
    </span>
  )
}

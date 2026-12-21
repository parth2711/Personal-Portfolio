import { useRef } from 'react'
import styles from './SpotlightCard.module.css'

export default function SpotlightCard({ children, className = '', as: Tag = 'div', ...props }) {
  const ref = useRef(null)
  const frame = useRef(null)

  function handleMove(event) {
    const el = ref.current
    if (!el || event.pointerType === 'touch') return
    const rect = el.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top
    cancelAnimationFrame(frame.current)
    frame.current = requestAnimationFrame(() => {
      el.style.setProperty('--mx', `${x.toFixed(1)}px`)
      el.style.setProperty('--my', `${y.toFixed(1)}px`)
    })
  }

  return (
    <Tag
      ref={ref}
      className={`${styles.card} ${className}`}
      onPointerMove={handleMove}
      {...props}
    >
      {children}
    </Tag>
  )
}

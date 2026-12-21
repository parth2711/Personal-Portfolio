import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

export default function RotatingText({
  texts,
  interval = 2600,
  className = '',
}) {
  const [index, setIndex] = useState(0)
  const reduced = useReducedMotion()
  const maxChars = Math.max(...texts.map((t) => t.length))

  useEffect(() => {
    if (reduced || texts.length <= 1) return
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % texts.length)
    }, interval)
    return () => clearInterval(timer)
  }, [interval, reduced, texts.length])

  if (reduced) {
    return <span className={className}>{texts[0]}</span>
  }

  return (
    <span
      className={className}
      style={{
        display: 'inline-block',
        position: 'relative',
        overflow: 'hidden',
        verticalAlign: 'bottom',
        minWidth: `${Math.ceil(maxChars * 0.62)}ch`,
      }}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={texts[index]}
          style={{ display: 'inline-block', willChange: 'transform, opacity' }}
          initial={{ y: '60%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-60%', opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          {texts[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

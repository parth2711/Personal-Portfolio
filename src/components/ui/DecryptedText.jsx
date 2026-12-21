import { useEffect, useRef, useState } from 'react'

const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'

export default function DecryptedText({
  text,
  animateOn = 'hover',
  speed = 28,
  className = '',
}) {
  const [display, setDisplay] = useState(text)
  const intervalRef = useRef(null)

  function trigger() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(text)
      return
    }
    clearInterval(intervalRef.current)
    let iteration = 0
    intervalRef.current = setInterval(() => {
      iteration += 0.6
      const next = text
        .split('')
        .map((char, idx) => {
          if (char === ' ') return ' '
          if (idx < iteration) return char
          return charset[Math.floor(Math.random() * charset.length)]
        })
        .join('')
      setDisplay(next)
      if (iteration >= text.length) {
        clearInterval(intervalRef.current)
        setDisplay(text)
      }
    }, speed)
  }

  useEffect(() => {
    setDisplay(text)
    if (animateOn === 'mount') trigger()
    return () => clearInterval(intervalRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])

  return (
    <span
      className={className}
      onMouseEnter={animateOn === 'hover' ? trigger : undefined}
    >
      {display}
    </span>
  )
}

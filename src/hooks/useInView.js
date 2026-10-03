import { useEffect, useRef, useState } from 'react'

export function useInView(options = {}) {
  const ref = useRef(null)
  const [inView, setInView] = useState(true)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // Use a short delay to trigger the reveal animation after the page renders
    const timer = setTimeout(() => {
      setInView(true)
    }, 200)

    return () => clearTimeout(timer)
  }, [])

  return [ref, inView]
}

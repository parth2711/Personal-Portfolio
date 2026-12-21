import { useCallback, useEffect, useRef, useState } from 'react'

const STORAGE_KEY = 'pj_press_secrets_v1'
const VALID_SECRETS = new Set(['masthead', 'devnote', 'palette', 'konami', 'nightmode', 'nightowl'])
export const TOTAL_SECRETS = VALID_SECRETS.size

const KONAMI = [
  'ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown',
  'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight',
  'b', 'a',
]

let consolePrinted = false

function readStored() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    if (!Array.isArray(raw)) return []
    const cleaned = [...new Set(raw.filter((id) => VALID_SECRETS.has(id)))]
    if (cleaned.length !== raw.length) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned))
    }
    return cleaned
  } catch {
    return []
  }
}

export function useEasterEggs() {
  const [unlocked, setUnlocked] = useState(readStored)
  const [toast, setToast] = useState(null)
  const [extraEdition, setExtraEdition] = useState(false)
  const keyBuffer = useRef([])
  const timerRef = useRef(null)

  const unlock = useCallback((id, title, detail) => {
    if (!VALID_SECRETS.has(id)) return
    setUnlocked((prev) => {
      const next = prev.includes(id) ? prev : [...prev, id]
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      } catch {
        /* Ignore storage restrictions. */
      }
      setToast({
        title,
        detail,
        count: next.length,
        total: TOTAL_SECRETS,
      })
      clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setToast(null), 4200)
      return next
    })
  }, [])

  useEffect(() => {
    if (consolePrinted) return
    consolePrinted = true
    // eslint-disable-next-line no-console
    console.log(
      '%c PARTH JANGIR %c\nPress Ctrl+K (or /) for the command palette.\nTry triple-clicking the masthead or entering the Konami code.',
      'background:#141414;color:#ffffff;padding:4px 8px;font-family:Georgia,serif;font-size:14px;font-weight:bold;',
      'color:#525252;font-family:monospace;font-size:11px;',
    )
  }, [])

  useEffect(() => {
    function onKeyDown(event) {
      const target = event.target
      if (target instanceof Element && target.closest('input, textarea, select, [contenteditable="true"]')) {
        return
      }
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
      keyBuffer.current = [...keyBuffer.current.slice(-11), key]

      const recent = keyBuffer.current
      const matchesKonami =
        recent.length >= KONAMI.length &&
        KONAMI.every((code, idx) => recent[recent.length - KONAMI.length + idx] === code)
      const recentChars = recent.filter((k) => k.length === 1).join('')
      const matchesWord = recentChars.endsWith('extra') || recentChars.endsWith('press')

      if (matchesKonami || matchesWord) {
        keyBuffer.current = []
        setExtraEdition((prev) => !prev)
        unlock(
          'konami',
          'EXTRA EDITION UNLOCKED',
          'Collector banner toggled. Enter again to dismiss.',
        )
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      clearTimeout(timerRef.current)
    }
  }, [unlock])

  return { unlocked, toast, dismissToast: () => setToast(null), extraEdition, setExtraEdition, unlock }
}

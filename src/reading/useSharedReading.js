import { useCallback, useEffect, useRef, useState } from 'react'

function readInvitation() {
  const id = new URLSearchParams(location.hash.slice(1)).get('read')
  return /^portfolio-[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id) ? id : null
}

export function useSharedReading(pageCount) {
  const [page, setPage] = useState(0)
  const [invitation, setInvitation] = useState(readInvitation)
  const [status, setStatus] = useState({ name: 'idle' })
  const [attempt, setAttempt] = useState(null)
  const session = useRef(null)
  const current = useRef(0)

  const showPage = useCallback((next) => {
    current.current = next
    setPage(next)
  }, [])

  const navigate = useCallback((next) => {
    showPage(next)
    session.current?.turn(next)
  }, [showPage])

  useEffect(() => {
    if (!attempt) return
    let cancelled = false
    import('./session').then(({ connectSession }) => {
      if (cancelled) return
      session.current = connectSession({
        hostId: attempt.hostId, getPage: () => current.current, pageCount,
        onPage: showPage, onStatus: setStatus,
      })
    }).catch(() => {
      if (!cancelled) setStatus({ name: 'error', message: 'Shared reading is unavailable in this browser.' })
    })
    const close = () => session.current?.close()
    window.addEventListener('pagehide', close)
    return () => {
      cancelled = true
      window.removeEventListener('pagehide', close)
      close()
      session.current = null
    }
  }, [attempt, pageCount, showPage])

  function start() {
    setStatus({ name: 'connecting' })
    setAttempt({ hostId: invitation })
  }

  function leave() {
    session.current?.close()
    setAttempt(null)
    setStatus({ name: 'idle' })
    if (invitation) {
      history.replaceState(history.state, '', location.pathname + location.search)
      setInvitation(null)
    }
  }

  return { page, navigate, status, invitation, start, leave }
}

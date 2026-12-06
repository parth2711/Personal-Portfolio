import { useEffect, useRef, useState } from 'react'
import styles from './ReadingInvite.module.css'

export default function ReadingInvite({ reading }) {
  const { invitation, status, start, leave } = reading
  const [open, setOpen] = useState(Boolean(invitation))
  const [copied, setCopied] = useState(false)
  const root = useRef(null)
  const trigger = useRef(null)
  const field = useRef(null)
  const active = status.name === 'connected'
  const waiting = status.name === 'waiting'
  const link = waiting ? new URL('#read=' + status.id, window.location.href).href : ''

  useEffect(() => {
    if (!open) return
    function outside(event) {
      if (!root.current?.contains(event.target)) setOpen(false)
    }
    function onKey(event) {
      if (event.key === 'Escape') {
        setOpen(false)
        trigger.current?.focus()
      }
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link)
      setCopied(true)
    } catch {
      field.current?.focus()
      field.current?.select()
    }
  }

  const description = {
    idle: invitation ? 'Join the other reader to turn pages together.' : 'Invite one reader. Either of you can turn the page.',
    connecting: 'Connecting to the reading session…',
    waiting: 'Send this link to one reader and keep this tab open.',
    connected: 'You’re reading with one other person. Either of you can turn the page.',
    error: status.message,
  }[status.name]

  return (
    <div className={styles.invite} ref={root}>
      <button type="button" className={styles.trigger} ref={trigger} aria-expanded={open}
        aria-controls="reading-invite" onClick={() => setOpen(!open)}>
        <span className={styles.spread} aria-hidden="true" />
        {active ? 'Reading together' : invitation ? 'Reading invitation' : 'Read together'}
      </button>
      <section id="reading-invite" aria-label="Shared reading" className={styles.panel} hidden={!open}>
        <h2>Read together</h2>
        <p role="status">{description}</p>
        {waiting && <input ref={field} aria-label="Invitation link" value={link} readOnly onFocus={(e) => e.target.select()} />}
        <div className={styles.actions}>
          {(status.name === 'idle' || status.name === 'error') &&
            <button type="button" className="action" onClick={() => { setCopied(false); start() }}>
              {invitation ? 'Join session' : 'Create invite'}
            </button>}
          {waiting && <button className="action" type="button" onClick={copyLink}>{copied ? 'Link copied' : 'Copy link'}</button>}
          {(invitation || status.name !== 'idle') && <button className={styles.leave} type="button" onClick={() => {
            leave()
            setOpen(false)
            trigger.current.focus()
          }}>{active ? 'Leave session' : 'Close session'}</button>}
        </div>
      </section>
    </div>
  )
}

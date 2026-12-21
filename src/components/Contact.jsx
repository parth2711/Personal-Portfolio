import { useState } from 'react'
import emailjs from '@emailjs/browser'
import { personalInfo, profiles } from '../data/portfolio'
import Magnet from './ui/Magnet'
import SpotlightCard from './ui/SpotlightCard'
import styles from './Contact.module.css'

export default function Contact({ unlockedCount = 0, totalSecrets = 5 }) {
  const [status, setStatus] = useState('idle')
  const [copiedEmail, setCopiedEmail] = useState(false)
  const [showHint, setShowHint] = useState(false)

  async function send(event) {
    event.preventDefault()
    if (status === 'sending') return

    const form = event.currentTarget
    const fields = new FormData(form)
    const message = {
      from_name: fields.get('name').trim(),
      from_email: fields.get('email').trim(),
      message: fields.get('message').trim(),
    }
    if (!message.from_name || !message.message) {
      setStatus('empty')
      return
    }

    setStatus('sending')
    try {
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        message,
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
      )
      form.reset()
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(personalInfo.email)
      setCopiedEmail(true)
      setTimeout(() => setCopiedEmail(false), 2400)
    } catch {
      window.location.href = `mailto:${personalInfo.email}`
    }
  }

  return (
    <section id="contact" className="sheet-section" aria-labelledby="contact-title">
      <header className="section-masthead">
        <div className="section-kicker-bar">
          <span>Correspondence &amp; Directory</span>
          <span>Open to Internships &amp; Collaborations</span>
        </div>
        <h2 id="contact-title" className="section-title">Dispatch &amp; Contact</h2>
      </header>

      <div className={styles.grid}>
        <div className={styles.formCol}>
          <SpotlightCard className={styles.dispatchCard}>
            <div className={styles.dispatchTop}>
              <div>
                <h3 className="subheading">Send a Dispatch</h3>
                <p className={styles.dispatchLead}>
                  Direct wire for internships, engineering collaborations, or technical conversations.
                </p>
              </div>
              {status === 'sent' && (
                <span className={styles.postmark} role="status">DISPATCHED</span>
              )}
            </div>

            <form className={styles.form} onSubmit={send}>
              <div className={styles.fields}>
                <div className={styles.fieldRow}>
                  <div>
                    <label htmlFor="contact-name">Sender Name</label>
                    <input id="contact-name" name="name" autoComplete="name" required />
                  </div>
                  <div>
                    <label htmlFor="contact-email">Return Email</label>
                    <input id="contact-email" name="email" type="email" autoComplete="email" required />
                  </div>
                </div>
                <label htmlFor="contact-message">Dispatch Message</label>
                <textarea id="contact-message" name="message" rows="5" required />
              </div>

              <div className={styles.submitRow}>
                <Magnet strength={0.2}>
                  <button className="action" type="submit" disabled={status === 'sending'}>
                    {status === 'sending' ? 'Transmitting…' : 'Transmit dispatch'}
                  </button>
                </Magnet>
                {status === 'sent' && (
                  <p className={styles.feedback} role="status">Your dispatch was delivered.</p>
                )}
                {status === 'empty' && (
                  <p className={styles.error} role="alert">Enter your name and a message.</p>
                )}
                {status === 'error' && (
                  <p className={styles.error} role="alert">
                    Your message couldn’t be sent. Try again or email directly.
                  </p>
                )}
              </div>
            </form>
          </SpotlightCard>
        </div>

        <aside className={styles.directoryCol} aria-label="Public directory and edition colophon">
          <div className={styles.wireBox}>
            <h3 className="subheading">Direct Telegraph</h3>
            <address className={styles.address}>
              <a href={`mailto:${personalInfo.email}`}>{personalInfo.email}</a>
              <button type="button" className={styles.copyBtn} onClick={copyEmail}>
                {copiedEmail ? 'Copied ✓' : 'Copy address'}
              </button>
            </address>
          </div>

          <div className={styles.classifieds}>
            <h3 className="subheading">Classified Directory</h3>
            <ul className={styles.profiles} aria-label="Professional profiles">
              {profiles.map(({ name, handle, url, beat }) => (
                <li key={name}>
                  <a href={url} target="_blank" rel="noreferrer">
                    <div>
                      <strong>{name}</strong>
                      <span>{beat}</span>
                    </div>
                    <span className={styles.handle}>{handle}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.colophon}>
            <h3 className="subheading">Edition Colophon</h3>
            <p>
              Typeset in <em>Baskervville</em> &amp; <em>Instrument Sans</em>. Drag any page corner to peel and turn sheets, press <code>Ctrl K</code> for the Command Desk, or invite a friend with <strong>Read together</strong> below.
            </p>
            <div className={styles.secretsRow}>
              <span>Pressroom Secrets: <strong>{unlockedCount}/{totalSecrets}</strong></span>
              <button type="button" className={styles.hintBtn} onClick={() => setShowHint((v) => !v)}>
                {showHint ? 'Hide clues' : 'Clues'}
              </button>
            </div>
            {showHint && (
              <p className={styles.clues}>
                Try triple-clicking the Front Page masthead, clicking the DevAct pull-quote, opening <code>Ctrl K</code>, or entering the Konami code.
              </p>
            )}
          </div>
        </aside>
      </div>
    </section>
  )
}

import { useState } from 'react'
import emailjs from '@emailjs/browser'
import { personalInfo, profiles } from '../data/portfolio'
import styles from './Contact.module.css'

export default function Contact() {
  const [status, setStatus] = useState('idle')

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

  return (
    <section id="contact" className="sheet-section" aria-labelledby="contact-title">
      <h2 id="contact-title" className="section-title">Contact</h2>
      <div className={styles.grid}>
        <div className={styles.intro}>
          <p>I’m open to internships and project collaborations.</p>
          <address>
            <a href={`mailto:${personalInfo.email}`}>{personalInfo.email}</a>
          </address>
          <ul className={styles.profiles} aria-label="Professional profiles">
            {profiles.map(({ name, url }) => (
              <li key={name}><a href={url} target="_blank" rel="noreferrer">{name}</a></li>
            ))}
          </ul>
        </div>
        <form className={styles.form} onSubmit={send}>
          <div className={styles.fields}>
            <label htmlFor="contact-name">Name</label>
            <input id="contact-name" name="name" autoComplete="name" required />
            <label htmlFor="contact-email">Email address</label>
            <input id="contact-email" name="email" type="email" autoComplete="email" required />
            <label htmlFor="contact-message">Message</label>
            <textarea id="contact-message" name="message" rows="5" required />
          </div>
          <button className="action" type="submit" disabled={status === 'sending'}>
            {status === 'sending' ? 'Sending…' : 'Send message'}
          </button>
          {status === 'sent' && <p className={styles.feedback} role="status">Your message was sent.</p>}
          {status === 'empty' && <p className={styles.error} role="alert">Enter your name and a message.</p>}
          {status === 'error' && <p className={styles.error} role="alert">Your message couldn’t be sent. Try again or email me directly.</p>}
        </form>
      </div>
    </section>
  )
}

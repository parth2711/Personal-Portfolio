import { personalInfo } from '../data/portfolio'
import styles from './Footer.module.css'

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.content}>
        <div className={styles.mastheadRule}>
          <div className={styles.ruleLine} />
          <span className={styles.ornament}>◆</span>
          <div className={styles.ruleLine} />
        </div>

        <h2 className={styles.title}>Parth Jangir</h2>
        <p className={styles.sub}>
          Software Engineer &nbsp;·&nbsp; Full Stack Developer &nbsp;·&nbsp; ML Builder
        </p>

        <div className={styles.mastheadRule}>
          <div className={styles.ruleLine} />
          <span className={styles.ornament}>◆</span>
          <div className={styles.ruleLine} />
        </div>

        <div className={styles.links}>
          {[
            { l: 'GitHub',     h: personalInfo.github },
            { l: 'LinkedIn',   h: personalInfo.linkedin },
            { l: 'LeetCode',   h: personalInfo.leetcode },
            { l: 'Codeforces', h: personalInfo.codeforces },
            { l: 'Email',      h: `mailto:${personalInfo.email}` },
          ].map(({ l, h }) => (
            <a key={l} href={h} target="_blank" rel="noreferrer" className={styles.link}>{l}</a>
          ))}
        </div>

        <div className={styles.bottom}>
          <span>© {new Date().getFullYear()} Parth Jangir</span>
          <span className={styles.orn}>❧</span>
          <span>Built with React & Vite</span>
        </div>

        <p className={styles.endmark}>— 30 —</p>
      </div>
    </footer>
  )
}

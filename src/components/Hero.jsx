import { personalInfo } from '../data/portfolio'
import Projects from './Projects'
import styles from './Hero.module.css'

export default function Hero() {
  return (
    <div className={styles.cover}>
      <header className={styles.masthead}>
        <h1>{personalInfo.name}</h1>
        <div className={styles.imprint}>
          <span>Bhilai, India</span>
          <span>Personal portfolio</span>
          <a href={personalInfo.resumeUrl} download>Download résumé</a>
        </div>
      </header>
      <Projects />
    </div>
  )
}

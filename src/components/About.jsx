import { education } from '../data/portfolio'
import Certifications from './Certifications'
import Skills from './Skills'
import styles from './About.module.css'

export default function About() {
  return (
    <section id="about" className="sheet-section" aria-labelledby="about-title">
      <h2 id="about-title" className="section-title">Background</h2>
      <div className={styles.columns}>
        <div>
          <h3 className="subheading">Education</h3>
          {education.map(({ degree, institution, period }) => (
            <div key={institution} className={styles.school}>
              <strong>{institution}</strong>
              <p>{degree}</p>
              <p className={styles.period}>{period}</p>
            </div>
          ))}
          <p className={styles.personal}>Outside class, I play football and table tennis and compete on Codeforces.</p>
        </div>
        <Skills />
      </div>
      <Certifications />
    </section>
  )
}

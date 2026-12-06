import { certifications } from '../data/portfolio'
import styles from './Certifications.module.css'

export default function Certifications() {
  return (
    <section id="certifications" aria-labelledby="certifications-title">
      <h3 id="certifications-title" className="subheading">Certifications</h3>
      <ul className={styles.list}>
        {certifications.map(({ title, issuer, year, topics }) => (
          <li className={styles.row} key={title}>
            <div>
              <strong>{title}</strong>
              <p>{topics.join(' · ')}</p>
            </div>
            <p className={styles.meta}><span>{issuer}</span> <time>{year}</time></p>
          </li>
        ))}
      </ul>
    </section>
  )
}

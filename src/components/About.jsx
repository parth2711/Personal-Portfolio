import { useState } from 'react'
import { education, personalInfo } from '../data/portfolio'
import Certifications from './Certifications'
import Skills from './Skills'
import styles from './About.module.css'

const dailyTrivia = [
  {
    q: 'Which architecture drives HydroMind AI’s nutrient dosing forecast?',
    options: ['Transformer', 'Random Forest', 'K-Means'],
    answer: 0,
  },
  {
    q: 'Which algorithm powers the SMS Spam classifier project?',
    options: ['Naive Bayes', 'Linear SVM', 'ResNet-50'],
    answer: 1,
  },
  {
    q: 'What does DevAct connect missed contest problems to?',
    options: ['Editorials', 'Calendar invites', 'Docker logs'],
    answer: 0,
  },
]

function DailyByteQuiz() {
  const [picks, setPicks] = useState({})
  const answeredCount = Object.keys(picks).length
  const score = dailyTrivia.reduce((total, item, idx) => total + (picks[idx] === item.answer ? 1 : 0), 0)

  return (
    <section className={styles.quizBox} aria-label="The Daily Byte interactive quiz">
      <div className={styles.quizHead}>
        <h3 className="subheading">The Daily Byte · Reader Quiz</h3>
        {answeredCount > 0 && (
          <span className={styles.quizScore}>
            Score: {score}/{dailyTrivia.length}
          </span>
        )}
      </div>

      <ol className={styles.quizList}>
        {dailyTrivia.map((item, qIndex) => {
          const picked = picks[qIndex]
          return (
            <li key={item.q} className={styles.quizItem}>
              <p>{item.q}</p>
              <div className={styles.quizOptions}>
                {item.options.map((opt, oIndex) => {
                  const isPicked = picked === oIndex
                  const isCorrect = oIndex === item.answer
                  let state = 'idle'
                  if (picked !== undefined) {
                    if (isPicked) state = isCorrect ? 'correct' : 'wrong'
                    else if (isCorrect) state = 'reveal'
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      data-state={state}
                      className={styles.quizOpt}
                      onClick={() => setPicks((prev) => ({ ...prev, [qIndex]: oIndex }))}
                    >
                      {opt}
                    </button>
                  )
                })}
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export default function About({ onInspectTech }) {
  return (
    <section id="about" className="sheet-section" aria-labelledby="about-title">
      <header className="section-masthead">
        <div className="section-kicker-bar">
          <span>Section C · Curriculum Vitae &amp; Technical Ledger</span>
          <span>2023 – 2028</span>
        </div>
        <h2 id="about-title" className="section-title">Dossier &amp; Background</h2>
      </header>

      <div className={styles.columns}>
        <div className={styles.ledgerCol}>
          <h3 className="subheading">Academic Ledger</h3>
          {education.map(({ degree, institution, period }) => (
            <div key={institution} className={styles.school}>
              <strong>{institution}</strong>
              <p>{degree}</p>
              <p className={styles.period}>{period}</p>
            </div>
          ))}

          <blockquote className={styles.personalQuote}>
            “Outside class, I play football and table tennis and compete on Codeforces.”
          </blockquote>

          <div className={styles.resumeBox}>
            <p className={styles.resumeNote}>Full printable academic &amp; project curriculum vitae.</p>
            <a className="action" href={personalInfo.resumeUrl} download>
              Download Résumé (PDF)
            </a>
          </div>
        </div>

        <div className={styles.midCol}>
          <Skills onInspectTech={onInspectTech} />
        </div>

        <div className={styles.rightCol}>
          <Certifications />
          <DailyByteQuiz />
        </div>
      </div>
    </section>
  )
}

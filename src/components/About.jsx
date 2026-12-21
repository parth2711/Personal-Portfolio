import { useMemo, useState } from 'react'
import { education, personalInfo } from '../data/portfolio'
import Certifications from './Certifications'
import Skills from './Skills'
import CountUp from './ui/CountUp'
import Magnet from './ui/Magnet'
import styles from './About.module.css'

const challengeBank = [
  {
    q: 'Worst-case time complexity of Dijkstra’s algorithm using a binary min-heap?',
    options: ['O((V + E) log V)', 'O(V² log E)', 'O(V · E)'],
    answer: 0,
  },
  {
    q: 'In a linear SVM, what happens when regularization parameter C becomes very large?',
    options: ['Wider margin, more violations', 'Narrower margin, fewer misclassifications', 'Switches to RBF kernel'],
    answer: 1,
  },
  {
    q: 'Why does TF-IDF downweight tokens that appear in almost every document?',
    options: ['Lower term frequency', 'Inverse document frequency shrinks', 'Cosine norm drops to zero'],
    answer: 1,
  },
  {
    q: 'Which traversal guarantees the shortest path in an unweighted graph?',
    options: ['Depth-First Search', 'Breadth-First Search', 'Topological Sort'],
    answer: 1,
  },
  {
    q: 'What does self-attention compute before applying softmax?',
    options: ['Scaled Q · Kᵀ dot products', 'Elementwise Q + V sum', 'Cross-entropy of K and V'],
    answer: 0,
  },
  {
    q: 'Amortized time complexity of push_back() on a C++ std::vector?',
    options: ['O(log n)', 'O(n)', 'O(1)'],
    answer: 2,
  },
  {
    q: 'Which CSS property avoids triggering layout or paint during animations?',
    options: ['top / left', 'transform', 'width'],
    answer: 1,
  },
  {
    q: 'What invariant must hold to apply standard binary search on a predicate?',
    options: ['Monotonicity', 'Distinct elements only', 'Balanced tree depth'],
    answer: 0,
  },
  {
    q: 'Which HTTP status code is the classic teapot Easter egg (RFC 2324)?',
    options: ['409', '418', '451'],
    answer: 1,
  },
  {
    q: 'What prevents Z-fighting between two coplanar DOM faces in CSS preserve-3d?',
    options: ['Adding blur filter', 'Separating along translateZ or clipping', 'Setting display: inline'],
    answer: 1,
  },
  {
    q: 'In PostgreSQL, which index type is the default for equality and range queries?',
    options: ['B-tree', 'GIN', 'BRIN'],
    answer: 0,
  },
  {
    q: 'Why does React’s key prop matter inside dynamic lists?',
    options: ['Encrypts props', 'Preserves element identity across reorders', 'Compiles CSS modules'],
    answer: 1,
  },
]

function pickThree(excludeQuestions = []) {
  const pool = challengeBank.filter((item) => !excludeQuestions.includes(item.q))
  const source = pool.length >= 3 ? [...pool] : [...challengeBank]
  for (let i = source.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[source[i], source[j]] = [source[j], source[i]]
  }
  return source.slice(0, 3)
}

function DailyAlgorithmDeck() {
  const [cards, setCards] = useState(() => pickThree())
  const [picks, setPicks] = useState({})
  const answeredCount = Object.keys(picks).length
  const score = cards.reduce((total, item, idx) => total + (picks[idx] === item.answer ? 1 : 0), 0)

  const currentQuestions = useMemo(() => cards.map((c) => c.q), [cards])

  function shuffleDeck() {
    setCards(pickThree(currentQuestions))
    setPicks({})
  }

  return (
    <section className={styles.quizBox} aria-label="Daily CS and algorithm challenge deck">
      <div className={styles.quizHead}>
        <h3 className="subheading">Daily CS Wire</h3>
        <div className={styles.quizMeta}>
          {answeredCount > 0 && (
            <span className={styles.quizScore}>{score}/{cards.length}</span>
          )}
          <button type="button" className={styles.quizReset} onClick={shuffleDeck} title="Deal 3 new questions">
            New set ↻
          </button>
        </div>
      </div>

      <ol className={styles.quizList}>
        {cards.map((item, qIndex) => {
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
          <span>Curriculum Vitae &amp; Technical Ledger</span>
          <span>2023 to 2028</span>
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

          <div className={styles.offHours}>
            <span className={styles.offHoursLabel}>Outside class</span>
            <p>Football, table tennis, and Codeforces rounds.</p>
          </div>

          <div className={styles.statStrip}>
            <div>
              <strong><CountUp to={200} suffix="+" /></strong>
              <span>Problems solved on LeetCode and Codeforces</span>
            </div>
          </div>

          <div className={styles.resumeBox}>
            <p className={styles.resumeNote}>Full printable academic &amp; project curriculum vitae.</p>
            <Magnet strength={0.2}>
              <a className="action" href={personalInfo.resumeUrl} target="_blank" rel="noreferrer">
                View Résumé (PDF)
              </a>
            </Magnet>
          </div>
        </div>

        <div className={styles.midCol}>
          <Skills onInspectTech={onInspectTech} />
        </div>

        <div className={styles.rightCol}>
          <Certifications />
          <DailyAlgorithmDeck />
        </div>
      </div>
    </section>
  )
}

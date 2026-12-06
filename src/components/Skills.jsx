import styles from './Skills.module.css'

const skills = [
  ['Languages', 'Java, C++, Python, JavaScript, C'],
  ['Web development', 'React, Node.js, FastAPI, Flask, PostgreSQL, HTML and CSS'],
  ['Machine learning', 'TensorFlow, scikit-learn, OpenCV, NumPy, pandas, Streamlit'],
  ['Competitive programming', 'More than 200 problems solved on LeetCode and Codeforces'],
]

export default function Skills() {
  return (
    <section aria-labelledby="skills-title">
      <h3 id="skills-title" className="subheading">Skills</h3>
      <dl className={styles.list}>
        {skills.map(([name, detail]) => (
          <div key={name}><dt>{name}</dt><dd>{detail}</dd></div>
        ))}
      </dl>
    </section>
  )
}

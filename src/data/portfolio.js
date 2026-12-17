export const personalInfo = {
  name: 'Parth Jangir',
  email: 'jangirparth@gmail.com',
  location: 'Bhilai, India',
  university: 'VIT Bhopal University',
  role: 'Computer Science & Engineering (AI & ML)',
  github: 'https://github.com/parth2711',
  linkedin: 'https://linkedin.com/in/parth-jangir-a9993a323',
  leetcode: 'https://leetcode.com/u/parthayyy/',
  codeforces: 'https://codeforces.com/profile/parth2711',
  resumeUrl: '/Parth_Jangir_Resume.pdf',
}

export const profiles = [
  { name: 'GitHub', handle: '@parth2711', url: personalInfo.github, beat: 'Source & Repositories' },
  { name: 'LinkedIn', handle: 'parth-jangir', url: personalInfo.linkedin, beat: 'Professional Ledger' },
  { name: 'LeetCode', handle: 'parthayyy', url: personalInfo.leetcode, beat: 'Algorithmic Practice' },
  { name: 'Codeforces', handle: 'parth2711', url: personalInfo.codeforces, beat: 'Competitive Rounds' },
]

export const projects = [
  {
    id: 'devact',
    title: 'DevAct',
    category: 'Web Systems',
    featured: true,
    headline: 'A second look at missed contest problems',
    kicker: 'Developer Tools · Full-Stack',
    description:
      'I built DevAct to see my GitHub contributions and contest results in one place. Its practice list links problems I missed to their editorials.',
    architecture:
      'Aggregates GitHub contribution graphs and competitive programming contest standings behind an Express REST API backed by MongoDB, surfacing an actionable editorial practice queue in React.',
    stack: ['React', 'Express', 'MongoDB'],
    github: 'https://github.com/parth2711/devact',
  },
  {
    id: 'hydromind',
    title: 'HydroMind AI',
    category: 'AI & Vision',
    featured: true,
    headline: 'Transformer forecasts for hydroponic feeding',
    kicker: 'Machine Learning · Agriculture',
    description:
      'Uses a transformer model to forecast nutrient needs and guide feeding for hydroponically grown lettuce.',
    architecture:
      'Time-series Transformer architecture trained on hydroponic sensor telemetry to predict nutrient dosing schedules and maintain optimal growth curves.',
    stack: ['Python', 'Transformers'],
    github: 'https://github.com/HydroMind-AI/Hydroponic-Nutrition-Transformer',
  },
  {
    id: 'civicvision',
    title: 'CivicVision',
    category: 'AI & Vision',
    headline: 'Computer vision triage for urban infrastructure',
    kicker: 'Civic Tech · Vision Pipeline',
    description:
      'Classifies photos of potholes, overflowing bins, and water leaks. A React dashboard groups reports by location and ranks them by priority.',
    architecture:
      'TensorFlow and OpenCV vision classifier exposed through FastAPI endpoints, persisting geotagged citizen reports in PostgreSQL for priority-sorted triage in React.',
    stack: ['Python', 'FastAPI', 'React', 'TensorFlow', 'OpenCV', 'PostgreSQL'],
    github: personalInfo.github,
  },
  {
    id: 'vaxtrust',
    title: 'Vaxtrust',
    category: 'ML Prototypes',
    headline: 'QR verification paired with anomaly detection',
    kicker: 'Health Analytics · Anomaly Detection',
    description:
      'A prototype that pairs QR code scanning with anomaly detection on reports of adverse events following immunisation.',
    architecture:
      'Combines client-side QR payload scanning in JavaScript with scikit-learn and pandas outlier detection pipelines to flag unusual post-immunisation event clusters.',
    stack: ['Python', 'scikit-learn', 'pandas', 'JavaScript'],
    github: 'https://github.com/HyprrStack/Vaxtrust',
  },
  {
    id: 'spam-classifier',
    title: 'Spam classifier',
    category: 'ML Prototypes',
    headline: 'Linear SVM screening on SMS dispatches',
    kicker: 'NLP · Interactive Classifier',
    description:
      'I trained a linear support vector machine on the UCI SMS Spam Collection. Enter a message in the Streamlit app to see whether the model flags it as spam.',
    architecture:
      'TF-IDF text vectorisation paired with a linear SVM trained on the UCI SMS Spam Collection dataset and served interactively via Streamlit.',
    stack: ['Python', 'scikit-learn', 'Streamlit'],
    github: 'https://github.com/parth2711/Spam-Email-Classification',
  },
]

export const skillGroups = [
  {
    name: 'Languages',
    detail: 'Java, C++, Python, JavaScript, C',
    tokens: ['Java', 'C++', 'Python', 'JavaScript', 'C'],
  },
  {
    name: 'Web development',
    detail: 'React, Node.js, FastAPI, Flask, PostgreSQL, HTML and CSS',
    tokens: ['React', 'Express', 'Node.js', 'FastAPI', 'Flask', 'PostgreSQL', 'MongoDB'],
  },
  {
    name: 'Machine learning',
    detail: 'TensorFlow, scikit-learn, OpenCV, NumPy, pandas, Streamlit, Transformers',
    tokens: ['TensorFlow', 'scikit-learn', 'OpenCV', 'Transformers', 'pandas', 'Streamlit'],
  },
  {
    name: 'Competitive programming',
    detail: 'More than 200 problems solved on LeetCode and Codeforces',
    tokens: ['LeetCode', 'Codeforces', 'C++'],
  },
]

export const certifications = [
  {
    title: 'Python for Data Science & Machine Learning Bootcamp',
    issuer: 'Udemy',
    year: '2024',
    topics: ['NumPy', 'pandas', 'scikit-learn', 'Matplotlib'],
  },
  {
    title: 'The Nuts and Bolts of Machine Learning',
    issuer: 'Google',
    year: '2024',
    topics: ['Model evaluation', 'Feature engineering', 'ML theory'],
  },
  {
    title: 'Beginning C++ Programming: From Beginner to Beyond',
    issuer: 'Udemy',
    year: '2023',
    topics: ['C++17', 'OOP', 'STL', 'Memory management'],
  },
]

export const education = [
  {
    degree: 'B.Tech in Computer Science and Engineering (AI and ML)',
    institution: 'VIT Bhopal University',
    period: '2024 to 2028',
  },
  {
    degree: 'Senior Secondary (Class XII)',
    institution: 'Delhi Public School, Bhilai',
    period: 'Completed in 2024',
  },
]

export const personalInfo = {
  name: 'Parth Jangir',
  email: 'jangirparth@gmail.com',
  github: 'https://github.com/parth2711',
  linkedin: 'https://linkedin.com/in/parth-jangir-a9993a323',
  leetcode: 'https://leetcode.com/u/parthayyy/',
  codeforces: 'https://codeforces.com/profile/parth2711',
  resumeUrl: '/Parth_Jangir_Resume.pdf',
}

export const profiles = [
  { name: 'GitHub', url: personalInfo.github },
  { name: 'LinkedIn', url: personalInfo.linkedin },
  { name: 'LeetCode', url: personalInfo.leetcode },
  { name: 'Codeforces', url: personalInfo.codeforces },
]

export const projects = [
  {
    title: 'DevAct',
    featured: true,
    description:
      'I built DevAct to see my GitHub contributions and contest results in one place. Its practice list links problems I missed to their editorials.',
    stack: ['React', 'Express', 'MongoDB'],
    github: 'https://github.com/parth2711/devact',
  },
  {
    title: 'CivicVision',
    description:
      'Classifies photos of potholes, overflowing bins, and water leaks. A React dashboard groups reports by location and ranks them by priority.',
    stack: ['Python', 'FastAPI', 'React', 'TensorFlow', 'OpenCV', 'PostgreSQL'],
    github: personalInfo.github,
  },
  {
    title: 'Vaxtrust',
    description:
      'A prototype that pairs QR code scanning with anomaly detection on reports of adverse events following immunisation.',
    stack: ['Python', 'scikit-learn', 'pandas', 'JavaScript'],
    github: 'https://github.com/HyprrStack/Vaxtrust',
  },
  {
    title: 'HydroMind AI',
    featured: true,
    description:
      'Uses a transformer model to forecast nutrient needs and guide feeding for hydroponically grown lettuce.',
    stack: ['Python', 'Transformers'],
    github: 'https://github.com/HydroMind-AI/Hydroponic-Nutrition-Transformer',
  },
  {
    title: 'Spam classifier',
    description:
      'I trained a linear support vector machine on the UCI SMS Spam Collection. Enter a message in the Streamlit app to see whether the model flags it as spam.',
    stack: ['Python', 'scikit-learn', 'Streamlit'],
    github: 'https://github.com/parth2711/Spam-Email-Classification',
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

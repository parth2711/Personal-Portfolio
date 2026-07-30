import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// Apply saved theme before first paint so WelcomeScreen respects it
const saved = localStorage.getItem('theme')
if (saved) document.documentElement.setAttribute('data-theme', saved)


ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)

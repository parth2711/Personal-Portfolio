import { useState, useCallback } from 'react'
import WelcomeScreen from './components/WelcomeScreen'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Skills from './components/Skills'
import Projects from './components/Projects'
import Certifications from './components/Certifications'
import Contact from './components/Contact'
import Footer from './components/Footer'
import PageBook from './components/PageBook'

const SECTIONS = ['hero', 'about', 'skills', 'projects', 'certifications', 'contact', 'footer']

export default function App() {
  const [showWelcome, setShowWelcome] = useState(true)
  const [currentPage, setCurrentPage] = useState(0)

  const handlePageChange = useCallback((page) => {
    setCurrentPage(page)
  }, [])

  if (showWelcome) {
    return <WelcomeScreen onComplete={() => setShowWelcome(false)} />
  }

  return (
    <>
      <Navbar currentPage={currentPage} onNavigate={handlePageChange} sections={SECTIONS} />
      <PageBook currentPage={currentPage} onPageChange={handlePageChange}>
        {/* Page 1: Hero */}
        <div data-page="hero">
          <Hero onNavigate={handlePageChange} />
        </div>

        {/* Page 2: About */}
        <div data-page="about">
          <About />
        </div>

        {/* Page 3: Skills */}
        <div data-page="skills">
          <Skills />
        </div>

        {/* Page 4: Projects */}
        <div data-page="projects">
          <Projects />
        </div>

        {/* Page 5: Certifications */}
        <div data-page="certifications">
          <Certifications />
        </div>

        {/* Page 6: Contact */}
        <div data-page="contact">
          <Contact />
        </div>

        {/* Page 7: Footer */}
        <div data-page="footer">
          <Footer />
        </div>
      </PageBook>
    </>
  )
}

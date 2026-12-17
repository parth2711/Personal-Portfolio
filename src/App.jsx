import { useState } from 'react'
import { useSharedReading } from './reading/useSharedReading'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import ProjectsDesk from './components/ProjectsDesk'
import About from './components/About'
import Contact from './components/Contact'
import PageBook from './components/PageBook'
import ReadingInvite from './components/ReadingInvite'

const sections = ['Front Page', 'Projects Desk', 'Dossier & Skills', 'Dispatch']

export default function App() {
  const reading = useSharedReading(sections.length)
  const [highlightTech, setHighlightTech] = useState(null)

  function inspectTech(tech) {
    setHighlightTech(tech)
    reading.navigate(1)
  }

  return (
    <>
      <Navbar currentPage={reading.page} onNavigate={reading.navigate} sections={sections} />
      <PageBook
        currentPage={reading.page}
        onPageChange={reading.navigate}
        sections={sections}
        readingControl={<ReadingInvite reading={reading} />}
      >
        <Hero onNavigate={reading.navigate} />
        <ProjectsDesk highlightTech={highlightTech} onClearHighlight={() => setHighlightTech(null)} />
        <About onInspectTech={inspectTech} />
        <Contact />
      </PageBook>
    </>
  )
}

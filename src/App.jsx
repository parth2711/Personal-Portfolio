import { useSharedReading } from './reading/useSharedReading'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Contact from './components/Contact'
import PageBook from './components/PageBook'
import ReadingInvite from './components/ReadingInvite'

const sections = ['Work', 'Background', 'Contact']

export default function App() {
  const reading = useSharedReading(sections.length)

  return (
    <>
      <Navbar currentPage={reading.page} onNavigate={reading.navigate} sections={sections} />
      <PageBook currentPage={reading.page} onPageChange={reading.navigate} sections={sections}
        readingControl={<ReadingInvite reading={reading} />}>
        <Hero />
        <About />
        <Contact />
      </PageBook>
    </>
  )
}

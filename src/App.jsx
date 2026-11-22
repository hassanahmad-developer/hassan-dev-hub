import './App.css'
import { useEffect } from 'react'
import gsap from 'gsap'
import Lenis from 'lenis'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Footer from './components/layout/Footer'
import Navbar from './components/layout/Navbar'
import About from './sections/About'
import Contact from './sections/Contact'
import Hero from './sections/Hero'
import Process from './sections/Process'
import Projects from './sections/Projects'
import Services from './sections/Services'
import { setLenisInstance } from './lib/lenis'

gsap.registerPlugin(ScrollTrigger)

function App() {
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: !reducedMotion,
      syncTouch: false,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
    })

    setLenisInstance(lenis)
    lenis.on('scroll', ScrollTrigger.update)

    const update = (time) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(update)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(update)
      lenis.off('scroll', ScrollTrigger.update)
      lenis.destroy()
      setLenisInstance(null)
    }
  }, [])

  return (
    <>
    <Navbar></Navbar>
    <Hero></Hero>
    <About></About>
    <Projects></Projects>
    <Services></Services>
    <Process></Process>
    <Contact></Contact>
    <Footer></Footer>
    </>
  )
}

export default App

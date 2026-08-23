import { About } from '../components/sections/About'
import { Contact } from '../components/sections/Contact'
import { Hero } from '../components/sections/Hero'
import { Process } from '../components/sections/Process'
import { Services } from '../components/sections/Services'
import { Transformation } from '../components/sections/Transformation'
import { Why } from '../components/sections/Why'
import { Work } from '../components/sections/Work'

export function Home() {
  return (
    <>
      <Hero />
      <Services />
      <Transformation />
      <Work />
      <Process />
      <Why />
      <About />
      <Contact />
    </>
  )
}

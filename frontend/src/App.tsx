import PageShell from './components/layout/PageShell'
import Hero from './components/landing/Hero'
import GameCardStrip from './components/landing/GameCardStrip'
import DifficultyBanner from './components/landing/DifficultyBanner'
import TestimonialCarousel from './components/landing/TestimonialCarousel'

export default function App() {
  return (
    <PageShell>
      <Hero />
      <GameCardStrip />
      <DifficultyBanner />
      <TestimonialCarousel />
    </PageShell>
  )
}

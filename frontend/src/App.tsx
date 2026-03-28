import { Routes, Route, Navigate } from 'react-router-dom'
import PageShell from './components/layout/PageShell'
import Hero from './components/landing/Hero'
import GameCardStrip from './components/landing/GameCardStrip'
import FacetsPage from './components/facets/FacetsPage'
import AboutPage from './components/pages/AboutPage'
import PrivacyPage from './components/pages/PrivacyPage'
import TermsPage from './components/pages/TermsPage'

function LandingPage() {
  return (
    <>
      <Hero />
      <GameCardStrip />
    </>
  )
}

export default function App() {
  return (
    <PageShell>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/facets" element={<FacetsPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </PageShell>
  )
}

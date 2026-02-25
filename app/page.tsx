'use client'
import dynamic from 'next/dynamic'

const ParticleField = dynamic(() => import('@/components/3d/particle-field'), { ssr: false })
const HolographicRings = dynamic(() => import('@/components/3d/holographic-rings'), { ssr: false })
const OracleIndicator = dynamic(() => import('@/components/oracle-indicator'), { ssr: false })
const TickerBar = dynamic(() => import('@/components/ticker-bar'), { ssr: false })
const HeroSection = dynamic(() => import('@/components/sections/hero-section'), { ssr: false })
const ReserveSection = dynamic(() => import('@/components/sections/reserve-section'), { ssr: false })
const MarketSection = dynamic(() => import('@/components/sections/market-section'), { ssr: false })
const ExchangeGrid = dynamic(() => import('@/components/sections/exchange-grid'), { ssr: false })
const FooterSection = dynamic(() => import('@/components/sections/footer-section'), { ssr: false })

export default function Home() {
  return (
    <main className="relative min-h-screen">
      {/* Background particle field (fixed, behind everything) */}
      <ParticleField />

      {/* 3D background accents */}
      <div className="fixed inset-0 pointer-events-none opacity-30">
        <HolographicRings />
      </div>

      {/* Oracle status indicator (fixed top-right) */}
      <OracleIndicator />

      {/* Page sections */}
      <HeroSection />
      <ReserveSection />
      <MarketSection />
      <ExchangeGrid />
      <FooterSection />

      {/* Fixed ticker bar at the bottom */}
      <TickerBar />
    </main>
  )
}


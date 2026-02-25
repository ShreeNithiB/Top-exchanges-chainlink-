'use client'

import dynamic from 'next/dynamic'
import { motion } from 'framer-motion'
import AnimatedCounter from '@/components/animated-counter'
import ScrollReveal from '@/components/scroll-reveal'
import { useExchangeData } from '@/hooks/use-exchange-data'

const HolographicRings = dynamic(() => import('@/components/3d/holographic-rings'), {
  ssr: false,
})

interface MetricCardProps {
  label: string
  value: number
  suffix: string
  color: 'cyan' | 'violet' | 'green'
  description: string
}

function MetricCard({ label, value, suffix, color, description }: MetricCardProps) {
  const colorMap = {
    cyan: { text: 'neon-text-cyan', border: 'border-[rgba(0,240,255,0.2)]', glow: 'neon-glow-cyan' },
    violet: { text: 'neon-text-violet', border: 'border-[rgba(139,92,246,0.2)]', glow: 'neon-glow-violet' },
    green: { text: 'text-neon-green', border: 'border-[rgba(0,255,136,0.2)]', glow: '' },
  }
  const c = colorMap[color]

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -4 }}
      transition={{ duration: 0.3 }}
      className={`glass-panel rounded-2xl p-6 ${c.border} ${c.glow} flex flex-col items-center gap-3 text-center`}
    >
      {/* Orbit ring visual */}
      <div className="relative h-24 w-24 flex items-center justify-center">
        <div
          className={`absolute inset-0 rounded-full border ${c.border}`}
          style={{ animation: 'orbit 12s linear infinite' }}
        />
        <div
          className="absolute inset-2 rounded-full border border-dashed border-border"
          style={{ animation: 'orbit 20s linear infinite reverse' }}
        />
        <AnimatedCounter
          target={value}
          duration={2.5}
          decimals={1}
          suffix={suffix}
          className={`text-2xl font-bold font-mono ${c.text}`}
        />
      </div>
      <h3 className="text-sm font-semibold tracking-wide uppercase text-foreground">{label}</h3>
      <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
    </motion.div>
  )
}

export default function ReserveSection() {
  const { exchanges, isLoading } = useExchangeData()

  // Aggregate metrics across all exchanges
  const avgReserveRatio = exchanges.length > 0
    ? exchanges.reduce((sum: number, ex: { reserveRatio: number }) => sum + ex.reserveRatio, 0) / exchanges.length * 100
    : 108.5

  const avgCollateralization = exchanges.length > 0
    ? exchanges.reduce((sum: number, ex: { collateralizationRatio: number }) => sum + ex.collateralizationRatio, 0) / exchanges.length
    : 125.3

  const avgLiquidity = exchanges.length > 0
    ? exchanges.reduce((sum: number, ex: { liquidityCoverage: number }) => sum + ex.liquidityCoverage, 0) / exchanges.length
    : 142.7

  return (
    <section className="relative py-32 px-4" id="proof-of-reserve">
      <div className="max-w-7xl mx-auto">
        {/* Section header */}
        <ScrollReveal className="text-center mb-16">
          <motion.div
            className="inline-flex items-center gap-2 glass-panel rounded-full px-4 py-1.5 mb-6"
          >
            <span className="text-[10px] font-mono font-semibold tracking-widest uppercase text-primary">
              Proof of Reserve
            </span>
          </motion.div>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground text-balance mb-4">
            Holographic Reserve <span className="neon-text-cyan">Verification</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto text-pretty">
            Aggregated solvency metrics across all monitored exchanges, powered by Chainlink oracle feeds and on-chain wallet verification.
          </p>
        </ScrollReveal>

        {/* 3D Holographic Rings */}
        <ScrollReveal delay={0.2}>
          <HolographicRings />
        </ScrollReveal>

        {/* Metric cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
          <ScrollReveal delay={0.1}>
            <MetricCard
              label="Reserve Ratio"
              value={avgReserveRatio}
              suffix="%"
              color="cyan"
              description="Average ratio of verified on-chain assets to reported liabilities across all exchanges"
            />
          </ScrollReveal>
          <ScrollReveal delay={0.2}>
            <MetricCard
              label="Collateralization"
              value={avgCollateralization}
              suffix="%"
              color="violet"
              description="Mean collateralization rate ensuring all user deposits are backed by verifiable reserves"
            />
          </ScrollReveal>
          <ScrollReveal delay={0.3}>
            <MetricCard
              label="Liquidity Coverage"
              value={avgLiquidity}
              suffix="%"
              color="green"
              description="Aggregate liquidity coverage ensuring exchanges can meet withdrawal demands"
            />
          </ScrollReveal>
        </div>

        {/* Oracle verified badge */}
        <ScrollReveal delay={0.4} className="flex justify-center mt-12">
          <div className="relative flex items-center gap-3 glass-panel-strong rounded-2xl px-8 py-4">
            {/* Rotating outer ring */}
            <div
              className="absolute inset-0 rounded-2xl"
              style={{
                background: 'linear-gradient(135deg, rgba(0,240,255,0.1) 0%, rgba(139,92,246,0.1) 50%, rgba(0,255,136,0.1) 100%)',
                animation: 'pulse-glow 3s ease-in-out infinite',
              }}
            />
            <svg width="24" height="28" viewBox="0 0 37 42" fill="none" className="relative z-10" aria-hidden="true">
              <path
                d="M18.5 0L0 10.5V31.5L18.5 42L37 31.5V10.5L18.5 0ZM28.5 27L18.5 33L8.5 27V15L18.5 9L28.5 15V27Z"
                fill="#375BD2"
              />
            </svg>
            <div className="relative z-10 flex flex-col">
              <span className="text-sm font-semibold text-foreground">Oracle Verified</span>
              <span className="text-xs text-muted-foreground font-mono">Chainlink CRE + Decentralized Feeds</span>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}

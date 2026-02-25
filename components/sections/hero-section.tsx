'use client'

import dynamic from 'next/dynamic'
import { motion } from 'framer-motion'
import { Shield, Activity, Eye } from 'lucide-react'

const BlockchainGlobe = dynamic(() => import('@/components/3d/blockchain-globe'), {
  ssr: false,
})

export default function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* 3D Globe Background */}
      <BlockchainGlobe />

      {/* Radial glow behind text */}
      <div
        className="absolute inset-0 z-[1]"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(0, 240, 255, 0.06) 0%, transparent 70%)',
        }}
        aria-hidden="true"
      />

      {/* Content overlay */}
      <div className="relative z-10 flex flex-col items-center gap-8 px-4 text-center max-w-5xl mx-auto">
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="flex items-center gap-2 glass-panel rounded-full px-5 py-2"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-neon-green opacity-75" style={{ animation: 'pulse-glow 2s infinite' }} />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-neon-green" />
          </span>
          <span className="text-xs font-mono font-medium tracking-widest uppercase text-foreground">
            Live Oracle Feed Active
          </span>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.4 }}
          className="text-5xl md:text-7xl lg:text-8xl font-bold tracking-tight leading-none text-balance"
        >
          <span className="text-foreground">On-Chain</span>
          <br />
          <span className="neon-text-cyan">Transparency</span>
          <br />
          <span className="text-foreground">Engine</span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="text-lg md:text-xl text-muted-foreground max-w-2xl leading-relaxed text-pretty"
        >
          Real-Time Proof of Reserve {'\u2022'} Verified by Oracles {'\u2022'} Institutional-Grade Solvency Analytics for Top 10 Exchanges
        </motion.p>

        {/* Metric pills */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.0 }}
          className="flex flex-wrap items-center justify-center gap-4 mt-4"
        >
          <MetricPill icon={<Shield className="h-4 w-4 text-neon-cyan" />} label="10 Exchanges" />
          <MetricPill icon={<Activity className="h-4 w-4 text-neon-green" />} label="Real-Time Feeds" />
          <MetricPill icon={<Eye className="h-4 w-4 text-accent" />} label="Oracle Verified" />
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            className="flex flex-col items-center gap-2"
          >
            <span className="text-xs font-mono text-muted-foreground tracking-widest">SCROLL</span>
            <div className="h-8 w-[1px] bg-gradient-to-b from-primary/50 to-transparent" />
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}

function MetricPill({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 glass-panel rounded-lg px-4 py-2 neon-glow-cyan">
      {icon}
      <span className="text-sm font-mono font-medium text-foreground">{label}</span>
    </div>
  )
}

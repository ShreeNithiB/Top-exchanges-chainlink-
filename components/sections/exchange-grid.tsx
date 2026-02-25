'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Shield, AlertTriangle, XCircle, ExternalLink, Wallet, Maximize2 } from 'lucide-react'
import ScrollReveal from '@/components/scroll-reveal'
import AnimatedCounter from '@/components/animated-counter'
import { useExchangeData } from '@/hooks/use-exchange-data'
import { EXCHANGES } from '@/lib/types'
import ExchangeDetailsModal from '@/components/exchange-details-modal'

function StatusBadge({ status }: { status: string }) {
  const config = {
    healthy: { label: 'Healthy', icon: Shield, color: 'text-neon-green', bg: 'bg-[rgba(0,255,136,0.1)]', border: 'border-[rgba(0,255,136,0.2)]' },
    warning: { label: 'Warning', icon: AlertTriangle, color: 'text-yellow-400', bg: 'bg-[rgba(250,204,21,0.1)]', border: 'border-[rgba(250,204,21,0.2)]' },
    critical: { label: 'Critical', icon: XCircle, color: 'text-neon-red', bg: 'bg-[rgba(255,51,102,0.1)]', border: 'border-[rgba(255,51,102,0.2)]' },
  }
  const c = config[status as keyof typeof config] ?? config.healthy
  const Icon = c.icon

  return (
    <div className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-mono font-medium ${c.color} ${c.bg} border ${c.border}`}>
      <Icon className="h-3 w-3" />
      {c.label}
    </div>
  )
}

function ExchangeCard({ exchange, onClick }: { exchange: Record<string, unknown>, onClick: () => void }) {
  const meta = EXCHANGES.find((e) => e.id === exchange.exchangeId) ?? EXCHANGES[0]
  const reserveRatio = (exchange.reserveRatio as number) * 100
  const walletCount = (exchange.walletAddresses as unknown[])?.length ?? 0

  return (
    <motion.div
      whileHover={{ scale: 1.02, y: -4 }}
      transition={{ duration: 0.3 }}
      onClick={onClick}
      className="glass-panel rounded-2xl p-6 flex flex-col gap-5 relative overflow-hidden group cursor-pointer"
    >
      {/* Top color accent */}
      <div
        className="absolute top-0 left-0 right-0 h-[2px]"
        style={{ background: `linear-gradient(90deg, ${meta.color}40, ${meta.color}10)` }}
      />

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div
            className="h-11 w-11 rounded-xl flex items-center justify-center text-lg font-bold font-mono"
            style={{ background: `${meta.color}15`, color: meta.color }}
          >
            {meta.name.charAt(0)}
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-foreground">{meta.name}</span>
            <span className="text-xs font-mono text-muted-foreground flex items-center gap-1">
              <Wallet className="h-3 w-3" />
              {walletCount} verified wallets
            </span>
          </div>
        </div>
        <StatusBadge status={exchange.solvencyStatus as string} />
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-3 gap-3">
        <div className="flex flex-col items-center gap-1 rounded-xl bg-secondary/50 p-3">
          <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Reserve</span>
          <AnimatedCounter
            target={reserveRatio}
            duration={1.8}
            decimals={1}
            suffix="%"
            className="text-lg font-bold font-mono text-primary"
          />
        </div>
        <div className="flex flex-col items-center gap-1 rounded-xl bg-secondary/50 p-3">
          <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Collateral</span>
          <AnimatedCounter
            target={exchange.collateralizationRatio as number}
            duration={2}
            decimals={1}
            suffix="%"
            className="text-lg font-bold font-mono text-accent"
          />
        </div>
        <div className="flex flex-col items-center gap-1 rounded-xl bg-secondary/50 p-3">
          <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Liquidity</span>
          <AnimatedCounter
            target={exchange.liquidityCoverage as number}
            duration={2.2}
            decimals={1}
            suffix="%"
            className="text-lg font-bold font-mono text-neon-green"
          />
        </div>
      </div>

      {/* Oracle badge */}
      <div className="flex items-center justify-between border-t border-border pt-4">
        <div className="flex items-center gap-2">
          {exchange.oracleVerified ? (
            <>
              <span className="h-2 w-2 rounded-full bg-neon-green" style={{ animation: 'pulse-glow 2s infinite' }} />
              <span className="text-[10px] font-mono text-neon-green">Oracle Verified</span>
            </>
          ) : (
            <>
              <span className="h-2 w-2 rounded-full bg-yellow-400" />
              <span className="text-[10px] font-mono text-yellow-400">Pending Verification</span>
            </>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-muted-foreground">
            {new Date(exchange.lastVerified as string).toLocaleTimeString()}
          </span>
          <Maximize2 className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      </div>

      {/* Hover glow */}
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{ boxShadow: `inset 0 0 40px ${meta.color}08, 0 0 30px ${meta.color}05` }}
      />
    </motion.div>
  )
}

export default function ExchangeGrid() {
  const { exchanges, isLoading, timestamp, oracleActive } = useExchangeData()
  const [selectedExchange, setSelectedExchange] = useState<any>(null)

  return (
    <section className="relative py-32 px-4" id="exchanges">
      <div className="max-w-7xl mx-auto">
        {/* Section header */}
        <ScrollReveal className="text-center mb-16">
          <motion.div className="inline-flex items-center gap-2 glass-panel rounded-full px-4 py-1.5 mb-6">
            <Shield className="h-3 w-3 text-primary" />
            <span className="text-[10px] font-mono font-semibold tracking-widest uppercase text-primary">
              Exchange Solvency Monitor
            </span>
          </motion.div>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground text-balance mb-4">
            Top 10 Exchange <span className="neon-text-cyan">Transparency</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto text-pretty">
            Real-time solvency analysis of the world{"'"}s largest crypto exchanges with on-chain wallet verification and oracle-aggregated reserve data.
          </p>
          <div className="flex items-center justify-center gap-4 mt-4">
            {timestamp && (
              <span className="text-xs font-mono text-muted-foreground">
                Updated: {new Date(timestamp).toLocaleTimeString()}
              </span>
            )}
            {oracleActive && (
              <span className="flex items-center gap-1 text-xs font-mono text-neon-green">
                <span className="h-1.5 w-1.5 rounded-full bg-neon-green" style={{ animation: 'pulse-glow 2s infinite' }} />
                Oracle Active
              </span>
            )}
          </div>
        </ScrollReveal>

        {/* Exchange grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="glass-panel rounded-2xl p-6 h-[260px] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {exchanges.map((exchange: Record<string, unknown>, index: number) => (
              <ScrollReveal key={exchange.exchangeId as string} delay={index * 0.05}>
                <ExchangeCard exchange={exchange} onClick={() => setSelectedExchange(exchange)} />
              </ScrollReveal>
            ))}
          </div>
        )}

        {/* Data source footer */}
        <ScrollReveal delay={0.3} className="mt-12 text-center">
          <p className="text-xs font-mono text-muted-foreground flex items-center justify-center gap-2">
            <ExternalLink className="h-3 w-3" />
            Data sourced from CoinGecko API + Chainlink Price Feeds + On-Chain Wallet Verification
          </p>
        </ScrollReveal>
      </div>

      <ExchangeDetailsModal
        exchange={selectedExchange}
        isOpen={!!selectedExchange}
        onClose={() => setSelectedExchange(null)}
      />
    </section>
  )
}


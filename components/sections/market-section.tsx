'use client'

import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown, Volume2 } from 'lucide-react'
import ScrollReveal from '@/components/scroll-reveal'
import AnimatedCounter from '@/components/animated-counter'
import EmojiRain, { useEmojiRain } from '@/components/emoji-rain'
import { useMarketData } from '@/hooks/use-exchange-data'
import type { MarketCoin } from '@/lib/types'

function SparklineChart({ data, isPositive }: { data: number[]; isPositive: boolean }) {
  if (!data || data.length === 0) return null
  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1
  const width = 80
  const height = 32

  const points = data
    .map((val, i) => {
      const x = (i / (data.length - 1)) * width
      const y = height - ((val - min) / range) * height
      return `${x},${y}`
    })
    .join(' ')

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible" aria-hidden="true">
      <polyline
        points={points}
        fill="none"
        stroke={isPositive ? '#00ff88' : '#ff3366'}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function CoinCard({
  coin,
  index,
  onCoinClick,
}: {
  coin: MarketCoin
  index: number
  onCoinClick: () => void
}) {
  const isPositive = coin.priceChange24h >= 0
  const [isPulsing, setIsPulsing] = useState(false)

  const handleClick = useCallback(() => {
    onCoinClick()
    setIsPulsing(true)
    setTimeout(() => setIsPulsing(false), 600)
  }, [onCoinClick])

  return (
    <motion.button
      onClick={handleClick}
      whileHover={{
        scale: 1.03,
        rotateX: 2,
        rotateY: -2,
        y: -6,
      }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.3 }}
      className={`glass-panel rounded-2xl p-5 flex flex-col gap-4 cursor-pointer text-left w-full transition-all duration-300 ${
        isPulsing ? 'ring-2 ring-primary/50' : ''
      }`}
      style={{
        perspective: '1000px',
        transformStyle: 'preserve-3d',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-secondary flex items-center justify-center">
            <span className="text-sm font-bold font-mono text-foreground">
              {coin.symbol.slice(0, 3)}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-foreground">{coin.name}</span>
            <span className="text-xs font-mono text-muted-foreground">{coin.symbol}</span>
          </div>
        </div>
        <div className={`flex items-center gap-1 text-xs font-mono ${
          isPositive ? 'text-neon-green' : 'text-neon-red'
        }`}>
          {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
          {Math.abs(coin.priceChange24h).toFixed(2)}%
        </div>
      </div>

      {/* Price */}
      <div className="flex items-end justify-between">
        <AnimatedCounter
          target={coin.price}
          duration={1.5}
          decimals={coin.price < 1 ? 4 : 2}
          prefix="$"
          className="text-2xl font-bold font-mono text-foreground"
        />
        <SparklineChart data={coin.sparkline} isPositive={isPositive} />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between border-t border-border pt-3">
        <div className="flex flex-col">
          <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Market Cap</span>
          <span className="text-xs font-mono text-foreground">
            ${(coin.marketCap / 1e9).toFixed(1)}B
          </span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">Volume 24h</span>
          <span className="text-xs font-mono text-foreground">
            ${(coin.volume24h / 1e9).toFixed(1)}B
          </span>
        </div>
      </div>

      {/* Hover glow effect */}
      <div
        className="absolute inset-0 rounded-2xl pointer-events-none opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{
          boxShadow: `0 0 30px rgba(0, 240, 255, 0.1), inset 0 0 30px rgba(0, 240, 255, 0.02)`,
        }}
      />
    </motion.button>
  )
}

export default function MarketSection() {
  const { coins, isLoading, timestamp } = useMarketData()
  const { trigger, particles } = useEmojiRain()

  return (
    <section className="relative py-32 px-4" id="live-market">
      <EmojiRain particles={particles} />

      <div className="max-w-7xl mx-auto">
        {/* Section header */}
        <ScrollReveal className="text-center mb-16">
          <motion.div className="inline-flex items-center gap-2 glass-panel rounded-full px-4 py-1.5 mb-6">
            <Volume2 className="h-3 w-3 text-primary" />
            <span className="text-[10px] font-mono font-semibold tracking-widest uppercase text-primary">
              Live Market Data
            </span>
          </motion.div>
          <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground text-balance mb-4">
            Top 10 <span className="neon-text-cyan">Market</span> Assets
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto text-pretty">
            Real-time market data from CoinGecko with price feeds cross-referenced against Chainlink oracle aggregation.
          </p>
          {timestamp && (
            <p className="text-xs font-mono text-muted-foreground mt-3">
              Last updated: {new Date(timestamp).toLocaleTimeString()}
            </p>
          )}
        </ScrollReveal>

        {/* Coin grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="glass-panel rounded-2xl p-5 h-[200px] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {coins.map((coin: MarketCoin, index: number) => (
              <ScrollReveal key={coin.id} delay={index * 0.05}>
                <CoinCard coin={coin} index={index} onCoinClick={trigger} />
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

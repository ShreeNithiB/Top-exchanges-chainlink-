'use client'

import { motion } from 'framer-motion'
import { useOracleStatus } from '@/hooks/use-exchange-data'

export default function OracleIndicator() {
  const { status, priceFeed, isLoading } = useOracleStatus()

  const isActive = status?.isActive ?? false
  const ethPrice = priceFeed?.price ?? 0

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.8, delay: 0.5 }}
      className="fixed top-6 right-6 z-50 flex items-center gap-3 glass-panel rounded-xl px-4 py-2.5"
    >
      {/* Glowing dot */}
      <div className="relative flex items-center justify-center">
        <span
          className={`block h-2.5 w-2.5 rounded-full ${
            isActive ? 'bg-neon-green' : isLoading ? 'bg-yellow-400' : 'bg-neon-red'
          }`}
        />
        {isActive && (
          <span
            className="absolute inset-0 h-2.5 w-2.5 rounded-full bg-neon-green"
            style={{ animation: 'pulse-glow 2s ease-in-out infinite' }}
          />
        )}
      </div>

      <div className="flex flex-col">
        <span className="text-[11px] font-mono font-semibold tracking-wider text-foreground">
          {isActive ? 'Oracle Verified' : isLoading ? 'Connecting...' : 'Oracle Offline'}
        </span>
        {ethPrice > 0 && (
          <span className="text-[10px] font-mono text-muted-foreground">
            ETH/USD ${ethPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })}
          </span>
        )}
      </div>

      {/* Chainlink branding */}
      <div className="ml-1 flex items-center gap-1 rounded-md bg-[rgba(55,91,210,0.15)] px-2 py-1">
        <svg width="12" height="14" viewBox="0 0 37 42" fill="none" aria-hidden="true">
          <path
            d="M18.5 0L0 10.5V31.5L18.5 42L37 31.5V10.5L18.5 0ZM28.5 27L18.5 33L8.5 27V15L18.5 9L28.5 15V27Z"
            fill="#375BD2"
          />
        </svg>
        <span className="text-[9px] font-mono font-medium text-[#375BD2]">Chainlink</span>
      </div>
    </motion.div>
  )
}

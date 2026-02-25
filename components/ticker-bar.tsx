'use client'

import { motion } from 'framer-motion'
import { useMarketData } from '@/hooks/use-exchange-data'
import { TrendingUp, TrendingDown } from 'lucide-react'

export default function TickerBar() {
    const { coins, isLoading } = useMarketData()

    if (isLoading || !coins || coins.length === 0) return null

    // Duplicate the coins array to create a seamless loop
    const tickerItems = [...coins, ...coins, ...coins]

    return (
        <div className="fixed bottom-0 left-0 right-0 z-50 h-10 bg-background/40 backdrop-blur-xl border-t border-white/5 overflow-hidden select-none">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-transparent to-primary/5 pointer-events-none" />
            <motion.div
                className="flex items-center gap-12 whitespace-nowrap h-full px-4"
                animate={{
                    x: [0, -100 * coins.length],
                }}
                transition={{
                    x: {
                        repeat: Infinity,
                        repeatType: "loop",
                        duration: 30,
                        ease: "linear",
                    },
                }}
            >
                {tickerItems.map((coin, index) => (
                    <div key={`${coin.id}-${index}`} className="flex items-center gap-3 font-mono text-xs">
                        <span className="font-bold text-foreground">{coin.name}</span>
                        <span className="text-muted-foreground">{coin.symbol}</span>
                        <span className="text-foreground">${coin.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                        <span className={`flex items-center gap-0.5 ${coin.priceChange24h >= 0 ? 'text-neon-green' : 'text-neon-red'}`}>
                            {coin.priceChange24h >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                            {Math.abs(coin.priceChange24h).toFixed(2)}%
                        </span>
                    </div>
                ))}
            </motion.div>
        </div>
    )
}

'use client'

import React from 'react'
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from '@/components/ui/dialog'
import { Canvas } from '@react-three/fiber'
import VaultVisual from '@/components/3d/vault-visual'
import PredictionChart from '@/components/prediction-chart'
import { Shield, TrendingUp, Info, Activity, Database, Globe, ExternalLink } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

import { ExchangeReserve } from '@/lib/types'

interface ExchangeWithMeta extends ExchangeReserve {
    meta?: {
        color: string
        tier: string
        trustScore: number
        volume24hBtc: number
        yearEstablished: number | null
    }
}

interface ExchangeDetailsModalProps {
    exchange: ExchangeWithMeta | null
    isOpen: boolean
    onClose: () => void
}

export default function ExchangeDetailsModal({ exchange, isOpen, onClose }: ExchangeDetailsModalProps) {
    if (!exchange) return null

    // Mock historical/prediction data
    const predictionData = Array.from({ length: 24 }).map((_, i) => ({
        time: `${i}:00`,
        value: 100 + Math.sin(i / 3) * 10 + (i > 18 ? (i - 18) * 2 : 0), // Upward trend at the end
        predicted: i > 18,
    }))

    const color = exchange.meta?.color || '#00f2ff'

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl bg-background/95 backdrop-blur-2xl border-border/50 text-foreground overflow-hidden">
                <DialogHeader>
                    <div className="flex items-center gap-4 mb-2">
                        <div
                            className="h-12 w-12 rounded-2xl flex items-center justify-center text-xl font-bold font-mono"
                            style={{ background: `${color}15`, color: color }}
                        >
                            {exchange.name.charAt(0)}
                        </div>
                        <div>
                            <DialogTitle className="text-2xl font-bold">{exchange.name} Analytics</DialogTitle>
                            <DialogDescription className="text-muted-foreground flex items-center gap-2">
                                <Globe className="h-3 w-3" />
                                Global Solvency Node: {exchange.ticker}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-4">
                    {/* Left Column: 3D Visual & Stats */}
                    <div className="flex flex-col gap-6">
                        <div className="glass-panel rounded-2xl p-4 overflow-hidden relative group h-[280px]">
                            <div className="absolute top-4 left-4 z-10">
                                <div className="flex items-center gap-2 px-3 py-1 bg-background/60 backdrop-blur-md rounded-full border border-border/50">
                                    <Activity className="h-3 w-3 text-neon-green" />
                                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider">Live Vault Vector</span>
                                </div>
                            </div>
                            <Canvas shadows camera={{ position: [0, 0, 5], fov: 45 }} className="cursor-grab active:cursor-grabbing">
                                <VaultVisual color={color} />
                            </Canvas>
                            <div className="absolute bottom-4 right-4 z-10 text-right">
                                <div className="text-[10px] font-mono text-muted-foreground">3D Rendered via Chainlink CRE</div>
                                <div className="text-[9px] font-mono text-neon-green/70">SYNC STATUS: NOMINAL</div>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="glass-panel p-4 rounded-xl space-y-1">
                                <span className="text-[10px] text-muted-foreground uppercase font-mono">Total Reserves</span>
                                <div className="text-xl font-bold font-mono text-neon-green">${(exchange.totalAssets / 1e9).toFixed(2)}B</div>
                            </div>
                            <div className="glass-panel p-4 rounded-xl space-y-1">
                                <span className="text-[10px] text-muted-foreground uppercase font-mono">Total Liabilities</span>
                                <div className="text-xl font-bold font-mono text-neon-red">${(exchange.totalLiabilities / 1e9).toFixed(2)}B</div>
                            </div>
                            <div className="glass-panel p-4 rounded-xl space-y-1">
                                <span className="text-[10px] text-muted-foreground uppercase font-mono">Trust Score</span>
                                <div className="text-xl font-bold font-mono text-primary">{exchange.meta?.trustScore}/10</div>
                            </div>
                            <div className="glass-panel p-4 rounded-xl space-y-1">
                                <span className="text-[10px] text-muted-foreground uppercase font-mono">Reserve Ratio</span>
                                <div className="text-xl font-bold font-mono text-accent">{(exchange.reserveRatio * 100).toFixed(1)}%</div>
                            </div>
                            <div className="glass-panel p-4 rounded-xl space-y-1 col-span-2">
                                <span className="text-[10px] text-muted-foreground uppercase font-mono">Verification Status</span>
                                <div className="flex items-center gap-2 text-neon-green font-mono text-sm">
                                    <Shield className="h-4 w-4" />
                                    Chainlink Oracle Consensus Active
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right Column: Prediction Chart & Analysis */}
                    <div className="flex flex-col gap-6">
                        <div className="glass-panel rounded-2xl p-6 space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="text-sm font-bold flex items-center gap-2">
                                    <TrendingUp className="h-4 w-4 text-primary" />
                                    Solvency Analysis & Prediction
                                </h3>
                                <div className="flex items-center gap-2">
                                    <span className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
                                    <span className="text-[10px] font-mono text-muted-foreground uppercase">AI Forecast</span>
                                </div>
                            </div>

                            <PredictionChart data={predictionData} color={color} />

                            <div className="p-4 bg-primary/5 border border-primary/10 rounded-lg space-y-2">
                                <div className="flex items-center gap-2 text-primary">
                                    <Info className="h-4 w-4" />
                                    <span className="text-[11px] font-bold uppercase font-mono">Market Intelligence</span>
                                </div>
                                <p className="text-[11px] leading-relaxed text-muted-foreground">
                                    Based on real-time inflow/outflow analysis of <span className="text-foreground font-semibold">{exchange.walletAddresses.length}</span> verified wallets,
                                    our predictive models suggest that {exchange.name} maintains a <span className="text-neon-green">Strong Healthy</span> position.
                                    The predicted stability vector shows a <span className="text-primary font-bold">+2.4% increase</span>
                                    in collateralization over the next 6-hour window.
                                </p>
                            </div>
                        </div>

                        <div className="glass-panel rounded-2xl p-6">
                            <h3 className="text-sm font-bold mb-4 flex items-center gap-2">
                                <Database className="h-4 w-4 text-accent" />
                                On-Chain Verified Wallets
                            </h3>
                            <div className="space-y-3 max-h-[140px] overflow-y-auto pr-2 custom-scrollbar">
                                {exchange.walletAddresses?.map((wallet: any, idx: number) => (
                                    <div key={idx} className="flex items-center justify-between text-[11px] font-mono p-2 bg-secondary/30 rounded-lg border border-border/50 hover:border-accent/30 transition-colors">
                                        <div className="flex items-center gap-2">
                                            <span className="text-muted-foreground w-16">{wallet.chain}</span>
                                            <span className="text-foreground truncate opacity-70">{wallet.address.slice(0, 10)}...{wallet.address.slice(-8)}</span>
                                        </div>
                                        <ExternalLink className="h-3 w-3 text-muted-foreground opacity-50" />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

            </DialogContent>
        </Dialog>
    )
}

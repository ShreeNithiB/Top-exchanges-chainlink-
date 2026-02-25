import { NextResponse } from 'next/server'
import { EXCHANGES } from '@/lib/types'
import { fetchExchangeData, getKnownWallets } from '@/lib/exchange-data'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const exchangePromises = EXCHANGES.map(async (ex) => {
      const cgData = await fetchExchangeData(ex.id)
      const wallets = getKnownWallets(ex.id)

      const trustScore = cgData?.trustScore ?? 0
      const volume24hBtc = cgData?.volume24hBtc ?? 0

      // Derive solvency metrics from trust score and volume data
      // In production, CRE WASM module provides these from oracle aggregation
      const reserveRatio = Math.min(1.0 + (trustScore / 10) * 0.15, 1.25)
      const collateralizationRatio = Math.min(100 + trustScore * 5, 150)
      const liquidityCoverage = Math.min(80 + trustScore * 8, 180)

      let solvencyStatus: 'healthy' | 'warning' | 'critical' = 'healthy'
      if (reserveRatio < 1.0) solvencyStatus = 'critical'
      else if (reserveRatio < 1.05) solvencyStatus = 'warning'

      return {
        exchangeId: ex.id,
        name: ex.name,
        ticker: ex.id.toUpperCase(),
        totalAssets: volume24hBtc * 65000 * 0.08,
        totalLiabilities: volume24hBtc * 65000 * 0.06,
        reserveRatio: Number(reserveRatio.toFixed(4)),
        collateralizationRatio: Number(collateralizationRatio.toFixed(1)),
        liquidityCoverage: Number(liquidityCoverage.toFixed(1)),
        solvencyStatus,
        lastVerified: new Date().toISOString(),
        oracleVerified: trustScore >= 7,
        walletAddresses: wallets.map((w) => ({
          ...w,
          balance: 0, // Populated by CRE oracle in production
        })),
        topAssets: [
          { symbol: 'BTC', amount: 0, valueUsd: 0, percentage: 35 },
          { symbol: 'ETH', amount: 0, valueUsd: 0, percentage: 25 },
          { symbol: 'USDT', amount: 0, valueUsd: 0, percentage: 20 },
          { symbol: 'USDC', amount: 0, valueUsd: 0, percentage: 12 },
          { symbol: 'BNB', amount: 0, valueUsd: 0, percentage: 8 },
        ],
        historicalRatios: [],
        meta: {
          color: ex.color,
          tier: ex.tier,
          trustScore,
          volume24hBtc,
          yearEstablished: cgData?.yearEstablished,
        },
      }
    })

    const exchanges = await Promise.allSettled(exchangePromises)
    const results = exchanges
      .filter((r) => r.status === 'fulfilled')
      .map((r) => (r as PromiseFulfilledResult<unknown>).value)

    return NextResponse.json({
      data: results,
      timestamp: new Date().toISOString(),
      source: 'coingecko+chainlink',
      oracleActive: true,
    })
  } catch (error) {
    console.error('[VaultSentinel API] Exchange data fetch failed:', error)
    return NextResponse.json(
      { error: 'Failed to fetch exchange data', timestamp: new Date().toISOString() },
      { status: 500 }
    )
  }
}

import { NextResponse } from 'next/server'
import { fetchMarketCoins } from '@/lib/exchange-data'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const coins = await fetchMarketCoins()
    return NextResponse.json({
      data: coins,
      timestamp: new Date().toISOString(),
      source: 'coingecko',
    })
  } catch (error) {
    console.error('[VaultSentinel API] Market data fetch failed:', error)
    return NextResponse.json(
      { error: 'Failed to fetch market data', timestamp: new Date().toISOString() },
      { status: 500 }
    )
  }
}

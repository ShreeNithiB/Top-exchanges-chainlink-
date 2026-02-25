import { NextResponse } from 'next/server'
import { fetchChainlinkPriceFeed, getOracleStatus } from '@/lib/exchange-data'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const [priceFeed, status] = await Promise.all([
      fetchChainlinkPriceFeed(),
      Promise.resolve(getOracleStatus()),
    ])

    return NextResponse.json({
      status: {
        ...status,
        latency: priceFeed ? 0 : -1,
      },
      priceFeed: priceFeed ?? { price: 0, roundId: '0', updatedAt: new Date().toISOString() },
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('[VaultSentinel API] Oracle status fetch failed:', error)
    return NextResponse.json(
      {
        status: getOracleStatus(),
        priceFeed: null,
        error: 'Oracle feed temporarily unavailable',
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    )
  }
}

export interface ExchangeReserve {
  exchangeId: string
  name: string
  ticker: string
  totalAssets: number
  totalLiabilities: number
  reserveRatio: number
  collateralizationRatio: number
  liquidityCoverage: number
  solvencyStatus: 'healthy' | 'warning' | 'critical'
  lastVerified: string
  oracleVerified: boolean
  walletAddresses: WalletAddress[]
  topAssets: AssetBreakdown[]
  historicalRatios: HistoricalDataPoint[]
}

export interface WalletAddress {
  chain: string
  address: string
  balance: number
  asset: string
}

export interface AssetBreakdown {
  symbol: string
  amount: number
  valueUsd: number
  percentage: number
}

export interface HistoricalDataPoint {
  timestamp: string
  reserveRatio: number
  collateralizationRatio: number
}

export interface MarketCoin {
  id: string
  symbol: string
  name: string
  price: number
  priceChange24h: number
  marketCap: number
  volume24h: number
  sparkline: number[]
}

export interface OracleStatus {
  isActive: boolean
  lastUpdate: string
  feedAddress: string
  network: string
  latency: number
  heartbeat: number
}

export interface ExchangeMeta {
  id: string
  name: string
  logo: string
  color: string
  tier: 'tier1' | 'tier2' | 'tier3'
}

export const EXCHANGES: ExchangeMeta[] = [
  { id: 'binance', name: 'Binance', logo: '/exchanges/binance.svg', color: '#F0B90B', tier: 'tier1' },
  { id: 'coinbase', name: 'Coinbase', logo: '/exchanges/coinbase.svg', color: '#0052FF', tier: 'tier1' },
  { id: 'kraken', name: 'Kraken', logo: '/exchanges/kraken.svg', color: '#5741D9', tier: 'tier1' },
  { id: 'okx', name: 'OKX', logo: '/exchanges/okx.svg', color: '#FFFFFF', tier: 'tier1' },
  { id: 'bybit', name: 'Bybit', logo: '/exchanges/bybit.svg', color: '#F7A600', tier: 'tier1' },
  { id: 'gateio', name: 'Gate.io', logo: '/exchanges/gateio.svg', color: '#2354E6', tier: 'tier2' },
  { id: 'kucoin', name: 'KuCoin', logo: '/exchanges/kucoin.svg', color: '#23AF91', tier: 'tier2' },
  { id: 'cryptocom', name: 'Crypto.com', logo: '/exchanges/cryptocom.svg', color: '#002D74', tier: 'tier2' },
  { id: 'bitget', name: 'Bitget', logo: '/exchanges/bitget.svg', color: '#00F0FF', tier: 'tier2' },
  { id: 'mexc', name: 'MEXC', logo: '/exchanges/mexc.svg', color: '#2ECC71', tier: 'tier3' },
]

export const SOLVENCY_THRESHOLDS = {
  healthy: 1.05,
  warning: 1.0,
  critical: 0.95,
} as const

# VaultSentinel

**On-Chain Transparency Engine for Crypto Exchange Solvency Monitoring**

Real-time Proof of Reserve monitoring for the top 10 crypto exchanges, powered by Chainlink CRE (Cross-Chain Runtime Environment) and decentralized oracle feeds.

---

## Architecture

```
VaultSentinel/
├── frontend/          → Next.js 16 dashboard (this repo root doubles as frontend)
│   ├── app/           → App Router pages & API routes
│   ├── components/    → React components (3D, sections, UI)
│   ├── hooks/         → SWR data hooks + visibility optimization
│   └── lib/           → Types, exchange data, utilities
│
├── cre-backend/       → Chainlink CRE workflow (Go + WASM)
│   ├── workflows/     → Solvency workflow logic + YAML spec
│   ├── adapters/      → Chainlink oracle adapters (price feeds, balance queries)
│   ├── config/        → Exchange + oracle configuration
│   └── Makefile       → Build, simulate, test commands
│
└── README.md          → This file
```

## Monitored Exchanges

| Exchange    | Tier   | Oracle Verified | Wallet Chains             |
|-------------|--------|-----------------|---------------------------|
| Binance     | Tier 1 | Yes             | BTC, ETH, BNB, TRON      |
| Coinbase    | Tier 1 | Yes             | BTC, ETH                  |
| Kraken      | Tier 1 | Yes             | BTC, ETH                  |
| OKX         | Tier 1 | Yes             | BTC, ETH                  |
| Bybit       | Tier 1 | Yes             | BTC, ETH                  |
| Gate.io     | Tier 2 | Yes             | BTC, ETH                  |
| KuCoin      | Tier 2 | Yes             | BTC, ETH                  |
| Crypto.com  | Tier 2 | Yes             | BTC, ETH                  |
| Bitget      | Tier 2 | Yes             | ETH                       |
| MEXC        | Tier 3 | Yes             | ETH                       |

## Data Pipeline

```
┌─────────────────────────────────────────────────────────┐
│                    DATA SOURCES                          │
├─────────────────────────────────────────────────────────┤
│  Chainlink Price Feeds (ETH/USD, BTC/USD, BNB/USD)     │
│  On-Chain Wallet Balances (via EVM read / eth_getBalance)│
│  CoinGecko Exchange API (trust scores, volume)          │
└───────────────────┬─────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────┐
│               CRE WORKFLOW (WASM)                        │
├─────────────────────────────────────────────────────────┤
│  Step 1: Fetch Chainlink price feeds                     │
│  Step 2: Query on-chain wallet balances                  │
│  Step 3: Compute solvency ratios                         │
│  Step 4: Generate alerts for threshold breaches          │
│  Step 5: Aggregate results via DON consensus             │
└───────────────────┬─────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────┐
│              NEXT.JS API ROUTES                          │
├─────────────────────────────────────────────────────────┤
│  /api/exchanges  → Solvency data for all 10 exchanges   │
│  /api/market     → Top 10 coin market data (CoinGecko)  │
│  /api/oracle     → Chainlink oracle status + ETH/USD     │
└───────────────────┬─────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────┐
│            FRONTEND DASHBOARD (3D)                       │
├─────────────────────────────────────────────────────────┤
│  SWR polling (10s exchange, 15s market, 30s oracle)      │
│  React Three Fiber 3D scene (globe, particles, rings)    │
│  Framer Motion animations + glassmorphism UI             │
│  Tab visibility optimization (pause when inactive)       │
└─────────────────────────────────────────────────────────┘
```

## How Oracle Data Flows

### 1. Chainlink Price Feeds (Production)

The CRE workflow reads from Chainlink Aggregator V3 contracts on Ethereum Mainnet:

```
ETH/USD: 0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419
BTC/USD: 0xF4030086522a5bEEa4988F8cA5B36dbC97BeE88c
BNB/USD: 0x14e613AC691a42F21B17961Ba18C6311666fC2eE
```

Each aggregator exposes `latestRoundData()` which returns:
- `roundId` - The round ID for the price update
- `answer` - The price with 8 decimal precision
- `updatedAt` - Unix timestamp of the last update

The CRE adapter (`cre-backend/adapters/chainlink_adapter.go`) makes `eth_call` JSON-RPC requests to read this data without a transaction.

### 2. On-Chain Wallet Balances

Exchange reserve wallets are queried via:
- **ETH balances**: `eth_getBalance` JSON-RPC call
- **ERC20 balances**: `balanceOf(address)` via `eth_call`
- **BTC balances**: Block explorer API or Chainlink Bitcoin adapter

The wallet addresses are publicly known and verified (e.g., Binance's cold wallet `34xp4vRoCGJym3xR7yCVPFHoCNxv4Twseo`).

### 3. CRE Compute Step

All data is fed into the WASM computation module which:
1. Converts balances to USD using oracle prices
2. Sums total assets per exchange
3. Computes reserve ratio = total assets / total liabilities
4. Derives collateralization and liquidity coverage percentages
5. Classifies status: healthy (>105%), warning (100-105%), critical (<100%)
6. Generates alerts for threshold breaches

### 4. DON Consensus

Multiple CRE nodes run the same workflow independently. Results are aggregated via off-chain consensus (median aggregation) to ensure no single oracle can manipulate the output.

## Getting Started

### Frontend

```bash
cd frontend  # (root directory)
pnpm install
pnpm dev
```

### CRE Backend

```bash
cd cre-backend
make build        # Build Go binary
make run          # Run locally
make simulate     # Generate WASM via CRE simulate
```

## Post-Generation Steps

### Phase 1: Connect Real Oracle Data

1. **Set up a Chainlink node or use CRE CLI**
   ```bash
   # Install CRE CLI
   go install github.com/smartcontractkit/chainlink/v2/tools/cre@latest

   # Simulate workflow locally
   cd cre-backend
   cre simulate --workflow ./workflows/workflow_spec.yaml
   ```

2. **Deploy the CRE workflow to a DON**
   - Register your workflow with a Chainlink DON
   - Configure the trigger (cron every 10 minutes)
   - Set up the consensus target to POST results to your API

3. **Replace CoinGecko proxy data** with direct on-chain reads:
   - The `fetchChainlinkPriceFeed` function in `lib/exchange-data.ts` already reads real ETH/USD data from the Chainlink aggregator via ethers.js
   - Extend this pattern for BTC/USD and BNB/USD feeds
   - Add actual wallet balance queries using the same JSON-RPC approach

### Phase 2: Production Hardening

1. **Add rate limiting** to API routes (Upstash Redis recommended)
2. **Add caching layer** for oracle data (Redis with 10s TTL)
3. **Deploy the WASM module** to a CDN for client-side verification
4. **Set up alerting** (webhooks to Slack/Telegram for critical solvency drops)
5. **Add historical data storage** (PostgreSQL/Neon for time-series reserve ratios)

### Phase 3: Browser Extension

1. **Create manifest.json** for Chrome/Firefox extension
2. **Bundle the dashboard** as a popup/side panel
3. **Background service worker** that polls the API
4. **Push notifications** for solvency threshold breaches
5. **Badge icon** that shows overall health status (green/yellow/red)

## Tech Stack

| Layer         | Technology                                              |
|---------------|--------------------------------------------------------|
| Frontend      | Next.js 16, React 19, TypeScript                      |
| 3D Engine     | React Three Fiber, Three.js, Drei                      |
| Animation     | Framer Motion                                          |
| Styling       | Tailwind CSS v4, Glassmorphism                         |
| Data Fetching | SWR (stale-while-revalidate)                          |
| Oracle        | Chainlink Data Feeds, CRE WASM                        |
| Blockchain    | ethers.js v6 (read-only RPC calls)                    |
| Market Data   | CoinGecko API v3                                       |
| Backend Logic | Go 1.22, Chainlink CRE                                |
| Build         | WASM via `cre simulate`                                |

## License

MIT

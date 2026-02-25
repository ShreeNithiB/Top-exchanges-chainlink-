# VaultSentinel - Frontend

Immersive 3D transparency dashboard built with Next.js 16, React Three Fiber, and Framer Motion. Displays real-time exchange solvency data with glassmorphism UI and neon aesthetics.

## Structure

```
app/
├── page.tsx              → Main dashboard (dynamic imports for all sections)
├── layout.tsx            → Root layout with Inter + JetBrains Mono fonts
├── globals.css           → Tailwind v4 theme tokens, glass utilities, animations
├── api/
│   ├── exchanges/route.ts → Exchange solvency data (CoinGecko + Chainlink)
│   ├── market/route.ts    → Top 10 coin market data
│   └── oracle/route.ts    → Oracle status + ETH/USD price feed

components/
├── 3d/
│   ├── blockchain-globe.tsx  → Rotating globe with Fibonacci nodes + parallax camera
│   ├── particle-field.tsx    → Background floating particles (120 count, additive blend)
│   └── holographic-rings.tsx → 3 rotating torus rings for reserve metrics
├── sections/
│   ├── hero-section.tsx      → "On-Chain Transparency Engine" with 3D globe
│   ├── reserve-section.tsx   → Proof of Reserve metrics + holographic rings
│   ├── market-section.tsx    → Top 10 coins grid with sparklines + emoji rain
│   ├── exchange-grid.tsx     → 10 exchange solvency cards with status badges
│   └── footer-section.tsx    → Brand footer with data source attribution
├── oracle-indicator.tsx      → Fixed top-right oracle status (green dot + ETH price)
├── animated-counter.tsx      → Smooth number morphing with ease-out cubic
├── scroll-reveal.tsx         → Framer Motion viewport-triggered animations
└── emoji-rain.tsx            → Coin click effect (20 particles, 4s duration)

hooks/
├── use-exchange-data.ts  → SWR hooks for exchanges (10s), market (15s), oracle (30s)
└── use-visibility.ts     → Tab visibility detection (pauses 3D when tab inactive)

lib/
├── types.ts              → TypeScript interfaces + exchange metadata + thresholds
├── exchange-data.ts      → CoinGecko API + Chainlink price feed + wallet addresses
└── utils.ts              → Utility functions (cn class merger)
```

## Performance Optimizations

1. **Tab Visibility**: All 3D animations pause when the browser tab is inactive via `document.visibilityState`
2. **Particle Limits**: Background particles capped at 120, globe nodes at 80, connections at 120
3. **SWR Throttling**: Exchange data polls every 10s, market every 15s, oracle every 30s (not per-second)
4. **Dynamic Imports**: All client components are loaded with `next/dynamic` and `ssr: false`
5. **Canvas DPR**: Capped at 1.5x to avoid GPU overload on high-DPI screens
6. **Additive Blending**: Particles use `THREE.AdditiveBlending` with `depthWrite: false`
7. **requestAnimationFrame**: All 3D uses `useFrame` (R3F's internal rAF loop), never `setInterval`
8. **Deduping**: SWR dedupes identical requests within 5-10s windows

## API Routes

### GET /api/exchanges
Returns solvency data for all 10 exchanges. Sources data from CoinGecko trust scores and derives reserve ratios. In production, the CRE WASM module replaces this with oracle-verified on-chain data.

### GET /api/market
Returns top 10 cryptocurrency market data including price, 24h change, market cap, volume, and 7-day sparkline arrays.

### GET /api/oracle
Returns Chainlink oracle status and the latest ETH/USD price from the Chainlink Aggregator V3 contract (`0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419`) on Ethereum Mainnet via ethers.js.

## Running Locally

```bash
pnpm install
pnpm dev
# Open http://localhost:3000
```

## Environment Variables

No environment variables are required. All API calls use public endpoints:
- CoinGecko API (free tier, no key required)
- Ethereum public RPC (`eth.llamarpc.com`)
- Chainlink price feed contracts (read-only, no key required)

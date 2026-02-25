# VaultSentinel - CRE Backend

Chainlink CRE (Cross-Chain Runtime Environment) workflow for computing exchange solvency ratios. This Go module is compiled to WASM via `cre simulate` and runs on Chainlink DON nodes for decentralized, oracle-verified computation.

## Architecture

```
cre-backend/
├── main.go                           → Entry point, orchestrates workflow steps
├── go.mod                            → Go module definition
├── Makefile                          → Build, simulate, test, clean commands
├── config/
│   └── config.go                     → Exchange configs, oracle configs, thresholds
├── workflows/
│   ├── solvency_workflow.go          → 5-step solvency computation logic
│   └── workflow_spec.yaml            → CRE workflow YAML specification
├── adapters/
│   └── chainlink_adapter.go          → Price feed + balance query RPC adapters
└── build/                            → Build output (binary, WASM, JSON results)
```

## Workflow Steps

### Step 1: Fetch Price Feeds
Reads `latestRoundData()` from Chainlink Aggregator V3 contracts:
- **ETH/USD**: `0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419`
- **BTC/USD**: `0xF4030086522a5bEEa4988F8cA5B36dbC97BeE88c`
- **BNB/USD**: `0x14e613AC691a42F21B17961Ba18C6311666fC2eE`

CRE Capability: `chainlink/price-feeds@1.0.0`

### Step 2: Query Wallet Balances
Reads on-chain balances for known exchange wallets using:
- `eth_getBalance` for native ETH
- `balanceOf(address)` for ERC20 tokens
- Blockchain explorer APIs for BTC

CRE Capability: `chainlink/evm-read@1.0.0`

### Step 3: Compute Solvency
Pure computation inside the WASM sandbox:
1. Convert all balances to USD using oracle prices
2. Sum total assets per exchange
3. Compute: `reserve_ratio = total_assets / total_liabilities`
4. Derive collateralization and liquidity coverage percentages
5. Classify status: `healthy` (>105%), `warning` (100-105%), `critical` (<100%)

### Step 4: Generate Alerts
Compares computed ratios against thresholds and generates structured alerts:
- **Critical**: Reserve ratio below 95%
- **Warning**: Reserve ratio below 100%
- **Undercollateralized**: Collateralization below 100%
- **Low Liquidity**: Liquidity coverage below 80%

### Step 5: Aggregate Results
Combines all exchange results into a final `WorkflowOutput` with:
- Per-exchange solvency data
- Aggregate metrics (average ratios, health counts)
- Alert list
- Workflow run metadata

## Building

### Prerequisites
- Go 1.22+
- Chainlink CRE CLI (`cre`)

### Commands

```bash
# Build Go binary
make build

# Run locally (outputs JSON to stdout + build/solvency_output.json)
make run

# Compile to WASM via CRE simulate
make simulate

# Run tests
make test

# Clean build artifacts
make clean
```

## Chainlink Adapter Details

### Price Feed Reading

The `ChainlinkFeedAdapter` makes raw `eth_call` JSON-RPC requests to read Chainlink aggregator contracts. The ABI decoding extracts:

```
latestRoundData() returns:
  bytes [0:64]    → uint80  roundId
  bytes [64:128]  → int256  answer (price * 10^8)
  bytes [128:192] → uint256 startedAt
  bytes [192:256] → uint256 updatedAt
  bytes [256:320] → uint80  answeredInRound
```

The adapter handles:
- Two's complement decoding for `int256` answer
- Concurrent fetching of multiple feeds
- Automatic fallback on individual feed failures

### Balance Querying

The `BalanceAdapter` supports:
- **Native ETH**: `eth_getBalance` → returns wei (divide by 10^18)
- **ERC20 tokens**: `eth_call` with `balanceOf(address)` selector `0x70a08231`
- **Multi-chain**: Configurable RPC endpoints per chain

## WASM Integration

After running `make simulate`, the generated `build/solvency.wasm` file can be:

1. **Loaded by the frontend** for client-side solvency verification
2. **Deployed to Chainlink DON** for decentralized execution
3. **Used in CI/CD** for automated solvency testing

```javascript
// Frontend WASM loading example
const wasmModule = await WebAssembly.instantiateStreaming(
  fetch('/solvency.wasm'),
  importObject
);
const result = wasmModule.instance.exports.computeSolvency(exchangeData);
```

## Oracle Data Flow

```
Chainlink Aggregator Contracts (Ethereum Mainnet)
        │
        ▼
  CRE Capability: chainlink/price-feeds@1.0.0
        │
        ▼
  ChainlinkFeedAdapter.FetchLatestPrice()
        │
        ▼
  eth_call → latestRoundData() → ABI decode
        │
        ▼
  PriceFeedResult { pair, price, roundId, updatedAt }
        │
        ▼
  Step3_ComputeSolvency() → ExchangeSolvency
        │
        ▼
  DON Consensus (median aggregation, min 3 observations)
        │
        ▼
  API Endpoint / On-chain write target
```

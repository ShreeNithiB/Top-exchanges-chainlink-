// Package main is the entry point for the VaultSentinel CRE backend.
//
// This program is compiled to WASM using `cre simulate` and serves as
// the computation module that runs on Chainlink DON (Decentralized Oracle Network) nodes.
//
// Build:
//   go build -o build/solvency ./...
//
// CRE Simulate (generates WASM):
//   cre simulate --workflow ./workflows/workflow_spec.yaml --output ./build/solvency.wasm
//
// Usage with frontend:
//   The generated WASM file is loaded by the Next.js frontend to perform
//   client-side solvency computations when the full CRE DON is not available.
package main

import (
	"encoding/json"
	"fmt"
	"log"
	"os"
	"time"

	"github.com/vaultsentinel/cre-backend/config"
	"github.com/vaultsentinel/cre-backend/workflows"
)

func main() {
	log.Println("[VaultSentinel CRE] Starting solvency workflow...")

	cfg := config.DefaultConfig()

	// Step 1: Fetch price feeds
	feedIDs := []string{"eth-usd", "btc-usd", "bnb-usd"}
	prices, err := workflows.Step1_FetchPriceFeeds(feedIDs)
	if err != nil {
		log.Fatalf("[VaultSentinel CRE] Failed to fetch price feeds: %v", err)
	}
	log.Printf("[VaultSentinel CRE] Fetched %d price feeds", len(prices))

	// Process each exchange
	allExchanges := make([]workflows.ExchangeSolvency, 0, len(cfg.Exchanges))
	allAlerts := make([]workflows.Alert, 0)

	for _, ex := range cfg.Exchanges {
		// Step 2: Query wallet balances
		balances, err := workflows.Step2_QueryWalletBalances(ex.WalletAddresses, nil)
		if err != nil {
			log.Printf("[VaultSentinel CRE] Warning: Failed to query balances for %s: %v", ex.Name, err)
			continue
		}

		// Step 3: Compute solvency
		// In production, trustScore comes from CoinGecko via CRE HTTP capability
		// volume24hBTC comes from exchange API via CRE HTTP capability
		solvency := workflows.Step3_ComputeSolvency(
			ex.ID,
			ex.Name,
			balances,
			prices,
			8, // Default trust score for simulation
			5000.0, // Default volume for simulation
		)
		allExchanges = append(allExchanges, solvency)

		// Step 4: Generate alerts
		alerts := workflows.Step4_GenerateAlerts(solvency, workflows.SolvencyThresholds{
			HealthyReserveRatio:  cfg.Thresholds.Healthy,
			WarningReserveRatio:  cfg.Thresholds.Warning,
			CriticalReserveRatio: cfg.Thresholds.Critical,
		})
		allAlerts = append(allAlerts, alerts...)
	}

	// Step 5: Aggregate results
	runID := fmt.Sprintf("run_%d", time.Now().UnixMilli())
	output := workflows.Step5_AggregateResults(allExchanges, allAlerts, runID)

	// Output as JSON (consumed by CRE consensus layer)
	result, err := json.MarshalIndent(output, "", "  ")
	if err != nil {
		log.Fatalf("[VaultSentinel CRE] Failed to marshal output: %v", err)
	}

	fmt.Println(string(result))

	// Write to file for WASM consumption
	if err := os.WriteFile("build/solvency_output.json", result, 0644); err != nil {
		log.Printf("[VaultSentinel CRE] Warning: Could not write output file: %v", err)
	}

	log.Printf("[VaultSentinel CRE] Workflow complete. Processed %d exchanges, %d alerts generated.",
		len(allExchanges), len(allAlerts))
}

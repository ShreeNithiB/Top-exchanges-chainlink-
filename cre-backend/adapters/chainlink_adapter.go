// Package adapters provides the Chainlink oracle adapter layer for VaultSentinel.
//
// This package handles the bridge between raw on-chain data (price feeds,
// wallet balances) and the solvency computation engine. In production,
// these adapters are invoked by CRE capabilities running on DON nodes.
//
// The adapter pattern allows swapping data sources:
// - Production: Chainlink Data Feeds + EVM reads via CRE
// - Development: CoinGecko API + public RPC endpoints
// - Testing: Deterministic test fixtures
package adapters

import (
	"encoding/json"
	"fmt"
	"io"
	"math"
	"math/big"
	"net/http"
	"time"

	"github.com/vaultsentinel/cre-backend/workflows"
)

// ============================================================================
// Chainlink Price Feed Adapter
// ============================================================================

// ChainlinkFeedAdapter reads price data from Chainlink Data Feed aggregator contracts.
type ChainlinkFeedAdapter struct {
	RPCEndpoint string
	HTTPClient  *http.Client
}

// NewChainlinkFeedAdapter creates a new adapter with default configuration.
func NewChainlinkFeedAdapter(rpcEndpoint string) *ChainlinkFeedAdapter {
	return &ChainlinkFeedAdapter{
		RPCEndpoint: rpcEndpoint,
		HTTPClient: &http.Client{
			Timeout: 10 * time.Second,
		},
	}
}

// AggregatorV3ABI contains the latestRoundData function signature.
// Function selector: 0xfeaf968c
// Returns: (uint80 roundId, int256 answer, uint256 startedAt, uint256 updatedAt, uint80 answeredInRound)
const LatestRoundDataSelector = "0xfeaf968c"

// FeedAddresses maps price pair IDs to their Chainlink aggregator addresses on Ethereum Mainnet.
var FeedAddresses = map[string]string{
	"eth-usd":  "0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419",
	"btc-usd":  "0xF4030086522a5bEEa4988F8cA5B36dbC97BeE88c",
	"bnb-usd":  "0x14e613AC691a42F21B17961Ba18C6311666fC2eE",
	"usdt-usd": "0x3E7d1eAB13ad0104d2750B8863b489D65364e32D",
	"usdc-usd": "0x8fFfFfd4AfB6115b954Bd326cbe7B4BA576818f6",
	"sol-usd":  "0x4ffC43a60e009B551865A93d232E33Fce9f01507",
	"xrp-usd":  "0xCed2660c6Dd1Ffd856A5A82C67f3482d88C50b12",
	"ada-usd":  "0xAE48c91dF1fE419994FFDa27da09D5aC69c30f55",
	"doge-usd": "0x2465CefD3b488BE410b941b1d4b2767088e2A028",
	"link-usd": "0x2c1d072e956AFFC0D435Cb7AC38EF18d24d9127c",
}

// RPCRequest is the JSON-RPC request structure.
type RPCRequest struct {
	JSONRPC string        `json:"jsonrpc"`
	Method  string        `json:"method"`
	Params  []interface{} `json:"params"`
	ID      int           `json:"id"`
}

// RPCResponse is the JSON-RPC response structure.
type RPCResponse struct {
	JSONRPC string          `json:"jsonrpc"`
	Result  string          `json:"result"`
	Error   json.RawMessage `json:"error,omitempty"`
	ID      int             `json:"id"`
}

// FetchLatestPrice calls latestRoundData() on a Chainlink Aggregator contract
// via eth_call JSON-RPC and decodes the result.
//
// The ABI encoding for latestRoundData() returns:
// - uint80 roundId (bytes 0-31, right-padded)
// - int256 answer (bytes 32-63) -- the price with `decimals` precision
// - uint256 startedAt (bytes 64-95)
// - uint256 updatedAt (bytes 96-127)
// - uint80 answeredInRound (bytes 128-159)
func (a *ChainlinkFeedAdapter) FetchLatestPrice(pairID string) (*workflows.PriceFeedResult, error) {
	feedAddr, ok := FeedAddresses[pairID]
	if !ok {
		return nil, fmt.Errorf("unknown price feed pair: %s", pairID)
	}

	// Build eth_call request
	callData := RPCRequest{
		JSONRPC: "2.0",
		Method:  "eth_call",
		Params: []interface{}{
			map[string]string{
				"to":   feedAddr,
				"data": LatestRoundDataSelector,
			},
			"latest",
		},
		ID: 1,
	}

	body, err := json.Marshal(callData)
	if err != nil {
		return nil, fmt.Errorf("failed to marshal RPC request: %w", err)
	}

	resp, err := a.HTTPClient.Post(a.RPCEndpoint, "application/json", jsonReader(body))
	if err != nil {
		return nil, fmt.Errorf("RPC call failed: %w", err)
	}
	defer resp.Body.Close()

	respBody, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, fmt.Errorf("failed to read RPC response: %w", err)
	}

	var rpcResp RPCResponse
	if err := json.Unmarshal(respBody, &rpcResp); err != nil {
		return nil, fmt.Errorf("failed to unmarshal RPC response: %w", err)
	}

	if len(rpcResp.Result) < 322 { // 0x + 5*64 hex chars
		return nil, fmt.Errorf("invalid response length for latestRoundData")
	}

	// Decode ABI response
	hex := rpcResp.Result[2:] // strip 0x

	// roundId: bytes 0-63
	roundID := new(big.Int)
	roundID.SetString(hex[0:64], 16)

	// answer: bytes 64-127 (int256, can be negative)
	answer := new(big.Int)
	answer.SetString(hex[64:128], 16)
	// Handle two's complement for int256
	if answer.Bit(255) == 1 {
		maxUint256 := new(big.Int).Lsh(big.NewInt(1), 256)
		answer.Sub(answer, maxUint256)
	}

	// updatedAt: bytes 192-255
	updatedAt := new(big.Int)
	updatedAt.SetString(hex[192:256], 16)

	price := float64(answer.Int64()) / math.Pow(10, 8) // Chainlink uses 8 decimals
	updateTime := time.Unix(updatedAt.Int64(), 0)

	return &workflows.PriceFeedResult{
		Pair:      pairID,
		Price:     price,
		Decimals:  8,
		RoundID:   roundID.Uint64(),
		UpdatedAt: updateTime,
		Source:    "chainlink",
	}, nil
}

// FetchAllPrices fetches multiple price feeds concurrently.
func (a *ChainlinkFeedAdapter) FetchAllPrices(pairIDs []string) ([]workflows.PriceFeedResult, error) {
	results := make([]workflows.PriceFeedResult, 0, len(pairIDs))
	errCh := make(chan error, len(pairIDs))
	resCh := make(chan workflows.PriceFeedResult, len(pairIDs))

	for _, id := range pairIDs {
		go func(pairID string) {
			result, err := a.FetchLatestPrice(pairID)
			if err != nil {
				errCh <- fmt.Errorf("%s: %w", pairID, err)
				return
			}
			resCh <- *result
		}(id)
	}

	for range pairIDs {
		select {
		case res := <-resCh:
			results = append(results, res)
		case err := <-errCh:
			// Log error but continue with other feeds
			fmt.Printf("[ChainlinkAdapter] Warning: %v\n", err)
		}
	}

	return results, nil
}

// ============================================================================
// Balance Query Adapter
// ============================================================================

// BalanceAdapter queries on-chain wallet balances via JSON-RPC.
type BalanceAdapter struct {
	RPCEndpoints map[string]string // chain -> RPC URL
	HTTPClient   *http.Client
}

// NewBalanceAdapter creates a new balance query adapter.
func NewBalanceAdapter() *BalanceAdapter {
	return &BalanceAdapter{
		RPCEndpoints: map[string]string{
			"ethereum": "https://eth.llamarpc.com",
			"bsc":      "https://bsc-dataseed1.binance.org",
		},
		HTTPClient: &http.Client{
			Timeout: 15 * time.Second,
		},
	}
}

// QueryETHBalance fetches the native ETH balance of an address.
func (a *BalanceAdapter) QueryETHBalance(address string) (*big.Int, error) {
	rpcURL, ok := a.RPCEndpoints["ethereum"]
	if !ok {
		return nil, fmt.Errorf("no Ethereum RPC endpoint configured")
	}

	callData := RPCRequest{
		JSONRPC: "2.0",
		Method:  "eth_getBalance",
		Params:  []interface{}{address, "latest"},
		ID:      1,
	}

	body, err := json.Marshal(callData)
	if err != nil {
		return nil, err
	}

	resp, err := a.HTTPClient.Post(rpcURL, "application/json", jsonReader(body))
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	respBody, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, err
	}

	var rpcResp RPCResponse
	if err := json.Unmarshal(respBody, &rpcResp); err != nil {
		return nil, err
	}

	balance := new(big.Int)
	if len(rpcResp.Result) > 2 {
		balance.SetString(rpcResp.Result[2:], 16)
	}

	return balance, nil
}

// QueryERC20Balance fetches the ERC20 token balance using balanceOf().
// balanceOf(address) selector: 0x70a08231
func (a *BalanceAdapter) QueryERC20Balance(tokenAddress string, walletAddress string) (*big.Int, error) {
	rpcURL, ok := a.RPCEndpoints["ethereum"]
	if !ok {
		return nil, fmt.Errorf("no Ethereum RPC endpoint configured")
	}

	// Encode balanceOf(address) call
	// Selector: 0x70a08231
	// Argument: address padded to 32 bytes
	paddedAddr := fmt.Sprintf("000000000000000000000000%s", walletAddress[2:])
	data := fmt.Sprintf("0x70a08231%s", paddedAddr)

	callData := RPCRequest{
		JSONRPC: "2.0",
		Method:  "eth_call",
		Params: []interface{}{
			map[string]string{
				"to":   tokenAddress,
				"data": data,
			},
			"latest",
		},
		ID: 1,
	}

	body, err := json.Marshal(callData)
	if err != nil {
		return nil, err
	}

	resp, err := a.HTTPClient.Post(rpcURL, "application/json", jsonReader(body))
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()

	respBody, err := io.ReadAll(resp.Body)
	if err != nil {
		return nil, err
	}

	var rpcResp RPCResponse
	if err := json.Unmarshal(respBody, &rpcResp); err != nil {
		return nil, err
	}

	balance := new(big.Int)
	if len(rpcResp.Result) > 2 {
		balance.SetString(rpcResp.Result[2:], 16)
	}

	return balance, nil
}

// ============================================================================
// Helpers
// ============================================================================

func jsonReader(data []byte) io.Reader {
	return io.NopCloser(bytesReader(data))
}

type bytesReaderWrapper struct {
	data   []byte
	offset int
}

func bytesReader(data []byte) *bytesReaderWrapper {
	return &bytesReaderWrapper{data: data}
}

func (r *bytesReaderWrapper) Read(p []byte) (n int, err error) {
	if r.offset >= len(r.data) {
		return 0, io.EOF
	}
	n = copy(p, r.data[r.offset:])
	r.offset += n
	return n, nil
}

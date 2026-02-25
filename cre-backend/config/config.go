package config

// ExchangeConfig holds the configuration for each monitored exchange.
type ExchangeConfig struct {
	ID              string            `json:"id"`
	Name            string            `json:"name"`
	WalletAddresses map[string]string `json:"wallet_addresses"` // chain -> address
	PriceFeedIDs    []string          `json:"price_feed_ids"`
	Tier            string            `json:"tier"`
}

// OracleConfig holds Chainlink oracle configuration.
type OracleConfig struct {
	ETHUSDRPC       string `json:"eth_usd_rpc"`
	ETHUSDFeedAddr  string `json:"eth_usd_feed_addr"`
	BTCUSDFeedAddr  string `json:"btc_usd_feed_addr"`
	BNBUSDFeedAddr  string `json:"bnb_usd_feed_addr"`
	PollingInterval int    `json:"polling_interval_seconds"`
	StaleThreshold  int    `json:"stale_threshold_seconds"`
}

// SolvencyThresholds defines alert thresholds for reserve ratios.
type SolvencyThresholds struct {
	Healthy  float64 `json:"healthy"`
	Warning  float64 `json:"warning"`
	Critical float64 `json:"critical"`
}

// AppConfig is the root configuration.
type AppConfig struct {
	Exchanges  []ExchangeConfig   `json:"exchanges"`
	Oracle     OracleConfig       `json:"oracle"`
	Thresholds SolvencyThresholds `json:"thresholds"`
}

// DefaultConfig returns production-ready default configuration.
func DefaultConfig() AppConfig {
	return AppConfig{
		Oracle: OracleConfig{
			ETHUSDRPC:       "https://eth.llamarpc.com",
			ETHUSDFeedAddr:  "0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419",
			BTCUSDFeedAddr:  "0xF4030086522a5bEEa4988F8cA5B36dbC97BeE88c",
			BNBUSDFeedAddr:  "0x14e613AC691a42F21B17961Ba18C6311666fC2eE",
			PollingInterval: 10,
			StaleThreshold:  3600,
		},
		Thresholds: SolvencyThresholds{
			Healthy:  1.05,
			Warning:  1.00,
			Critical: 0.95,
		},
		Exchanges: []ExchangeConfig{
			{
				ID:   "binance",
				Name: "Binance",
				Tier: "tier1",
				WalletAddresses: map[string]string{
					"btc_1": "34xp4vRoCGJym3xR7yCVPFHoCNxv4Twseo",
					"btc_2": "bc1qm34lsc65zpw79lxes69zkqmk6ee3ewf0j77s3",
					"eth_1": "0x28C6c06298d514Db089934071355E5743bf21d60",
					"eth_2": "0x21a31Ee1afC51d94C2eFcCAa2092aD1028285549",
					"bnb_1": "0x8894E0a0c962CB723c1ef8580D0543Ee56e3b31b",
					"trc_1": "TWd4WrZ9wn84f5x1hZhL4DHvk738ns5jwb",
				},
				PriceFeedIDs: []string{"eth-usd", "btc-usd", "bnb-usd"},
			},
			{
				ID:   "coinbase",
				Name: "Coinbase",
				Tier: "tier1",
				WalletAddresses: map[string]string{
					"btc_1": "3Kzh9qAqVWQhEsfQz7zEQL1EuSx5tyNLNS",
					"eth_1": "0x71660c4005BA85c37ccec55d0C4493E66Fe775d3",
					"eth_2": "0x503828976D22510aad0201ac7EC88293211D23Da",
				},
				PriceFeedIDs: []string{"eth-usd", "btc-usd"},
			},
			{
				ID:   "kraken",
				Name: "Kraken",
				Tier: "tier1",
				WalletAddresses: map[string]string{
					"btc_1": "3AfSsJCXoELMnMHGd7A9G5Q9JfpPdNe3mC",
					"eth_1": "0xDA9dfA130Df4dE4673b89022EE50ff26f6EA73Cf",
				},
				PriceFeedIDs: []string{"eth-usd", "btc-usd"},
			},
			{
				ID:   "okx",
				Name: "OKX",
				Tier: "tier1",
				WalletAddresses: map[string]string{
					"btc_1": "bc1qr4dl5wa7kl8yu792dceg9z5knl2gkn220lk7a9",
					"eth_1": "0x6cC5F688a315f3dC28A7781717a9A798a59fDA7b",
				},
				PriceFeedIDs: []string{"eth-usd", "btc-usd"},
			},
			{
				ID:   "bybit",
				Name: "Bybit",
				Tier: "tier1",
				WalletAddresses: map[string]string{
					"btc_1": "bc1qjysjfd9t9aspttpjqzv68k0cc00szgqkz0ags3",
					"eth_1": "0xf89d7b9c864f589bbF53a82105107622B35EaA40",
				},
				PriceFeedIDs: []string{"eth-usd", "btc-usd"},
			},
			{
				ID:   "gateio",
				Name: "Gate.io",
				Tier: "tier2",
				WalletAddresses: map[string]string{
					"btc_1": "14m3sd5KnYFHj1PeZ3E1jCHJdH3MgvZC1Y",
					"eth_1": "0x0D0707963952f2fBA59dD06f2b425ace40b492Fe",
				},
				PriceFeedIDs: []string{"eth-usd", "btc-usd"},
			},
			{
				ID:   "kucoin",
				Name: "KuCoin",
				Tier: "tier2",
				WalletAddresses: map[string]string{
					"btc_1": "bc1qp2xz7m3ml8rscjkuwgm9kdcglmm2s640tlwsd",
					"eth_1": "0xf16E9B0D03470827A95CDfd0Cb8a8A3b46969B91",
				},
				PriceFeedIDs: []string{"eth-usd", "btc-usd"},
			},
			{
				ID:   "cryptocom",
				Name: "Crypto.com",
				Tier: "tier2",
				WalletAddresses: map[string]string{
					"btc_1": "bc1qr4dl5wa7kl8yu792dceg9z5knl2gkn220lk7a9",
					"eth_1": "0x6262998Ced04146fA42253a5C0AF90CA02dfd2A3",
				},
				PriceFeedIDs: []string{"eth-usd", "btc-usd"},
			},
			{
				ID:   "bitget",
				Name: "Bitget",
				Tier: "tier2",
				WalletAddresses: map[string]string{
					"eth_1": "0x97b9D2102A9a65A26E1EE82D59e42d1B73B68689",
				},
				PriceFeedIDs: []string{"eth-usd"},
			},
			{
				ID:   "mexc",
				Name: "MEXC",
				Tier: "tier3",
				WalletAddresses: map[string]string{
					"eth_1": "0x75e89d5979E4f6Fba9F97c104c2F0AFB3F1dcB88",
				},
				PriceFeedIDs: []string{"eth-usd"},
			},
		},
	}
}

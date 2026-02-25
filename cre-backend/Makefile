.PHONY: build simulate test clean

# Build the Go binary
build:
	@echo "[VaultSentinel CRE] Building binary..."
	@mkdir -p build
	go build -o build/solvency ./...

# Compile to WASM via CRE simulate
simulate:
	@echo "[VaultSentinel CRE] Running CRE simulate..."
	@mkdir -p build
	cre simulate --workflow ./workflows/workflow_spec.yaml --output ./build/solvency.wasm
	@echo "[VaultSentinel CRE] WASM output: ./build/solvency.wasm"

# Run the solvency workflow locally (development)
run:
	@echo "[VaultSentinel CRE] Running local workflow..."
	go run main.go

# Run tests
test:
	go test ./... -v -cover

# Clean build artifacts
clean:
	rm -rf build/
	@echo "[VaultSentinel CRE] Build artifacts cleaned."

# Lint
lint:
	golangci-lint run ./...

# Format
fmt:
	gofmt -s -w .

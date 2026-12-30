# StreamGuard x402 · SSE, AI Token-Streaming & WebSocket Resilience Firewall

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-gewenbo01-debug-streamguard-x402-85ba1d1d/badge.svg)](https://www.tensorblock.co/mcp/servers/github-gewenbo01-debug-streamguard-x402-85ba1d1d)

Deterministic 10-rule SSE (`text/event-stream`), AI streaming token-drain, Nginx/Cloudflare proxy buffering, and WebSocket CSWSH auditor + SSRF-safe live stream probe + drop-in hardening synthesizer.

## Links
- **Live App:** [streamguard.psyverse.fun](https://streamguard.psyverse.fun)
- **Streamable HTTP MCP:** `https://streamguard.psyverse.fun/mcp`
- **x402 Catalog:** [/.well-known/x402.json](https://streamguard.psyverse.fun/.well-known/x402.json)
- **OpenAPI:** [/openapi.json](https://streamguard.psyverse.fun/openapi.json)
- **Sovereign Hub:** [sovereign-ai.psyverse.fun](https://sovereign-ai.psyverse.fun)

## CLI & Local stdio MCP (Zero External Deps)
```bash
npx -y github:gewenbo01-debug/streamguard-x402 --audit --sample
npx -y github:gewenbo01-debug/streamguard-x402 --harden --sample
npx -y github:gewenbo01-debug/streamguard-x402 --scan-dir ./src
npx -y github:gewenbo01-debug/streamguard-x402 --stdio
```

## Paid x402 Endpoints (Base USDC `eip155:8453`)
- `POST /api/stream/audit` (`$0.002` Base USDC) — 10-rule SSE/WebSocket resilience & token-drain audit
- `POST /api/stream/harden` (`$0.003` Base USDC) — Synthesize `AbortController` + backpressure SSE writer, Nginx config & WS origin guard
- `POST /api/stream/probe` (`$0.003` Base USDC) — SSRF-safe live SSE response header & buffering probe
- `GET /api/stream/fixtures` (`$0.002` Base USDC) — Calibrated SSE & WebSocket failure fixtures

export const PORT = Number(process.env.PORT || 3000);
export const SERVICE_ID = "io.github.gewenbo01-debug/streamguard-x402";
export const SERVICE_NAME = "StreamGuard x402";
export const SERVICE_VERSION = "1.0.0";
export const CANONICAL_URL = "https://streamguard.psyverse.fun";
export const HUB_URL = "https://sovereign-ai.psyverse.fun";
export const PAYMENT_PORTAL = "https://psyverse.fun/payment";
export const PAYPAL_URL = "https://paypal.me/gewenbo888/19";
export const GITHUB_REPO_URL = "https://github.com/gewenbo01-debug/streamguard-x402";
export const GLAMA_CONNECTOR_URL = "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/streamguard-x402";
export const GLAMA_BADGE_URL = "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/streamguard-x402/badges/score.svg";

export const PAY_TO_ADDRESS = "0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C";
export const BASE_USDC_ADDRESS = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
export const FACILITATOR_URL = process.env.X402_FACILITATOR_URL || "https://facilitator.payapi.network";

export const STREAMGUARD_SIGNING_SECRET =
  process.env.STREAMGUARD_SIGNING_SECRET || "streamguard-x402-v1-hmac-signing-key-gewenbo";

export const PRICING = {
  auditUsd: 0.002,
  auditAtomic: "2000",
  hardenUsd: 0.003,
  hardenAtomic: "3000",
  probeUsd: 0.003,
  probeAtomic: "3000",
  fixturesUsd: 0.002,
  fixturesAtomic: "2000",
  tcoUsd: 0.002,
  tcoAtomic: "2000",
  kitUsd: 19,
};

export const EVM_PAYMENT_CHAINS = {
  base: {
    id: "base",
    chainId: 8453,
    name: "Base Mainnet",
    rpc: process.env.BASE_RPC_URL || "https://base-rpc.publicnode.com",
    tokens: { USDC: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" },
    decimals: 6,
    explorer: "https://basescan.org/tx/",
  },
  arbitrum: {
    id: "arbitrum",
    chainId: 42161,
    name: "Arbitrum One",
    rpc: process.env.ARBITRUM_RPC_URL || "https://arbitrum-one-rpc.publicnode.com",
    tokens: {
      USDC: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831",
      USDT: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",
    },
    decimals: 6,
    explorer: "https://arbiscan.io/tx/",
  },
  polygon: {
    id: "polygon",
    chainId: 137,
    name: "Polygon PoS",
    rpc: process.env.POLYGON_RPC_URL || "https://polygon-bor-rpc.publicnode.com",
    tokens: {
      USDC: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
      USDT: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F",
    },
    decimals: 6,
    explorer: "https://polygonscan.com/tx/",
  },
  ethereum: {
    id: "ethereum",
    chainId: 1,
    name: "Ethereum Mainnet",
    rpc: process.env.ETH_RPC_URL || "https://ethereum-rpc.publicnode.com",
    tokens: {
      USDC: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      USDT: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
    },
    decimals: 6,
    explorer: "https://etherscan.io/tx/",
  },
  optimism: {
    id: "optimism",
    chainId: 10,
    name: "Optimism",
    rpc: process.env.OPTIMISM_RPC_URL || "https://mainnet.optimism.io",
    tokens: {
      USDC: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85",
      USDT: "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58",
    },
    decimals: 6,
    explorer: "https://optimistic.etherscan.io/tx/",
  },
};

export const SAMPLE_SCENARIOS = [
  { mode: "audit", scenario: "orphaned_llm_sse_handler", label: "Orphaned AI SSE Handler: No AbortController + Gzip + No Heartbeat (BLOCK)" },
  { mode: "harden", scenario: "orphaned_llm_sse_handler", label: "Synthesize AbortController + Backpressure SSE Writer & Nginx Config" },
  { mode: "audit", scenario: "nginx_buffered_sse_timeout", label: "Nginx / Cloudflare Buffered SSE + Chunk-Split JSON Crash (BLOCK)" },
  { mode: "audit", scenario: "unprotected_ws_cswsh", label: "WebSocket Server Missing Origin Check, maxPayload & Concurrency Cap (BLOCK)" },
  { mode: "audit", scenario: "hardened_sse_production", label: "Hardened SSE Route: AbortSignal + Drain + Keepalive + Last-Event-ID (PASS)" },
  { mode: "tco", scenario: "stream_tco_roi", label: "Datadog APM / Ably ($99-$299/mo) + Token Drain vs StreamGuard Savings" },
];

export const STREAMGUARD_GUIDES = [
  {
    slug: "prevent-orphaned-llm-sse-token-burn",
    title: "Stop Orphaned AI SSE Streams From Burning $600/mo in Cancelled LLM Tokens",
    description:
      "Why Next.js, Express, and Fastify streaming routes keep paying OpenAI or Anthropic after the user closes the tab, and how AbortController + req.on('close') cuts waste.",
    summary:
      "When a user hits Stop Generating or closes a browser tab mid-response, an unlinked fetch() to an LLM API keeps streaming thousands of output tokens in the background. Without wiring request.signal or req.on('close') into an AbortController plus per-IP concurrency caps, retries multiply your token bill while starving server sockets.",
    competitor: "Managed Realtime & APM Platforms (Ably / Pusher / Datadog APM $99-$299/mo)",
    competitorRule:
      "Choose Ably or Datadog APM if your organization needs hosted multi-region pub/sub fan-out and full distributed tracing across dozens of microservices; choose StreamGuard when you want deterministic 5ms static auditing and zero-dependency AbortController + backpressure wrappers inside your own API routes.",
    pitfalls: [
      "Passing no AbortSignal into upstream OpenAI or Anthropic streaming requests leaves long reasoning generations running for 60+ seconds after client disconnect.",
      "Using Node res.write() inside a tight token loop without checking false return values and awaiting drain buffers megabytes per slow mobile socket until OOM.",
      "Allowing unbounded parallel /api/chat SSE connections per user IP lets a single browser loop or scraper exhaust upstream rate limits overnight.",
    ],
    rows: [
      ["Monthly Licensing", "$0/mo self-hosted ($19 MIT kit or $0.002/call)", "$99-$299/month metered seat & connection tiers"],
      ["Orphaned Abort Audit", "Flags missing AbortController & close hooks in <5ms (STR-01)", "Visible only after billing spike in trace explorer"],
      ["Backpressure Safety", "Emits drop-in drain-aware SSE writer & cap middleware", "Requires vendor SDK lock-in or manual custom code"],
    ],
    faqs: [
      {
        q: "Does closing an EventSource or fetch stream automatically cancel the upstream LLM API call?",
        a: "No. Node.js, Next.js Route Handlers, and edge workers only notify your handler via req.on('close') or request.signal; unless you forward an AbortController.signal to the upstream fetch, the model continues generating and billing every token.",
      },
      {
        q: "How does StreamGuard detect orphaned streaming routes before production deploy?",
        a: "Rule STR-01 inspects SSE and ReadableStream handlers for AbortController, request.signal, or close/abort listeners and blocks CI when a streaming endpoint lacks cancellation wiring.",
      },
      {
        q: "Why does res.write() cause Node.js out-of-memory crashes under slow 3G clients?",
        a: "When the TCP send buffer fills, res.write() returns false and queues chunks in V8 heap. A safe SSE writer awaits the drain event or drops stale heartbeats instead of buffering indefinitely.",
      },
      {
        q: "Should I still enforce concurrent stream limits per user or API key?",
        a: "Yes. Without a per-tenant semaphore (for example max 3 active streams per session), tab-refresh loops and bots multiply token spend even when individual streams are short.",
      },
      {
        q: "Can StreamGuard run offline in GitHub Actions without calling external APIs?",
        a: "Yes. Run npx -y github:gewenbo01-debug/streamguard-x402 --scan-dir ./src in CI with zero network calls or external npm dependencies.",
      },
    ],
  },
  {
    slug: "fix-nginx-cloudflare-sse-buffering-504",
    title: "Fix Nginx & Cloudflare SSE Buffering That Breaks AI Token Streaming With 504 Timeouts",
    description:
      "Diagnose missing X-Accel-Buffering: no, gzip compression stalls, and idle 60s ALB/Cloudflare disconnects on text/event-stream endpoints.",
    summary:
      "AI streaming endpoints often work on localhost yet freeze for 30 seconds and fail with 504 Gateway Timeout behind Nginx, Envoy, or Cloudflare. Gzip middleware, proxy_buffering, and missing : keepalive comments silently hold SSE frames until buffers fill or idle timeouts fire.",
    competitor: "Managed Edge Streaming Gateways (Cloudflare Workers / Fastly Compute $50-$200/mo)",
    competitorRule:
      "Choose a managed edge worker proxy if you run globally distributed fan-out channels with edge KV state; choose StreamGuard if your origin Node, Python, or Nginx proxy simply needs verified unbuffered SSE headers, heartbeats, and automated CI header regression checks.",
    pitfalls: [
      "Enabling Express compression() or gzip on text/event-stream holds chunks inside the zlib deflate window so tokens never arrive word-by-word.",
      "Omitting X-Accel-Buffering: no and Cache-Control: no-cache, no-transform causes Nginx and CDN layers to buffer responses until connection close.",
      "Skipping periodic : keepalive\\n\\n comments triggers 60-second AWS ALB or 100-second Cloudflare idle read timeouts during slow reasoning steps.",
    ],
    rows: [
      ["Live Header Verification", "Built-in SSRF-safe probe flags gzip, caching & buffering", "Manual curl inspection across every staging deploy"],
      ["Nginx Config Generation", "Outputs proxy_buffering off & proxy_read_timeout snippet", "Ad-hoc copy-pasted server blocks across repos"],
      ["Heartbeat Interval Check", "Audits <45s SSE comment keepalive compliance (STR-05)", "Silent connection drops on long tool-calling turns"],
    ],
    faqs: [
      {
        q: "Why does compression middleware break Server-Sent Events?",
        a: "Gzip buffers small 10-byte token deltas until a 4KB-16KB compression block fills, turning real-time token streaming into long pauses followed by sudden bursts.",
      },
      {
        q: "What exact HTTP headers must every SSE endpoint return?",
        a: "Always return Content-Type: text/event-stream; charset=utf-8, Cache-Control: no-cache, no-transform, X-Accel-Buffering: no, and X-Content-Type-Options: nosniff without Content-Encoding: gzip.",
      },
      {
        q: "How frequently should an AI streaming server send SSE keepalive pings?",
        a: "Send a comment frame such as ': keepalive\\n\\n' every 15 to 25 seconds while waiting for upstream model tokens or MCP tool calls so ALBs and CDNs keep the socket open.",
      },
      {
        q: "Why do I need no-transform in Cache-Control for SSE?",
        a: "Intermediate corporate proxies and mobile carrier optimizers may rewrite or compress streaming bodies unless Cache-Control explicitly includes no-transform.",
      },
      {
        q: "Can StreamGuard probe a live public staging SSE URL directly?",
        a: "Yes. Both the web UI and POST /api/stream/probe validate public URLs safely against private-IP SSRF and inspect live response headers in under 1.5 seconds.",
      },
    ],
  },
  {
    slug: "prevent-cross-site-websocket-hijacking-cswsh",
    title: "Prevent Cross-Site WebSocket Hijacking (CSWSH) & Unbounded Frame OOMs",
    description:
      "Why browser WebSockets bypass CORS, how attackers hijack authenticated ws:// upgrades via cookies, and how maxPayload + Origin checks block both.",
    summary:
      "Unlike fetch() APIs, browser WebSocket handshakes ignore CORS preflight restrictions and automatically attach session cookies across origins. Leaving ws.Server or Socket.IO upgrades without strict Origin allowlists, maxPayload caps, and ping/pong dead-socket sweeps exposes user accounts and invites 100MB frame OOM crashes.",
    competitor: "Managed WebSocket Infrastructure (Pusher Channels / Liveblocks $49-$299/mo)",
    competitorRule:
      "Choose Pusher or Liveblocks if you want managed presence channels, CRDT sync, and hosted mobile SDKs out of the box; choose StreamGuard when you run self-hosted ws/uWebSockets/Edge servers and need deterministic origin, payload, and heartbeat verification.",
    pitfalls: [
      "Assuming CORS middleware protects WebSocket upgrade requests allows malicious third-party tabs to open authenticated sockets with victim cookies.",
      "Leaving maxPayload unset in Node ws servers lets a single 256MB binary frame crash the entire event loop process.",
      "Skipping server-side ping/pong liveness checks leaks half-open mobile TCP sockets until file descriptors run out.",
    ],
    rows: [
      ["CSWSH Origin Audit", "Detects missing Origin allowlists on upgrade hooks (STR-06)", "Requires external pentest or vendor auth proxy"],
      ["Payload & Socket Caps", "Flags missing maxPayload & per-IP limits (STR-07)", "Per-message SaaS overage fees instead of self-hosted guard"],
      ["Cost", "$0/mo self-hosted ($19 MIT kit)", "$49-$299/month recurring connection tiers"],
    ],
    faqs: [
      {
        q: "Does adding Access-Control-Allow-Origin protect a WebSocket endpoint?",
        a: "No. Browsers do not enforce CORS on WebSocket upgrade responses; your server must explicitly inspect req.headers.origin during the HTTP upgrade handshake and reject unknown origins with 403.",
      },
      {
        q: "What maxPayload limit should an AI agent or chat WebSocket server set?",
        a: "For JSON control frames and chat prompts, cap maxPayload between 64KB and 1MB (for example 262144 bytes) unless binary uploads are explicitly negotiated.",
      },
      {
        q: "How do zombie WebSocket connections accumulate in Node.js?",
        a: "Mobile devices switching between Wi-Fi and LTE drop TCP links without sending FIN packets. Without a 30-second ping/pong sweep calling ws.terminate(), dead sockets remain open in memory.",
      },
      {
        q: "Are Server-Sent Events safer than WebSockets for one-way AI token streaming?",
        a: "Often yes. SSE works over standard HTTP/2 multiplexing, honors bearer headers cleanly with fetch(), and avoids bidirectional upgrade state.",
      },
      {
        q: "Does StreamGuard generate ready-to-paste Origin guard code?",
        a: "Yes. POST /api/stream/harden outputs verifyWsUpgradeOrigin() plus safe maxPayload and ping/pong teardown scaffolding.",
      },
    ],
  },
  {
    slug: "fix-sse-chunk-split-json-parse-crashes",
    title: "Fix Partial TCP Chunk JSON.parse Crashes & Lost Last-Event-ID Streams",
    description:
      "Why calling JSON.parse() per ReadableStream chunk breaks in production and how double-newline SSE framing + Last-Event-ID prevents duplicate AI runs.",
    summary:
      "Parsing Server-Sent Events with JSON.parse(chunk.replace('data: ', '')) works on fast local loopback because each SSE event fits in one packet. Over real TLS and HTTP/2 links, proxies split events mid-JSON or batch multiple data: lines into one chunk, crashing UIs and forcing costly full-turn LLM retries.",
    competitor: "Hosted AI Streaming SDKs & Replay Buses (Inngest / Upstash Workflow / Vercel AI SDK Cloud)",
    competitorRule:
      "Choose Inngest or Upstash Workflow if you need durable multi-hour background step orchestration across serverless functions; choose StreamGuard when you want a zero-dependency 40-line SSE frame accumulator and Last-Event-ID cursor guard directly in your client and server.",
    pitfalls: [
      "Calling JSON.parse() directly on raw TextDecoder chunks throws SyntaxError whenever a token payload spans two TCP packets.",
      "Ignoring multiple consecutive data: lines per SSE event drops multi-line JSON payloads silently.",
      "Omitting id: sequence markers and Last-Event-ID resume forces clients to restart expensive tool-calling LLM prompts from zero on brief network blips.",
    ],
    rows: [
      ["Frame Splitting Fix", "Flags naive chunk.split/JSON.parse patterns (STR-08)", "Breaks intermittently only on real mobile/TLS traffic"],
      ["Reconnect Resume", "Audits id:/retry: & Last-Event-ID handling (STR-09)", "Requires full workflow SaaS migration"],
      ["Runtime Footprint", "Zero-dependency 1.4KB ES module parser", "Heavy client/server SDK bundle additions"],
    ],
    faqs: [
      {
        q: "Why does JSON.parse work on localhost SSE streams but fail for production users?",
        a: "Loopback sockets rarely fragment small JSON payloads, whereas internet TLS records, HTTP/2 framing, and CDN buffers frequently split a single data: line across two read() calls.",
      },
      {
        q: "What is the correct delimiter for an SSE event frame?",
        a: "An SSE event ends only on a blank line (\\n\\n or \\r\\n\\r\\n). Parsers must accumulate text in a buffer until a blank line arrives, then join all data: lines for that frame.",
      },
      {
        q: "How does Last-Event-ID prevent duplicate LLM charges?",
        a: "Assigning monotonically increasing id: values to emitted chunks lets reconnecting EventSource or custom fetch clients send Last-Event-ID so the server replays cached tokens instead of re-invoking the model.",
      },
      {
        q: "Should SSE streams ignore [DONE] sentinel strings before JSON.parse?",
        a: "Yes. OpenAI-compatible streams emit data: [DONE] as a plain string sentinel; passing it to JSON.parse without checking throws an unhandled exception.",
      },
      {
        q: "Is the safe SSE frame parser included in the $19 StreamGuard kit?",
        a: "Yes. sse-frame-parser.mjs is a zero-dependency module handling CRLF normalization, multi-line data:, [DONE] sentinels, and Last-Event-ID tracking.",
      },
    ],
  },
  {
    slug: "nginx-vercel-nodejs-sse-production-checklist",
    title: "Production SSE & WebSocket Checklist for Next.js, Node.js & Reverse Proxies",
    description:
      "Compare self-hosted SSE guardrails vs $99+/mo observability suites across cancellation, buffering, backpressure, security, and reconnect resilience.",
    summary:
      "Shipping reliable real-time AI and MCP streams requires aligning five layers together: route cancellation, proxy buffering headers, socket backpressure, origin security, and reconnect framing. Auditing all 10 checkpoints in CI prevents late-night token burn and silent 504 outages before code hits production.",
    competitor: "Full-Stack APM & Realtime Observability (Sentry Performance / Datadog / New Relic $80-$299/mo)",
    competitorRule:
      "Choose Datadog or New Relic if you need cross-team host metrics, APM flamegraphs, and 30-day log retention across Kubernetes clusters; choose StreamGuard when you want fast pre-deploy CI prevention and live SSE header probes at zero recurring SaaS cost.",
    pitfalls: [
      "Fixing only Next.js route headers while forgetting Nginx proxy_buffering off still leaves users staring at frozen loading spinners.",
      "Returning text/plain instead of text/event-stream without X-Content-Type-Options: nosniff allows MIME sniffing and breaks EventSource clients.",
      "Deploying streaming AI endpoints without automated CI regression checks lets one middleware refactor silently re-enable gzip buffering.",
    ],
    rows: [
      ["10-Rule CI Gate", "Audits code, Next.js routes & nginx.conf in <5ms", "Post-incident alerts after users already hit 504 errors"],
      ["MCP + x402 Native", "Works via Cursor/Claude MCP, CLI & $0.002 Base USDC API", "Closed web dashboard with per-host billing"],
      ["Annual Team Cost", "$19 one-time MIT kit ($0/mo)", "$960-$3,588/year recurring APM contract"],
    ],
    faqs: [
      {
        q: "Can Vercel Serverless or Node.js functions stream SSE without hitting timeouts?",
        a: "Yes, provided you send initial headers immediately, emit periodic heartbeats, abort upstream fetches on request.signal, and avoid buffering the full response body.",
      },
      {
        q: "What score does StreamGuard require to pass a CI streaming gate?",
        a: "By default, any Critical or High finding (such as missing AbortController, gzip on SSE, or missing WebSocket Origin validation) produces a BLOCK verdict with exit code 1.",
      },
      {
        q: "How can AI coding agents verify streaming routes automatically?",
        a: "Connect https://streamguard.psyverse.fun/mcp in Cursor or Claude Code, or run npx -y github:gewenbo01-debug/streamguard-x402 --scan-dir ./src.",
      },
      {
        q: "Does StreamGuard inspect user payloads or send source code to third parties?",
        a: "No. Both the CLI and self-hosted MIT kit run 100% deterministically in-process with zero external network calls or telemetry.",
      },
      {
        q: "What is included in the $19 StreamGuard MIT Production Kit?",
        a: "Eight zero-dependency files: safe-sse-writer.mjs, sse-frame-parser.mjs, ws-origin-guard.mjs, nginx-sse.conf, vercel-stream-route.ts, streamguard-audit.mjs, ci-stream-gate.mjs, and README.md.",
      },
    ],
  },
];

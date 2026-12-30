import {
  BASE_USDC_ADDRESS,
  CANONICAL_URL,
  GITHUB_REPO_URL,
  HUB_URL,
  PAYMENT_PORTAL,
  PAY_TO_ADDRESS,
  PRICING,
  SERVICE_ID,
  SERVICE_NAME,
  SERVICE_VERSION,
  STREAMGUARD_GUIDES,
} from "./config.js";
import {
  calculateStreamTco,
  evaluateStreamHeaders,
  generateStreamFixtures,
  getSampleAudit,
  getSampleHardening,
} from "./streamEngine.js";

function buildAccept(amountAtomic, description, resourceUrl) {
  return [
    {
      scheme: "exact",
      network: "eip155:8453",
      amount: String(amountAtomic),
      asset: BASE_USDC_ADDRESS,
      payTo: PAY_TO_ADDRESS,
      maxTimeoutSeconds: 120,
      extra: {
        name: "USD Coin",
        version: "2",
        resource: resourceUrl,
        description,
      },
    },
  ];
}

export function buildX402Catalog(baseUrl = CANONICAL_URL) {
  const endpoints = [
    {
      method: "POST",
      url: `${baseUrl}/api/stream/audit`,
      pricing: "$0.002 USDC (Base)",
      description:
        "10-rule SSE, AI token-streaming, Nginx proxy buffering & WebSocket CSWSH resilience audit ($0.002 Base USDC)",
      accepts: buildAccept(
        PRICING.auditAtomic,
        "10-Rule SSE & WebSocket Streaming Resilience Audit ($0.002 Base USDC)",
        `${baseUrl}/api/stream/audit`
      ),
    },
    {
      method: "POST",
      url: `${baseUrl}/api/stream/harden`,
      pricing: "$0.003 USDC (Base)",
      description:
        "Synthesize AbortController + backpressure SSE writer, Nginx proxy_buffering off block & WS Origin guard ($0.003 Base USDC)",
      accepts: buildAccept(
        PRICING.hardenAtomic,
        "SSE & WebSocket Streaming Hardening Synthesizer ($0.003 Base USDC)",
        `${baseUrl}/api/stream/harden`
      ),
    },
    {
      method: "POST",
      url: `${baseUrl}/api/stream/probe`,
      pricing: "$0.003 USDC (Base)",
      description:
        "SSRF-safe live SSE response header & buffering probe (Content-Type, X-Accel-Buffering, gzip, TTFB) ($0.003 Base USDC)",
      accepts: buildAccept(
        PRICING.probeAtomic,
        "Live Public SSE Header & Buffering Probe ($0.003 Base USDC)",
        `${baseUrl}/api/stream/probe`
      ),
    },
    {
      method: "GET",
      url: `${baseUrl}/api/stream/fixtures`,
      pricing: "$0.002 USDC (Base)",
      description:
        "Calibrated orphaned LLM stream, Nginx buffered SSE & WebSocket CSWSH fixtures ($0.002 Base USDC)",
      accepts: buildAccept(
        PRICING.fixturesAtomic,
        "Calibrated SSE & WebSocket Streaming Fixtures ($0.002 Base USDC)",
        `${baseUrl}/api/stream/fixtures`
      ),
    },
  ];

  return {
    version: "x402/2",
    x402Version: 2,
    service: `${SERVICE_NAME} — SSE, AI Token-Streaming & WebSocket Resilience Firewall`,
    payTo: PAY_TO_ADDRESS,
    network: "eip155:8453",
    sampleUrl: `${baseUrl}/api/sample/audit`,
    resources: endpoints.map((e) => e.url),
    accepts: endpoints[0].accepts,
    endpoints,
    discovery: {
      mcp: `${baseUrl}/mcp`,
      mcpManifest: `${baseUrl}/.well-known/mcp.json`,
      openapi: `${baseUrl}/openapi.json`,
      llms: `${baseUrl}/llms.txt`,
    },
    hub: HUB_URL,
  };
}

export function buildMcpManifest(baseUrl = CANONICAL_URL) {
  return {
    name: SERVICE_ID,
    displayName: SERVICE_NAME,
    version: SERVICE_VERSION,
    description:
      "SSE, AI streaming & WebSocket resilience firewall, live header buffering probe, and AbortController synthesizer via x402 ($0.002) & MCP.",
    url: baseUrl,
    mcpEndpoint: `${baseUrl}/mcp`,
    transport: "streamable-http",
    payment: {
      protocol: "x402",
      network: "eip155:8453",
      asset: "USDC",
      payTo: PAY_TO_ADDRESS,
    },
    repository: GITHUB_REPO_URL,
  };
}

export function buildOpenApiSpec(baseUrl = CANONICAL_URL) {
  const sampleAudit = getSampleAudit("orphaned_llm_sse_handler");
  const sampleHarden = getSampleHardening("orphaned_llm_sse_handler");
  const sampleProbe = evaluateStreamHeaders({
    url: "https://streamguard.psyverse.fun/api/sample/sse",
    status: 200,
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      "x-accel-buffering": "no",
      "x-content-type-options": "nosniff",
    },
    ttfbMs: 18,
  });
  const sampleFixtures = generateStreamFixtures();

  return {
    openapi: "3.1.0",
    info: {
      title: `${SERVICE_NAME} API`,
      version: SERVICE_VERSION,
      description:
        "Deterministic 10-rule SSE, AI token-streaming & WebSocket resilience auditor, SSRF-safe live SSE header probe, AbortController synthesizer, and APM TCO calculator.",
      "x-guidance":
        "Call FREE GET /api/sample/audit or POST /api/preview first. Paid Base USDC x402 routes (/api/stream/audit, /api/stream/harden, /api/stream/probe, /api/stream/fixtures) return HTTP 402 with PAYMENT-REQUIRED.",
      contact: {
        name: "Gewenbo (Psyverse)",
        url: PAYMENT_PORTAL,
        email: "gewenbo888@gmail.com",
      },
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/api/health": {
        get: {
          operationId: "getStreamGuardHealth",
          summary: "Service health & x402 treasury configuration",
          security: [],
          responses: { 200: { description: "Healthy service metadata" } },
        },
      },
      "/api/sample/audit": {
        get: {
          operationId: "getSampleStreamAudit",
          summary: "Free calibrated sample SSE & WebSocket audit",
          security: [],
          responses: {
            200: {
              description: "Sample audit JSON",
              content: { "application/json": { example: sampleAudit } },
            },
          },
        },
      },
      "/api/stream/audit": {
        post: {
          operationId: "auditStreamConfig",
          summary: "Paid x402 ($0.002 Base USDC) 10-rule SSE & WebSocket resilience audit",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.002", currency: "USD" },
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    codeText: { type: "string" },
                    environment: { type: "string" },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: "Audit report", content: { "application/json": { example: sampleAudit } } },
            402: { description: "x402 Payment Required ($0.002 Base USDC)" },
          },
        },
      },
      "/api/stream/harden": {
        post: {
          operationId: "synthesizeStreamHardening",
          summary: "Paid x402 ($0.003 Base USDC) synthesize AbortController + backpressure SSE writer & Nginx config",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.003", currency: "USD" },
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    codeText: { type: "string" },
                    endpointPath: { type: "string" },
                    heartbeatMs: { type: "number" },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: "Hardening bundle JSON", content: { "application/json": { example: sampleHarden } } },
            402: { description: "x402 Payment Required ($0.003 Base USDC)" },
          },
        },
      },
      "/api/stream/probe": {
        post: {
          operationId: "probeLiveSseEndpoint",
          summary: "Paid x402 ($0.003 Base USDC) SSRF-safe live SSE response header & buffering probe",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.003", currency: "USD" },
          },
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    url: { type: "string" },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: "Live header probe JSON", content: { "application/json": { example: sampleProbe } } },
            402: { description: "x402 Payment Required ($0.003 Base USDC)" },
          },
        },
      },
      "/api/stream/fixtures": {
        get: {
          operationId: "listStreamFixtures",
          summary: "Paid x402 ($0.002 Base USDC) calibrated SSE & WebSocket failure fixtures",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.002", currency: "USD" },
          },
          responses: {
            200: { description: "Fixtures JSON", content: { "application/json": { example: sampleFixtures } } },
            402: { description: "x402 Payment Required ($0.002 Base USDC)" },
          },
        },
      },
    },
  };
}

export function buildLlmsTxt(baseUrl = CANONICAL_URL) {
  return `# ${SERVICE_NAME}
> Deterministic 10-rule SSE, AI token-streaming & WebSocket resilience firewall, live header buffering probe, AbortController + backpressure synthesizer, and zero-network CLI/MCP.

## Canonical Endpoints
- Web UI & Interactive Auditor: ${baseUrl}/
- Streamable HTTP MCP: ${baseUrl}/mcp
- x402 Discovery Catalog: ${baseUrl}/.well-known/x402.json
- OpenAPI Spec: ${baseUrl}/openapi.json
- Free Sample Audit: ${baseUrl}/api/sample/audit
- Paid x402 Audit ($0.002 Base USDC): ${baseUrl}/api/stream/audit
- Paid x402 Harden ($0.003 Base USDC): ${baseUrl}/api/stream/harden
- Paid x402 Live Probe ($0.003 Base USDC): ${baseUrl}/api/stream/probe
- Paid x402 Fixtures ($0.002 Base USDC): ${baseUrl}/api/stream/fixtures

## Local CLI & stdio MCP
\`\`\`bash
npx -y github:gewenbo01-debug/streamguard-x402 --scan-dir ./src
npx -y github:gewenbo01-debug/streamguard-x402 --stdio
\`\`\`

## Guides
${STREAMGUARD_GUIDES.map((g) => `- ${g.title}: ${baseUrl}/guides/${g.slug}`).join("\n")}

## Payment & Bundle
- PayTo: ${PAY_TO_ADDRESS} (Base USDC)
- Sovereign Portal: ${PAYMENT_PORTAL}
- All-115-Kit Bundle: ${HUB_URL}
`;
}

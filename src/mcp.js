import { CANONICAL_URL, PRICING, SERVICE_ID, SERVICE_NAME, SERVICE_VERSION } from "./config.js";
import {
  auditStreamArtifact,
  calculateStreamTco,
  getSampleAudit,
  getSampleHardening,
  synthesizeHardenedStream,
  validateStreamInput,
} from "./streamEngine.js";
import { buildPaymentRequiredBody, extractPaymentHeader, verifyAndSettleX402 } from "./x402.js";

const TOOL_LIST = [
  {
    name: "audit_stream_config",
    description:
      "Deterministic 10-rule SSE, AI token-streaming, Nginx proxy buffering, backpressure drain, and WebSocket Origin (CSWSH) auditor.",
    annotations: {
      title: "10-Rule SSE & WebSocket Resilience Audit",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        codeText: { type: "string", maxLength: 262144, description: "SSE route handler, WebSocket server, or nginx.conf snippet" },
        environment: { type: "string", description: "Target runtime environment label (nodejs-production, cloudflare, vercel)" },
        sample: { type: "boolean", description: "Return calibrated orphaned LLM SSE audit sample" },
      },
    },
  },
  {
    name: "synthesize_stream_hardening",
    description:
      "Synthesize an AbortController + backpressure SSE writer, Nginx proxy_buffering off block, and WebSocket Origin guard.",
    annotations: {
      title: "SSE & WebSocket Hardening Synthesizer",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        codeText: { type: "string", maxLength: 262144, description: "SSE or WebSocket code snippet to harden" },
        endpointPath: { type: "string", description: "Route path for the Nginx location block" },
        heartbeatMs: { type: "number", minimum: 1000, description: "Keepalive heartbeat interval in milliseconds" },
        sample: { type: "boolean", description: "Return calibrated SSE hardening sample" },
      },
    },
  },
  {
    name: "calculate_stream_tco",
    description:
      "Calculate annual Datadog APM / Ably ($99-$299/mo) & orphaned LLM stream token savings vs $0/mo self-hosted StreamGuard.",
    annotations: {
      title: "Streaming APM & Token-Drain TCO Calculator",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        monthlyApmOrRealtimeUsd: { type: "number", minimum: 0, description: "Monthly APM or realtime SaaS spend in USD" },
        monthlyLlmSpendUsd: { type: "number", minimum: 0, description: "Monthly streaming LLM API spend in USD" },
        orphanedStreamRatio: { type: "number", minimum: 0, maximum: 1, description: "Fraction of stream tokens wasted by uncancelled tabs" },
      },
    },
  },
  {
    name: "get_streamguard_health",
    description: "Check StreamGuard x402 service health, Base USDC treasury address & SSE/WebSocket firewall readiness.",
    annotations: {
      title: "StreamGuard Service Health",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
  },
];

export const MCP_TOOLS = TOOL_LIST;

function jsonRpcResult(id, result) {
  return { jsonrpc: "2.0", id: id ?? null, result };
}

function jsonRpcError(id, code, message) {
  return { jsonrpc: "2.0", id: id ?? null, error: { code, message } };
}

async function runWithOptionalX402({ headers, baseUrl, pathname, amountAtomic, description, runner }) {
  const paymentPayload = extractPaymentHeader(headers);
  if (paymentPayload) {
    const resourceUrl = `${baseUrl}${pathname}`;
    const settled = await verifyAndSettleX402({ paymentPayload, amountAtomic, resourceUrl, description });
    if (!settled.ok) {
      return {
        isError: true,
        content: [{ type: "text", text: JSON.stringify(buildPaymentRequiredBody({ amountAtomic, resourceUrl, description })) }],
      };
    }
  }
  const output = await runner();
  return {
    content: [{ type: "text", text: JSON.stringify(output, null, 2) }],
  };
}

const SUPPORTED_PROTOCOL_VERSIONS = ["2026-07-28", "2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const SERVER_INSTRUCTIONS =
  "Use get_streamguard_health, audit_stream_config, synthesize_stream_hardening, and calculate_stream_tco to catch orphaned LLM SSE streams, Nginx proxy buffering traps, missing heartbeats, and WebSocket Origin (CSWSH) risks. Sample queries run free; paid x402 headers settle via Base USDC.";

export async function handleMcpRequest(rpc, { baseUrl = CANONICAL_URL, headers = {} } = {}) {
  if (!rpc || typeof rpc !== "object") {
    return jsonRpcError(null, -32600, "Invalid JSON-RPC request");
  }

  const { id, method, params } = rpc;

  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    return null;
  }

  if (method === "initialize") {
    const requested = typeof params?.protocolVersion === "string" ? params.protocolVersion.trim() : "";
    const negotiated = SUPPORTED_PROTOCOL_VERSIONS.includes(requested) ? requested : SUPPORTED_PROTOCOL_VERSIONS[0];
    return jsonRpcResult(id, {
      protocolVersion: negotiated,
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: SERVICE_ID, title: SERVICE_NAME, version: SERVICE_VERSION },
      instructions: SERVER_INSTRUCTIONS,
    });
  }

  if (method === "ping") {
    return jsonRpcResult(id, {});
  }

  if (method === "tools/list") {
    return jsonRpcResult(id, { tools: TOOL_LIST });
  }

  if (method === "tools/call") {
    const name = params?.name;
    const args = params?.arguments || {};

    if (name === "get_streamguard_health") {
      return jsonRpcResult(id, {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              ok: true,
              service: SERVICE_NAME,
              version: SERVICE_VERSION,
              canonicalUrl: baseUrl,
              tools: TOOL_LIST.map((t) => t.name),
            }),
          },
        ],
      });
    }

    if (name === "audit_stream_config") {
      const result = await runWithOptionalX402({
        headers,
        baseUrl,
        pathname: "/api/stream/audit",
        amountAtomic: PRICING.auditAtomic,
        description: "10-Rule SSE & WebSocket Streaming Resilience Audit ($0.002 Base USDC)",
        runner: async () => {
          if (args.sample || !args.codeText) return getSampleAudit("orphaned_llm_sse_handler");
          const check = validateStreamInput(args);
          if (!check.ok) return { ok: false, error: check.error };
          return auditStreamArtifact(args);
        },
      });
      return jsonRpcResult(id, result);
    }

    if (name === "synthesize_stream_hardening") {
      const result = await runWithOptionalX402({
        headers,
        baseUrl,
        pathname: "/api/stream/harden",
        amountAtomic: PRICING.hardenAtomic,
        description: "SSE & WebSocket Streaming Hardening Synthesizer ($0.003 Base USDC)",
        runner: async () => {
          if (args.sample || !args.codeText) return getSampleHardening("orphaned_llm_sse_handler");
          const check = validateStreamInput(args);
          if (!check.ok) return { ok: false, error: check.error };
          return synthesizeHardenedStream(args);
        },
      });
      return jsonRpcResult(id, result);
    }

    if (name === "calculate_stream_tco") {
      const result = await runWithOptionalX402({
        headers,
        baseUrl,
        pathname: "/api/stream/tco",
        amountAtomic: PRICING.tcoAtomic,
        description: "Streaming APM & Token-Drain TCO Calculator ($0.002 Base USDC)",
        runner: async () => calculateStreamTco(args),
      });
      return jsonRpcResult(id, result);
    }

    return jsonRpcError(id, -32601, `Unknown tool: ${name}`);
  }

  return jsonRpcError(id, -32601, `Method not found: ${method}`);
}

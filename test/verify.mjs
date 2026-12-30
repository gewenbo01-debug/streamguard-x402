import assert from "node:assert/strict";
import http from "node:http";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PAY_TO_ADDRESS, STREAMGUARD_GUIDES } from "../src/config.js";
import { routeRequest } from "../src/router.js";
import {
  SAMPLE_HARDENED_SSE,
  SAMPLE_NGINX_BUFFERED_SSE,
  SAMPLE_ORPHANED_LLM_SSE,
  SAMPLE_UNPROTECTED_WS,
  auditStreamArtifact,
  calculateStreamTco,
  evaluateStreamHeaders,
  synthesizeHardenedStream,
  validatePublicStreamUrl,
} from "../src/streamEngine.js";
import { buildZipBuffer, evaluateTransferReceipt, signKitToken, verifyKitToken } from "../src/txVerifier.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");

function testEngine() {
  const sseAudit = auditStreamArtifact({ codeText: SAMPLE_ORPHANED_LLM_SSE });
  assert.equal(sseAudit.verdict, "BLOCK");
  assert.ok(sseAudit.findings.some((f) => f.ruleId === "STR-01"));
  assert.ok(sseAudit.findings.some((f) => f.ruleId === "STR-02"));
  assert.ok(sseAudit.findings.some((f) => f.ruleId === "STR-03"));
  assert.ok(sseAudit.findings.some((f) => f.ruleId === "STR-04"));
  assert.ok(sseAudit.findings.some((f) => f.ruleId === "STR-05"));
  assert.ok(sseAudit.findings.some((f) => f.ruleId === "STR-08"));
  assert.ok(sseAudit.findings.some((f) => f.ruleId === "STR-10"));

  const nginxAudit = auditStreamArtifact({ codeText: SAMPLE_NGINX_BUFFERED_SSE });
  assert.equal(nginxAudit.verdict, "BLOCK");
  assert.ok(nginxAudit.findings.some((f) => f.ruleId === "STR-03"));

  const wsAudit = auditStreamArtifact({ codeText: SAMPLE_UNPROTECTED_WS });
  assert.equal(wsAudit.verdict, "BLOCK");
  assert.ok(wsAudit.findings.some((f) => f.ruleId === "STR-06"));
  assert.ok(wsAudit.findings.some((f) => f.ruleId === "STR-07"));

  const passAudit = auditStreamArtifact({ codeText: SAMPLE_HARDENED_SSE });
  assert.equal(passAudit.verdict, "PASS");
  assert.equal(passAudit.resilienceScore, 100);

  const ssrfBlocked = validatePublicStreamUrl("http://169.254.169.254/latest/meta-data/");
  assert.equal(ssrfBlocked.ok, false);
  const ssrfLocal = validatePublicStreamUrl("http://127.0.0.1:3000/stream");
  assert.equal(ssrfLocal.ok, false);

  const hdrPass = evaluateStreamHeaders({
    url: "https://example.com/sse",
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      "x-accel-buffering": "no",
      "x-content-type-options": "nosniff",
    },
  });
  assert.equal(hdrPass.verdict, "PASS");
  assert.equal(hdrPass.score, 100);

  const hardened = synthesizeHardenedStream({ codeText: SAMPLE_ORPHANED_LLM_SSE });
  assert.equal(hardened.verifiedPostHardening.verdict, "PASS");
  assert.ok(hardened.safeSseWriter.includes("AbortController"));
  assert.ok(hardened.nginxConfig.includes("proxy_buffering off"));

  const tco = calculateStreamTco({ monthlyApmOrRealtimeUsd: 149, monthlyLlmSpendUsd: 1200 });
  assert.ok(tco.netFirstYearSavingsUsd > 4000);
}

function testZipAndVerifier() {
  const zip = buildZipBuffer();
  assert.equal(zip[0], 0x50);
  assert.equal(zip[1], 0x4b);

  const token = signKitToken({ txHash: "0x" + "a".repeat(64), chain: "base", symbol: "USDC", amountUsd: 19 });
  assert.equal(verifyKitToken(token).valid, true);

  const receipt = {
    status: "0x1",
    transactionHash: "0x" + "b".repeat(64),
    logs: [
      {
        address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
        topics: [
          "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef",
          "0x" + "0".repeat(24) + "11".repeat(20),
          "0x" + "0".repeat(24) + PAY_TO_ADDRESS.slice(2).toLowerCase(),
        ],
        data: "0x0121eac0",
      },
    ],
  };
  const check = evaluateTransferReceipt({ receipt, chainKey: "base", minUsd: 19 });
  assert.equal(check.ok, true);
  assert.equal(check.symbol, "USDC");
}

async function testHttpAndMcp() {
  const server = http.createServer((req, res) => routeRequest(req, res));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    const home = await fetch(`${base}/`);
    assert.equal(home.status, 200);
    const homeHtml = await home.text();
    assert.ok(homeHtml.includes("dashboard.psyverse.fun/tracker.js"));

    const headHome = await fetch(`${base}/`, { method: "HEAD" });
    assert.equal(headHome.status, 200);

    const sseSample = await fetch(`${base}/api/sample/sse`);
    assert.equal(sseSample.status, 200);
    assert.ok(sseSample.headers.get("content-type").includes("text/event-stream"));

    const guide = await fetch(`${base}/guides/${STREAMGUARD_GUIDES[0].slug}`);
    assert.equal(guide.status, 200);

    const x402Audit = await fetch(`${base}/api/stream/audit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ codeText: SAMPLE_ORPHANED_LLM_SSE }),
    });
    assert.equal(x402Audit.status, 402);
    assert.ok(x402Audit.headers.get("payment-required"));

    const mcpList = await fetch(`${base}/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
    });
    assert.equal(mcpList.status, 200);
    const mcpJson = await mcpList.json();
    assert.equal(mcpJson.result.tools.length, 4);
    for (const tool of mcpJson.result.tools) {
      assert.equal(tool.annotations.readOnlyHint, true);
    }
  } finally {
    server.close();
  }
}

function testCli() {
  const stdio = spawnSync(
    "node",
    [path.join(PROJECT_ROOT, "bin", "cli.mjs"), "--stdio"],
    {
      input: JSON.stringify({ jsonrpc: "2.0", id: 9, method: "tools/list" }) + "\n",
      encoding: "utf8",
    }
  );
  assert.equal(stdio.status, 0);
  assert.ok(stdio.stdout.includes("audit_stream_config"));

  const tcoRun = spawnSync("node", [path.join(PROJECT_ROOT, "bin", "cli.mjs"), "--tco"], { encoding: "utf8" });
  assert.equal(tcoRun.status, 0);
  assert.ok(tcoRun.stdout.includes("netFirstYearSavingsUsd"));
}

testEngine();
testZipAndVerifier();
await testHttpAndMcp();
testCli();
console.log("ALL STREAMGUARD TESTS PASSED");

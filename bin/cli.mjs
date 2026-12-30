#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { handleMcpRequest } from "../src/mcp.js";
import {
  auditStreamArtifact,
  calculateStreamTco,
  generateStreamFixtures,
  getSampleAudit,
  getSampleHardening,
  synthesizeHardenedStream,
} from "../src/streamEngine.js";

const args = process.argv.slice(2);

function getArg(flag, fallback = null) {
  const idx = args.indexOf(flag);
  if (idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith("--")) return args[idx + 1];
  return fallback;
}

if (args.includes("--stdio")) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const rpc = JSON.parse(trimmed);
      const reply = await handleMcpRequest(rpc);
      if (reply !== null) process.stdout.write(`${JSON.stringify(reply)}\n`);
    } catch (err) {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: err.message } })}\n`
      );
    }
  });
} else if (args.includes("--scan-dir")) {
  const rootDir = path.resolve(getArg("--scan-dir", "."));
  const files = [];
  function walk(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (["node_modules", ".git", ".next", "dist", "build"].includes(ent.name)) continue;
      const p = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(p);
      else if (/\.(?:js|mjs|ts|tsx|conf|nginx)$/.test(ent.name)) {
        files.push(p);
      }
    }
  }
  if (fs.existsSync(rootDir)) walk(rootDir);
  const combined = files.slice(0, 50).map((f) => fs.readFileSync(f, "utf8")).join("\n");
  const out = combined.trim()
    ? auditStreamArtifact({ codeText: combined, environment: "ci-scan-dir" })
    : { ok: true, verdict: "PASS", resilienceScore: 100, findingsCount: 0, findings: [] };
  console.log(JSON.stringify({ scannedFiles: files.length, ...out }, null, 2));
  if (out.verdict === "BLOCK") process.exitCode = 1;
} else if (args.includes("--audit")) {
  const target = getArg("--audit");
  if (args.includes("--sample") || !target) {
    const out = getSampleAudit("orphaned_llm_sse_handler");
    console.log(JSON.stringify(out, null, 2));
    if (out.verdict === "BLOCK") process.exitCode = 1;
  } else {
    const codeText = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : target;
    const out = auditStreamArtifact({ codeText });
    console.log(JSON.stringify(out, null, 2));
    if (out.verdict === "BLOCK") process.exitCode = 1;
  }
} else if (args.includes("--harden")) {
  if (args.includes("--sample")) {
    console.log(JSON.stringify(getSampleHardening("orphaned_llm_sse_handler"), null, 2));
  } else {
    const target = getArg("--harden");
    const codeText = target && fs.existsSync(target) ? fs.readFileSync(target, "utf8") : target || "";
    console.log(JSON.stringify(synthesizeHardenedStream({ codeText }), null, 2));
  }
} else if (args.includes("--tco")) {
  console.log(
    JSON.stringify(
      calculateStreamTco({
        monthlyApmOrRealtimeUsd: Number(getArg("--apm", "149")),
        monthlyLlmSpendUsd: Number(getArg("--llm", "1200")),
      }),
      null,
      2
    )
  );
} else if (args.includes("--fixtures")) {
  console.log(JSON.stringify(generateStreamFixtures(), null, 2));
} else {
  console.log(`StreamGuard x402 CLI (https://streamguard.psyverse.fun)
Usage:
  streamguard-x402 --stdio
  streamguard-x402 --audit --sample
  streamguard-x402 --harden --sample
  streamguard-x402 --scan-dir ./src
  streamguard-x402 --tco --apm 149 --llm 1200
`);
}

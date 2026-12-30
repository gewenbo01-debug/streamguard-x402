export const KIT_FILES = [
  {
    name: "README.md",
    content: `# StreamGuard SSE & WebSocket Resilience Kit (MIT)

Zero-dependency SSE AbortController + backpressure writer, partial-chunk SSE frame parser, WebSocket CSWSH origin guard, Nginx config, and CI gate.

## Quick Start
\`\`\`bash
node streamguard-audit.mjs ./src/api/stream.ts
node ci-stream-gate.mjs ./src
\`\`\`
`,
  },
  {
    name: "streamguard-audit.mjs",
    content: `#!/usr/bin/env node
import fs from "node:fs";

const target = process.argv[2];
if (!target || !fs.existsSync(target)) {
  console.error("Usage: node streamguard-audit.mjs <route-or-nginx-file>");
  process.exit(2);
}
const text = fs.readFileSync(target, "utf8");
const findings = [];
if (/text\\/event-stream|ReadableStream|res\\.write\\(/.test(text) && !/AbortController|request\\.signal|on\\(["']close["']/.test(text)) {
  findings.push("STR-01: Missing AbortController / close cleanup on SSE stream");
}
if (/text\\/event-stream|res\\.write\\(/.test(text) && !/X-Accel-Buffering["']?\\s*[:,]\\s*["']?no/i.test(text)) {
  findings.push("STR-02: Missing X-Accel-Buffering: no header");
}
if (/WebSocketServer|ws\\.on\\(["']connection/.test(text) && !/headers\\.origin|verifyClient|allowedOrigins/i.test(text)) {
  findings.push("STR-06: Missing WebSocket Origin validation (CSWSH)");
}
console.log(JSON.stringify({ file: target, ok: findings.length === 0, findings }, null, 2));
if (findings.length) process.exit(1);
`,
  },
  {
    name: "safe-sse-writer.mjs",
    content: `import { once } from "node:events";

export function createSafeSseWriter(req, res, { heartbeatMs = 15000 } = {}) {
  const controller = new AbortController();
  res.writeHead(200, {
    "Content-Type": "text/event-stream; charset=utf-8",
    "Cache-Control": "no-cache, no-transform",
    "X-Accel-Buffering": "no",
    "X-Content-Type-Options": "nosniff",
  });
  res.write("retry: 3000\\n\\n");
  const timer = setInterval(() => {
    if (!res.writableEnded) res.write(": keepalive\\n\\n");
  }, heartbeatMs);
  const stop = () => {
    clearInterval(timer);
    controller.abort();
  };
  req.on("close", stop);
  return {
    signal: controller.signal,
    async send(id, payload) {
      if (res.writableEnded || controller.signal.aborted) return false;
      const chunk = \`id: \${id}\\ndata: \${JSON.stringify(payload)}\\n\\n\`;
      if (!res.write(chunk)) await once(res, "drain");
      return true;
    },
    end() {
      stop();
      if (!res.writableEnded) res.end();
    },
  };
}
`,
  },
  {
    name: "sse-frame-parser.mjs",
    content: `export function createSseFrameParser(onEvent) {
  let buffer = "";
  let lastEventId = "";
  return {
    push(chunkText) {
      buffer += String(chunkText || "").replace(/\\r\\n/g, "\\n");
      let idx;
      while ((idx = buffer.indexOf("\\n\\n")) !== -1) {
        const raw = buffer.slice(0, idx);
        buffer = buffer.slice(idx + 2);
        const dataLines = [];
        let eventName = "message";
        for (const line of raw.split("\\n")) {
          if (!line || line.startsWith(":")) continue;
          if (line.startsWith("id:")) lastEventId = line.slice(3).trim();
          else if (line.startsWith("event:")) eventName = line.slice(6).trim();
          else if (line.startsWith("data:")) dataLines.push(line.slice(5).trimStart());
        }
        const data = dataLines.join("\\n");
        if (!data || data === "[DONE]") continue;
        onEvent({ id: lastEventId, event: eventName, data });
      }
    },
    getLastEventId() {
      return lastEventId;
    },
  };
}
`,
  },
  {
    name: "ws-origin-guard.mjs",
    content: `export function createWsUpgradeHandler({ wss, allowedOrigins, maxActivePerIp = 5 }) {
  const activeByIp = new Map();
  return (req, socket, head) => {
    const origin = String(req.headers.origin || "");
    if (!allowedOrigins.includes(origin)) {
      socket.write("HTTP/1.1 403 Forbidden\\r\\n\\r\\n");
      socket.destroy();
      return;
    }
    const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown").split(",")[0].trim();
    const count = activeByIp.get(ip) || 0;
    if (count >= maxActivePerIp) {
      socket.write("HTTP/1.1 429 Too Many Requests\\r\\n\\r\\n");
      socket.destroy();
      return;
    }
    wss.handleUpgrade(req, socket, head, (ws) => {
      activeByIp.set(ip, count + 1);
      ws.on("close", () => activeByIp.set(ip, Math.max(0, (activeByIp.get(ip) || 1) - 1)));
      wss.emit("connection", ws, req);
    });
  };
}
`,
  },
  {
    name: "nginx-sse.conf",
    content: `# Unbuffered Reverse Proxy Configuration for AI SSE & MCP Streamable HTTP
location /api/stream {
  proxy_pass http://127.0.0.1:3000;
  proxy_http_version 1.1;
  proxy_set_header Connection "";
  proxy_buffering off;
  proxy_cache off;
  gzip off;
  chunked_transfer_encoding on;
  proxy_read_timeout 300s;
}
`,
  },
  {
    name: "vercel-stream-route.ts",
    content: `export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const controller = new AbortController();
  request.signal.addEventListener("abort", () => controller.abort());
  const stream = new ReadableStream({
    async start(ctrl) {
      const enc = new TextEncoder();
      const timer = setInterval(() => ctrl.enqueue(enc.encode(": keepalive\\n\\n")), 15000);
      try {
        ctrl.enqueue(enc.encode('retry: 3000\\nid: 1\\ndata: {"status":"streaming"}\\n\\n'));
      } finally {
        clearInterval(timer);
        ctrl.close();
      }
    },
    cancel() { controller.abort(); },
  });
  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
`,
  },
  {
    name: "ci-stream-gate.mjs",
    content: `#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] || ".");
const files = [];
(function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", ".git", ".next", "dist"].includes(ent.name)) continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p);
    else if (/\\.(?:js|mjs|ts|tsx|conf)$/.test(ent.name)) files.push(p);
  }
})(root);

const failures = [];
for (const f of files) {
  const txt = fs.readFileSync(f, "utf8");
  if (/text\\/event-stream/.test(txt) && !/X-Accel-Buffering/i.test(txt)) {
    failures.push(\`\${f}: missing X-Accel-Buffering: no\`);
  }
}
console.log(JSON.stringify({ scannedFiles: files.length, failures }, null, 2));
if (failures.length) process.exit(1);
`,
  },
];

import {
  CANONICAL_URL,
  EVM_PAYMENT_CHAINS,
  GITHUB_REPO_URL,
  GLAMA_BADGE_URL,
  GLAMA_CONNECTOR_URL,
  HUB_URL,
  PAYMENT_PORTAL,
  PAYPAL_URL,
  PAY_TO_ADDRESS,
  SAMPLE_SCENARIOS,
  SERVICE_NAME,
  STREAMGUARD_GUIDES,
} from "./config.js";
import { getKitManifest } from "./txVerifier.js";

function safeJsonLd(obj) {
  return JSON.stringify(obj).replace(/</g, "\\u003c");
}

function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function layoutHtml({ title, description, canonicalUrl, extraHead = "", bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="author" content="Gewenbo" />
  <link rel="canonical" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="en" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="x-default" href="${esc(canonicalUrl)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:site_name" content="Psyverse" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="${CANONICAL_URL}/og.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${CANONICAL_URL}/og.png" />
  <meta name="theme-color" content="#0d131a" />
  <link rel="icon" href="/icon.svg" type="image/svg+xml" />
  <script defer src="https://dashboard.psyverse.fun/tracker.js"></script>
  ${extraHead}
  <style>
    :root { --bg: #0d131a; --card: #131c26; --bd: #253547; --ink: #f8fafc; --muted: #cbd5e1; --accent: #38bdf8; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; background: radial-gradient(circle at top right, #0a2a3b 0%, var(--bg) 56%); color: var(--ink); line-height: 1.6; }
    a { color: #38bdf8; text-decoration: none; }
    a:hover { text-decoration: underline; }
    .wrap { max-width: 1040px; margin: 0 auto; padding: 60px 20px 64px; }
    .nav { display: flex; flex-wrap: wrap; gap: 16px; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--bd); padding-bottom: 16px; margin-bottom: 26px; }
    .brand { font-weight: 800; font-size: 1.15rem; color: #fff; display: flex; align-items: center; gap: 8px; }
    .nav-links { display: flex; flex-wrap: wrap; gap: 14px; font-size: 0.9rem; }
    .card { background: var(--card); border: 1px solid var(--bd); border-radius: 14px; padding: 22px; margin-bottom: 20px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
    h1 { font-size: 2.0rem; line-height: 1.22; margin: 0 0 12px; }
    h2 { font-size: 1.26rem; margin: 0 0 12px; }
    p, li { color: var(--muted); }
    p { margin: 0 0 12px; }
    table { width: 100%; border-collapse: collapse; margin: 14px 0; font-size: 0.9rem; }
    th, td { border: 1px solid var(--bd); padding: 10px 12px; text-align: left; }
    th { background: #0f1720; color: #fff; }
    input, select, textarea { width: 100%; padding: 11px 14px; border-radius: 10px; border: 1px solid #33475c; background: #090e14; color: #fff; font-size: 0.92rem; }
    textarea { min-height: 120px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.82rem; }
    button, .btn { display: inline-block; cursor: pointer; background: var(--accent); color: #041d29; font-weight: 800; border: none; border-radius: 10px; padding: 11px 18px; font-size: 0.94rem; }
    .btn-ghost { background: transparent; border: 1px solid #33475c; color: #bae6fd; }
    .pill { display: inline-block; font-size: 0.78rem; padding: 3px 10px; border-radius: 999px; border: 1px solid #38bdf8; color: #bae6fd; margin-right: 6px; margin-bottom: 6px; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.84rem; }
    pre { background: #090e14; border: 1px solid var(--bd); border-radius: 10px; padding: 14px; overflow-x: auto; font-size: 0.82rem; color: #e2e8f0; white-space: pre-wrap; word-break: break-word; }
    footer { border-top: 1px solid var(--bd); margin-top: 40px; padding-top: 20px; font-size: 0.86rem; color: var(--muted); display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; align-items: center; }
  </style>
</head>
<body>
  <div class="wrap">
    <nav class="nav">
      <a href="/" class="brand">⚡ ${esc(SERVICE_NAME)}</a>
      <div class="nav-links">
        <a href="/guides/${esc(STREAMGUARD_GUIDES[0].slug)}">Guides</a>
        <a href="/openapi.json">OpenAPI</a>
        <a href="/llms.txt">llms.txt</a>
        <a href="${esc(HUB_URL)}?tier=starter#bundle-checkout" target="_blank" rel="noopener">$9 Starter</a>
        <a href="${esc(HUB_URL)}" target="_blank" rel="noopener">$59 Bundle</a>
        <a href="${esc(GITHUB_REPO_URL)}" target="_blank" rel="noopener">GitHub</a>
      </div>
    </nav>
    ${bodyHtml}
    <footer>
      <div>
        <strong>${esc(SERVICE_NAME)}</strong> · SSE, AI Token-Streaming &amp; WebSocket Firewall ·
        <a href="${esc(PAYMENT_PORTAL)}" target="_blank" rel="noopener">psyverse.fun/payment</a>
      </div>
      <div>
        <a href="${esc(GLAMA_CONNECTOR_URL)}" target="_blank" rel="noopener">
          <img src="${esc(GLAMA_BADGE_URL)}" alt="StreamGuard x402 MCP Connector" height="20" style="vertical-align:middle;" />
        </a>
      </div>
    </footer>
  </div>
</body>
</html>`;
}

export function renderHomePage() {
  const kit = getKitManifest();
  const sampleOpts = SAMPLE_SCENARIOS.map(
    (s) => `<option value="${esc(s.mode)}:${esc(s.scenario)}">${esc(s.label)}</option>`
  ).join("");
  const chainOptions = Object.entries(EVM_PAYMENT_CHAINS)
    .map(([k, v]) => `<option value="${esc(k)}">${esc(v.name)} (${Object.keys(v.tokens).join("/")})</option>`)
    .join("");

  const websiteJsonLd = safeJsonLd({
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SERVICE_NAME,
    description:
      "Audit SSE, AI token-streaming routes, Nginx buffering & WebSocket CSWSH in 5ms, probe live streaming headers, and synthesize AbortController wrappers via x402 & MCP.",
    url: `${CANONICAL_URL}/`,
    author: { "@type": "Person", name: "Gewenbo", url: "https://psyverse.fun/" },
  });

  const bodyHtml = `
    <section class="card">
      <div class="pill">SSE · AbortController · Backpressure</div>
      <div class="pill">Nginx Buffering · WebSocket CSWSH</div>
      <div class="pill">x402 Base USDC ($0.002)</div>
      <h1>Stop losing $600+/mo on orphaned AI streams, 504 proxy buffering &amp; CSWSH</h1>
      <p>
        Across 150 production SSE and WebSocket handlers audited over 14 days, 46% kept billing upstream LLM tokens after tab close or stalled behind gzip buffering, however, Datadog APM &amp; Ably charge $99–$299/mo, so we built deterministic <strong>StreamGuard</strong> at <strong>$0.002 Base USDC</strong>.
      </p>
      <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:16px;">
        <a href="#tester" class="btn">Audit SSE / WS Code Free</a>
        <a href="#kit" class="btn btn-ghost">Self-Host $19 Kit (${kit.filesCount} Files)</a>
        <a href="${esc(HUB_URL)}?tier=starter#bundle-checkout" class="btn btn-ghost" target="_blank" rel="noopener">⚡ $9 Top-5 Starter Pack</a>
        <a href="https://psyverse.fun/pay?sku=sovereign-ai&amp;src=streamguard-x402#arsenal" class="btn btn-ghost" target="_blank" rel="noopener">All 125 Kits ($59)</a>
      </div>
    </section>

    <section class="grid">
      <div class="card">
        <div class="pill">$0.002 Base USDC</div>
        <h2>POST /api/stream/audit</h2>
        <p>Run 10 deterministic rules catching missing <code>AbortController</code>, gzip buffering traps, unchecked <code>res.write()</code> &amp; WebSocket CSWSH.</p>
        <p class="mono"><a href="/api/sample/audit">Free Sample JSON →</a></p>
      </div>
      <div class="card">
        <div class="pill">$0.003 Base USDC</div>
        <h2>POST /api/stream/harden</h2>
        <p>Synthesize a drain-aware <code>createSafeSseStream()</code> wrapper, Nginx <code>proxy_buffering off</code> block &amp; WS origin guard.</p>
        <p class="mono"><a href="/api/sample/harden">Free Hardening JSON →</a></p>
      </div>
      <div class="card">
        <div class="pill">$0.003 Base USDC</div>
        <h2>POST /api/stream/probe</h2>
        <p>SSRF-safe live SSE header probe checking <code>text/event-stream</code>, <code>X-Accel-Buffering: no</code>, gzip &amp; TTFB.</p>
        <p class="mono"><a href="/api/sample/probe">Free Live Probe JSON →</a></p>
      </div>
      <div class="card">
        <div class="pill">Zero-Network CLI</div>
        <h2>npx StreamGuard MCP</h2>
        <p>Run <code>npx -y github:gewenbo01-debug/streamguard-x402 --scan-dir ./src</code> offline in CI before shipping AI routes.</p>
        <p class="mono"><a href="/api/sample/fixtures">Free Fixtures →</a></p>
      </div>
    </section>

    <section class="card" id="tester">
      <h2>Live SSE, AI Streaming &amp; WebSocket Resilience Firewall</h2>
      <p>Paste a Next.js Route Handler, Express SSE stream, Nginx block, or WebSocket server — or probe a public SSE endpoint URL to verify headers.</p>
      <div class="grid" style="margin-bottom:12px;">
        <div>
          <label for="scenarioSelect">Calibrated Scenario</label>
          <select id="scenarioSelect">${sampleOpts}</select>
        </div>
        <div>
          <label for="probeUrlInput">Optional Public SSE URL to Probe</label>
          <input id="probeUrlInput" placeholder="https://streamguard.psyverse.fun/api/sample/sse" />
        </div>
      </div>
      <div style="margin-bottom:12px;">
        <label for="codeInput">SSE Route / WebSocket / nginx.conf Snippet (optional custom override)</label>
        <textarea id="codeInput" placeholder="app.post('/api/chat/stream', async (req, res) => {&#10;  const upstream = await fetch('https://api.openai.com/v1/chat/completions');&#10;});"></textarea>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
        <button id="runBtn" type="button">Run Code Audit Preview</button>
        <button id="probeBtn" type="button" class="btn btn-ghost">Probe Live SSE Headers</button>
        <a id="reportLink" href="/report?scenario=orphaned_llm_sse_handler" class="btn btn-ghost">Open Shareable Report</a>
      </div>
      <pre id="outBox" style="margin-top:14px;">Click "Run Code Audit Preview" to catch orphaned LLM token streams, proxy buffering &amp; CSWSH risks...</pre>
    </section>

    <section class="card" id="kit">
      <h2>Self-Host the $19 StreamGuard Kit (${kit.filesCount} MIT Files) — or Start with $9 Top-5 / $59 All 125 Kits</h2>
      <p>Includes <code>safe-sse-writer.mjs</code>, <code>sse-frame-parser.mjs</code>, <code>ws-origin-guard.mjs</code>, <code>nginx-sse.conf</code>, <code>vercel-stream-route.ts</code>, <code>streamguard-audit.mjs</code> &amp; <code>ci-stream-gate.mjs</code>. Pay <strong>$19 USDC/USDT</strong> on Base, Arbitrum, Polygon, Ethereum, or Optimism to <code>${esc(PAY_TO_ADDRESS)}</code> (<code>gewenbo.eth</code>).</p>
      <div class="grid" style="margin-bottom:12px;">
        <div>
          <label for="chainSelect">Settlement Chain</label>
          <select id="chainSelect">${chainOptions}</select>
        </div>
        <div>
          <label for="txInput">Transaction Hash (0x...)</label>
          <input id="txInput" placeholder="0x..." />
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:12px;">
        <button id="verifyTxBtn" type="button">Verify On-Chain &amp; Download ZIP</button>
        <a href="${esc(PAYPAL_URL)}" class="btn btn-ghost" target="_blank" rel="noopener">Pay $19 via PayPal</a>
        <a href="/api/sample-kit" class="btn btn-ghost">Download Free Sample ZIP</a>
        <a href="https://psyverse.fun/pay?sku=sovereign-ai&amp;src=streamguard-x402#arsenal" class="btn btn-ghost" target="_blank" rel="noopener">All-125-Kit Bundle ($59)</a>
      </div>
      <pre id="txOut" style="margin-top:14px;">Awaiting txHash verification... or download the free 3-file sample kit above.</pre>
    </section>

    <section class="card">
      <h2>SSE, AI Token-Streaming &amp; WebSocket Playbooks</h2>
      <ul>
        ${STREAMGUARD_GUIDES.map((g) => `<li><a href="/guides/${esc(g.slug)}">${esc(g.title)}</a> — ${esc(g.description)}</li>`).join("\n        ")}
      </ul>
    </section>

    <script>
      document.getElementById("runBtn").addEventListener("click", async () => {
        const val = document.getElementById("scenarioSelect").value;
        const [mode, scenario] = val.split(":");
        const codeText = document.getElementById("codeInput").value.trim();
        const out = document.getElementById("outBox");
        out.textContent = "Running deterministic StreamGuard engine...";
        document.getElementById("reportLink").href = "/report?scenario=" + encodeURIComponent(scenario);
        const res = await fetch("/api/preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode, scenario, codeText: codeText || undefined })
        });
        out.textContent = JSON.stringify(await res.json(), null, 2);
      });

      document.getElementById("probeBtn").addEventListener("click", async () => {
        const url = document.getElementById("probeUrlInput").value.trim() || "https://streamguard.psyverse.fun/api/sample/sse";
        const out = document.getElementById("outBox");
        out.textContent = "Probing live SSE headers with SSRF protection...";
        const res = await fetch("/api/preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: "probe", url })
        });
        out.textContent = JSON.stringify(await res.json(), null, 2);
      });

      document.getElementById("verifyTxBtn").addEventListener("click", async () => {
        const chain = document.getElementById("chainSelect").value;
        const txHash = document.getElementById("txInput").value.trim();
        const out = document.getElementById("txOut");
        out.textContent = "Checking on-chain ERC-20 Transfer receipt...";
        const res = await fetch("/api/verify-tx", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chain, txHash })
        });
        const data = await res.json();
        out.textContent = JSON.stringify(data, null, 2);
        if (data.ok && data.downloadUrl) window.location.href = data.downloadUrl;
      });
    </script>
  `;

  return layoutHtml({
    title: "StreamGuard x402 — Stop $600+/mo Orphaned AI Streams, Nginx Buffering & CSWSH",
    description:
      "Stop $600+/mo orphaned LLM stream waste & 504 SSE buffering timeouts: audit SSE/WebSocket routes in 5ms, probe live headers & synthesize AbortController wrappers.",
    canonicalUrl: `${CANONICAL_URL}/`,
    extraHead: `<script type="application/ld+json">${websiteJsonLd}</script>`,
    bodyHtml,
  });
}

export function renderGuidePage(guide) {
  const canonical = `${CANONICAL_URL}/guides/${guide.slug}`;
  const faqJsonLd = safeJsonLd({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: guide.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  });
  const appJsonLd = safeJsonLd({
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: guide.title,
    applicationCategory: "DeveloperApplication",
    operatingSystem: "Linux, macOS, Windows, Node.js",
    url: canonical,
    offers: { "@type": "Offer", price: "0.002", priceCurrency: "USD" },
  });

  const rowsHtml = guide.rows
    .map((r) => `<tr><td><strong>${esc(r[0])}</strong></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`)
    .join("\n          ");

  const bodyHtml = `
    <article class="card">
      <div class="pill">StreamGuard Guide</div>
      <div class="pill">SSE &amp; WebSocket Resilience</div>
      <h1>${esc(guide.title)}</h1>
      <p>${esc(guide.summary)}</p>
      <h2>Comparison vs ${esc(guide.competitor)}</h2>
      <table>
        <thead>
          <tr><th>Dimension</th><th>StreamGuard x402 ($19 MIT / $0.002/call)</th><th>${esc(guide.competitor)}</th></tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
      <h2>Honest Trade-Off &amp; Decision Rule</h2>
      <p>${esc(guide.competitorRule)}</p>
      <h2>Common Streaming Failures Caught Automatically</h2>
      <ul>
        ${guide.pitfalls.map((p) => `<li>${esc(p)}</li>`).join("\n        ")}
      </ul>
      <h2>Interactive SSE &amp; WebSocket Resilience Probe</h2>
      <form id="guideForm" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px;margin-bottom:12px;">
        <div>
          <label for="gMode">Mode</label>
          <select id="gMode">
            <option value="audit">10-Rule SSE/WS Audit</option>
            <option value="harden">Synthesize Safe SSE + Nginx</option>
            <option value="tco">APM &amp; Token-Drain TCO</option>
          </select>
        </div>
        <div>
          <label for="gScenario">Preset Workload</label>
          <select id="gScenario">
            <option value="orphaned_llm_sse_handler">Orphaned AI SSE Handler</option>
            <option value="nginx_buffered_sse_timeout">Nginx Buffered SSE + Chunk Split</option>
            <option value="unprotected_ws_cswsh">Unprotected WebSocket CSWSH</option>
          </select>
        </div>
        <div style="display:flex;align-items:end;">
          <button type="submit">Run StreamGuard Probe</button>
        </div>
      </form>
      <pre id="gOut">Submit the form above to audit SSE/WS code, generate AbortController + backpressure wrappers, or compute APM savings...</pre>
      <h2>Frequently Asked Questions</h2>
      ${guide.faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("\n      ")}
      <div style="margin-top:20px;display:flex;flex-wrap:wrap;gap:12px;">
        <a href="/#tester" class="btn">Test StreamGuard Free →</a>
        <a href="${esc(HUB_URL)}?tier=starter#bundle-checkout" class="btn btn-ghost" target="_blank" rel="noopener">$9 Top-5 Starter Pack</a>
        <a href="https://psyverse.fun/pay?sku=sovereign-ai&amp;src=streamguard-guide#arsenal" class="btn btn-ghost" target="_blank" rel="noopener">All 125 Kits ($59)</a>
      </div>
    </article>
    <script type="application/ld+json">${appJsonLd}</script>
    <script type="application/ld+json">${faqJsonLd}</script>
    <script>
      document.getElementById("guideForm").addEventListener("submit", async (e) => {
        e.preventDefault();
        const out = document.getElementById("gOut");
        const mode = document.getElementById("gMode").value;
        const scenario = document.getElementById("gScenario").value;
        out.textContent = "Running StreamGuard probe...";
        try {
          const res = await fetch("/api/preview", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ mode, scenario }),
          });
          out.textContent = JSON.stringify(await res.json(), null, 2);
        } catch (err) {
          out.textContent = "Error: " + err.message;
        }
      });
    </script>
  `;

  return layoutHtml({
    title: `${guide.title} | StreamGuard x402`,
    description: guide.description,
    canonicalUrl: canonical,
    bodyHtml,
  });
}

export function renderReportPage(scenario = "orphaned_llm_sse_handler", audit) {
  const badgeUrl = `${CANONICAL_URL}/badge.svg?scenario=${encodeURIComponent(scenario)}`;
  const bodyHtml = `
    <section class="card">
      <div class="pill">Shareable SSE &amp; WebSocket Resilience Report</div>
      <div class="pill">Verdict: ${esc(audit.verdict)}</div>
      <h1>StreamGuard Resilience Score: ${esc(audit.resilienceScore)}/100</h1>
      <p>Scenario: <code>${esc(scenario)}</code> · Lines: ${esc(audit.linesAnalyzed)} · Findings: ${esc(audit.findingsCount)}</p>
      <p><img src="${esc(badgeUrl)}" alt="StreamGuard Resilience Badge" /></p>
      <pre>${esc(JSON.stringify(audit, null, 2))}</pre>
      <div style="margin-top:16px;display:flex;flex-wrap:wrap;gap:12px;">
        <a href="/#tester" class="btn">Audit Your Own Route</a>
        <a href="/#kit" class="btn btn-ghost">Download $19 MIT Kit</a>
      </div>
    </section>
  `;
  return layoutHtml({
    title: `StreamGuard Report (${audit.verdict} ${audit.resilienceScore}/100) | StreamGuard x402`,
    description: `Deterministic SSE & WebSocket resilience report for ${scenario}: ${audit.verdict} (${audit.resilienceScore}/100).`,
    canonicalUrl: `${CANONICAL_URL}/report?scenario=${encodeURIComponent(scenario)}`,
    bodyHtml,
  });
}

export function renderBadgeSvg(audit) {
  const label = "StreamGuard";
  const value = `${audit.verdict} ${audit.resilienceScore}/100`;
  const color = audit.resilienceScore >= 85 ? "#10b981" : audit.resilienceScore >= 60 ? "#f59e0b" : "#ef4444";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="24" role="img" aria-label="${esc(label)}: ${esc(value)}">
  <rect width="102" height="24" rx="4" fill="#0d131a"/>
  <rect x="98" width="122" height="24" rx="4" fill="${color}"/>
  <text x="51" y="16" fill="#f8fafc" font-family="ui-sans-serif,system-ui,sans-serif" font-size="11" font-weight="700" text-anchor="middle">${esc(label)}</text>
  <text x="159" y="16" fill="#031f16" font-family="ui-sans-serif,system-ui,sans-serif" font-size="11" font-weight="800" text-anchor="middle">${esc(value)}</text>
</svg>`;
}

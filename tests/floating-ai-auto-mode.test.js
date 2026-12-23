const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const ui = fs.readFileSync("assistant-floating.js", "utf8");
const css = fs.readFileSync("assistant-floating.css", "utf8");
const adapters = fs.readFileSync("assistant-provider-adapters.js", "utf8");
const worker = fs.readFileSync("worker.js", "utf8");

test("floating assistant exposes only automatic send and clear actions", () => {
  assert.match(ui, /id="gaa-clear"/);
  assert.match(ui, /id="gaa-send"/);
  assert.doesNotMatch(ui, /Bandingkan|Cari Web|gaa-mode-compare|gaa-compare-send|gaa-web-search-send/);
  assert.doesNotMatch(ui, /gaa-privacy-ack|type="checkbox"/);
  assert.match(ui, /class="gaa-privacy-note"/);
  assert.match(ui, /mode: "automatic"/);
  assert.match(ui, /const privacyAcknowledged = true/);
  assert.match(ui, /send\("automatic"\)/);
});

test("floating assistant keeps a persistent privacy reminder without an intrusive checkbox", () => {
  assert.doesNotMatch(ui, /gaa-privacy-ack|privacyAcknowledgment/);
  assert.match(ui, /class="gaa-privacy-note"/);
  assert.match(ui, /Jangan masukkan identitas, jawaban asesmen, SOAP, laporan, atau informasi kesehatan klien/);
  assert.match(ui, /const privacyAcknowledged = true/);
  assert.match(ui, /privacyAcknowledged,/);
  assert.match(worker, /body\.privacyAcknowledged !== true/);
  assert.match(css, /\.gaa-privacy-note/);
});

test("AI Copilot remains visible for the authenticated counselor shell if storage access is unavailable", () => {
  const start = ui.indexOf("const canShow =");
  const end = ui.indexOf("\n  };", start) + 5;
  assert.ok(start >= 0 && end > start);
  const gate = ui.slice(start, end);
  assert.match(gate, /visible\(view\)/);
  assert.match(gate, /auth\.classList\.contains\("hidden"\)/);
  assert.match(gate, /visible\(dashboard\)/);
  assert.doesNotMatch(gate, /token\(\)/);
  assert.match(ui, /sessionBridge\.getToken\(\)/);
  assert.match(ui, /client-questionnaire-protected/);
});

test("automatic provider fallback gives Cloudflare Workers AI up to 28 seconds", () => {
  assert.match(worker, /timeoutMs: provider === "cloudflare" \? 28000 : 20000/);
  assert.match(adapters, /provider === "cloudflare" \? 28000 : 20000/);
  assert.match(adapters, /provider === "cloudflare" && \/timeout\|timed out\|deadline\|exceeded\/i/);
});

test("automatic provider order and server-side privacy gate remain enforced", () => {
  assert.match(worker, /getGeneralAssistantProviderOrder\(env\)/);
  assert.match(worker, /containsPotentialClientData\(messages\)/);
  assert.match(worker, /body\.privacyAcknowledged !== true/);
});

test("mobile AI workspace fills the visual viewport and keeps the message composer compact", () => {
  assert.match(css, /@media\(max-width:600px\)[\s\S]*inset:0!important[\s\S]*height:100dvh!important[\s\S]*max-height:100dvh!important/);
  assert.match(css, /\.gaa-compose textarea\{min-height:76px;max-height:25dvh;font-size:16px;resize:none\}/);
  assert.match(css, /font-size:16px/);
  assert.match(css, /env\(safe-area-inset-top\)/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
});

test("floating AI follows the clean vertical counselor sidebar and retains its independent z-index", () => {
  const cleanWorkspace = fs.readFileSync("clinical-workspace-clean.css", "utf8");
  const workspaceScript = fs.readFileSync("counselor-workspace-redesign.js", "utf8");
  const dashboard = fs.readFileSync("dashboard-ui.js", "utf8");
  const html = fs.readFileSync("index.html", "utf8");

  assert.ok(ui.includes('const navRect = nav && nav.getBoundingClientRect ? nav.getBoundingClientRect() : null;'));
  assert.ok(ui.includes('navRect.width >= navRect.height * 2'));
  assert.ok(ui.includes('if (horizontalBottomNav)'));
  assert.ok(ui.includes('let right = 18;'));
  assert.ok(ui.includes('let bottom = 20;'));
  assert.ok(ui.includes('viewportWidth - navRect.right + 8'));
  assert.ok(ui.includes('viewportHeight - navRect.top + 12'));
  assert.ok(ui.includes('root.style.setProperty("right", right + "px", "important")'));
  assert.ok(ui.includes('toggle.classList.toggle("is-active", open)'));
  assert.ok(css.includes('opacity:.58;filter:saturate(.42)'));
  assert.ok(css.includes('#general-ai-assistant-toggle.is-active'));

  assert.ok(cleanWorkspace.includes('#counselor-bottom-nav.dashboard-section-nav'));
  assert.ok(cleanWorkspace.includes('flex-direction:column!important'));
  assert.ok(cleanWorkspace.includes('width:var(--ak-shell-sidebar)!important'));
  assert.ok(cleanWorkspace.includes('height:100dvh!important'));
  assert.ok(cleanWorkspace.includes('@media (min-width:600px) and (max-width:899px) and (orientation:landscape)'));
  assert.ok(cleanWorkspace.includes('@media (max-width:899px) and (orientation:portrait)'));
  assert.ok(cleanWorkspace.includes('--ak-shell-accent:#176b68'));
  assert.ok(workspaceScript.includes('profile.classList.add("counselor-topbar-profile")'));
  assert.ok(workspaceScript.includes('profile.classList.add("counselor-topbar-profile")'));
  assert.ok(!workspaceScript.includes('profile.classList.add("counselor-sidebar-profile")'));
  assert.ok(html.includes('clinical-workspace-clean.css?v=20261216-clean-shell-v1'));
  assert.ok(!html.includes('theme-modern-lavender-counselor.css'));
});

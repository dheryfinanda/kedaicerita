const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const workspace = fs.readFileSync("client-records.js", "utf8");
const html = fs.readFileSync("index.html", "utf8");
const app = fs.readFileSync("app.js", "utf8");
const worker = fs.readFileSync("worker.js", "utf8");
const adultRecord = fs.readFileSync("rekam-klinis-dewasa.js", "utf8");
const awareness = fs.readFileSync("lgbtq-hiv-awareness-hub.js", "utf8");
const assistantCss = fs.readFileSync("assistant-floating.css", "utf8");
const assistant = fs.readFileSync("assistant-floating.js", "utf8");

function collectRuntimeSources(directory, relative = "") {
  const files = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if ([".git", ".github", "node_modules", "tests", "docs", "android", "assets"].includes(entry.name)) continue;
      files.push(...collectRuntimeSources(path.join(directory, entry.name), relative ? relative + "/" + entry.name : entry.name));
    } else if ([".js", ".mjs", ".html", ".css"].some(extension => entry.name.toLowerCase().endsWith(extension))) {
      const filePath = path.join(directory, entry.name);
      const displayPath = relative ? relative + "/" + entry.name : entry.name;
      files.push({ name: displayPath, source: fs.readFileSync(filePath, "utf8") });
    }
  }
  return files;
}

test("selecting a client expands clinical detail to the full workspace width", () => {
  assert.match(workspace, /cw-focus-detail/);
  assert.match(workspace, /cw-list-card/);
  assert.match(workspace, /cw-back-list/);
  assert.match(workspace, /grid-template-columns:minmax\(0,1fr\)/);
  assert.match(workspace, /min-height:clamp\(230px,34dvh,460px\)/);
  assert.match(workspace, /min-height:clamp\(220px,38dvh,420px\)/);
  assert.ok(html.includes("client-records-v20261210.js"));
  assert.ok(html.includes("lgbtq-hiv-awareness-hub.js?v=20261209-questionnaires-retired2"));
});

test("user-facing analysis copy no longer shows DRAF AI or (Tanpa AI) labels", () => {
  for (const [name, source] of Object.entries({ workspace, html, app, worker, adultRecord, awareness })) {
    assert.doesNotMatch(source, /DRAF AI|Draf AI|\(Tanpa AI\)/i, name);
  }
  for (const file of collectRuntimeSources(process.cwd())) {
    assert.doesNotMatch(file.source, /DRAF AI|Draf AI/i, file.name);
    assert.equal(file.source.includes("(Tanpa AI)"), false, file.name);
  }
  const report = fs.readFileSync("integrated-assessment-report.js", "utf8");
  assert.ok(report.includes("DRAF — belum disahkan"));
  assert.ok(worker.includes('provider: "Aturan Deterministik"'));
});

test("mobile AI Copilot opens an accessible, keyboard-safe modern conversation workspace", () => {
  assert.ok(assistantCss.includes("#general-ai-assistant-panel{"));
  assert.ok(assistantCss.includes("position:fixed;"));
  assert.ok(assistantCss.includes("height:100dvh"));
  assert.ok(assistantCss.includes("max-height:100dvh"));
  assert.ok(assistantCss.includes("gaa-composer-shell"));
  assert.ok(assistantCss.includes("env(safe-area-inset-top)"));
  assert.ok(assistantCss.includes("env(safe-area-inset-bottom)"));
  assert.ok(assistantCss.includes("body.gaa-panel-open{overflow:hidden!important}"));
  assert.ok(assistant.includes('panel.setAttribute("aria-modal", modalOpen ? "true" : "false")'));
  assert.ok(assistant.includes('document.body.classList.toggle("gaa-panel-open", modalOpen)'));
  assert.ok(assistant.includes('event.key === "Escape" && state.open'));
  assert.ok(html.includes("assistant-floating.css?v=20261222-hasil-terpadu-v1"));
  assert.ok(html.includes("assistant-floating.js?v=20261222-hasil-terpadu-v1"));
});

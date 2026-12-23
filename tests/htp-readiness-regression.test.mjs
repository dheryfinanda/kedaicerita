import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = path => fs.readFileSync(path, "utf8");
const page = read("sesi-menggambar.html");
const client = read("drawing-session-client-v7.js");
const worker = read("drawing-session-worker.js");
const ai = read("drawing-ai-gemini.js");
const reviewer = read("psych-tools-workflow-htp-v3.js");
const index = read("index.html");
const sw = read("sw.js");
const swV11 = read("sw-v11.js");

test("HTP client form contains seven required PDI responses and one composite HTP image", () => {
  for (const id of ["story", "household", "treeDescription", "personDescription", "firstDrawn", "feeling", "anythingElse"]) {
    assert.match(page, new RegExp('id="' + id + '"[^>]*required'));
  }
  assert.equal((page.match(/id="photo-htp"/g) || []).length, 1);
  assert.match(page, /Foto paket gambar HTP/);
  assert.match(page, /drawing-session-client-v7\.js/);
  assert.doesNotMatch(page, /id="photo-(house|tree|person)"/);
});

test("AI processing consent is optional, explicit, versioned, and independent of storage consent", () => {
  assert.match(page, /Persetujuan opsional pemrosesan otomatis/);
  assert.match(page, /Persetujuan pemrosesan otomatis tidak wajib/);
  assert.match(page, /dukungan ilmiah grafologi lemah/);
  assert.match(client, /aiConsentVersion","drawing-ai-consent-2026-12-v9"/);
  assert.match(worker, /form\.get\("aiConsentVersion"\) !== "drawing-ai-consent-2026-12-v9"/);
  assert.match(worker, /DRAWING_CONSENT_VERSION = "drawing-consent-2026-12-v3"/);
  assert.match(worker, /form\.get\("consentVersion"\) !== DRAWING_CONSENT_VERSION/);
});

test("HTP provider boundaries keep original image away from text-only Grok", () => {
  assert.doesNotMatch(ai, /generativelanguage\.googleapis\.com/);
  assert.match(ai, /xAI Grok hanya menerima teks/);
  assert.match(ai, /Analisa grafologi tulisan tangan/);
  assert.match(ai, /bukan diagnosis/);
  assert.equal((ai.match(/timer=setTimeout\(\(\)=>controller\.abort\(\),180000\)/g) || []).length, 1);
});

test("counselor review UI exposes draft review and approval without automatic final diagnosis", () => {
  assert.match(reviewer, /api\/drawing\/review/);
  assert.match(reviewer, /review\("save"/);
  assert.match(reviewer, /review\("approve"/);
  assert.match(worker, /if \(!isResultViewer\(actor\)\).*meninjau hasil/);
  assert.match(worker, /status:"pending_review"/);
});

test("index and both PWA shells precache the exact current HTP reviewer workflow asset", () => {
  const asset = "psych-tools-workflow-htp-v3.js";
  assert.ok(index.includes("/" + asset), "index must load the immutable HTP reviewer workflow");
  assert.ok(sw.includes(asset), "active service worker must precache " + asset);
  assert.ok(swV11.includes(asset), "legacy versioned service worker shell must precache " + asset);
});

test("HTP readiness permits independently governed visual providers without requiring optional Grok", () => {
  assert.match(ai, /return r\.cloudflare && new TextEncoder\(\)\.encode\(secret\)\.byteLength >= 32/);
  assert.match(ai, /const eligible=\{cloudflare:false,grok:false\}/);
  assert.match(ai, /if\(!ready\[providerName\]\)/);
  assert.match(ai, /if\(!eligible\.cloudflare\)/);
  assert.match(ai, /if\(eligible\.grok && q\.status==="fulfilled"\)/);
  assert.match(ai, /Gerbang Grok tidak terpenuhi; provider tidak dipanggil/);
  assert.match(ai, /else if\(eligible\.cloudflare\)/);
  assert.match(ai, /else\{providers\.cloudflare\.status="blocked_setup";\}/);
});

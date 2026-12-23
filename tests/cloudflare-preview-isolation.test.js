const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const wrangler = fs.readFileSync("wrangler.toml", "utf8");
const productionKv = wrangler.match(/\[\[kv_namespaces\]\][\s\S]*?id\s*=\s*"([^"]+)"/);
const previewStart = wrangler.indexOf("[previews.vars]");
assert.ok(productionKv, "Production KV binding must remain configured.");
assert.ok(previewStart >= 0, "Cloudflare Worker Previews must have an explicit isolated configuration.");
const preview = wrangler.slice(previewStart);

test("Cloudflare Worker Previews use a dedicated KV namespace rather than production client records", () => {
  const previewKv = preview.match(/\[\[previews\.kv_namespaces\]\][\s\S]*?id\s*=\s*"([^"]+)"/);
  assert.ok(previewKv, "Preview KV binding must be defined.");
  assert.notEqual(previewKv[1], productionKv[1], "Preview must never reuse production ASESMEN_KV.");
  assert.match(preview, /binding\s*=\s*"ASESMEN_KV"/);
});

test("Cloudflare Worker Previews isolate Durable Objects and expose required API bindings", () => {
  assert.match(preview, /\[\[previews\.durable_objects\.bindings\]\][\s\S]*?name\s*=\s*"CLIENT_ACCESS_LOCKS"[\s\S]*?class_name\s*=\s*"ClientAccessLock"/);
  assert.match(preview, /\[previews\.ai\][\s\S]*?binding\s*=\s*"AI"/);
  assert.match(preview, /\[previews\.version_metadata\][\s\S]*?binding\s*=\s*"CF_VERSION_METADATA"/);
});

test("all generative providers are disabled in public Worker Previews and no secrets are embedded", () => {
  for (const provider of ["OPENAI", "ANTHROPIC", "GEMINI", "CLOUDFLARE"]) {
    assert.match(preview, new RegExp("AI_ASSISTANT_" + provider + "_ENABLED\\s*=\\s*\"false\""));
  }
  assert.match(preview, /AI_ENABLED\s*=\s*"true"/);
  assert.match(preview, /CLINICAL_GATE_ENABLED\s*=\s*"true"/);
  assert.match(preview, /IS_PREVIEW\s*=\s*"true"/);
  assert.match(preview, /PREVIEW_AI_ISOLATED_ENABLED\s*=\s*"false"/);
  assert.match(preview, /ACTIVE_AI_PROVIDERS\s*=\s*""/);
  assert.match(preview, /CLINICAL_AI_CLINICAL_SCOPE_APPROVED_PROVIDERS\s*=\s*""/);
  assert.match(preview, /CLINICAL_AI_MEDIA_SCOPE_APPROVED_PROVIDERS\s*=\s*""/);
  assert.match(preview, /CLINICAL_AI_ALLOW_SENSITIVE_MEDIA\s*=\s*"false"/);
  assert.doesNotMatch(preview, /(?:API_KEY|API_TOKEN|PASSWORD|SECRET)\s*=/i);
});

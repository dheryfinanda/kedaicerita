const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const ignore = fs.readFileSync(".assetsignore", "utf8");
const rules = new Set(ignore.split(/\r?\n/).map(line => line.trim()).filter(line => line && !line.startsWith("#")));

test("static assets exclude server-side, test, Android, and build-only source", () => {
  for (const rule of [
    ".git/", ".github/", ".wrangler/", "node_modules/", "worker.js", "wrangler.toml",
    "docs/", "tests/", "android/", "anthropic-adapter.js", "assistant-provider-adapters.js", "run-validation.mjs",
    "validation-output/", ".gitignore", ".assetsignore"
  ]) {
    assert.ok(rules.has(rule), "Missing public-asset exclusion: " + rule);
  }
});

test("static assets exclude local credentials, signing material, and non-browser modules", () => {
  for (const rule of [".env", ".env.*", "*.pem", "*.key", "*.p12", "*.pfx", "*.jks", "*.keystore", "local.properties", "*.iml", "*.gradle", "*.gradle.kts", "*.mjs"]) {
    assert.ok(rules.has(rule), "Missing sensitive/build-file exclusion: " + rule);
  }
});

test("public frontend bundle remains rooted at the intended Worker asset directory", () => {
  const wrangler = fs.readFileSync("wrangler.toml", "utf8");
  const html = fs.readFileSync("index.html", "utf8");
  assert.match(wrangler, /\[assets\][\s\S]*?directory = "\."/);
  for (const file of ["app.js", "instruments.js", "assistant-floating.js", "assistant-provider-adapters.js", "sw.js", "qrcodejs.js"]) {
    assert.ok(fs.existsSync(file), "Missing public frontend asset: " + file);
  }
  assert.match(html, /assistant-floating\.js\?v=20261222-hasil-terpadu-v1/);
});

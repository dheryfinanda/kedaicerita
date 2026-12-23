import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const worker = readFileSync(new URL("../worker.js", import.meta.url), "utf8");
const wrangler = readFileSync(new URL("../wrangler.toml", import.meta.url), "utf8");
const assetsIgnore = readFileSync(new URL("../.assetsignore", import.meta.url), "utf8")
  .split(/\r?\n/)
  .map(line => line.trim())
  .filter(line => line && !line.startsWith("#"));
const activeServiceWorker = readFileSync(new URL("../sw-v11.js", import.meta.url), "utf8");

test("Worker entrypoint and Wrangler configuration are excluded from public assets", () => {
  assert.match(wrangler, /^directory\s*=\s*"\."/m);
  assert.ok(assetsIgnore.includes("worker.js"));
  assert.ok(assetsIgnore.includes("wrangler.toml"));
});

test("every local module imported by worker.js is excluded from public static assets", () => {
  const imports = [...worker.matchAll(/^\s*import\s+(?:[^'"]+from\s+)?["']([^"']+)["']/gm)]
    .map(match => match[1])
    .filter(specifier => specifier.startsWith("./"))
    .map(specifier => specifier.slice(2));

  assert.ok(imports.length > 0, "expected worker.js to have local module imports");
  for (const modulePath of imports) {
    assert.ok(
      assetsIgnore.includes(modulePath),
      `Worker dependency "${modulePath}" is not excluded by .assetsignore`
    );
  }
});

test("PWA shell does not precache backend-only modules excluded from public assets", () => {
  for (const modulePath of ["clinical-assessment-schema.js", "clinical-assessment-scoring.js", "hiv-psychosocial-worker.js"]) {
    assert.ok(assetsIgnore.includes(modulePath), `Backend module "${modulePath}" must remain excluded from public assets`);
    assert.ok(!activeServiceWorker.includes("/" + modulePath), `PWA shell must not precache backend-only module "${modulePath}"`);
  }
  assert.match(activeServiceWorker, /CACHE_PREFIX = "asesmen-klinis-shell-v81-hasil-terpadu-v1-/);
});

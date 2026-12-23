import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("Wrangler preserves the preview Durable Object migration checkpoint without recreating retired classes", async () => {
  const config = await readFile(new URL("../wrangler.toml", import.meta.url), "utf8");
  const v1 = config.indexOf('tag = "v1"');
  const v2 = config.indexOf('tag = "v2"');
  assert.ok(v1 >= 0, "ClientAccessLock v1 migration must remain recorded");
  assert.ok(v2 > v1, "The preview's existing v2 migration checkpoint must remain recorded");
  assert.match(config.slice(v1, v2), /new_sqlite_classes = \["ClientAccessLock"\]/);
  assert.doesNotMatch(config.slice(v2), /new_sqlite_classes|new_classes|renamed_classes|deleted_classes/,
    "v2 must remain a no-op checkpoint; do not recreate or delete retired namespaces");
  assert.doesNotMatch(config, /name = "BILLING_LEDGER"/, "Retired BillingLedger must not be rebound at runtime");
});

test("drawing photo uploads in Worker previews use a separate empty R2 bucket", async () => {
  const config = await readFile(new URL("../wrangler.toml", import.meta.url), "utf8");
  const previewBindingStart = config.indexOf("[[previews.r2_buckets]]");
  assert.ok(previewBindingStart >= 0, "Worker preview must declare its own R2 binding");
  const nextSection = config.indexOf("\n[[", previewBindingStart + 2);
  const previewBinding = config.slice(previewBindingStart, nextSection > 0 ? nextSection : undefined);
  assert.match(previewBinding, /binding = "DRAWING_PHOTOS"/);
  assert.match(previewBinding, /bucket_name = "kedaicerita-sesi-menggambar-preview"/);
  assert.doesNotMatch(previewBinding, /bucket_name = "kedaicerita-sesi-menggambar"/,
    "Preview must never bind the production client-photo bucket");
});

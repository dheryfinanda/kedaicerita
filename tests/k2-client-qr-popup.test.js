import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const dashboard = readFileSync("hiv-psychosocial-dashboard.js", "utf8");
const worker = readFileSync("hiv-psychosocial-worker.js", "utf8");
const html = readFileSync("index.html", "utf8");
const sw = readFileSync("sw-v11.js", "utf8");

test("K2 link requires a deliberate double tap and opens a QR dialog", () => {
  assert.match(dashboard, /k2TapCount\s*===\s*1/);
  assert.match(dashboard, /k2TapCount=0;issue\("K2"\)/);
  assert.match(dashboard, /issue\("K2"\)/);
  assert.match(dashboard, /showK2QrModal\(clientId,link\.toString\(\)\)/);
  assert.match(dashboard, /backdrop\.id="hiv-k2-qr-modal"/);
});

test("K2 QR is generated locally and labels the selected client ID", () => {
  assert.match(html, /qrcodejs\.js\?v=20261211-k2-qr-v1/);
  assert.match(sw, /qrcodejs\.js\?v=20261211-k2-qr-v1/);
  assert.match(dashboard, /new window\.QRCode\(qrPanel/);
  assert.match(dashboard, /ID Klien/);
  assert.match(dashboard, /clientId,link\.toString\(\)/);
});

test("K2 QR uses the server-issued one-time secret link rather than embedding identity data", () => {
  assert.match(dashboard, /link\.searchParams\.set\("client",data\.clientId\)/);
  assert.match(dashboard, /link\.searchParams\.set\("code",data\.code\)/);
  assert.match(dashboard, /new URLSearchParams\(\{access:data\.accessToken\}\)/);
  assert.match(worker, /code=clinicalAssessmentOpaqueToken\(\),accessToken=clinicalAssessmentOpaqueToken\(\)/);
  assert.match(worker, /accessTokenHash=await sha256Hex\(accessToken\),codeHash=await sha256Hex\(code\)/);
  assert.match(worker, /clientId,instrument,assessmentId,accessTokenHash/);
});

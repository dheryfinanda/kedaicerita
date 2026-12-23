import test from "node:test";
import assert from "node:assert/strict";
import { createBillingApi } from "../billing-worker.js";

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });
}
async function readJson(request) {
  try { return { body: await request.json() }; } catch (_) { return { error: "invalid json" }; }
}
const validClientId = value => /^[A-Za-z0-9_-]{1,100}$/.test(value);
const sha256Hex = async () => "0".repeat(64);

test("Psychologist and psychiatrist sessions are denied by every protected Billing API", async () => {
  for (const role of ["psychologist", "psychiatrist"]) {
    const api = createBillingApi({
      jsonResponse, readJson, validClientId, sha256Hex,
      authenticateCounselor: async () => ({ role, user: "professional" })
    });
    const requests = [
      new Request("https://app.test/api/billing/invoices"),
      new Request("https://app.test/api/billing/invoices", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({}) }),
      new Request("https://app.test/api/billing/payments/manual", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({}) }),
      new Request("https://app.test/api/billing/payments/PAY-12345678/verify", { method: "POST" })
    ];
    const urls = requests.map(request => new URL(request.url));
    for (let i = 0; i < requests.length; i++) {
      const response = await api.handle(requests[i], urls[i], {});
      assert.equal(response.status, 403, role + " must be denied on " + urls[i].pathname);
    }
  }
});

test("Owner/Peer Counselor retains Billing access path", async () => {
  const api = createBillingApi({
    jsonResponse, readJson, validClientId, sha256Hex,
    authenticateCounselor: async () => ({ role: "counselor", user: "owner" })
  });
  const response = await api.handle(new Request("https://app.test/api/billing/invoices"), new URL("https://app.test/api/billing/invoices"), {});
  assert.equal(response.status, 503);
  const data = await response.json();
  assert.match(data.message, /CLIENT_ACCESS_LOCKS/);
});

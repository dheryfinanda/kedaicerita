import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createProfessionalAccountsApi, verifyProfessionalCredentials } from "../professional-accounts-worker.js";

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer), byte => byte.toString(16).padStart(2, "0")).join("");
}
async function sha256Hex(value) {
  return toHex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
}
function createKv() {
  const data = new Map();
  return {
    data,
    async get(key) { return data.has(key) ? data.get(key) : null; },
    async put(key, value) { data.set(key, String(value)); },
    async list({ prefix = "", limit = 1000 } = {}) {
      return { keys: [...data.keys()].filter(key => key.startsWith(prefix)).slice(0, limit).map(name => ({ name })) };
    }
  };
}
function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json" } });
}
async function readJson(request) {
  try { return { body: await request.json() }; } catch (_) { return { error: "invalid json" }; }
}
function makeRequest(path, method = "GET", body) {
  return new Request("https://app.test" + path, {
    method,
    headers: body === undefined ? {} : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body)
  });
}

test("Owner can create professional accounts; passwords are stored only as PBKDF2 hashes", async () => {
  const kv = createKv();
  const api = createProfessionalAccountsApi({
    jsonResponse, readJson, sha256Hex,
    authenticateCounselor: async () => ({ role: "counselor", user: "owner" })
  });
  const response = await api.handle(makeRequest("/api/admin/professionals", "POST", {
    username: "dr.ayu", name: "Dr. Ayu", email: "ayu@example.id",
    profession: "Psikolog Klinis", temporaryPassword: "Sementara123"
  }), new URL("https://app.test/api/admin/professionals"), { ASESMEN_KV: kv, COUNSELOR_USERNAME: "owner" });
  assert.equal(response.status, 201);
  const result = await response.json();
  assert.equal(result.account.username, "dr.ayu");
  const key = "professional-account:" + await sha256Hex("dr.ayu");
  const stored = JSON.parse(await kv.get(key));
  assert.notEqual(stored.passwordHash, "Sementara123");
  assert.equal(stored.role, "psychologist");
  assert.equal(stored.active, true);
  const verified = await verifyProfessionalCredentials({ ASESMEN_KV: kv }, "DR.AYU", "Sementara123");
  assert.equal(verified.role, "psychologist");
  assert.equal(verified.authVersion, 1);
  assert.equal(await verifyProfessionalCredentials({ ASESMEN_KV: kv }, "dr.ayu", "salah"), null);
});

test("Professional accounts cannot access account administration", async () => {
  const kv = createKv();
  const api = createProfessionalAccountsApi({
    jsonResponse, readJson, sha256Hex,
    authenticateCounselor: async () => ({ role: "psychiatrist", user: "dr.budi" })
  });
  const response = await api.handle(makeRequest("/api/admin/professionals"), new URL("https://app.test/api/admin/professionals"), { ASESMEN_KV: kv });
  assert.equal(response.status, 403);
});

test("Owner can deactivate accounts and reset passwords, revoking old credentials", async () => {
  const kv = createKv();
  const api = createProfessionalAccountsApi({
    jsonResponse, readJson, sha256Hex,
    authenticateCounselor: async () => ({ role: "counselor", user: "owner" })
  });
  const env = { ASESMEN_KV: kv, COUNSELOR_USERNAME: "owner" };
  const createResponse = await api.handle(makeRequest("/api/admin/professionals", "POST", {
    username: "dr.budi", name: "Dr. Budi", profession: "Psikiater",
    temporaryPassword: "PasswordAwal123"
  }), new URL("https://app.test/api/admin/professionals"), env);
  assert.equal(createResponse.status, 201);
  const old = await verifyProfessionalCredentials(env, "dr.budi", "PasswordAwal123");
  assert.equal(old.role, "psychiatrist");

  const resetResponse = await api.handle(makeRequest("/api/admin/professionals/dr.budi", "PATCH", {
    newPassword: "PasswordBaru456"
  }), new URL("https://app.test/api/admin/professionals/dr.budi"), env);
  assert.equal(resetResponse.status, 200);
  const updated = await verifyProfessionalCredentials(env, "dr.budi", "PasswordBaru456");
  assert.equal(updated.authVersion, 2);
  assert.equal(await verifyProfessionalCredentials(env, "dr.budi", "PasswordAwal123"), null);

  const disableResponse = await api.handle(makeRequest("/api/admin/professionals/dr.budi", "PATCH", {
    active: false
  }), new URL("https://app.test/api/admin/professionals/dr.budi"), env);
  assert.equal(disableResponse.status, 200);
  assert.equal(await verifyProfessionalCredentials(env, "dr.budi", "PasswordBaru456"), null);
});

test("Account creation rejects weak passwords and owner username collisions", async () => {
  const kv = createKv();
  const api = createProfessionalAccountsApi({
    jsonResponse, readJson, sha256Hex,
    authenticateCounselor: async () => ({ role: "counselor", user: "owner" })
  });
  const env = { ASESMEN_KV: kv, COUNSELOR_USERNAME: "owner" };
  const weak = await api.handle(makeRequest("/api/admin/professionals", "POST", {
    username: "dr.ayu", name: "Dr. Ayu", profession: "Psikolog Klinis", temporaryPassword: "short"
  }), new URL("https://app.test/api/admin/professionals"), env);
  assert.equal(weak.status, 400);
  const collision = await api.handle(makeRequest("/api/admin/professionals", "POST", {
    username: "owner", name: "Owner", profession: "Psikiater", temporaryPassword: "SecurePass123"
  }), new URL("https://app.test/api/admin/professionals"), env);
  assert.equal(collision.status, 409);
});

const workerSource = fs.readFileSync("worker.js", "utf8");

test("professional collaborator login stays fail-closed until client-scoped RBAC is ready", () => {
  assert.match(workerSource, /const PROFESSIONAL_CLIENT_SCOPED_RBAC_ENABLED = false;/);
  const loginStart = workerSource.indexOf("async function handleLogin(request, env)");
  const loginEnd = workerSource.indexOf("async function handleLogout", loginStart);
  const login = workerSource.slice(loginStart, loginEnd);
  assert.match(login, /professional && !PROFESSIONAL_CLIENT_SCOPED_RBAC_ENABLED/);
  assert.match(login, /PROFESSIONAL_ACCESS_NOT_READY/);
  assert.ok(login.includes("}, 403)"));
});

test("existing professional bearer and cookie sessions are rejected while scoped RBAC is disabled", () => {
  const authStart = workerSource.indexOf("async function authenticateCounselor(request, env)");
  const authEnd = workerSource.indexOf("async function getReportEditLock", authStart);
  const auth = workerSource.slice(authStart, authEnd);
  assert.ok(auth.includes('actor.role !== "counselor" && !PROFESSIONAL_CLIENT_SCOPED_RBAC_ENABLED'));
  assert.ok(auth.includes('if (actor.role === "counselor") return actor'));
});

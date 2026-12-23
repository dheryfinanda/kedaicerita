const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const worker = fs.readFileSync("worker.js", "utf8");

function extractFunction(name) {
  const start = worker.indexOf("async function " + name + "(");
  assert.notEqual(start, -1, "missing function " + name);
  const end = worker.indexOf("\n}", start);
  assert.notEqual(end, -1, "unterminated function " + name);
  return worker.slice(start, end + 2);
}

function createAuditNamespace() {
  const stores = new Map();
  let queue = Promise.resolve();
  return {
    idFromName: (name) => name,
    get: (id) => ({
      fetch: async (_url, init) => {
        const body = JSON.parse(init.body);
        let release;
        const previous = queue;
        queue = new Promise((resolve) => { release = resolve; });
        await previous;
        try {
          const store = stores.get(id) || new Map();
          stores.set(id, store);
          if (body.type === "audit_migrate_batch") {
            let meta = store.get("audit-meta");
            if (!meta) {
              meta = { nextSequence: 1, migration: { totalEntries: body.totalEntries, nextOffset: 0 } };
              store.set("audit-meta", meta);
            }
            const endOffset = body.offset + body.seedEntries.length;
            if (!meta.migration) {
              if (meta.nextSequence < body.totalEntries + 1) return new Response(JSON.stringify({ ok: false }), { status: 503 });
              for (let i = 0; i < body.seedEntries.length; i += 1) {
                if (JSON.stringify(store.get("audit-event:" + String(body.offset + i + 1).padStart(16, "0"))) !== JSON.stringify(body.seedEntries[i])) {
                  return new Response(JSON.stringify({ ok: false }), { status: 503 });
                }
              }
              return new Response(JSON.stringify({ ok: true, alreadyApplied: true, complete: true }), { status: 200 });
            }
            if (meta.migration.totalEntries !== body.totalEntries) {
              return new Response(JSON.stringify({ ok: false, reason: "migration_state_invalid" }), { status: 503 });
            }
            if (body.offset < meta.migration.nextOffset) {
              if (endOffset > meta.migration.nextOffset) return new Response(JSON.stringify({ ok: false }), { status: 503 });
              for (let i = 0; i < body.seedEntries.length; i += 1) {
                if (JSON.stringify(store.get("audit-event:" + String(body.offset + i + 1).padStart(16, "0"))) !== JSON.stringify(body.seedEntries[i])) {
                  return new Response(JSON.stringify({ ok: false }), { status: 503 });
                }
              }
              return new Response(JSON.stringify({ ok: true, alreadyApplied: true }), { status: 200 });
            }
            if (body.offset !== meta.migration.nextOffset) return new Response(JSON.stringify({ ok: false }), { status: 503 });
            body.seedEntries.forEach((entry, i) => store.set("audit-event:" + String(body.offset + i + 1).padStart(16, "0"), entry));
            meta.migration.nextOffset = endOffset;
            if (endOffset === body.totalEntries) {
              delete meta.migration;
              meta.nextSequence = body.totalEntries + 1;
            }
            store.set("audit-meta", meta);
            return new Response(JSON.stringify({ ok: true, complete: !meta.migration }), { status: 200 });
          }
          if (!store.has("audit-meta")) store.set("audit-meta", { nextSequence: 1 });
          if (store.get("audit-meta").migration) return new Response(JSON.stringify({ ok: false }), { status: 503 });
          if (body.type === "audit_append") {
            const meta = store.get("audit-meta");
            const sequence = meta.nextSequence;
            store.set("audit-event:" + String(sequence).padStart(16, "0"), body.event);
            meta.nextSequence += 1;
            store.set("audit-meta", meta);
            return new Response(JSON.stringify({ ok: true, sequence }), { status: 200 });
          }
          if (body.type === "audit_list") {
            const totalEntries = store.get("audit-meta").nextSequence - 1;
            const beforeSequence = body.beforeSequence == null ? totalEntries + 1 : body.beforeSequence;
            let sequence = Math.min(totalEntries, beforeSequence - 1);
            const entries = [];
            while (sequence >= 1 && entries.length < (body.limit || 100)) {
              const event = store.get("audit-event:" + String(sequence).padStart(16, "0"));
              if (!event) return new Response(JSON.stringify({ ok: false, reason: "missing_event" }), { status: 503 });
              entries.push(Object.assign({}, event, { sequence }));
              sequence -= 1;
            }
            const firstSequence = entries.length ? entries[entries.length - 1].sequence : null;
            const lastSequence = entries.length ? entries[0].sequence : null;
            const hasMore = sequence >= 1;
            return new Response(JSON.stringify({
              ok: true, entries, firstSequence, lastSequence, totalEntries,
              hasMore, nextCursor: hasMore ? firstSequence : null
            }), { status: 200 });
          }
          return new Response(JSON.stringify({ ok: false }), { status: 400 });
        } finally {
          release();
        }
      }
    })
  };
}

function runtime(authenticateCounselor = async () => ({ user: "reviewer-1", role: "counselor" })) {
  const sandbox = {
    jsonResponse: (body, status = 200) => ({ body, status }),
    authenticateCounselor,
    validClientId: (value) => /^CLI-[A-Z0-9-]{3,80}$/.test(value || "")
  };
  vm.runInNewContext(
    extractFunction("callClinicalAuditLock") + "\n" +
    extractFunction("readLegacyClinicalAuditSeed") + "\n" +
    extractFunction("migrateLegacyClinicalAuditSeed") + "\n" +
    extractFunction("appendClinicalAudit") + "\n" +
    extractFunction("handleGetClinicalAudit"),
    sandbox
  );
  return sandbox;
}

function makeEnv(api, getLegacy = async () => null) {
  return {
    ASESMEN_KV: { get: getLegacy, delete: async () => {}, put: async () => {} },
    CLIENT_ACCESS_LOCKS: createAuditNamespace()
  };
}

test("audit append migrates existing entries and preserves newest-first order", async () => {
  const api = runtime();
  const namespace = createAuditNamespace();
  const existing = [{ at: "2026-12-08T00:00:00.000Z", actor: "reviewer", action: "previous", fields: [] }];
  let legacyValue = JSON.stringify(existing);
  const env = { ASESMEN_KV: { get: async () => legacyValue, delete: async () => { legacyValue = null; }, put: async () => {} }, CLIENT_ACCESS_LOCKS: namespace };
  await api.appendClinicalAudit(env, "CLI-TEST-001", { user: "reviewer-2" }, "new_action", ["sesi1"]);
  const url = new URL("https://example.test/api/clinical-audit?clientId=CLI-TEST-001");
  const result = await api.handleGetClinicalAudit(new Request(url), url, env);
  assert.equal(result.status, 200);
  assert.equal(result.body.integrity.status, "legacy_unverified");
  assert.equal(result.body.integrity.signingEnabled, false);
  assert.equal(result.body.integrity.verificationComplete, false);
  assert.equal(result.body.entries.length, 2);
  assert.equal(result.body.entries[0].action, "new_action");
  assert.equal(result.body.entries[1].action, "previous");
});

test("legacy audit migration imports every entry across batches and deletes KV only after completion", async () => {
  const api = runtime();
  const legacy = Array.from({ length: 237 }, (_, index) => ({
    at: "2026-12-08T00:" + String(Math.floor(index / 60)).padStart(2, "0") + ":" + String(index % 60).padStart(2, "0") + ".000Z",
    actor: "synthetic-reviewer",
    action: "legacy_" + index,
    fields: ["synthetic"]
  })).reverse();
  let kvValue = JSON.stringify(legacy);
  let deletes = 0;
  const env = {
    ASESMEN_KV: {
      get: async () => kvValue,
      delete: async () => { deletes += 1; kvValue = null; }
    },
    CLIENT_ACCESS_LOCKS: createAuditNamespace()
  };
  const url = new URL("https://example.test/api/clinical-audit?clientId=CLI-TEST-237&limit=100");
  const result = await api.handleGetClinicalAudit(new Request(url), url, env);
  assert.equal(result.status, 200);
  assert.equal(result.body.pagination.totalEntries, 237);
  assert.equal(result.body.entries.length, 100);
  assert.equal(result.body.entries[0].action, "legacy_236");
  assert.equal(result.body.entries[99].action, "legacy_137");
  assert.equal(deletes, 1);
  assert.equal(kvValue, null);
});

test("legacy audit migration safely retries after final commit response loss", async () => {
  const api = runtime();
  const legacy = Array.from({ length: 150 }, (_, index) => ({
    at: "2026-12-08T00:00:00.000Z", actor: "synthetic-reviewer", action: "retry_" + index, fields: []
  })).reverse();
  const original = JSON.stringify(legacy);
  let deletes = 0;
  let failFinalResponse = true;
  const namespace = createAuditNamespace();
  const flakyNamespace = {
    idFromName: namespace.idFromName,
    get: (id) => {
      const stub = namespace.get(id);
      return { fetch: async (url, init) => {
        const body = JSON.parse(init.body);
        const response = await stub.fetch(url, init);
        if (body.type === "audit_migrate_batch" && body.offset === 100 && failFinalResponse) {
          failFinalResponse = false;
          return new Response(JSON.stringify({ ok: false }), { status: 503 });
        }
        return response;
      }};
    }
  };
  const env = {
    ASESMEN_KV: { get: async () => original, delete: async () => { deletes += 1; } },
    CLIENT_ACCESS_LOCKS: flakyNamespace
  };
  const url = new URL("https://example.test/api/clinical-audit?clientId=CLI-TEST-150&limit=100");
  const interrupted = await api.handleGetClinicalAudit(new Request(url), url, env);
  assert.equal(interrupted.status, 503);
  assert.equal(deletes, 0);
  const recovered = await api.handleGetClinicalAudit(new Request(url), url, env);
  assert.equal(recovered.status, 200);
  assert.equal(recovered.body.pagination.totalEntries, 150);
  assert.equal(recovered.body.entries[0].action, "retry_149");
  assert.equal(recovered.body.entries[99].action, "retry_50");
  assert.equal(deletes, 1);
});

test("legacy audit migration retains KV when a later batch fails", async () => {
  const api = runtime();
  const legacy = Array.from({ length: 205 }, (_, index) => ({
    at: "2026-12-08T00:00:00.000Z", actor: "synthetic-reviewer", action: "legacy_" + index, fields: []
  })).reverse();
  const original = JSON.stringify(legacy);
  let deletes = 0;
  let calls = 0;
  const namespace = createAuditNamespace();
  const failingNamespace = {
    idFromName: namespace.idFromName,
    get: (id) => {
      const stub = namespace.get(id);
      return { fetch: async (url, init) => {
        calls += 1;
        if (calls === 2) return new Response(JSON.stringify({ ok: false }), { status: 503 });
        return stub.fetch(url, init);
      }};
    }
  };
  const env = {
    ASESMEN_KV: { get: async () => original, delete: async () => { deletes += 1; } },
    CLIENT_ACCESS_LOCKS: failingNamespace
  };
  const url = new URL("https://example.test/api/clinical-audit?clientId=CLI-TEST-205");
  const result = await api.handleGetClinicalAudit(new Request(url), url, env);
  assert.equal(result.status, 503);
  assert.equal(deletes, 0);
});

test("audit append fails closed and never overwrites malformed audit JSON", async () => {
  let writes = 0;
  const env = { ASESMEN_KV: { get: async () => "{malformed-json", put: async () => { writes += 1; } }, CLIENT_ACCESS_LOCKS: createAuditNamespace() };
  await assert.rejects(runtime().appendClinicalAudit(env, "CLI-TEST-002", { user: "reviewer" }, "new_action", []),
    (error) => error && error.name === "SyntaxError");
  assert.equal(writes, 0);
});

test("audit append rejects a non-array legacy record without replacing it", async () => {
  let writes = 0;
  const env = { ASESMEN_KV: { get: async () => JSON.stringify({ action: "not-an-array" }), put: async () => { writes += 1; } }, CLIENT_ACCESS_LOCKS: createAuditNamespace() };
  await assert.rejects(runtime().appendClinicalAudit(env, "CLI-TEST-003", { user: "reviewer" }, "new_action", []),
    /CLINICAL_AUDIT_STORE_INVALID/);
  assert.equal(writes, 0);
});

test("audit read returns 503 instead of a misleading empty history on corruption", async () => {
  const api = runtime();
  const env = { ASESMEN_KV: { get: async () => "{malformed-json", delete: async () => {} }, CLIENT_ACCESS_LOCKS: createAuditNamespace() };
  const url = new URL("https://example.test/api/clinical-audit?clientId=CLI-TEST-004");
  const result = await api.handleGetClinicalAudit(new Request(url), url, env);
  assert.equal(result.status, 503);
  assert.equal(result.body.code, "CLINICAL_AUDIT_STORE_UNAVAILABLE");
});

test("audit read returns empty history only when no legacy record exists", async () => {
  const api = runtime();
  const env = { ASESMEN_KV: { get: async () => null, delete: async () => {} }, CLIENT_ACCESS_LOCKS: createAuditNamespace() };
  const url = new URL("https://example.test/api/clinical-audit?clientId=CLI-TEST-005");
  const result = await api.handleGetClinicalAudit(new Request(url), url, env);
  assert.equal(result.status, 200);
  assert.equal(result.body.integrity.status, "legacy_unverified");
  assert.equal(result.body.integrity.verificationComplete, false);
  assert.equal(result.body.entries.length, 0);
});

test("audit history retains events beyond the former 100-entry cap", async () => {
  const api = runtime();
  const env = { ASESMEN_KV: { get: async () => null, delete: async () => {} }, CLIENT_ACCESS_LOCKS: createAuditNamespace() };
  for (let i = 0; i < 105; i += 1) await api.appendClinicalAudit(env, "CLI-TEST-006", { user: "reviewer" }, "event_" + i, []);
  const url = new URL("https://example.test/api/clinical-audit?clientId=CLI-TEST-006");
  const result = await api.handleGetClinicalAudit(new Request(url), url, env);
  assert.equal(result.body.entries.length, 100);
  assert.equal(result.body.entries[0].action, "event_104");
  assert.equal(result.body.entries[99].action, "event_5");
});

test("concurrent audit appends retain every event with unique sequence slots", async () => {
  const api = runtime();
  const env = { ASESMEN_KV: { get: async () => null, delete: async () => {} }, CLIENT_ACCESS_LOCKS: createAuditNamespace() };
  await Promise.all(Array.from({ length: 25 }, (_, i) =>
    api.appendClinicalAudit(env, "CLI-TEST-007", { user: "reviewer" }, "parallel_" + i, [])
  ));
  const url = new URL("https://example.test/api/clinical-audit?clientId=CLI-TEST-007");
  const result = await api.handleGetClinicalAudit(new Request(url), url, env);
  assert.equal(result.body.entries.length, 25);
  assert.equal(new Set(result.body.entries.map((entry) => entry.action)).size, 25);
});


test("audit read fails closed when the Durable Object is unavailable", async () => {
  const api = runtime();
  const env = {
    ASESMEN_KV: { get: async () => null, delete: async () => {} },
    CLIENT_ACCESS_LOCKS: {
      idFromName: (name) => name,
      get: () => ({ fetch: async () => new Response(JSON.stringify({ ok: false }), { status: 503 }) })
    }
  };
  const url = new URL("https://example.test/api/clinical-audit?clientId=CLI-TEST-008");
  const result = await api.handleGetClinicalAudit(new Request(url), url, env);
  assert.equal(result.status, 503);
  assert.equal(result.body.code, "CLINICAL_AUDIT_STORE_UNAVAILABLE");
  assert.match(result.body.message, /tidak ditampilkan sebagai riwayat kosong/i);
});

test("audit read rejects unauthenticated requests before accessing storage", async () => {
  const api = runtime(async () => null);
  let storageReads = 0;
  const env = {
    ASESMEN_KV: { get: async () => { storageReads += 1; return null; }, delete: async () => {} },
    CLIENT_ACCESS_LOCKS: {
      idFromName: (name) => name,
      get: () => ({ fetch: async () => { storageReads += 1; return new Response(JSON.stringify({ ok: true, entries: [] })); } })
    }
  };
  const url = new URL("https://example.test/api/clinical-audit?clientId=CLI-TEST-009");
  const result = await api.handleGetClinicalAudit(new Request(url), url, env);
  assert.equal(result.status, 401);
  assert.equal(storageReads, 0);
});


test("audit API paginates the complete history with stable exclusive sequence cursors", async () => {
  const api = runtime();
  const env = { ASESMEN_KV: { get: async () => null, delete: async () => {} }, CLIENT_ACCESS_LOCKS: createAuditNamespace() };
  for (let i = 0; i < 205; i += 1) {
    await api.appendClinicalAudit(env, "CLI-PAGE-001", { user: "reviewer" }, "page_event_" + i, []);
  }
  const firstUrl = new URL("https://example.test/api/clinical-audit?clientId=CLI-PAGE-001&limit=80");
  const first = await api.handleGetClinicalAudit(new Request(firstUrl), firstUrl, env);
  assert.equal(first.status, 200);
  assert.equal(first.body.entries.length, 80);
  assert.equal(first.body.entries[0].sequence, 205);
  assert.equal(first.body.entries[79].sequence, 126);
  assert.equal(first.body.pagination.hasMore, true);
  assert.equal(first.body.pagination.nextCursor, 126);
  const secondUrl = new URL(firstUrl);
  secondUrl.searchParams.set("beforeSequence", String(first.body.pagination.nextCursor));
  const second = await api.handleGetClinicalAudit(new Request(secondUrl), secondUrl, env);
  assert.equal(second.body.entries[0].sequence, 125);
  assert.equal(second.body.entries[79].sequence, 46);
  const thirdUrl = new URL(firstUrl);
  thirdUrl.searchParams.set("beforeSequence", String(second.body.pagination.nextCursor));
  const third = await api.handleGetClinicalAudit(new Request(thirdUrl), thirdUrl, env);
  assert.equal(third.body.entries.length, 45);
  assert.equal(third.body.entries[0].sequence, 45);
  assert.equal(third.body.entries[44].sequence, 1);
  assert.equal(third.body.pagination.hasMore, false);
  assert.equal(third.body.pagination.nextCursor, null);
  assert.equal(first.body.pagination.totalEntries, 205);
});

test("audit API rejects malformed pagination cursors and out-of-range limits", async () => {
  const api = runtime();
  const env = makeEnv();
  for (const query of ["beforeSequence=0", "beforeSequence=-1", "beforeSequence=1.5", "beforeSequence=abc", "limit=0", "limit=101"]) {
    const url = new URL("https://example.test/api/clinical-audit?clientId=CLI-PAGE-002&" + query);
    const result = await api.handleGetClinicalAudit(new Request(url), url, env);
    assert.equal(result.status, 400, query);
  }
});

function loadClientAccessLock() {
  const start = worker.indexOf("export class ClientAccessLock {");
  const end = worker.indexOf("\n}\n\n\nfunction clientSummaryCleanText", start);
  assert.notEqual(start, -1, "missing ClientAccessLock");
  assert.notEqual(end, -1, "unterminated ClientAccessLock");
  const source = worker.slice(start, end + 2).replace("export class ClientAccessLock", "class ClientAccessLock");
  const sandbox = { Response, Date, Number, String, Array, JSON };
  vm.runInNewContext(source + "\nthis.ClientAccessLock = ClientAccessLock;", sandbox);
  return sandbox.ClientAccessLock;
}

function createDurableStorage(initialEntries = []) {
  const values = new Map(initialEntries);
  return {
    values,
    transaction: async (callback) => callback({
      get: async (key) => values.get(key),
      put: async (key, value) => { values.set(key, value); },
      delete: async (key) => { values.delete(key); },
      list: async ({ prefix = "", reverse = false, limit = Infinity } = {}) => {
        let entries = Array.from(values.entries()).filter(([key]) => key.startsWith(prefix)).sort(([a], [b]) => a.localeCompare(b));
        if (reverse) entries.reverse();
        return new Map(entries.slice(0, limit));
      }
    })
  };
}

test("Durable Object refuses to restart audit sequence when metadata is missing", async () => {
  const storage = createDurableStorage([
    ["audit-event:0000000000000001", { at: "2026-12-09T00:00:00.000Z", actor: "reviewer", action: "preserve_me", fields: [] }]
  ]);
  const DurableObject = loadClientAccessLock();
  const instance = new DurableObject({ storage }, {});
  const response = await instance.fetch(new Request("https://do.test", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ type: "audit_append", seedEntries: [], event: { at: "2026-12-10T00:00:00.000Z", actor: "reviewer", action: "new_event", fields: [] } })
  }));
  const result = await response.json();
  assert.equal(result.ok, false);
  assert.equal(result.reason, "metadata_missing");
  assert.equal(storage.values.get("audit-event:0000000000000001").action, "preserve_me");
  assert.equal(storage.values.has("audit-meta"), false);
});

test("Durable Object refuses audit reads and writes when sequence metadata is malformed", async () => {
  const storage = createDurableStorage([
    ["audit-meta", { nextSequence: "not-a-sequence" }],
    ["audit-event:0000000000000001", { at: "2026-12-09T00:00:00.000Z", actor: "reviewer", action: "preserve_me", fields: [] }]
  ]);
  const DurableObject = loadClientAccessLock();
  const instance = new DurableObject({ storage }, {});
  for (const type of ["audit_list", "audit_append"]) {
    const response = await instance.fetch(new Request("https://do.test", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, seedEntries: [], event: { at: "2026-12-10T00:00:00.000Z", actor: "reviewer", action: "new_event", fields: [] } })
    }));
    const result = await response.json();
    assert.equal(result.ok, false);
    assert.equal(result.reason, "invalid_metadata");
  }
  assert.equal(storage.values.get("audit-event:0000000000000001").action, "preserve_me");
});

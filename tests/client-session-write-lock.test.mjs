import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const worker = fs.readFileSync("worker.js", "utf8");
const journal = fs.readFileSync("client-journaling-v20261210.js", "utf8");
const begin = worker.indexOf('if (body.type === "client_session_draft_begin")');
const end = worker.indexOf('if (body.type === "client_session_draft_end")', begin);
assert.ok(begin >= 0 && end > begin, "draft writer lock operation must exist");
const draftBegin = worker.slice(begin, end);

test("questionnaire snapshot writes admit one leased writer with a monotonic fence", () => {
  assert.match(draftBegin, /if \(\(Number\(state\.activeWriters\) \|\| 0\) > 0\) return \{ ok:false, reason:"writer_in_progress"/);
  assert.match(draftBegin, /state\.writerFence = Math\.max\(0, Number\(state\.writerFence\) \|\| 0\) \+ 1;/);
  assert.match(draftBegin, /state\.writerExpiresAt = now \+ 60000;/);
  assert.match(draftBegin, /writerFence:state\.writerFence/);
  assert.doesNotMatch(draftBegin, /Math\.min\(100, Math\.max\(0, Number\(state\.activeWriters\) \|\| 0\) \+ 1\)/);
});

test("concurrent draft conflict preserves local answers and asks client to retry", () => {
  const saveHandler = worker.slice(worker.indexOf("const usesClientSessionWriteLock"), worker.indexOf("const CLINICAL_DOCUMENTATION_FIELDS"));
  assert.match(saveHandler, /!lock \|\| !lock\.ok/);
  assert.match(saveHandler, /Jawaban lokal tetap aman; tunggu sebentar lalu kirim ulang/);
});


test("an abandoned draft lease can be reclaimed and an old writer cannot release its replacement", async () => {
  const operationStart = worker.indexOf('const state = await txn.get(key) || { activeWriters:0, writerFence:0, writerExpiresAt:0');
  const operationEnd = worker.indexOf('if (body.type === "client_session_finalize_begin")', operationStart);
  assert.ok(operationStart >= 0 && operationEnd > operationStart);
  const operation = worker.slice(operationStart, operationEnd);
  const sandbox = { Map, Number, Math, Date, structuredClone };
  const wrapped = `async function run(body, seed) {
    const key = "client-session-write:sesi4";
    const store = new Map([[key, seed]]);
    const txn = { get: async k => store.get(k), put: async (k,v) => store.set(k, structuredClone(v)) };
    const result = await (async () => { ${operation} })();
    return { result, state: store.get(key) };
  }
  globalThis.run = run;`;
  const vm = await import("node:vm");
  vm.runInNewContext(wrapped, sandbox);
  const now = 100000;
  const stale = await sandbox.run({type:"client_session_draft_begin",sessionKey:"sesi4",now}, {
    activeWriters:1, writerFence:4, writerExpiresAt:now-1, finalizing:false, completed:false, finalizingUntil:0, finalizationHash:"", activeFinalizers:0
  });
  assert.equal(stale.state.activeWriters, 1);
  assert.equal(stale.state.writerFence, 5);
  assert.equal(stale.state.writerExpiresAt, now + 60000);
  const oldRelease = await sandbox.run({type:"client_session_draft_end",sessionKey:"sesi4",writerFence:4,now:now+1}, stale.state);
  assert.equal(oldRelease.result?.reason, "writer_lease_lost");
  assert.equal(oldRelease.state.activeWriters, 1);
  assert.equal(oldRelease.state.writerFence, 5);
});

test("draft commit requires the current, unexpired writer fence", () => {
  const saveStart = worker.indexOf('if (body.type === "client_record_session_progress_save")');
  const saveEnd = worker.indexOf('if (body.type === "client_record_identity_backfill")', saveStart);
  const save = worker.slice(saveStart, saveEnd);
  assert.match(save, /body\.sessionWriteFence !== state\.writerFence/);
  assert.match(save, /now > state\.writerExpiresAt/);
  assert.match(worker, /writerFence:sessionWriteFence/);
});

test("share-token reissue replaces the active token and removes the old device claim", async () => {
  const issueStart = worker.indexOf('if (body.type === "revoke")');
  const issueEnd = worker.indexOf('if (body.type === "extend_expiry")', issueStart);
  assert.ok(issueStart >= 0 && issueEnd > issueStart);
  const accessOperations = worker.slice(issueStart, issueEnd);
  const sandbox = { Map, Number, String, Date, Math };
  const wrapped = `async function run(body, seed) {
    const store = new Map(Object.entries(seed));
    const txn = { get: async key => store.get(key), put: async (key,value) => store.set(key,value), delete: async key => store.delete(key) };
    const QUESTIONNAIRE_SESSION_KEYS = ["sesi1","sesi2","sesi3","sesi4"];
    const result = await (async () => { ${accessOperations} return null; })();
    return {result,store};
  }
  globalThis.run = run;`;
  const vm = await import("node:vm");
  vm.runInNewContext(wrapped, sandbox);
  const seed = {active:{tokenHash:"old-token",expiresAt:200000},claim:{tokenHash:"old-token",deviceHash:"old-device"}};
  const rotated = await sandbox.run({type:"issue",tokenHash:"new-token",expiresAt:300000}, seed);
  assert.equal(rotated.result.ok, true);
  assert.equal(rotated.store.get("active").tokenHash, "new-token");
  assert.equal(rotated.store.has("claim"), false);
});

test("client deletion revocation removes the active token, device claim, and session writer locks", async () => {
  const revokeStart = worker.indexOf('if (body.type === "revoke")');
  const revokeEnd = worker.indexOf('if (body.type === "issue")', revokeStart);
  assert.ok(revokeStart >= 0 && revokeEnd > revokeStart);
  const revokeOperation = worker.slice(revokeStart, revokeEnd);
  const sandbox = { Map, Number, String, Date, Math };
  const wrapped = `async function run(body, seed) {
    const store = new Map(Object.entries(seed));
    const txn = { get: async key => store.get(key), put: async (key,value) => store.set(key,value), delete: async key => store.delete(key) };
    const QUESTIONNAIRE_SESSION_KEYS = ["sesi1","sesi2","sesi3","sesi4"];
    const result = await (async () => { ${revokeOperation} return null; })();
    return {result,store};
  }
  globalThis.run = run;`;
  const vm = await import("node:vm");
  vm.runInNewContext(wrapped, sandbox);
  const revoked = await sandbox.run({type:"revoke"},{
    active:{tokenHash:"old-token",expiresAt:200000},claim:{tokenHash:"old-token",deviceHash:"old-device"},
    "client-session-write:sesi4":{activeWriters:1}
  });
  assert.equal(revoked.result.revoked, true);
  assert.equal(revoked.store.has("active"), false);
  assert.equal(revoked.store.has("claim"), false);
  assert.equal(revoked.store.has("client-session-write:sesi4"), false);
});


test("questionnaire and Jurnaling share the same client access token, so rotation is not exposed as a journal-independent revoke", () => {
  assert.match(worker, /async function handleCreateClientShare\(request, env\)/);
  assert.match(worker, /type: "issue", tokenHash, expiresAt/);
  assert.match(journal, /api\("\/api\/client-share"/);
  assert.match(journal, /api\("\/api\/client-access\/claim"/);
});


test("every draft-save exit path releases only its own writer fence", () => {
  const start = worker.indexOf("async function handleSaveClientProgress(");
  const end = worker.indexOf("async function ", start + 30);
  const handler = worker.slice(start, end);
  const releases = [...handler.matchAll(/type:\s*"client_session_draft_end"[^}]*}/g)].map(match => match[0]);
  assert.equal(releases.length, 3);
  assert.ok(releases.every(release => /writerFence:\s*sessionWriteFence/.test(release)));
});

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const worker = fs.readFileSync("worker.js", "utf8");
function between(startMarker, endMarker) {
  const start = worker.indexOf(startMarker);
  assert.notEqual(start, -1, "Missing " + startMarker);
  const end = worker.indexOf(endMarker, start);
  assert.notEqual(end, -1, "Missing " + endMarker);
  return worker.slice(start, end);
}

const telehealthSource = between(
  "async function handleListTelehealthSessions(request, env) {",
  "\nasync function readTelehealthAccess"
);
const personalitySource = between(
  "async function handleGetPersonalitySubmissions(request,url,env) {",
  "\nasync function handleAllowSession"
);

function createHarness(records, options = {}) {
  const values = new Map(Object.entries(records).map(([key, value]) => [key, JSON.stringify(value)]));
  const kv = {
    get: async key => values.has(key) ? values.get(key) : null,
    list: async ({ prefix, limit, cursor }) => {
      const keys = [...values.keys()].filter(key => key.startsWith(prefix)).sort();
      const offset = cursor ? Number(cursor) : 0;
      const page = keys.slice(offset, offset + Math.min(limit || 1000, options.pageSize || 2));
      const next = offset + page.length;
      return {
        keys: page.map(name => ({ name })),
        list_complete: options.stall ? false : next >= keys.length,
        cursor: options.stall ? "stuck" : String(next)
      };
    }
  };
  const sandbox = {
    TELEHEALTH_PREFIX: "telehealth-session:",
    authenticateCounselor: async () => ({ user: "synthetic-counselor" }),
    authorizeClientRequest: async () => "counselor",
    validClientId: value => /^[A-Za-z0-9_-]{1,100}$/.test(String(value || "")),
    appendClinicalAudit: async () => {},
    jsonResponse: (body, status = 200) => ({ body, status })
  };
  vm.runInNewContext(
    telehealthSource + "\n" + personalitySource +
    "\nglobalThis.__telehealth = handleListTelehealthSessions;" +
    "\nglobalThis.__personality = handleGetPersonalitySubmissions;",
    sandbox
  );
  return { sandbox, env: { ASESMEN_KV: kv } };
}

test("telehealth listing reads every KV page before returning the newest 50", async () => {
  const records = {};
  for (let i = 0; i < 7; i++) records["telehealth-session:" + String(i).padStart(2, "0")] = {
    sessionId: "synthetic-session-" + i,
    clientId: "SYNTHETIC-CLIENT",
    createdBy: "synthetic-counselor",
    scheduledDate: "2026-12-19",
    scheduledTime: "10:00",
    durationMinutes: 30,
    status: "active",
    expiresAt: 1000 + i
  };
  const { sandbox, env } = createHarness(records, { pageSize: 2 });
  const result = await sandbox.__telehealth({ headers: new Headers() }, env);
  assert.equal(result.status, 200);
  assert.equal(result.body.sessions.length, 7);
  assert.equal(result.body.sessions[0].sessionId, "synthetic-session-6");
});

test("telehealth listing fails closed when the KV cursor stalls", async () => {
  const records = {
    "telehealth-session:one": { sessionId: "one", createdBy: "synthetic-counselor" },
    "telehealth-session:two": { sessionId: "two", createdBy: "synthetic-counselor" },
    "telehealth-session:three": { sessionId: "three", createdBy: "synthetic-counselor" }
  };
  const { sandbox, env } = createHarness(records, { pageSize: 1, stall: true });
  const result = await sandbox.__telehealth({ headers: new Headers() }, env);
  assert.equal(result.status, 503);
  assert.equal(result.body.ok, false);
});

test("personality results read all KV pages and preserve the newest-50 limit", async () => {
  const records = {};
  for (let i = 0; i < 7; i++) records["personality-submission:SYNTHETIC-CLIENT:mbti40:" + i] = {
    clientId: "SYNTHETIC-CLIENT",
    instrumentId: "mbti40",
    completedAt: new Date(1000 + i * 1000).toISOString(),
    result: { code: "ESTJ" }
  };
  const { sandbox, env } = createHarness(records, { pageSize: 2 });
  const url = new URL("https://example.test/api/personality-submission?clientId=SYNTHETIC-CLIENT&instrumentId=mbti40");
  const result = await sandbox.__personality({ headers: new Headers() }, url, env);
  assert.equal(result.status, 200);
  assert.equal(result.body.submissions.length, 7);
  assert.ok(Date.parse(result.body.submissions[0].completedAt) > Date.parse(result.body.submissions[6].completedAt));
});

test("personality results fail closed when a stored record is malformed", async () => {
  const { sandbox, env } = createHarness({
    "personality-submission:SYNTHETIC-CLIENT:mbti40:1": { clientId: "SYNTHETIC-CLIENT", instrumentId: "mbti40" }
  });
  env.ASESMEN_KV.get = async () => "{malformed-json";
  const url = new URL("https://example.test/api/personality-submission?clientId=SYNTHETIC-CLIENT&instrumentId=mbti40");
  const result = await sandbox.__personality({ headers: new Headers() }, url, env);
  assert.equal(result.status, 503);
  assert.equal(result.body.ok, false);
});

test("personality results fail closed when the KV cursor stalls", async () => {
  const { sandbox, env } = createHarness({
    "personality-submission:SYNTHETIC-CLIENT:mbti40:1": { clientId: "SYNTHETIC-CLIENT", instrumentId: "mbti40" },
    "personality-submission:SYNTHETIC-CLIENT:mbti40:2": { clientId: "SYNTHETIC-CLIENT", instrumentId: "mbti40" }
  }, { pageSize: 1, stall: true });
  const url = new URL("https://example.test/api/personality-submission?clientId=SYNTHETIC-CLIENT&instrumentId=mbti40");
  const result = await sandbox.__personality({ headers: new Headers() }, url, env);
  assert.equal(result.status, 503);
  assert.equal(result.body.ok, false);
});

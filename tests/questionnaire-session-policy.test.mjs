import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import worker from "../worker.js";

const source = fs.readFileSync("worker.js","utf8");
const start = source.indexOf("function getServerQuestionnairePolicy");
const getPolicy = new Function("QUESTIONNAIRE_SERVER_POLICY",
  source.slice(start, source.indexOf("function sessionEntryAllowed")) + "return getServerQuestionnairePolicy;")({});
const policies = { sesi4: { enabled:true, allowedInstruments:["A"] } };
const OPEN = Array.from({ length:24 }, (_, i) => "sesi" + (i + 1));
const HELD = ["sesi25"];
const env = { ASESMEN_KV: { get: async () => null } };
const post = (path, body) => worker.fetch(new Request("https://x.test" + path, { method:"POST",
  headers:{ "Content-Type":"application/json" }, body:JSON.stringify(body) }), env, {});

test("sesi terbuka hanya bila semua instrumennya diizinkan", () => {
  assert.equal(getPolicy("sesi4", ["A"], policies).allowed, true);
  assert.equal(getPolicy("sesi4", ["A","B"], policies).allowed, false);
  assert.equal(getPolicy("sesi4", [], policies).allowed, false);
  assert.equal(getPolicy("sesi5", ["A"], policies).allowed, false);
});

test("Sesi 25 ditolak untuk penerbitan dan penyimpanan klien", async () => {
  for (const key of HELD) {
    assert.equal((await post("/api/questionnaire-link", { type:key, clientId:"c1" })).status, 410);
    assert.equal((await post("/api/client-session", { clientId:"c1", sessionKey:key, submission:{ answers:{} } })).status, 410);
  }
});

test("Sesi 1–24 diteruskan ke handler asli: penerbitan tetap butuh konselor", async () => {
  for (const key of OPEN) {
    assert.equal((await post("/api/questionnaire-link", { type:key, clientId:"c1" })).status, 401);
    assert.notEqual((await post("/api/client-session", { clientId:"c1", sessionKey:key, submission:{ answers:{} } })).status, 410);
  }
});

test("kode tautan tidak dikenal ditolak 410", async () => {
  const res = await worker.fetch(new Request("https://x.test/api/questionnaire-link?code=invalid"), env, {});
  assert.equal(res.status, 410);
});

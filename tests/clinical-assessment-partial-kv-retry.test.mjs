import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const worker = fs.readFileSync("worker.js", "utf8");
const doStart = worker.indexOf("export class ClientAccessLock");
const branchStart = worker.indexOf('if (body.type === "client_record_clinical_assessment_update")', doStart);
const branchEnd = worker.indexOf('if (body.type === "client_record_session_progress_save")', branchStart);
assert.ok(doStart >= 0 && branchStart > doStart && branchEnd > branchStart,
  "clinical assessment Durable Object mutation branch must exist");
const branch = worker.slice(branchStart, branchEnd);

function harness(options = {}) {
  const assessmentKey = "clinical-assessment:CLI-SYNTHETIC:ASSESSMENT-SYNTHETIC";
  const clientKey = "client:CLI-SYNTHETIC";
  const values = new Map([[clientKey, JSON.stringify({clientId:"CLI-SYNTHETIC",clientName:"Nama Sintetis"})]]);
  let failed = false;
  let writes = 0;
  let queue = Promise.resolve();
  const kv = {
    async get(key) { return values.has(key) ? values.get(key) : null; },
    async put(key, value) {
      writes += 1;
      if (options.failPutOnceKey === key && !failed) {
        failed = true;
        throw new Error("SYNTHETIC_KV_PUT_FAILURE");
      }
      values.set(key, value);
    }
  };
  const ctx = {
    storage: { async get(key) { return key === "client:deleted" && options.deleted === true ? true : undefined; } },
    blockConcurrencyWhile(fn) {
      const next = queue.then(fn);
      queue = next.catch(() => {});
      return next;
    }
  };
  const sandbox = {
    Date, JSON, Number, Array, String, Math, Response,
    defaultClientRecord: clientId => ({clientId,clientName:""}),
    normalizeClientIdentityName: value => String(value || "").normalize("NFKC").trim().toLowerCase().replace(/\\s+/g," "),
    async registerClientIdentity(env, clientId, clientName) {
      await env.ASESMEN_KV.put("client-identity-index:" + clientId, JSON.stringify({clientId,clientName}));
    }
  };
  vm.runInNewContext(
    "async function dispatch(body) { " + branch + " return {ok:false,reason:'unhandled'}; } globalThis.dispatch=dispatch;",
    sandbox
  );
  const instance = {ctx,env:{ASESMEN_KV:kv}};
  const record = {
    schemaVersion:"1.1.0",assessmentId:"ASSESSMENT-SYNTHETIC",clientId:"CLI-SYNTHETIC",
    sessionKey:"sesi1",status:"completed",participantName:"Nama Sintetis",clientAge:28,
    answers:{Q1:1},revision:1,createdAt:"2026-12-20T00:00:00.000Z",
    updatedAt:"2026-12-20T00:00:01.000Z",submittedAt:"2026-12-20T00:00:01.000Z"
  };
  async function mutate(replay = false) {
    const response = await sandbox.dispatch.call(instance, {
      type:"client_record_clinical_assessment_update",clientId:"CLI-SYNTHETIC",
      participantName:"Nama Sintetis",clientAge:28,status:"completed",
      now:Date.parse("2026-12-20T00:00:01.000Z"),assessmentKey,assessmentRecord:record,
      expectedAssessmentRevision:replay ? 1 : 0,assessmentReplay:replay
    });
    return response instanceof Response ? await response.json() : response;
  }
  return {
    mutate, record, values, assessmentKey, clientKey,
    writes:() => writes,
    assessment:() => JSON.parse(values.get(assessmentKey) || "null"),
    client:() => JSON.parse(values.get(clientKey) || "null")
  };
}

test("partial clinical assessment KV failure is retryable without duplicating the completed revision", async () => {
  const h = harness({failPutOnceKey:"client:CLI-SYNTHETIC"});
  const first = await h.mutate(false);
  assert.equal(first.ok,false);
  assert.equal(first.reason,"storage_unavailable");
  assert.equal(h.assessment().revision,1);
  assert.equal(h.client().clinicalAssessmentStatus,undefined);

  const retry = await h.mutate(true);
  assert.equal(retry.ok,true);
  assert.equal(h.assessment().revision,1);
  assert.equal(h.assessment().status,"completed");
  assert.equal(h.client().clinicalAssessmentStatus,"completed");
  assert.equal(h.client().clinicalAssessmentAge,28);
  assert.deepEqual(JSON.parse(h.values.get("client-identity-index:CLI-SYNTHETIC")), {
    clientId:"CLI-SYNTHETIC",clientName:"Nama Sintetis"
  });
});

test("client deletion tombstone blocks clinical assessment writes before touching KV", async () => {
  const h = harness({deleted:true});
  const result = await h.mutate(false);
  assert.equal(result.ok,false);
  assert.equal(result.reason,"client_deleted");
  assert.equal(h.assessment(),null);
  assert.equal(h.writes(),0);
});

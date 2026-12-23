const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const app = fs.readFileSync("app.js", "utf8");
const productionBundle = fs.readFileSync("app-v20261210.js", "utf8");
const start = app.indexOf("async function completeActiveSession()");
const end = app.indexOf("\nfunction updateClientCompletionScreen()", start);
assert.notEqual(start, -1, "questionnaire completion handler must exist");
assert.notEqual(end, -1, "questionnaire completion handler boundary must exist");
const handler = app.slice(start, end);

test("questionnaire completion always releases the submit lock after a failed attempt", () => {
  assert.match(handler, /try\s*\{/);
  assert.match(handler, /catch\s*\(error\)/);
  assert.match(handler, /finally\s*\{/);
  assert.match(handler, /clientSessionCompleting\s*=\s*false/);
  assert.match(handler, /submitButton\.disabled\s*=\s*false/);
});

test("questionnaire completion exposes the server validation error instead of hiding it", () => {
  assert.match(handler, /state\.lastClientSaveError/);
  assert.match(handler, /Kuesioner belum berhasil dikirim/);
  assert.match(handler, /serverConfirmed\s*=\s*true/);
  assert.ok(handler.indexOf("serverConfirmed = true") < handler.indexOf('showView("done")'));
});

test("completion is bound to a known session and a valid client access context", () => {
  assert.match(handler, /SESSION_CONFIG\[activeKey\]/);
  assert.match(handler, /state\.clientShareToken/);
  assert.match(handler, /state\.clientDeviceId/);
  assert.match(handler, /questionnaireCode: state\.questionnaireCode/);
  assert.match(handler, /sessionKey: activeKey,\s*meta: state\.meta/);
  assert.match(handler, /completed:\s*true/);
});

test("the production questionnaire bundle is byte-identical to the reviewed source", () => {
  assert.equal(productionBundle, app);
});

const bootstrap = fs.readFileSync("clinical-hub-bootstrap.js", "utf8");
test("final completion does not wait for a best-effort server draft request",()=>{
 const start=bootstrap.indexOf("async function flushClientQueueAndWait(context)");
 const end=bootstrap.indexOf("\n  function queueClientSubmission(context)",start);
 assert.ok(start>=0&&end>start);
 const prepare=bootstrap.slice(start,end);
 assert.match(prepare,/clientActiveController\.abort\(\)/);
 assert.match(prepare,/}, 10000\)/);
 assert.match(prepare,/localSnapshotPersisted = result !== false/);
 assert.ok(!prepare.includes("await clientFlushPromise"));
 assert.ok(!prepare.includes("await clientFallbackChain"));
 assert.match(prepare,/The final submission carries the authoritative full answer snapshot/);
});
test("final questionnaire submission has an independent thirty-second server acknowledgement deadline",()=>{
 assert.match(app,/saveTimeoutMs = finalSubmission \? 30000 : 25000/);
 assert.ok(app.includes("window.setTimeout(function () { saveController.abort(); }, saveTimeoutMs)"));
 assert.match(app,/belum mengonfirmasi penyimpanan dalam 30 detik/);
 assert.ok(app.includes("signal: saveController ? saveController.signal : undefined"));
});
test("Worker serializes draft writes against final session completion",()=>{
 const worker=fs.readFileSync("worker.js","utf8");
 assert.match(worker,/client_session_draft_begin/);
 assert.match(worker,/client_session_draft_end/);
 assert.match(worker,/client_session_finalize_begin/);
 assert.match(worker,/client_session_finalize_commit/);
 assert.match(worker,/activeWriters > 0/);
});

test("idempotent final retry repairs the Durable Object lock before acknowledging saved answers",()=>{
 const worker=fs.readFileSync("worker.js","utf8");
 const start=worker.indexOf("if (Array.isArray(record.completedSessions) && record.completedSessions.includes(sessionKey))");
 const end=worker.indexOf('if (accessRole !== "counselor" && incomingClientIdentity)',start);
 assert.ok(start>=0&&end>start);
 const replay=worker.slice(start,end);
 assert.match(replay,/client_session_mark_completed/);
 assert.ok(replay.indexOf("client_session_mark_completed") < replay.indexOf("idempotent:true"));
 assert.match(worker,/body.type === "client_session_mark_completed"/);
 assert.match(worker,/if \(state.completed\) return body\.submissionHash[\s\S]*?idempotent:true/);
});
test("encrypted draft synchronization has a bounded network timeout",()=>{
 assert.ok(bootstrap.includes("setTimeout(function () { controller.abort(); }, 20000)"));
 assert.ok(bootstrap.includes("signal: controller ? controller.signal : undefined"));
});


test("Durable Object coalesces identical concurrent finalizers and rejects conflicting snapshots", async () => {
 const worker=fs.readFileSync("worker.js","utf8");
 const start=worker.indexOf("class ClientAccessLock {");
 const end=worker.indexOf("\n\nfunction clientSummaryCleanText",start);
 assert.ok(start>=0&&end>start,"ClientAccessLock source must be available for behavioral testing");
 const sandbox={
  Response, Request, Date, JSON, Math, Number, String, Array, Object, RegExp,
  QUESTIONNAIRE_SESSION_KEYS:["sesi1"]
 };
 require("node:vm").runInNewContext(worker.slice(start,end)+"\nglobalThis.ClientAccessLock = ClientAccessLock;",sandbox);
 const records=new Map();
 const storage={
  async transaction(callback){
   return callback({
    get:async key=>records.has(key)?JSON.parse(JSON.stringify(records.get(key))):undefined,
    put:async(key,value)=>{records.set(key,JSON.parse(JSON.stringify(value)));},
    delete:async key=>records.delete(key)
   });
  }
 };
 const lock=new sandbox.ClientAccessLock({storage},{});
 const call=async operation=>{
  const response=await lock.fetch(new Request("https://lock.test/session",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(operation)}));
  return response.json();
 };
 const hashA="a".repeat(64), hashB="b".repeat(64);
 const first=await call({type:"client_session_finalize_begin",sessionKey:"sesi1",submissionHash:hashA,now:1000});
 assert.equal(first.ok,true,JSON.stringify(first));
 assert.equal(first.activeFinalizers,1);
 const duplicate=await call({type:"client_session_finalize_begin",sessionKey:"sesi1",submissionHash:hashA,now:1100});
 assert.equal(duplicate.ok,true,"an identical final submission from another tab must join the in-flight finalization");
 assert.equal(duplicate.coalesced,true);
 assert.equal(duplicate.activeFinalizers,2);
 const conflict=await call({type:"client_session_finalize_begin",sessionKey:"sesi1",submissionHash:hashB,now:1200});
 assert.equal(conflict.ok,false,"a different answer snapshot must not join the first finalization");
 assert.equal(conflict.reason,"finalizing_conflict");
 const aborted=await call({type:"client_session_finalize_abort",sessionKey:"sesi1",submissionHash:hashA,now:1300});
 assert.equal(aborted.ok,true);
 assert.equal(aborted.activeFinalizers,1,"one cancelled tab must not release another tab's finalization lock");
 const committed=await call({type:"client_session_finalize_commit",sessionKey:"sesi1",submissionHash:hashA,now:1400});
 assert.equal(committed.ok,true);
 const replay=await call({type:"client_session_finalize_begin",sessionKey:"sesi1",submissionHash:hashA,now:1450});
 assert.equal(replay.ok,true,"an identical retry after completion must be acknowledged idempotently");
 assert.equal(replay.idempotent,true);
 const changedReplay=await call({type:"client_session_finalize_begin",sessionKey:"sesi1",submissionHash:hashB,now:1475});
 assert.equal(changedReplay.ok,false,"a changed answer snapshot must not reopen a completed session");
 const lateDraft=await call({type:"client_session_draft_begin",sessionKey:"sesi1",now:1500});
 assert.equal(lateDraft.ok,false,"drafts must remain blocked after the final snapshot commits");
});
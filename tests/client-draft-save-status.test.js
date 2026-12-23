const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const html = fs.readFileSync("index.html", "utf8");
const app = fs.readFileSync("app.js", "utf8");
const bootstrap = fs.readFileSync("clinical-hub-bootstrap.js", "utf8");

test("client questionnaire does not display draft-sync notifications", () => {
  assert.doesNotMatch(html, /id="client-draft-sync-status"/);
  assert.doesNotMatch(app, /addEventListener\("clinical:client-draft-status"/);
  assert.match(html, /app-v20261210\.js\?v=20261222-hasil-terpadu-v1/);
  assert.ok(html.includes("clinical-hub-bootstrap.js?v=15-sessions25-narrative"));
});

test("secure local draft queue reports queued, server-saved, and failed states", () => {
  assert.ok(bootstrap.includes('notifyClientDraftStatus("warning", "Draf tersimpan terenkripsi di perangkat; menunggu sinkronisasi server.", target)'));
  assert.ok(bootstrap.includes('notifyClientDraftStatus("success", "Draf jawaban tersimpan di server.", target)'));
  assert.ok(bootstrap.includes('notifyClientDraftStatus("error", "Penyimpanan offline terenkripsi tidak tersedia di browser ini.'));
  assert.ok(bootstrap.includes('Draf belum terkonfirmasi tersimpan di server:'));
  assert.ok(bootstrap.includes('clientFallbackChain = clientFallbackChain.catch'));
});

test("clinical questionnaire fallback never stores plaintext submissions in localStorage", () => {
  assert.match(bootstrap, /storeEncrypted\(target\.clientId/);
  assert.doesNotMatch(bootstrap, /localStorage\.setItem\([^\n]*submission/);
  assert.match(bootstrap, /Never fall back to plaintext local storage/);
});

test("clinical documentation reads, audit entries, and report status are scoped to the request context", () => {
  assert.ok(app.includes("clinicalDocumentationLoadSequence"));
  assert.ok(app.includes("clinicalAuditLoadSequence"));
  assert.ok(app.includes("clinicalReportStatusLoadSequence"));
  assert.ok(app.includes("String(state.clientId) === requestClientId"));
  assert.ok(app.includes("activeClinicalReportSession() === requestSessionKey"));
  assert.match(app, /if \(!isCurrent\(\)\) return;/);
});

test("clinical documentation save cannot clear a newer local draft or update another client's view", () => {
  assert.ok(app.includes('var requestClientId = String(state.clientId || "").trim();'));
  assert.ok(app.includes("body: JSON.stringify({ clientId: requestClientId, documentation: documentation })"));
  assert.ok(app.includes('AssessmentDraftBackup.clearIfMatches(requestClientId, "documentation", backupContent)'));
  assert.ok(app.includes("var hasNewerEdits = clinicalDocumentationEditSequence !== editSequenceAtSave;"));
  assert.ok(app.includes("Ada perubahan formulir saat data dimuat. Perubahan terbaru dipertahankan"));
});

test("final session submission aborts best-effort draft sync and sends the authoritative snapshot", () => {
  const complete = app.slice(app.indexOf("async function completeActiveSession()"), app.indexOf("function updateClientCompletionScreen()"));
  assert.ok(complete.indexOf("flushClientQueueAndWait") > -1);
  assert.ok(complete.indexOf("await bootstrap.flushClientQueueAndWait") < complete.indexOf("pushClientProgressToServer"));
  assert.match(complete, /best-effort only/);
  assert.doesNotMatch(complete, /if \(!pendingDraftsSynced\)[\s\S]*?throw new Error/);
  assert.ok(complete.indexOf("pushClientProgressToServer") > complete.indexOf("flushClientQueueAndWait"));
  assert.match(app, /if \(clientSessionCompleting\) return;/);
  const prepareStart = bootstrap.indexOf("async function flushClientQueueAndWait(context)");
  const prepareEnd = bootstrap.indexOf("\n  function queueClientSubmission(context)", prepareStart);
  assert.ok(prepareStart >= 0 && prepareEnd > prepareStart);
  const prepare = bootstrap.slice(prepareStart, prepareEnd);
  assert.match(prepare, /clientActiveController\.abort\(\)/);
  assert.match(prepare, /}, 10000\)/);
  assert.match(prepare, /localSnapshotPersisted = result !== false/);
  assert.doesNotMatch(prepare, /await clientFlushPromise|await clientFallbackChain/);
  assert.match(prepare, /The final submission carries the authoritative full answer snapshot/);
  assert.match(bootstrap, /clientFlushPromise = run/);
  assert.match(bootstrap, /Draf belum terkonfirmasi tersimpan di server/);
  assert.match(app, /saveTimeoutMs = finalSubmission \? 30000 : 25000/);
  assert.match(app, /belum mengonfirmasi penyimpanan dalam 30 detik/);
});


test("encrypted questionnaire draft queue carries the signed consent evidence required by the Worker", () => {
  const queue = app.slice(app.indexOf("window.ClinicalHubBootstrap.queueClientSubmission({"), app.indexOf("return;", app.indexOf("window.ClinicalHubBootstrap.queueClientSubmission({")));
  assert.ok(queue.includes("consentLog: consentSnapshot"));
  assert.ok(bootstrap.includes("consentLog: target.consentLog || undefined"));
  assert.ok(bootstrap.includes("consentLog: target.consentLog || null"));
  assert.match(bootstrap, /signed, session-scoped consent evidence/);
  assert.match(bootstrap, /Persist consent evidence in the same encrypted snapshot/);
});

test("draft synchronization reports the server rejection reason while retaining encrypted local data", () => {
  assert.ok(bootstrap.includes('reason + " (HTTP " + response.status + ")"'));
  assert.ok(bootstrap.includes('"Sinkronisasi draf belum berhasil: " + reason +'));
  assert.match(bootstrap, /Jawaban lokal terenkripsi tetap dipertahankan/);
});

test("final questionnaire flush receives the active session consent evidence", () => {
  const complete = app.slice(app.indexOf("async function completeActiveSession()"), app.indexOf("function updateClientCompletionScreen()"));
  assert.ok(complete.includes("consentLog: state.consentLog || undefined"));
});

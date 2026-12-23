const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const worker = fs.readFileSync("worker.js", "utf8");
const dashboard = fs.readFileSync("dashboard-ui.js", "utf8");

function block(startMarker, endMarker) {
  const start = worker.indexOf(startMarker);
  const end = worker.indexOf(endMarker, start);
  assert.ok(start >= 0 && end > start, "Missing source block: " + startMarker);
  return worker.slice(start, end);
}

test("deleted client notifications are not returned to the counselor dashboard", () => {
  const handler = block("async function handleGetNotifications", "\nasync function notifyCounselorOfCompletion");
  assert.match(handler, /validClientId\(String\(item\.clientId \|\| ""\)\)/);
  assert.match(handler, /ASESMEN_KV\.get\("client:" \+ item\.clientId\)/);
  assert.match(handler, /visibleNotifications\.push\(item\)/);
});

test("event notifications delegate an atomic history append with a client tombstone recheck", () => {
  const handler = block("async function notifyCounselorOfEvent", "\nasync function notifyCounselorOfCompletion");
  const beforeWrite = handler.indexOf('!await env.ASESMEN_KV.get("client:" + details.clientId)');
  const historyMutation = handler.indexOf('type:"counselor_notification_append"');
  assert.ok(beforeWrite >= 0 && historyMutation > beforeWrite);
  assert.doesNotMatch(handler, /ASESMEN_KV\.put\("notifications:recent"/);
});

test("client deletion clears report Durable Objects before clinical KV records and removes only that client's notifications", () => {
  const handler = block("async function handleDeleteClient", "\nasync function handleClientRetention");
  const reportLock = handler.indexOf('type: "report_edit_delete"');
  const firstClinicalKvDelete = handler.indexOf('for (const key of fixedKeys) await env.ASESMEN_KV.delete(key)');
  const notificationClear = handler.indexOf('type:"counselor_notification_remove_client"');
  assert.ok(reportLock >= 0 && reportLock < firstClinicalKvDelete);
  assert.ok(notificationClear > firstClinicalKvDelete);
  assert.match(handler, /const revoked = await callClientAccessLock\(clientId, env, \{ type: "revoke" \}\)/);
  assert.match(handler, /if \(!revoked \|\| revoked\.ok !== true\)/);
  assert.match(handler, /counselor_notification_remove_client/);
  assert.match(handler, /NOTIFICATION_HISTORY_CLEANUP_FAILED/);
});

test("anonymization replaces names in structured consent, questionnaire, affirmative, profile, and notification metadata", () => {
  const handler = block("async function handleClientRetention", "\nasync function ");
  const operation = block('if (body.type === "client_record_anonymize")', 'if (body.type === "client_record_share_update")');
  const combined = handler + operation;
  for (const marker of [
    "record.consentLog.clientNameAtConsent = pseudonym",
    "submission.meta.clientName = pseudonym",
    "submission.meta.identity.fullName = pseudonym",
    "record.aiConsentsBySession",
    "consent.clientNameAtConsent = pseudonym",
    "record.lgbtqAffirmative.clientConsent.clientName = pseudonym",
    'profile.identity.fullName=pseudonym',
    'profile.identity.initials="KA"',
    "notifications:recent",
    "clientName:pseudonym",
    "body:pseudonym"
  ]) assert.ok(combined.includes(marker), "Missing structured anonymization field: " + marker);
  assert.match(combined, /const pseudonym\s*=\s*"Klien Anonim"/);
  assert.match(handler, /type:"client_record_anonymize"/);
});

test("anonymization continues to warn counselors that free-text notes require manual review", () => {
  assert.match(dashboard, /Teks bebas pada catatan tidak otomatis disamarkan/);
  assert.match(dashboard, /Periksa teks bebas\/dokumen terkait secara manual/);
});

test("clinical provider routing enforces the AI kill switch before any provider adapter", async () => {
  const router = block("async function callClinicalAiModel", "\nasync function claimAiGenerationSlot");
  assert.match(router, /AI_ENABLED/);
  assert.match(router, /CLINICAL_GATE_ENABLED/);
  assert.match(router, /evaluateStrictClinicalGate/);
  assert.match(router, /invokeApprovedProviderOnce/);
  assert.match(router, /CLINICAL_AI_HMAC_KEY_UNAVAILABLE/);
  assert.match(router, /CLINICAL_AI_CLINICAL_SCOPE_APPROVED_PROVIDERS/);
  assert.match(worker, /async function handleGeneralAssistantChat/);
  assert.doesNotMatch(worker, /function isAllowedCopilotTopic/);

  const sandbox = {
    adapterCalled: false,
    callAnthropicClinicalModel: async () => {
      sandbox.adapterCalled = true;
      return { text: "must-not-run", model: "synthetic" };
    }
  };
  vm.runInNewContext(router + "\nglobalThis.invokeClinicalRouter = callClinicalAiModel;", sandbox);
  await assert.rejects(
    sandbox.invokeClinicalRouter(
      { AI_ENABLED: "false" },
      "synthetic system prompt",
      "synthetic user content",
      null,
      {}
    ),
    error => error.code === "AI_DISABLED_IN_CONFIG"
  );
  assert.equal(sandbox.adapterCalled, false);
});

test("Gemini clinical network implementation and obsolete model identifier are absent", () => {
  assert.doesNotMatch(worker, /GEMINI_CLINICAL_MODEL/);
  assert.doesNotMatch(worker, /gemini-3\.8-flash/);
  assert.doesNotMatch(worker, /generativelanguage\.googleapis\.com/);
  assert.match(worker, /GEMINI_CLINICAL_USE_RESTRICTED/);
});

test("report edit Durable Object stub is awaited before fetch and its HTTP response is validated", async () => {
  const helper = block("async function getReportEditLock", "\nasync function authorizeClientRequest");
  const calls = [];
  const sandbox = {
    Response,
    CLIENT_ACCESS_LOCKS: null
  };
  const env = {
    CLIENT_ACCESS_LOCKS: {
      idFromName(name) { calls.push({ idName: name }); return "do:" + name; },
      get(id) {
        calls.push({ id });
        return {
          async fetch(url, options) {
            calls.push({ url, options });
            return new Response(JSON.stringify({ ok: true, deleted: true }), { status: 200 });
          }
        };
      }
    }
  };
  vm.runInNewContext(helper + "\nglobalThis.invokeReportLock = callReportEditLock;", sandbox);
  const result = await sandbox.invokeReportLock("CLI-TEST", "sesi1", env, { type: "report_edit_delete" });
  assert.deepEqual(JSON.parse(JSON.stringify(result)), { ok: true, deleted: true });
  assert.equal(calls.find(x => x.idName)?.idName, "report-edit:CLI-TEST:sesi1");
  assert.equal(calls.find(x => x.url)?.url, "https://report-edit-lock/report_edit_delete");
});

test("report edit Durable Object HTTP errors stop destructive cleanup", async () => {
  const helper = block("async function getReportEditLock", "\nasync function authorizeClientRequest");
  const sandbox = { Response };
  const env = {
    CLIENT_ACCESS_LOCKS: {
      idFromName() { return "report-lock"; },
      get() {
        return { async fetch() { return new Response("unavailable", { status: 503 }); } };
      }
    }
  };
  vm.runInNewContext(helper + "\nglobalThis.invokeReportLock = callReportEditLock;", sandbox);
  await assert.rejects(
    sandbox.invokeReportLock("CLI-TEST", "sesi1", env, { type: "report_edit_delete" }),
    /Report edit lock unavailable/
  );
});

test("client deletion requires explicit acknowledgements from every report Durable Object and removes the registry key last", () => {
  const deleteStart = worker.indexOf("async function handleDeleteClient");
  const deleteEnd = worker.indexOf("async function handleClientRetention", deleteStart);
  assert.ok(deleteStart >= 0 && deleteEnd > deleteStart, "Client deletion handler must exist in Worker.");
  const handler = worker.slice(deleteStart, deleteEnd);
  assert.match(handler, /reportDeleted\.ok !== true \|\| reportDeleted\.deleted !== true/);
  assert.match(handler, /summaryDeleted\.ok !== true \|\| summaryDeleted\.deleted !== true/);
  const registryDelete = handler.lastIndexOf('await env.ASESMEN_KV.delete("client:" + clientId)');
  const earlierCleanup = handler.indexOf('type:"counselor_notification_remove_client"');
  assert.ok(registryDelete > earlierCleanup, "Client registry must remain available until cleanup succeeds.");
  assert.match(handler, /Klien tetap tercatat agar proses Hapus dapat dicoba kembali/);
});

test("all client deletion entry points clear client-scoped local encrypted drafts", () => {
  assert.match(dashboard, /clinical:client-deleted/);
  const dashboardUi = fs.readFileSync("dashboard-ui.js", "utf8");
  assert.match(dashboardUi, /window\.dispatchEvent\(new CustomEvent\("clinical:client-deleted",\{detail:\{clientId:client\.clientId\}\}\)\)/);
  const app = fs.readFileSync("app.js", "utf8");
  assert.doesNotMatch(app, /btn-assessment-(?:continue-record|delete-client)/);
  const records = fs.readFileSync("client-records.js", "utf8");
  assert.match(records, /clinical:client-deleted/);
});

test("client deletion trusts the server delete acknowledgement and distinguishes later list refresh",()=>{
 const source=fs.readFileSync("client-records.js","utf8");
 assert.match(source,/if\(!deletion\.deleted\)throw Error/);
 assert.match(source,/The server's deleted acknowledgement is authoritative/);
 assert.match(source,/berhasil dihapus\. Memperbarui daftar/);
});

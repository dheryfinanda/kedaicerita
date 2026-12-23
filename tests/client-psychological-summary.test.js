const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync("worker.js", "utf8");
function extract(name) {
  const start = source.indexOf("function " + name + "(");
  assert.ok(start >= 0, "missing function " + name);
  const end = source.indexOf("\n}\n", start);
  assert.ok(end > start, "unterminated function " + name);
  return source.slice(start, end + 2);
}
function extractAsync(name) {
  const start = source.indexOf("async function " + name + "(");
  assert.ok(start >= 0, "missing async function " + name);
  const end = source.indexOf("\n}\n", start);
  assert.ok(end > start, "unterminated async function " + name);
  return source.slice(start, end + 2);
}
const cleanText = extract("clientSummaryCleanText");
const cleanList = extract("clientSummaryCleanList");
const normalize = extract("normalizeClientPsychologicalSummary");

test("client summary schema is allowlisted, client-friendly, and excludes internal assessment fields", () => {
  const runtime = {};
  vm.runInNewContext(cleanText + "\n" + cleanList + "\n" + normalize, runtime);
  const normalized = runtime.normalizeClientPsychologicalSummary({
    header_meta: { client_display_name: "Client A", evaluation_date: "2026-12-09", session_range: { label: "Sesi 1-3" } },
    clinical_formulation_client_view: {
      diagnostic_or_working_statement: "Gambaran kondisi saat ini perlu dipahami bersama.",
      assessment_highlights: [{ instrument_code: "PCL-5", client_friendly_title: "Respons stres", functional_meaning: "Keluhan dapat memengaruhi tidur dan konsentrasi." }],
      key_triggers_safe: ["Tekanan relasional"],
      client_strengths: ["Mampu mengenali emosi"]
    },
    progress_tracking: { improvements: ["Mulai mengenali pemicu"], focus_areas: ["Latihan regulasi emosi"], session_engagement_note: "Terlibat aktif." },
    action_plan: { next_session_focus: "Latihan stabilisasi", home_practice: [{ task: "Jeda napas", safety_note: "Hentikan bila kewalahan." }], referral_or_collaboration: "" },
    process_notes: "DO NOT EXPORT", validity_check: "DO NOT EXPORT", raw_scores: "DO NOT EXPORT", third_party_names: ["DO NOT EXPORT"]
  }, "CLI-001", { clientName: "Client A" }, { user: "examiner" }, null, "draft");
  assert.equal(normalized.document_type, "client_psychological_summary");
  assert.equal(normalized.release_control.release_status, "draft");
  assert.equal(normalized.release_control.privacy_mask_third_party, true);
  assert.equal(normalized.clinical_formulation_client_view.assessment_highlights[0].functional_meaning, "Keluhan dapat memengaruhi tidur dan konsentrasi.");
  assert.equal(normalized.process_notes, undefined);
  assert.equal(normalized.validity_check, undefined);
  assert.equal(normalized.raw_scores, undefined);
  assert.equal(normalized.third_party_names, undefined);
});

test("client summary status transitions require explicit action and discussion confirmation", () => {
  const runtime = {};
  vm.runInNewContext(cleanText + "\n" + cleanList + "\n" + normalize, runtime);
  const input = { clinical_formulation_client_view: { diagnostic_or_working_statement: "Gambaran kondisi saat ini cukup jelas." }, action_plan: { next_session_focus: "Evaluasi strategi koping" }, ethics_and_acknowledgment: { client_discussed: true, discussion_date: "2026-12-09" } };
  const draft = runtime.normalizeClientPsychologicalSummary(input, "CLI-001", {}, { user: "examiner" }, null, "draft");
  const ready = runtime.normalizeClientPsychologicalSummary(input, "CLI-001", {}, { user: "examiner" }, null, "ready");
  const discussed = runtime.normalizeClientPsychologicalSummary(input, "CLI-001", {}, { user: "examiner" }, null, "discussed");
  assert.equal(draft.release_control.release_status, "draft");
  assert.equal(draft.ethics_and_acknowledgment.client_discussed, false);
  assert.equal(ready.release_control.release_status, "ready_for_discussion");
  assert.equal(ready.ethics_and_acknowledgment.client_discussed, false);
  assert.equal(discussed.release_control.release_status, "released_to_client");
  assert.equal(discussed.ethics_and_acknowledgment.client_discussed, true);
  assert.equal(discussed.ethics_and_acknowledgment.discussion_date, "2026-12-09");
});

test("client summary save endpoint rejects unauthenticated requests and incomplete ready-for-discussion documents", async () => {
  const runtime = { Response };
  const helpers = [
    'function authenticateCounselor(request) { return request.headers.get("Authorization") === "Bearer valid" ? { user: "examiner" } : null; }',
    'function readJson(request) { return request.json().then(body => ({ body })); }',
    'function jsonResponse(data, status) { return new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } }); }',
    'function validClientId(id) { return /^CLI-[A-Za-z0-9_-]+$/.test(id); }',
    'async function appendClinicalAudit() {}',
    'async function callReportEditLock(clientId, sessionKey, env, op) { if (op.type === "client_summary_load") return { ok: true, entry: env.entry || null, revision: env.revision || 0 }; if (op.type === "client_summary_save") { if (op.expectedRevision !== (env.revision || 0)) return { ok: false, reason: "conflict", revision: env.revision || 0 }; env.revision = (env.revision || 0) + 1; env.entry = { revision: env.revision, summary: op.summary, updatedAt: new Date().toISOString() }; return { ok: true, entry: env.entry, revision: env.revision }; } }'
  ].join("\n");
  vm.runInNewContext(helpers + "\n" + cleanText + "\n" + cleanList + "\n" + normalize + "\n" + extractAsync("handleSaveClientPsychologicalSummary"), runtime);
  const env = { ASESMEN_KV: { get: async key => key === "client:CLI-001" ? JSON.stringify({ clientName: "Client A" }) : null, put: async () => {} }, revision: 0 };
  const unauthorized = await runtime.handleSaveClientPsychologicalSummary(new Request("https://app.test/api/client-psychological-summary", { method: "POST", body: JSON.stringify({ clientId: "CLI-001", action: "draft", client_summary: {} }) }), env);
  assert.equal(unauthorized.status, 401);
  const incomplete = await runtime.handleSaveClientPsychologicalSummary(new Request("https://app.test/api/client-psychological-summary", { method: "POST", headers: { Authorization: "Bearer valid", "Content-Type": "application/json" }, body: JSON.stringify({ clientId: "CLI-001", action: "ready", expectedRevision: 0, client_summary: {} }) }), env);
  assert.equal(incomplete.status, 422);
});

test("client summary Durable Object refuses to record a discussion before the ready state", () => {
  const start = source.indexOf("export class ClientAccessLock");
  const end = source.indexOf("\n}", start);
  const block = source.slice(start, end + 2);
  assert.match(block, /body\.action === "discussed" && currentStatus !== "ready_for_discussion"/);
  assert.match(block, /reason: "not_ready"/);
  assert.match(source, /type: "client_summary_save", action, expectedRevision/);
});

test("client summary UI has an authenticated menu, editable client-facing sections and guarded PDF export", () => {
  const html = fs.readFileSync("index.html", "utf8");
  const app = fs.readFileSync("app.js", "utf8");
  for (const id of ["btn-open-client-summary", "client-summary-workspace", "cs-edit-formulation", "cs-edit-assessment-highlights", "cs-edit-improvements", "cs-edit-focus-areas", "cs-edit-next-focus", "btn-client-summary-save", "btn-client-summary-ready", "btn-client-summary-discussed", "btn-client-summary-print", "client-summary-print-area"]) {
    assert.ok(html.includes('id="' + id + '"'), "missing UI element " + id);
  }
  assert.match(app, /\/api\/client-psychological-summary\?clientId=/);
  assert.match(app, /Authorization: "Bearer " \+ token/);
  assert.match(app, /clientSummaryState\.dirty/);
  assert.match(app, /Ada perubahan yang belum disimpan/);
});

test("client summary storage uses a per-client Durable Object revision lock and deletion clears it", () => {
  const start = source.indexOf("export class ClientAccessLock");
  const end = source.indexOf("\n}", start);
  assert.ok(start >= 0 && end > start);
  const block = source.slice(start, end + 2);
  assert.match(block, /body\.type === "client_summary_load"/);
  assert.match(block, /body\.type === "client_summary_save"/);
  assert.match(block, /revision !== body\.expectedRevision/);
  assert.match(block, /txn\.put\("client-summary", entry\)/);
  assert.match(block, /body\.type === "client_summary_delete"/);
  assert.match(block, /txn\.delete\("client-summary"\)/);
});

test("client deletion removes the summary Durable Object and KV mirror before deleting the client", () => {
  const start = source.indexOf("async function handleDeleteClient");
  const end = source.indexOf("\nasync function handleClientRetention", start);
  const handler = source.slice(start, end);
  assert.match(handler, /type: "client_summary_delete"/);
  assert.match(handler, /client-psychological-summary:/);
  assert.ok(handler.indexOf("client_summary_delete") < handler.indexOf('for (const key of fixedKeys)'));
});

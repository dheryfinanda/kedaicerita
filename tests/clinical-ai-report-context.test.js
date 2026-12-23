const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const app = fs.readFileSync("app.js", "utf8");

function sectionBetween(startMarker, endMarker) {
  const start = app.indexOf(startMarker);
  assert.notEqual(start, -1, "Missing source marker: " + startMarker);
  const end = app.indexOf(endMarker, start);
  assert.notEqual(end, -1, "Missing source marker: " + endMarker);
  return app.slice(start, end);
}

test("AI draft requests bind client, session and token before awaiting the server", () => {
  const request = sectionBetween("async function requestAiClinicalDraft(loadOnly)", "async function generateAndSaveDeterministicClinicalDraft");
  assert.match(request, /var requestContext = captureClinicalReportContext\(\)/);
  assert.match(request, /clientId: requestContext\.clientId/);
  assert.match(request, /sessionKey: requestSessionKey/);
  assert.match(request, /Authorization: "Bearer " \+ requestContext\.token/);
  assert.match(request, /if \(!isClinicalReportContextCurrent\(requestContext\)\) return null;/);
});

test("deterministic draft refresh cannot render or back up a response for a different client or session", () => {
  const request = sectionBetween("async function generateAndSaveDeterministicClinicalDraft(sessionKey)", "async function ensureAutomaticAiDraft");
  assert.match(request, /captureClinicalReportContext\(sessionKey\)/);
  assert.match(request, /clientId: requestContext\.clientId/);
  assert.match(request, /sessionKey: requestContext\.sessionKey/);
  assert.match(request, /if \(!isClinicalReportContextCurrent\(requestContext\)\) return null;/);
  assert.match(app, /var aiAutoDraftInFlightKeys = new Set\(\)/);
  assert.match(app, /aiAutoDraftInFlightKeys\.has\(runKey\)/);
  assert.match(app, /aiAutoDraftInFlightKeys\.delete\(runKey\)/);
});

test("report section saves and draft status saves use the captured client context", () => {
  const sectionSave = sectionBetween("async function saveClinicalReportContent(showAlert, expectedContext)", "async function saveClinicalReportDraftStatus");
  assert.match(sectionSave, /expectedContext \|\| captureClinicalReportContext\(\)/);
  assert.match(sectionSave, /saveSections\(\s*requestContext\.clientId, requestContext\.sessionKey, requestContext\.token/);
  assert.match(sectionSave, /if \(!isClinicalReportContextCurrent\(requestContext\)\) return false;/);

  const draftSave = sectionBetween("async function saveClinicalReportDraftStatus()", "async function finalizeClinicalReportStatus");
  assert.match(draftSave, /saveDraft\(\s*requestContext\.clientId, requestContext\.sessionKey, requestContext\.token/);
  assert.match(draftSave, /if \(!isClinicalReportContextCurrent\(requestContext\)\) return false;/);
});

test("finalization modal is bound to the client and session whose critical flags were reviewed", () => {
  const modal = sectionBetween("function openClinicalFinalizeModal(flags, context)", "function renderClinicalReportStatus");
  assert.match(modal, /clinicalFinalizeContext = \{/);
  assert.match(modal, /clientId: requestContext\.clientId/);
  assert.match(modal, /sessionKey: requestContext\.sessionKey/);

  const submit = sectionBetween("async function submitClinicalReportFinalization()", "async function reopenClinicalReportStatus");
  assert.match(submit, /var requestContext = clinicalFinalizeContext/);
  assert.match(submit, /if \(!isClinicalReportContextCurrent\(requestContext\)\)/);
  assert.match(submit, /saveClinicalReportContent\(false, requestContext\)/);
  assert.match(submit, /\.approve\(\s*requestContext\.clientId, requestContext\.sessionKey, requestContext\.token/);
});

test("reopen actions cannot apply an old confirmation to a newly selected client", () => {
  const reopen = sectionBetween("async function reopenClinicalReportStatus()", "function collectClinicalDocumentationValues()");
  assert.match(reopen, /var requestContext = captureClinicalReportContext\(\)/);
  assert.match(reopen, /if \(!isClinicalReportContextCurrent\(requestContext\)\)/);
  assert.match(reopen, /\.reopen\(\s*requestContext\.clientId, requestContext\.sessionKey, requestContext\.token/);
});

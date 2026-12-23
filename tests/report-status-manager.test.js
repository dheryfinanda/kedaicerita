const test = require("node:test");
const assert = require("node:assert/strict");

global.window = global;
delete global.ClinicalReportStatusManager;
require("../reportStatusManager.js");

test("loads server status for the selected client and session", async () => {
  const originalFetch = global.fetch;
  let requested = "";
  global.fetch = async (url, options) => {
    requested = String(url);
    assert.equal(options.headers.Authorization, "Bearer token-test");
    return { ok: true, json: async () => ({ ok: true, state: { status: "draft" }, criticalFlags: [], draftAvailable: true }) };
  };
  try {
    const result = await global.ClinicalReportStatusManager.load("CLI-001", "sesi2", "token-test");
    assert.equal(result.state.status, "draft");
    assert.match(requested, /^\/api\/report\?/);
    assert.match(requested, /clientId=CLI-001/);
    assert.match(requested, /sessionKey=sesi2/);
  } finally { global.fetch = originalFetch; }
});

test("approval sends explicit examiner identity and critical-flag acknowledgement", async () => {
  const originalFetch = global.fetch;
  let body = null;
  let requestedUrl = "";
  global.fetch = async (url, options) => {
    requestedUrl = String(url);
    body = JSON.parse(options.body);
    return { ok: true, json: async () => ({ ok: true, state: { status: "final" } }) };
  };
  try {
    await global.ClinicalReportStatusManager.finalize("CLI-002", "sesi3", "token-test", "Pemeriksa", true);
    assert.equal(requestedUrl, "/api/report");
    assert.equal(body.action, "approve");
    assert.equal(body.examinerName, "Pemeriksa");
    assert.equal(body.flagAcknowledged, true);
  } finally { global.fetch = originalFetch; }
});

test("server errors retain their code for actionable UI handling", async () => {
  const originalFetch = global.fetch;
  global.fetch = async () => ({
    ok: false,
    json: async () => ({ ok: false, code: "REPORT_FINAL_LOCKED", message: "Laporan terkunci." })
  });
  try {
    await assert.rejects(
      global.ClinicalReportStatusManager.saveDraft("CLI-003", "sesi1", "token-test"),
      error => error.code === "REPORT_FINAL_LOCKED" && error.message === "Laporan terkunci."
    );
  } finally { global.fetch = originalFetch; }
});

test("saves edited report sections with optimistic revision", async () => {
  const originalFetch = global.fetch;
  let body = null;
  global.fetch = async (url, options) => {
    assert.equal(String(url), "/api/report");
    body = JSON.parse(options.body);
    return { ok: true, json: async () => ({ ok: true, editRevision: 4, sections: body.sections }) };
  };
  try {
    const sections = {
      scoringResult: "A", recommendationDirection: "A2", normAndCutoffInterpretation: "B",
      protocolValidityEvaluation: "C", crossValidationTriangulation: "D",
      caseConceptualization: "E", clinicalIssuesAndFollowUp: "F"
    };
    const result = await global.ClinicalReportStatusManager.saveSections("CLI-004", "sesi2", "token-test", sections, 3);
    assert.equal(body.action, "save_sections");
    assert.equal(Object.keys(body.sections).length, 7);
    assert.equal(body.sections.recommendationDirection, "A2");
    assert.equal(body.expectedRevision, 3);
    assert.equal(result.editRevision, 4);
  } finally { global.fetch = originalFetch; }
});

test("report edit conflicts preserve the server error code", async () => {
  const originalFetch = global.fetch;
  global.fetch = async () => ({
    ok: false,
    json: async () => ({ ok: false, code: "REPORT_EDIT_CONFLICT", message: "Reload required." })
  });
  try {
    await assert.rejects(
      global.ClinicalReportStatusManager.saveSections("CLI-005", "sesi1", "token-test", {
        scoringResult: "A", normAndCutoffInterpretation: "B",
        protocolValidityEvaluation: "C", crossValidationTriangulation: "D",
        caseConceptualization: "E", clinicalIssuesAndFollowUp: "F"
      }, 1),
      error => error.code === "REPORT_EDIT_CONFLICT"
    );
  } finally { global.fetch = originalFetch; }
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const worker = readFileSync("worker.js", "utf8");
const journalClient = readFileSync("client-journaling-v20261210.js", "utf8");
const resultsClient = readFileSync("client-records-v20261210.js", "utf8");
const adultRecordClient = readFileSync("rekam-klinis-dewasa.js", "utf8");
const worksheetClient = readFileSync("app-v20261210.js", "utf8");

test("journal AI consent is optional, client-controlled, versioned, and withdrawable", () => {
  assert.match(journalClient, /j30-ai-summary-consent-panel/);
  assert.match(journalClient, /Cloudflare Workers AI dan Groq/);
  assert.match(journalClient, /tidak wajib untuk menggunakan Jurnaling Harianku/);
  assert.match(journalClient, /disimpan maksimal 90 hari/);
  assert.match(journalClient, /Simpan pilihan persetujuan AI/);
  assert.match(journalClient, /journal30-ai-summary-consent-2026-12-v1/);
  assert.match(worker, /async function handleJournalAiSummaryConsent/);
  assert.match(worker, /role !== "client"/);
  assert.match(worker, /normalizeClientIdentityName\(identity\.clientName\).*normalizeClientIdentityName\(submittedName\)/);
  assert.match(worker, /accepted:false,version:body\.version/);
  assert.match(worker, /clientNameHash/);
  assert.match(worker, /JOURNAL_PRIVACY_CONSENT_REQUIRED/);
});

test("AI journal summary requires both journal-specific and Cloudflare/Groq consent", () => {
  const start = worker.indexOf("async function handleAiJournalSummary");
  const end = worker.indexOf("\nasync function handleCreateTelehealthSession", start);
  assert.ok(start >= 0 && end > start);
  const handler = worker.slice(start, end);
  assert.match(handler, /sourceAreaContext\.area.*ASSESSMENT_RESULTS/);
  assert.match(handler, /journalConsent\.accepted!==true/);
  assert.match(handler, /journal30-ai-summary-consent-2026-12-v1/);
  assert.match(handler, /readClientCloudflareConsent\(env,clientId,candidate\)/);
  assert.match(handler, /completedSessions/);
  assert.match(handler, /QUESTIONNAIRE_SESSION_KEYS\]\.reverse\(\)/);
  assert.doesNotMatch(handler, /body\.sessionKey/);
  assert.match(handler, /hasCompleteCloudflareConsentDisclosure/);
  assert.match(handler, /callClinicalAiModel/);
  assert.match(handler, /ai-journal-summary:/);
  assert.match(handler, /ai_journal_summary_generated/);
  assert.match(handler, /clientNameHash/);
  assert.match(handler, /sourceJournalUpdatedAt/);
  assert.match(handler, /JOURNAL_AI_PAYLOAD_TOO_LARGE/);
  assert.match(handler, /emotionKeys=\["happiness","sadness","anger","fear","disgust","anxiety"\]/);
  assert.doesNotMatch(handler, /adult-clinical-record:|client-psychological-summary:|clinical-documentation:/);
});

test("AI journal summary is only generated and displayed in Hasil Asesmen", () => {
  assert.match(worker, /url\.pathname === "\/api\/ai-journal-summary" && request\.method === "POST"/);
  assert.match(worker, /url\.pathname === "\/api\/ai-journal-summary" && request\.method === "GET"/);
  assert.match(resultsClient, /Buat ringkasan AI sementara/);
  assert.match(resultsClient, /sourceAreaContext:\{area:"ASSESSMENT_RESULTS",activeMenu:"Hasil Asesmen"\}/);
  assert.match(resultsClient, /Draf ringkasan AI tersimpan/);
  assert.match(worker, /delete\("ai-journal-summary:"\+clientId\)/);
  assert.doesNotMatch(adultRecordClient, /ai-journal-summary|ai-clinical-assistant|generateAutomaticDraft/);
});

test("journal-to-summary worksheet import remains deterministic and never invokes AI", () => {
  const start = worksheetClient.indexOf("window.importJournal30Summary = async function");
  const end = worksheetClient.indexOf("\nasync function saveClientSummary", start);
  assert.ok(start >= 0 && end > start);
  const importFunction = worksheetClient.slice(start, end);
  assert.match(importFunction, /Rekap deskriptif Jurnaling 30 Hari/);
  assert.doesNotMatch(importFunction, /api\/ai-clinical-assistant|api\/ai-journal-summary|callClinicalAiModel/);
});

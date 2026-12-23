const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const app = fs.readFileSync("app.js", "utf8");
const worker = fs.readFileSync("worker.js", "utf8");
const journal = fs.readFileSync("client-journaling.js", "utf8");
const index = fs.readFileSync("index.html", "utf8");
const journalHtml = fs.readFileSync("jurnal/index.html", "utf8");

function between(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, "Missing start marker: " + startMarker);
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, "Missing end marker: " + endMarker);
  return source.slice(start, end);
}

test("consent signatures are downscaled before transmission and have a bounded payload", () => {
  const capture = between(app, "function captureCompactConsentSignature()", "function resetConsentSignature()");
  assert.match(capture, /width: 512, height: 128/);
  assert.match(capture, /width: 384, height: 96/);
  assert.match(capture, /width: 256, height: 64/);
  assert.match(capture, /dataUrl\.length <= 120000/);
  assert.match(app, /signatureDataUrl: compactConsentSignature/);
  assert.match(app, /signatureError\.message/);
});

test("general consent stores a signature hash, not the raw Base64 image", () => {
  const save = between(worker, "async function handleSaveClientProgress", "const CLINICAL_DOCUMENTATION_FIELDS");
  assert.match(save, /readJson\(request, 262144\)/);
  assert.match(save, /signatureDataUrl\.length > 120000/);
  assert.match(save, /consentSignatureHash = await sha256Hex\(signatureDataUrl\)/);
  const stored = between(save, "record\.consentLog = {", "};");
  assert.match(stored, /signatureHash: consentSignatureHash/);
  assert.doesNotMatch(stored, /signatureDataUrl:/);
  assert.match(save, /signatureMethod: consentSignatureHash \? "touchscreen-or-pointer" : null/);
});

test("a server-side consent rejection is shown with the actual reason and HTTP status", () => {
  const save = between(app, "async function pushClientProgressToServer(payload)", "async function ensureClientShareToken()");
  assert.match(save, /\(data && data\.message\)[\s\S]*HTTP /);
  const consent = between(app, 'el("btn-begin-quiz").addEventListener', 'el("btn-next-question").addEventListener');
  assert.match(consent, /Rincian: " \+ state\.lastClientSaveError/);
});

test("general consent signature is no longer present in server-hydrated autosave state", () => {
  const apply = between(app, "function applyServerRecordToState(record)", "async function syncClientSessionFromServer()");
  assert.match(apply, /state\.consentLog = record\.consentLog \|\| state\.consentLog/);
  const save = between(worker, "async function handleSaveClientProgress", "const CLINICAL_DOCUMENTATION_FIELDS");
  assert.match(save, /record\.consentLog = \{/);
  assert.match(save, /signatureHash: consentSignatureHash/);
  const stored = between(save, "record.consentLog = {", "};");
  assert.doesNotMatch(stored, /signatureDataUrl:/);
});

test("journal privacy consent is sent for both daily entries and safety signals", () => {
  assert.match(journal, /function journalPrivacyConsentPayload\(\)/);
  assert.match(journal, /privacyConsent:journalPrivacyConsentPayload\(\)/);
  assert.match(journal, /function hasPersistedJournalConsent\(\)/);
  assert.match(journal, /return standaloneMode&&!!\(consent&&consent\.accepted===true/);
  assert.match(journal, /consentPanel\.hidden=hasPersistedJournalConsent\(\)/);
  assert.match(journal, /!el\("j30-consent"\)\.checked&&!hasPersistedJournalConsent\(\)/);
});

test("journal Worker validates and persists explicit privacy consent before accepting client content", () => {
  const handler = between(worker, "async function handleClientJournal30", "function appVersionInfo");
  assert.match(handler, /journal30-privacy-2026-12-v1/);
  assert.match(handler, /applyJournalPrivacyConsent\(store\)/);
  assert.match(handler, /privacy_consent:store\.privacy_consent\|\|null/);
  assert.match(handler, /Persetujuan privasi Jurnaling belum tercatat/);
});

test("all active consent scripts use refreshed cache keys", () => {
  assert.match(index, /app-v20261210\.js/);
  assert.match(index, /client-journaling-v20261210\.js/);
  assert.match(journalHtml, /client-journaling-v20261210\.js/);
});

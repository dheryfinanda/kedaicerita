const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs");
const worker=fs.readFileSync("worker.js","utf8");
const hivWorker=fs.readFileSync("hiv-psychosocial-worker.js","utf8");
const clinicalPage=fs.readFileSync("assessment.html","utf8");
const hivPage=fs.readFileSync("hiv-assessment.html","utf8");
const hivClient=fs.readFileSync("hiv-psychosocial-client.js","utf8");
const clinicalDashboard=fs.readFileSync("clinical-assessment-dashboard.js","utf8");
const hivDashboard=fs.readFileSync("hiv-psychosocial-dashboard.js","utf8");
const sw=fs.readFileSync("sw-v11.js","utf8");
const index=fs.readFileSync("index.html","utf8");

test("K1 and K2 have independent intake routes while clinical two-session intake remains fail-closed",()=>{
 const gate=worker.indexOf("const archivedQuestionnaireRead");
 const routes=worker.indexOf('if (url.pathname === "/api/clinical-assessment/results"');
 assert.ok(gate>=0&&routes>gate);
 assert.ok(worker.includes("pausedQuestionnaireApi && !archivedQuestionnaireRead"));
 assert.ok(worker.includes('instrument !== "K1" && instrument !== "K2"'));
 assert.ok(!worker.includes('if (instrument !== "K2")'));
 assert.ok(worker.includes("hivPsychosocialApi.createLink"));
 assert.ok(worker.includes("hivPsychosocialApi.claim"));
 assert.ok(worker.includes("hivPsychosocialApi.get"));
 assert.ok(worker.includes("hivPsychosocialApi.save"));
 assert.ok(hivWorker.includes("K1_SAFETY_PROTOCOL_VERSION"));
 assert.ok(hivWorker.includes("K1_SAFETY_PROTOCOL_REQUIRED"));
 assert.ok(hivWorker.includes("expiresInHours"));
 assert.ok(hivWorker.includes("notifyCounselorOfEvent"));
 assert.ok(!worker.includes("K1 tetap menunggu protokol tindak lanjut manusia"));
 assert.ok(!worker.includes('url.pathname === "/api/clinical-assessment/link" && request.method === "POST") return handleCreateClinicalAssessmentLink'));
});

test("historical archives and authorized examiner reviews remain routed",()=>{
 assert.ok(worker.includes('url.pathname === "/api/clinical-assessment/results" && request.method === "GET"'));
 assert.ok(worker.includes('url.pathname === "/api/clinical-assessment/review" && request.method === "POST"'));
 assert.ok(worker.includes('url.pathname === "/api/hiv-psychosocial/results" && request.method === "GET"'));
 assert.ok(worker.includes('url.pathname === "/api/hiv-psychosocial/review" && request.method === "POST"'));
});

test("Sesi 4 respondent writes require a signed link while clinical two-session intake remains blocked",()=>{
 const fn=worker.slice(worker.indexOf("async function handleSaveClientProgress"),worker.indexOf("async function handleGetClientPsychologicalSummary"));
 assert.ok(fn.includes("Kode tautan khusus wajib disertakan"));
 assert.ok(fn.includes("questionnaireLink.sessionKey !== sessionKey"));
 assert.ok(fn.includes("QUESTIONNAIRE_SESSION_KEYS.includes(questionnaireLink.sessionKey)"));
 assert.ok(fn.includes("validateSessionSubmission(sessionKey, body.submission, true)"));
 assert.ok(fn.includes("client_record_session_progress_save"));
 assert.ok(fn.includes("buildClientRecordMutationPatch(baseRecord,record"));
 assert.doesNotMatch(fn,/ASESMEN_KV\.put\("client:" \+ clientId/);
 assert.ok(worker.includes("Alur asesmen klinis dua sesi masih menunggu verifikasi kesiapan operasional dan keselamatan"));
});

test("K1 and K2 respondent flow restores both instruments with separate consent and q19e safety guidance",()=>{
 assert.ok(clinicalPage.includes("PENGISIAN DINONAKTIFKAN"));
 assert.ok(hivPage.includes('id="consent-panel"'));
 assert.ok(hivPage.includes('id="quiz-panel"'));
 assert.ok(hivPage.includes("hiv-psychosocial-client.js?v=20261221-k1-q09-na-v1"));
 assert.ok(hivPage.includes("K1 berlaku 24 jam dan K2 berlaku 7 hari"));
 assert.ok(hivClient.includes("K1_CONSENT_VERSION"));
 assert.ok(hivClient.includes("Respons ini memerlukan tindak lanjut langsung"));
 assert.ok(hivClient.includes("q19e positif akan menjadi sinyal prioritas"));
 assert.ok(hivWorker.includes("expectedConsentVersion"));
 assert.ok(worker.includes("clinical-assessment-client.js"));
 assert.ok(!worker.includes("hiv-psychosocial-client.js.*status:410"));
});

test("counselor dashboard issues K1 only after human coverage confirmation and retains K2",()=>{
 assert.ok(clinicalDashboard.includes("STATUS PENGISIAN"));
 assert.ok(!clinicalDashboard.includes("/api/clinical-assessment/link"));
 assert.ok(clinicalDashboard.includes("clinical-assessment/results"));
 assert.ok(clinicalDashboard.includes("clinical-assessment/review"));
 assert.ok(hivDashboard.includes("Buat tautan K1"));
 assert.ok(hivDashboard.includes("Buat tautan K2"));
 assert.ok(hivDashboard.includes("hiv-k1-human-coverage"));
 assert.ok(hivDashboard.includes("safetyProtocolAccepted=true"));
 assert.ok(hivDashboard.includes("human-follow-up-2026-12-v1"));
 assert.ok(hivDashboard.includes("K1 berlaku 24 jam"));
 assert.ok(hivDashboard.includes("hiv-psychosocial-results-ui"));
});

test("PWA refreshes the K1/K2 respondent assets without reintroducing blocked clinical client or QR modules",()=>{
 assert.ok(sw.includes("asesmen-klinis-shell-v81-hasil-terpadu-v1-"));
 assert.ok(sw.includes("hiv-psychosocial-client.js?v=20261221-k1-q09-na-v1"));
 assert.ok(sw.includes("hiv-psychosocial-dashboard.js?v=20261211-k2-qr-popup-v1"));
 assert.ok(!sw.includes("clinical-assessment-client.js"));
 assert.ok(sw.includes("qrcodejs.js?v=20261211-k2-qr-v1"));
 assert.ok(sw.includes("/jurnal.html"));
 assert.ok(index.includes("client-journaling-v20261210.js"));
 assert.ok(index.includes("qrcodejs.js?v=20261211-k2-qr-v1"));
});

test("Jurnaling Klien API remains available",()=>{
 assert.ok(worker.includes('"/api/journal/30days","/api/journal/30days/feedback","/api/journal/30days/signal"'));
 assert.ok(worker.includes("async function handleClientJournal30("));
});

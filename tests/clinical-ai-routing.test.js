const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const worker = fs.readFileSync("worker.js", "utf8");
const multiProvider = fs.readFileSync("multi-provider-tri-ai.js", "utf8");
const app = fs.readFileSync("app.js", "utf8");
const html = fs.readFileSync("index.html", "utf8");

test("clinical AI routing never redirects an unapproved provider to Gemini", () => {
  const start = worker.indexOf("async function callClinicalAiModel");
  const end = worker.indexOf("\nasync function claimAiGenerationSlot", start);
  assert.ok(start >= 0 && end > start);
  const router = worker.slice(start, end);
  assert.match(router, /AI_ENABLED/);
  assert.match(router, /CLINICAL_GATE_ENABLED/);
  assert.match(router, /PREVIEW_ISOLATED/);
  assert.match(router, /evaluateStrictClinicalGate/);
  assert.match(router, /invokeApprovedProviderOnce/);
  assert.doesNotMatch(router, /DPA_APPROVED_PROVIDERS/);
  assert.match(router, /CLINICAL_AI_CLINICAL_SCOPE_APPROVED_PROVIDERS/);
  assert.match(worker, /async function handleGeneralAssistantChat/);
  assert.doesNotMatch(worker, /function isAllowedCopilotTopic/);
  assert.doesNotMatch(router, /callGeminiClinicalModel\(/);
  assert.doesNotMatch(router, /callAnthropicClinicalModel\(/);
});

test("clinical audit HMAC reads the versioned production secret binding", () => {
  const start = worker.indexOf("function getClinicalAuditHmacSecret");
  const end = worker.indexOf("\n}", start) + 2;
  assert.ok(start >= 0 && end > start);
  const sandbox = {};
  vm.runInNewContext(worker.slice(start, end) + "\nglobalThis.getClinicalAuditHmacSecret = getClinicalAuditHmacSecret;", sandbox);
  assert.equal(sandbox.getClinicalAuditHmacSecret({ CLINICAL_AUDIT_HMAC_KEY_V1: "v".repeat(32) }), "v".repeat(32));
  assert.equal(sandbox.getClinicalAuditHmacSecret({ CLINICAL_AUDIT_HMAC_KEY: "l".repeat(32) }), "l".repeat(32));
  assert.equal(sandbox.getClinicalAuditHmacSecret({}), "");
});

test("clinical provider request HMAC is durably written before either provider can be invoked", () => {
  const start = worker.indexOf("async function callClinicalAiModel");
  const end = worker.indexOf("\nasync function claimAiGenerationSlot", start);
  assert.ok(start >= 0 && end > start);
  const router = worker.slice(start, end);
  const requestAudit = router.indexOf('"clinical_ai_provider_request_started_hmac"');
  const auditCall = router.lastIndexOf("await appendClinicalAudit(", requestAudit);
  const hmacCall = router.indexOf("createClinicalAiAuditHmac(");
  const providerCall = router.indexOf("invokeApprovedProviderOnce({");
  assert.ok(requestAudit >= 0 && auditCall >= 0 && hmacCall >= 0 && providerCall > requestAudit);
  assert.ok(hmacCall < auditCall && auditCall < requestAudit && requestAudit < providerCall);
  assert.match(router.slice(auditCall, providerCall), /await appendClinicalAudit/);
  assert.ok(router.includes('provider: requestedProvider'));
  assert.match(router, /status: "provider_request_authorized"/);
});

test("five-provider clinical routing enforces per-provider scope, validation, and client consent", () => {
  const start = worker.indexOf("async function callClinicalAiModel");
  const end = worker.indexOf("\nasync function claimAiGenerationSlot", start);
  const router = worker.slice(start, end);
  for (const provider of ["gemini", "grok", "qwen", "openrouter", "xai"]) {
    assert.match(router, new RegExp(provider + ": \\{"));
  }
  assert.match(router, /providerConsentMap\[provider\] === "setuju"/);
  assert.match(router, /runSequentialClinicalProviderAttempts\(providerOrder, async candidate =>/);
  assert.match(router, /candidateGate = evaluateStrictClinicalGate\(candidateContext, env\)/);
  assert.match(router, /selectedProvider !== requestedProvider/);
  assert.match(router, /runSequentialClinicalProviderAttempts\(providerOrder/);
  assert.match(multiProvider, /startsWith\("AI_PROVIDER_"\)/);
  assert.match(router, /AI_CLIENT_PROVIDER_CONSENT_REQUIRED/);
  assert.match(router, /requestedProvider/);
  assert.match(router, /invokeApprovedProviderOnce/);
  assert.doesNotMatch(router, /DPA_APPROVED_PROVIDERS/);
  assert.match(router, /CLINICAL_AI_CLINICAL_SCOPE_APPROVED_PROVIDERS/);
  assert.match(router, /humanReviewRequired: true/);
  assert.match(router, /diagnosisFinalized: false/);
});

test("Gemini opt-out is not misinterpreted as Anthropic opt-out", async () => {
  const start = worker.indexOf("async function readClientAnthropicConsent");
  const end = worker.indexOf("\n}\n", start) + 3;
  assert.ok(start >= 0 && end > start);
  const sandbox = {
    env: {
      ASESMEN_KV: {
        get: async key => {
          assert.equal(key, "clinical-documentation:CLIENT-TEST");
          return JSON.stringify({
            consentStatus: "setuju",
            aiAnthropicConsent: "setuju",
            aiAnthropicConsentNotes: "Klien menyetujui penggunaan Anthropic/Claude setelah penjelasan."
          });
        }
      }
    }
  };
  vm.runInNewContext(worker.slice(start, end) + "\nglobalThis.readClientAnthropicConsent = readClientAnthropicConsent;", sandbox);
  const consent = await sandbox.readClientAnthropicConsent(sandbox.env, "CLIENT-TEST", "sesi1");
  assert.equal(consent.consentStatus, "setuju");
  assert.equal(consent.aiAnthropicConsent, "setuju");
  assert.match(consent.aiAnthropicConsentNotes, /Anthropic/);
});

test("an explicit Anthropic refusal overrides stale consent notes", async () => {
  const start = worker.indexOf("async function readClientAnthropicConsent");
  const end = worker.indexOf("\n}\n", start) + 3;
  const sandbox = {
    env: {
      ASESMEN_KV: {
        get: async () => JSON.stringify({
          consentStatus: "setuju",
          aiAnthropicConsent: "menolak",
          aiAnthropicConsentNotes: "Old consent note"
        })
      }
    }
  };
  vm.runInNewContext(worker.slice(start, end) + "\nglobalThis.readClientAnthropicConsent = readClientAnthropicConsent;", sandbox);
  const consent = await sandbox.readClientAnthropicConsent(sandbox.env, "CLIENT-TEST", "sesi1");
  assert.equal(consent.aiAnthropicConsent, "menolak");
  assert.equal(consent.aiAnthropicConsentNotes, "");
});

test("AI generation quota remains disabled by application policy", () => {
  assert.doesNotMatch(worker, /Batas AI tercapai: maksimal 5 pembuatan draf/);
});

test("global external clinical AI kill switch is enforced centrally before provider calls", async () => {
  const start = worker.indexOf("async function callClinicalAiModel");
  const end = worker.indexOf("\nasync function claimAiGenerationSlot", start);
  assert.ok(start >= 0 && end > start);
  const sandbox = {
    adapterCalled: false,
    callAnthropicClinicalModel: async () => {
      sandbox.adapterCalled = true;
      return { text: "not expected" };
    }
  };
  vm.runInNewContext(worker.slice(start, end) + "\nglobalThis.invoke = callClinicalAiModel;", sandbox);
  await assert.rejects(
    sandbox.invoke(
      { AI_CLINICAL_EXTERNAL_PROVIDERS_ENABLED: "false", AI_CLINICAL_PRIMARY_PROVIDER: "anthropic" },
      "synthetic prompt", "synthetic content",
      { consentStatus: "setuju", aiAnthropicConsent: "setuju", aiAnthropicConsentNotes: "synthetic approval" },
      {}
    ),
    error => error.code === "AI_DISABLED_IN_CONFIG"
  );
  assert.equal(sandbox.adapterCalled, false);
});

test("Gemini clinical code has no reachable API integration or stale model constant", () => {
  assert.doesNotMatch(worker, /GEMINI_CLINICAL_MODEL/);
  assert.doesNotMatch(worker, /gemini-3\.8-flash/);
  assert.doesNotMatch(worker, /generativelanguage\.googleapis\.com/);
  assert.match(worker, /GEMINI_CLINICAL_USE_RESTRICTED/);
});

test("Cloudflare clinical status reads the same approval flag used by deployment configuration", () => {
  assert.match(worker, /AI_CLINICAL_CLOUDFLARE_APPROVED/);
  assert.doesNotMatch(worker, /AI_CLOUDFLARE_CLINICAL_APPROVED/);
});


test("clinical draft endpoint is wired to Cloudflare/Groq consent, not legacy Anthropic selection", () => {
  const start = worker.indexOf("async function handleAiClinicalAssistant");
  const end = worker.indexOf("\nasync function ", start + 10);
  assert.ok(start >= 0 && end > start);
  const handler = worker.slice(start, end);
  assert.match(handler, /readClientCloudflareConsent/);
  assert.match(handler, /aiCloudflareConsent === "setuju"/);
  assert.match(handler, /callClinicalAiModel/);
  assert.doesNotMatch(handler, /selectedProvider !== "anthropic"/);
  assert.doesNotMatch(handler, /readClientAnthropicConsent/);
});

test("clinical provider preflight requires explicit Cloudflare-specific consent", () => {
  const start = worker.indexOf("async function callClinicalAiModel");
  const end = worker.indexOf("\nasync function claimAiGenerationSlot", start);
  assert.ok(start >= 0 && end > start);
  const router = worker.slice(start, end);
  assert.match(router, /consent\.aiCloudflareConsent === "setuju"/);
  assert.match(router, /consent\.aiCloudflareConsentNotes/);
  assert.doesNotMatch(router, /consent\.aiProcessingConsent === "setuju"/);
});

test("Qwen consent requires a matching signed client record and counselor documentation", async () => {
  const disclosureStart = worker.indexOf("function hasCompleteCloudflareConsentDisclosure");
  const start = worker.indexOf("async function readClientCloudflareConsent");
  const end = worker.indexOf("\nasync function generateAutomaticDeterministicClinicalDraft", start);
  assert.ok(disclosureStart >= 0 && start > disclosureStart && end > start);
  const helperSource = worker.slice(disclosureStart, end);
  const now = new Date().toISOString();
  const documentation = {
    consentStatus: "setuju",
    aiCloudflareConsent: "setuju",
    aiCloudflareConsentNotes: "Cloudflare Workers AI digunakan untuk tujuan menyusun draf dari data asesmen minimum; wilayah pemrosesan Indonesia; retensi dijelaskan; klien berhak menolak atau menarik persetujuan."
  };
  const legacyClient = {
    clientName: "Synthetic Client",
    aiConsentsBySession: { sesi1: {
      accepted: true, version: "gemini-client-ai-consent-2026-12-v1",
      provider: "google-gemini", acceptedAt: now,
      signatureHash: "a".repeat(64), clientNameAtConsent: "Synthetic Client"
    } }
  };
  const store = new Map([
    ["clinical-documentation:CLIENT-SYNTHETIC", JSON.stringify(documentation)],
    ["client:CLIENT-SYNTHETIC", JSON.stringify(legacyClient)]
  ]);
  const sandbox = { env: { ASESMEN_KV: { get: async key => store.get(key) || null } } };
  vm.runInNewContext(
    'const CLOUDFLARE_GROQ_CLIENT_AI_CONSENT_VERSION = "cloudflare-groq-client-ai-consent-2026-12-v1";\n' +
    'const QWEN_CLIENT_AI_CONSENT_VERSION = "qwen-client-ai-consent-2026-12-v1";\n' +
    'const FIVE_PROVIDER_CLIENT_AI_CONSENT_VERSION = "five-provider-client-ai-consent-2026-12-v2";\n' +
    helperSource + '\nglobalThis.readConsent = readClientCloudflareConsent;',
    sandbox
  );
  const legacyConsent = await sandbox.readConsent(sandbox.env, "CLIENT-SYNTHETIC", "sesi1");
  assert.notEqual(legacyConsent.aiCloudflareConsent, "setuju");

  const signedEntry = {
    accepted: true, version: "qwen-client-ai-consent-2026-12-v1", provider: "qwen",
    acceptedAt: now, signatureHash: "b".repeat(64), clientNameAtConsent: "Synthetic Client",
    providerConsentVersion: "five-provider-client-ai-consent-2026-12-v2",
    providerConsentSignatureHash: "c".repeat(64), providerConsentAcceptedAt: now,
    providerConsents: { qwen: true }
  };
  const signedClient = { clientName: "Synthetic Client", aiConsentsBySession: { sesi1: signedEntry } };
  store.set("client:CLIENT-SYNTHETIC", JSON.stringify(signedClient));
  const validConsent = await sandbox.readConsent(sandbox.env, "CLIENT-SYNTHETIC", "sesi1");
  assert.equal(validConsent.aiCloudflareConsent, "setuju");
  assert.equal(validConsent.aiConsentSource, "client_digital_consent_and_counselor_documentation");
  assert.equal(validConsent.aiProviderConsents.qwen, "setuju");

  const affirmativeClient = {
    clientName: "Synthetic Client",
    aiConsentsBySession: { affirmative: {
      ...signedEntry, clientNameAtConsent: "Synthetic Client"
    } }
  };
  store.set("client:CLIENT-SYNTHETIC", JSON.stringify(affirmativeClient));
  const affirmativeConsent = await sandbox.readConsent(sandbox.env, "CLIENT-SYNTHETIC", "affirmative");
  assert.equal(affirmativeConsent.aiCloudflareConsent, "setuju");
});

test("client processing consent is covered by the signed form, versioned and provider-bound", () => {
  assert.match(html, /id="consent-auto-processing-notice"/);
  assert.doesNotMatch(html, /id="consent-ai-qwen-checkbox"/);
  assert.match(html, /dirangkum secara otomatis oleh sistem komputer cerdas milik penyedia teknologi pihak ketiga/);
  assert.match(app, /aiQwenConsent: qwenConsentSelected/);
  assert.match(app, /qwen-client-ai-consent-2026-12-v1/);
  const start = worker.indexOf("const qwenConsentSelected = consent.aiQwenConsent === true || consent.aiCloudflareGroqConsent === true");
  assert.ok(start >= 0);
  const block = worker.slice(start, worker.indexOf("if (!record.consentsBySession", start));
  assert.match(block, /QWEN_CLIENT_AI_CONSENT_VERSION/);
  assert.match(block, /aiQwenConsentProvider: qwenConsentSelected \? "qwen"/);
  assert.match(block, /consentSignatureHash/);
});

test("provider consent disclosure requires purpose, data, region, retention and withdrawal rights", () => {
  const start = worker.indexOf("function hasCompleteCloudflareConsentDisclosure");
  const end = worker.indexOf("\nasync function readClientCloudflareConsent", start);
  assert.ok(start >= 0 && end > start);
  const sandbox = {};
  vm.runInNewContext(worker.slice(start, end) + "\nglobalThis.validateDisclosure = hasCompleteCloudflareConsentDisclosure;", sandbox);
  assert.equal(sandbox.validateDisclosure("Cloudflare Workers AI untuk tujuan menyusun draf dari data asesmen; wilayah pemrosesan Indonesia; retensi 30 hari; hak menolak atau menarik persetujuan."), true);
  assert.equal(sandbox.validateDisclosure("Cloudflare digunakan untuk membuat analisis."), false);
});

test("every clinical Copilot provider invocation binds the requested session into consent and audit context", () => {
  const start = worker.indexOf("async function callClinicalAiModel");
  const end = worker.indexOf("\nasync function claimAiGenerationSlot", start);
  assert.ok(start >= 0 && end > start);
  const router = worker.slice(start, end);
  assert.match(router, /config\.sessionKey/);
  assert.match(router, /sessionKey: config\.sessionKey/);
  assert.match(router, /CLINICAL_AI_AUDIT_SESSION_REQUIRED/);
  assert.match(router, /const candidateAuditEvent = \{/);
  assert.match(router, /auditEvent\.sessionKey/);
  assert.match(worker, /sessionKey: String\(event\.sessionKey \|\| ""\)/);
  const handlerStart = worker.indexOf("async function handleAiClinicalAssistant");
  const handlerEnd = worker.indexOf("\nasync function ", handlerStart + 10);
  const handler = worker.slice(handlerStart, handlerEnd);
  assert.match(handler, /clientId,sessionKey:requestedSessionKey,clientName:String\(clientRecord\.clientName\|\|""\),actor/);
  assert.match(handler, /requestedSessionKey = String\(body\.sessionKey/);
  assert.doesNotMatch(handler, /generate_session_record_ai_draft|clientId,sessionKey,clientName:String\(clientRecord\.clientName\|\|""\),actor/);
  assert.match(handler, /responseSchema:clinicalSchema,timeoutMs:45000,clientId,sessionKey,clientName:String\(clientForAnalysis\.clientName\|\|""\),actor/);
});

test("all clinical AI call sites pass the server-known client name to privacy sanitization", () => {
  assert.match(worker, /sanitizeClinicalPayloadForAI\(parsed, \[config\.clientName/);
  const handler = worker.slice(worker.indexOf("async function handleAiClinicalAssistant"), worker.indexOf("async function handleGetAdultClinicalRecord"));
  assert.match(handler, /sessionKey:requestedSessionKey,clientName:String\(clientRecord\.clientName\|\|""\)/);
  assert.doesNotMatch(handler, /sessionKey,clientName:String\(clientRecord\.clientName\|\|""\)/);
  assert.match(handler, /sessionKey,clientName:String\(clientForAnalysis\.clientName\|\|""\)/);
});

test("clinical endpoint passes JSON response schema into the selected provider executor", () => {
  const start = worker.indexOf("async function callClinicalAiModel");
  const end = worker.indexOf("\nasync function claimAiGenerationSlot", start);
  assert.ok(start >= 0 && end > start);
  const router = worker.slice(start, end);
  assert.ok(router.includes('outputContract: config.responseMimeType === "application/json"'));
  assert.ok(router.includes("schema: config.responseSchema || null"));
});

test("clinical report endpoint requests all seven required structured JSON sections", () => {
  const start = worker.indexOf("const clinicalSchema = {");
  const end = worker.indexOf("let structuredSections = null;", start);
  assert.ok(start >= 0 && end > start);
  const schema = worker.slice(start, end);
  for (const key of ["scoringResult","recommendationDirection","normAndCutoffInterpretation","protocolValidityEvaluation","crossValidationTriangulation","caseConceptualization","clinicalIssuesAndFollowUp"]) {
    assert.ok(schema.includes(key), "missing required schema key: " + key);
  }
});

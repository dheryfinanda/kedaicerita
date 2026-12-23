import test from "node:test";
import assert from "node:assert/strict";
import { evaluateStrictClinicalGate, invokeApprovedProviderOnce, parseActiveProviderList, parseApprovedProviderList } from "../strict-clinical-ai-gate.js";

function createValidContext(overrides = {}) {
  return {
    clinicalRoleVerified: true, consentVerified: true, piiSanitizedBackend: true,
    hmacValid: true, checkpointValid: true, requestedProvider: "gemini",
    isClinicalData: true,
    providerApprovalMap: {
      gemini: { dpaApproved: true, providerValidated: true, clinicalScopeAllowed: true, sensitiveMediaScopeAllowed: true },
      groq: { dpaApproved: false, providerValidated: false, clinicalScopeAllowed: false },
      qwen: { dpaApproved: false, providerValidated: false, clinicalScopeAllowed: false }
    },
    ...overrides
  };
}
function createProdEnv(overrides = {}) {
  return {
    APP_VERSION: "1.44", ANDROID_VERSION_CODE: "25", APP_ENV: "production",
    IS_PREVIEW: "false", PREVIEW_AI_ISOLATED_ENABLED: "false",
    AI_ENABLED: "true", CLINICAL_GATE_ENABLED: "true",
    ACTIVE_AI_PROVIDERS: "gemini,grok,qwen,openrouter,xai",
    CLINICAL_AI_CLINICAL_SCOPE_APPROVED_PROVIDERS: "gemini", CLINICAL_AI_MEDIA_SCOPE_APPROVED_PROVIDERS: "gemini", ...overrides
  };
}

test("menolak saat AI_ENABLED tidak aktif", () => {
  const res = evaluateStrictClinicalGate(createValidContext(), createProdEnv({ AI_ENABLED: "false" }));
  assert.equal(res.allowed, false);
  assert.equal(res.code, "AI_DISABLED_IN_CONFIG");
  assert.equal(res.releaseMeta.appVersion, "1.44");
  assert.equal(res.releaseMeta.androidVersionCode, 25);
});

test("mengisolasi lingkungan preview secara default", () => {
  const res = evaluateStrictClinicalGate(createValidContext(),
    createProdEnv({ APP_ENV: "preview", IS_PREVIEW: "true" }));
  assert.equal(res.allowed, false);
  assert.equal(res.code, "PREVIEW_ISOLATED");
});

test("menutup gerbang jika consent atau sanitasi backend belum lolos", () => {
  const env = createProdEnv();
  assert.equal(evaluateStrictClinicalGate(createValidContext({ consentVerified: false }), env).code,
    "BACKEND_CONSENT_REQUIRED");
  assert.equal(evaluateStrictClinicalGate(createValidContext({ piiSanitizedBackend: false }), env).code,
    "BACKEND_PII_SANITIZATION_REQUIRED");
});

test("mewajibkan HMAC dan checkpoint valid", () => {
  const env = createProdEnv();
  const badHmac = evaluateStrictClinicalGate(createValidContext({ hmacValid: false }), env);
  assert.equal(badHmac.code, "HMAC_SIGNATURE_INVALID");
  assert.equal(badHmac.httpStatus, 401);
  const badCheckpoint = evaluateStrictClinicalGate(createValidContext({ checkpointValid: false }), env);
  assert.equal(badCheckpoint.code, "SESSION_CHECKPOINT_INVALID");
  assert.equal(badCheckpoint.httpStatus, 409);
});

test("memblokir provider yang tidak aktif atau belum tervalidasi tanpa fallback", async () => {
  const called = [];
  const out = await invokeApprovedProviderOnce({
    requestCtx: createValidContext({ requestedProvider: "qwen" }),
    env: createProdEnv({ ACTIVE_AI_PROVIDERS: "gemini" }),
    sanitizedPayload: { anonymized: true },
    executor: async provider => { called.push(provider); return "must not run"; }
  });
  assert.equal(out.ok, false);
  assert.equal(out.status, 428);
  assert.equal(out.body.code, "PROVIDER_INACTIVE_OR_VALIDATION_PENDING");
  assert.equal(out.body.fallbackUsed, false);
  assert.deepEqual(called, []);
});

test("membuka gerbang dan memanggil tepat satu provider yang disetujui", async () => {
  const called = [];
  const out = await invokeApprovedProviderOnce({
    requestCtx: createValidContext(),
    env: createProdEnv(),
    sanitizedPayload: { anonymized: true, notes: "sanitized-clinical-input" },
    executor: async (provider, payload) => {
      called.push(provider);
      return { provider, receivedKeys: Object.keys(payload) };
    }
  });
  assert.equal(out.ok, true);
  assert.equal(out.status, 200);
  assert.equal(out.body.aiActive, true);
  assert.equal(out.body.clinicalGateOpen, true);
  assert.equal(out.body.provider, "gemini");
  assert.equal(out.body.fallbackUsed, false);
  assert.equal(out.body.version, "1.44");
  assert.equal(out.body.androidVersionCode, 25);
  assert.deepEqual(called, ["gemini"]);
});

test("clinical scope allowlist must explicitly approve the selected provider", () => {
  assert.equal(evaluateStrictClinicalGate(createValidContext(), createProdEnv({ CLINICAL_AI_CLINICAL_SCOPE_APPROVED_PROVIDERS: "" })).code, "PROVIDER_INACTIVE_OR_VALIDATION_PENDING");
  assert.equal(evaluateStrictClinicalGate(createValidContext(), createProdEnv({ CLINICAL_AI_CLINICAL_SCOPE_APPROVED_PROVIDERS: "" })).code, "PROVIDER_INACTIVE_OR_VALIDATION_PENDING");
  assert.equal(evaluateStrictClinicalGate(createValidContext(), createProdEnv({ CLINICAL_AI_CLINICAL_SCOPE_APPROVED_PROVIDERS: "qwen" })).code, "PROVIDER_INACTIVE_OR_VALIDATION_PENDING");
});

test("tidak menganggap policy provider yang hilang sebagai persetujuan", () => {
  const ctx = createValidContext({ providerApprovalMap: {} });
  const res = evaluateStrictClinicalGate(ctx, createProdEnv());
  assert.equal(res.allowed, false);
  assert.equal(res.code, "PROVIDER_INACTIVE_OR_VALIDATION_PENDING");
});

test("maintains parser export compatibility and normalizes active provider names", () => {
  const csv = " Gemini, qwen,gemini,, OPENROUTER ";
  assert.deepEqual(parseActiveProviderList(csv), ["gemini", "qwen", "openrouter"]);
  assert.deepEqual(parseApprovedProviderList(csv), parseActiveProviderList(csv));
});

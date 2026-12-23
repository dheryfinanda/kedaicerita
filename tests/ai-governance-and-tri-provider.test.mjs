import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { assertAiAllowedForArea, isAiBlockedArea } from "../ai-area-lock.js";
import { sanitizeClinicalPayloadForAI, prepareGovernedAIRequest, CLINICAL_AI_DRAFT_STATUS } from "../ai-privacy-guard.js";
import { runTriProviderAi, FIVE_AI_PROVIDERS, CLINICAL_AI_PROVIDERS, resolveFiveProviderExecutor, getProviderVendorKey, dedupeProviderCandidates, isRetryableClinicalProviderFailure } from "../multi-provider-tri-ai.js";
import { evaluateStrictClinicalGate } from "../strict-clinical-ai-gate.js";

test("AI blocked on Summary Workspace and Client Records routes", () => {
  for (const context of [
    { area: "SUMMARY_WORKSPACE" },
    { area: "LEMBAR_KERJA_RINGKASAN" },
    { route: "/lembar-kerja-ringkasan" },
    { module: "client-records.js" },
    { route: "/api/adult-clinical-record", module: "rekam-klinis-dewasa" }
  ]) {
    assert.equal(isAiBlockedArea(context), true);
    assert.throws(() => assertAiAllowedForArea(context), error => error.code === "AI_AREA_BLOCKED" && error.status === 403);
  }
  assert.equal(assertAiAllowedForArea({ area: "DRAWING_SESSION", route: "/sesi-menggambar" }), true);
});

test("Rekam Klien has no AI generation or AI-derived review unlock", () => {
  const ui = readFileSync("rekam-klinis-dewasa.js", "utf8");
  const worker = readFileSync("worker.js", "utf8");
  assert.doesNotMatch(ui, /aiDraftStatus|generateAutomaticDraft|\/api\/ai-clinical-assistant/);
  assert.match(ui, /reviewStatus === "reviewed"/);
  assert.doesNotMatch(worker, /generate_session_record_ai_draft/);
  assert.match(worker, /if \(body\.action === "generate-session-record"\) \{\s*return jsonResponse\(\{ok:false,code:"AI_AREA_BLOCKED"/);
  assert.match(worker, /reviewStatus: "reviewed"/);
  assert.doesNotMatch(worker, /aiDraftStatus: "reviewed"/);
});

test("sanitizes client name, NIK, phone, email and identity URLs", () => {
  const clean = sanitizeClinicalPayloadForAI({
    clientName: "Budi Santoso",
    nik: "1234567890123456",
    phone: "081234567890",
    email: "budi@example.test",
    address: "Jl. Contoh No. 1",
    birthDate: "1990-01-02",
    age: 36,
    clinicalNotes: "Budi Santoso memiliki NIK 1234567890123456 dan kontak 081234567890 serta budi@example.test",
    photoUrl: "https://example.test/ktp.jpg",
    instrumentScores: { phq9: 7 }
  });
  const serialized = JSON.stringify(clean);
  for (const forbidden of ["Budi Santoso", "1234567890123456", "081234567890", "budi@example.test", "Jl. Contoh", "1990-01-02", "ktp.jpg"]) {
    assert.equal(serialized.includes(forbidden), false, forbidden + " must not leave sanitized payload");
  }
  assert.equal(clean.instrumentScores.phq9, 7);
  assert.equal(clean.ageBracket, "35-39 tahun");
  assert.equal(clean._privacyMeta.sanitizationApplied, true);
});

test("sanitizer removes snake_case, nested name aliases, identity URLs and ISO DOB from free text", () => {
  const clean = sanitizeClinicalPayloadForAI({
    client_name: "Siti Rahma",
    participant_name: "Siti Rahma",
    profile: { full_name: "Siti Rahma", birth_date: "1994-02-03", photo_url: "https://example.test/ktp.png" },
    clinical_notes: "Siti Rahma lahir 1994-02-03, NIK 1234567890123456, kontak 081234567890, email siti@example.test, alamat Jl. Melati No. 2"
  });
  const serialized = JSON.stringify(clean);
  for (const forbidden of ["Siti Rahma", "1994-02-03", "1234567890123456", "081234567890", "siti@example.test", "ktp.png", "Jl. Melati"]) {
    assert.equal(serialized.includes(forbidden), false, forbidden + " must not leave sanitized payload");
  }
  assert.equal(clean.profile.full_name, "[KLIEN]");
  assert.equal(clean.profile.birth_date, "[TANGGAL_LAHIR_DISAMARKAN]");
  assert.equal(clean.profile.photo_url, "[URL_IDENTITAS_DIHAPUS]");
});

test("consent and clinician identity are mandatory; output receives draft governance tag", () => {
  assert.throws(() => prepareGovernedAIRequest({
    areaContext: { area: "DRAWING_SESSION" }, consentRecord: {}, rawClinicalData: {},
    featureType: "ASSESSMENT", clinicianId: "clinician-1"
  }), error => error.code === "PRIVACY_BLOCK");
  const prepared = prepareGovernedAIRequest({
    areaContext: { area: "QUESTIONNAIRE" },
    consentRecord: { aiProcessingConsent: true, aiConsentNotes: "purpose explained", consentedAt: "2026-12-16T00:00:00Z" },
    rawClinicalData: { clientName: "Budi Santoso", clinicalNotes: "Budi Santoso" },
    featureType: "ASSESSMENT", clinicianId: "clinician-1"
  });
  assert.equal(prepared.governanceTag.status, CLINICAL_AI_DRAFT_STATUS);
  assert.equal(JSON.stringify(prepared.payload).includes("Budi Santoso"), false);
});

test("legacy router rejects fallback to another provider", async () => {
  const calls = [];
  await assert.rejects(runTriProviderAi({
    prompt: "buat draf anonim",
    preferredOrder: ["gemini", "grok"],
    providers: {
      gemini: async () => { calls.push("gemini"); return "hasil"; },
      grok: async () => { calls.push("grok"); return "hasil lain"; }
    }
  }), error => error.code === "MULTI_PROVIDER_ROUTING_DISABLED");
  assert.deepEqual(calls, []);
});

test("legacy router rejects parallel provider fan-out", async () => {
  const calls = [];
  await assert.rejects(runTriProviderAi({
    prompt: "deskripsikan gambar anonim",
    provider: "gemini",
    strategy: "parallel",
    providers: {
      gemini: async () => { calls.push("gemini"); return "deskripsi"; }
    }
  }), error => error.code === "MULTI_PROVIDER_ROUTING_DISABLED");
  assert.deepEqual(calls, []);
});

test("legacy router permits exactly one explicit supported provider", async () => {
  const calls = [];
  const result = await runTriProviderAi({
    prompt: "buat draf anonim",
    provider: "grok",
    providers: {
      grok: async () => { calls.push("grok"); return "hasil Grok"; },
      gemini: async () => { calls.push("gemini"); return "hasil Gemini"; }
    }
  });
  assert.deepEqual(calls, ["grok"]);
  assert.equal(result.provider, "grok");
  assert.equal(result.fallbackUsed, false);
  assert.equal(result.output, "hasil Grok");
});

test("five provider registry is explicit and stable", () => {
  assert.deepEqual(FIVE_AI_PROVIDERS, ["gemini", "grok", "qwen", "openrouter", "xai"]);
});

test("GroqCloud is registered as a sixth independent provider while legacy five-provider export stays stable", () => {
  assert.deepEqual(FIVE_AI_PROVIDERS, ["gemini", "grok", "qwen", "openrouter", "xai"]);
  assert.deepEqual(CLINICAL_AI_PROVIDERS, ["gemini", "grok", "qwen", "openrouter", "xai", "groq"]);
  assert.equal(getProviderVendorKey("groq"), "groq");
  assert.notEqual(getProviderVendorKey("groq"), getProviderVendorKey("grok"));
});

test("Groq clinical gate stays closed unless DPA, scope, model validation and explicit activation are all present", () => {
  const requestCtx = {
    clinicalRoleVerified: true, consentVerified: true, piiSanitizedBackend: true,
    hmacValid: true, checkpointValid: true, isClinicalData: true,
    requestedProvider: "groq",
    providerApprovalMap: { groq: {
      dpaApproved: true, providerValidated: true, clinicalScopeAllowed: true
    } }
  };
  const env = {
    AI_ENABLED: "true", CLINICAL_GATE_ENABLED: "true",
    DPA_APPROVED_PROVIDERS: "groq",
    CLINICAL_AI_CLINICAL_SCOPE_APPROVED_PROVIDERS: "groq"
  };
  const inactive = evaluateStrictClinicalGate(requestCtx, env);
  assert.equal(inactive.allowed, false);
  assert.equal(inactive.code, "PROVIDER_INACTIVE_OR_VALIDATION_PENDING");
  const active = evaluateStrictClinicalGate(requestCtx, {
    ...env, ACTIVE_AI_PROVIDERS: "groq"
  });
  assert.equal(active.allowed, true);
  assert.equal(active.provider, "groq");
});

test("Grok and xAI aliases resolve to one vendor and cannot create duplicate failover", () => {
  assert.equal(getProviderVendorKey("grok"), "xai");
  assert.equal(getProviderVendorKey("xai"), "xai");
  assert.equal(getProviderVendorKey("qwen"), "qwen");
  assert.equal(getProviderVendorKey("unknown"), "");
  assert.deepEqual(
    dedupeProviderCandidates(["grok", "qwen", "xai", "openrouter", "gemini", "groq", "grok"]),
    ["grok", "qwen", "openrouter", "gemini", "groq"]
  );
  assert.deepEqual(
    dedupeProviderCandidates(["xai", "openrouter", "grok"]),
    ["xai", "openrouter"]
  );
  assert.deepEqual(dedupeProviderCandidates(["unknown", "GROK", "xai"]), ["grok"]);
});

test("clinical provider failover hands every provider-side failure to the next AI", () => {
  for (const error of [
    { code: "AI_PROVIDER_TIMEOUT", httpStatus: 504 },
    { code: "AI_PROVIDER_NETWORK_ERROR", httpStatus: 503 },
    { code: "AI_PROVIDER_CAPACITY_TEMPORARY", httpStatus: 503 },
    { code: "AI_PROVIDER_REQUEST_FAILED", httpStatus: 500 },
    { code: "AI_PROVIDER_REQUEST_FAILED", httpStatus: 599 },
    { code: "AI_PROVIDER_DAILY_QUOTA_EXHAUSTED", httpStatus: 429, message: "Qwen daily quota exhausted (3036)." },
    { code: "AI_PROVIDER_RATE_LIMITED", httpStatus: 429, message: "daily allocation exhausted" },
    { code: "AI_PROVIDER_RATE_LIMITED", httpStatus: 429, message: "rate limit reached: 120000 tokens per day" },
    { code: "AI_PROVIDER_KEY_MISSING", httpStatus: 503 },
    { code: "AI_PROVIDER_RATE_LIMITED", httpStatus: 429, message: "too many requests" },
    { code: "AI_PROVIDER_RATE_LIMITED", httpStatus: 429, message: "rate limit reached per minute" },
    { code: "AI_PROVIDER_REQUEST_FAILED", httpStatus: 401 },
    { code: "AI_PROVIDER_REQUEST_FAILED", httpStatus: 403 },
    { code: "AI_PROVIDER_REQUEST_FAILED", httpStatus: 429, message: "rate limit" },
    { code: "AI_PROVIDER_REQUEST_FAILED", httpStatus: 402, message: "insufficient credits" }
  ]) {
    assert.equal(isRetryableClinicalProviderFailure(error), true, JSON.stringify(error));
  }
  for (const error of [
    { code: "AI_CLIENT_CONSENT_REQUIRED", httpStatus: 403 },
    { code: "AI_CLIENT_PROVIDER_CONSENT_REQUIRED", httpStatus: 403 },
    { code: "PROVIDER_INACTIVE_OR_VALIDATION_PENDING", httpStatus: 428 },
    { code: "HMAC_SIGNATURE_INVALID", httpStatus: 401 },
    { code: "SESSION_CHECKPOINT_INVALID", httpStatus: 409 },
    { code: "AI_PRIVACY_SANITIZATION_EMPTY", httpStatus: 400 },
    { code: "AI_PROVIDER_ROUTER_CONFIGURATION_INVALID", httpStatus: 500 }
  ]) {
    assert.equal(isRetryableClinicalProviderFailure(error), false, JSON.stringify(error));
  }
});

test("Qwen adapter uses the Cloudflare AI binding and returns a human-review draft", async () => {
  const calls = [];
  const execute = resolveFiveProviderExecutor({
    AI: { run: async (model, input) => {
      calls.push({ model, input });
      return { response: "Draf analisis sementara." };
    } }
  });
  const result = await execute("qwen", { systemPrompt: "system", input: { answer: 1 } });
  assert.equal(calls[0].model, "@cf/qwen/qwen3.8-27b");
  assert.equal(result.provider, "qwen");
  assert.equal(result.output, "Draf analisis sementara.");
  assert.equal(result.status, "DRAFT_AI_PENDING_REVIEW");
  assert.equal(result.humanReviewRequired, true);
  assert.equal(result.diagnosisFinalized, false);
});

test("sequential clinical router advances only on retryable provider failures and records fallback", async () => {
  const { runSequentialClinicalProviderAttempts } = await import("../multi-provider-tri-ai.js");
  const calls = [];
  const result = await runSequentialClinicalProviderAttempts(["qwen", "groq", "gemini"], async provider => {
    calls.push(provider);
    if (provider === "qwen") {
      throw Object.assign(new Error("daily quota exhausted"), {
        code: "AI_PROVIDER_DAILY_QUOTA_EXHAUSTED", httpStatus: 429
      });
    }
    return { ok: true, body: { data: { output: "synthetic draft" } } };
  });
  assert.deepEqual(calls, ["qwen", "groq"]);
  assert.equal(result.provider, "groq");
  assert.equal(result.ok, true);
  assert.equal(result.providerFailures.length, 1);
  assert.equal(result.providerFailures[0].provider, "qwen");
});

test("sequential clinical router fails closed on consent, governance and privacy errors", async () => {
  const { runSequentialClinicalProviderAttempts } = await import("../multi-provider-tri-ai.js");
  for (const error of [
    { code: "AI_CLIENT_PROVIDER_CONSENT_REQUIRED" },
    { code: "CLINICAL_PROVIDER_VALIDATION_PENDING" },
    { code: "HMAC_SIGNATURE_INVALID" },
    { code: "SESSION_CHECKPOINT_INVALID" },
    { code: "AI_PRIVACY_SANITIZATION_EMPTY" }
  ]) {
    const calls = [];
    await assert.rejects(
      runSequentialClinicalProviderAttempts(["qwen", "gemini"], async provider => {
        calls.push(provider);
        throw Object.assign(new Error(error.message || error.code), error);
      }),
      caught => caught.code === error.code
    );
    assert.deepEqual(calls, ["qwen"]);
  }
});

test("sequential clinical router skips governance-denied candidates without invoking them", async () => {
  const { runSequentialClinicalProviderAttempts } = await import("../multi-provider-tri-ai.js");
  const invoked = [];
  const result = await runSequentialClinicalProviderAttempts(["qwen", "gemini"], async provider => {
    if (provider === "qwen") return { skip: true, failure: { code: "CLINICAL_PROVIDER_VALIDATION_PENDING" } };
    invoked.push(provider);
    return { ok: true, output: "synthetic" };
  });
  assert.deepEqual(invoked, ["gemini"]);
  assert.equal(result.provider, "gemini");
  assert.equal(result.providerFailures[0].code, "CLINICAL_PROVIDER_VALIDATION_PENDING");
});

test("sequential clinical router returns exhausted state after retryable outages", async () => {
  const { runSequentialClinicalProviderAttempts } = await import("../multi-provider-tri-ai.js");
  const result = await runSequentialClinicalProviderAttempts(["qwen", "gemini"], async provider => {
    throw Object.assign(new Error(provider + " unavailable"), {
      code: "AI_PROVIDER_NETWORK_ERROR", httpStatus: 503
    });
  });
  assert.equal(result.ok, false);
  assert.deepEqual(result.providerFailures.map(item => item.provider), ["qwen", "gemini"]);
});

test("Qwen daily quota exhaustion is classified for sequential failover without retry", async () => {
  let calls = 0;
  const execute = resolveFiveProviderExecutor({
    AI: { run: async () => {
      calls += 1;
      throw new Error("Cloudflare Workers AI error 3036: daily allocation exhausted");
    } }
  });
  await assert.rejects(execute("qwen", { input: "synthetic-only" }), error =>
    error.code === "AI_PROVIDER_DAILY_QUOTA_EXHAUSTED" && error.httpStatus === 429);
  assert.equal(calls, 1, "daily quota exhaustion must not be retried");
});

test("Gemini adapter uses its API key header and extracts generated text", async () => {
  let request;
  const execute = resolveFiveProviderExecutor({ GEMINI_API_KEY: "test-key" }, async (url, options) => {
    request = { url, options };
    return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: "Draf Gemini." }] } }] }) };
  });
  const result = await execute("gemini", { input: "anonim" });
  assert.equal(request.options.headers["x-goog-api-key"], "test-key");
  assert.match(request.url, /generateContent$/);
  assert.equal(result.output, "Draf Gemini.");
  assert.equal(result.status, "DRAFT_AI_PENDING_REVIEW");
});

test("Grok and xAI use xAI credentials; OpenRouter uses its own credential", async () => {
  const calls = [];
  const execute = resolveFiveProviderExecutor({
    XAI_API_KEY: "xai-test", OPENROUTER_API_KEY: "or-test"
  }, async (url, options) => {
    calls.push({ url, authorization: options.headers.Authorization, body: JSON.parse(options.body) });
    return { ok: true, json: async () => ({ choices: [{ message: { content: "draf" } }] }) };
  });
  await execute("grok", { input: "x" });
  await execute("xai", { input: "x" });
  await execute("openrouter", { input: "x" });
  assert.equal(calls[0].authorization, "Bearer xai-test");
  assert.equal(calls[1].authorization, "Bearer xai-test");
  assert.equal(calls[2].authorization, "Bearer or-test");
  assert.match(calls[2].url, /openrouter/);
});

test("GroqCloud clinical adapter uses its own endpoint, credential and explicit model", async () => {
  let request;
  const execute = resolveFiveProviderExecutor({
    GROQ_API_KEY: "groq-test-key",
    AI_CLINICAL_GROQ_MODEL: "synthetic-groq-model"
  }, async (url, options) => {
    request = { url, options, body: JSON.parse(options.body) };
    return { ok: true, json: async () => ({ choices: [{ message: { content: "Draf Groq sintetis." } }] }) };
  });
  const result = await execute("groq", { systemPrompt: "system", input: "synthetic-only" });
  assert.equal(request.url, "https://api.groq.com/openai/v1/chat/completions");
  assert.equal(request.options.headers.Authorization, "Bearer groq-test-key");
  assert.equal(request.body.model, "synthetic-groq-model");
  assert.equal(result.provider, "groq");
  assert.equal(result.output, "Draf Groq sintetis.");
  assert.equal(result.humanReviewRequired, true);
  assert.equal(result.diagnosisFinalized, false);
});

test("GroqCloud adapter fails closed when model or credential is missing", async () => {
  const execute = resolveFiveProviderExecutor({ GROQ_API_KEY: "groq-test-key" }, async () => {
    throw new Error("fetch must not run");
  });
  await assert.rejects(execute("groq", { input: "synthetic-only" }), error => error.code === "AI_PROVIDER_MODEL_MISSING");
  const noKey = resolveFiveProviderExecutor({ AI_CLINICAL_GROQ_MODEL: "synthetic-model" });
  await assert.rejects(noKey("groq", { input: "synthetic-only" }), error => error.code === "AI_PROVIDER_KEY_MISSING");
});

test("five-provider adapter rejects missing credentials and unknown provider", async () => {
  const execute = resolveFiveProviderExecutor({});
  await assert.rejects(execute("gemini", { input: "x" }), error => error.code === "AI_PROVIDER_KEY_MISSING");
  await assert.rejects(execute("unknown", { input: "x" }), /tidak didukung/);
});

test("five-provider adapter enforces timeout", async () => {
  const execute = resolveFiveProviderExecutor({ XAI_API_KEY: "x" }, async () => {
    await new Promise(resolve => setTimeout(resolve, 30));
    return { ok: true, json: async () => ({ choices: [{ message: { content: "late" } }] }) };
  });
  await assert.rejects(execute("xai", { input: "x", timeoutMs: 5 }), error => error.code === "AI_PROVIDER_TIMEOUT");
});

test("30-day journal search cannot bypass explicit AI consent", () => {
  assert.throws(() => prepareGovernedAIRequest({
    areaContext: { area: "JOURNAL" }, consentRecord: {},
    rawClinicalData: { query: "ringkas jurnal" }, featureType: "JOURNAL_SEARCH",
    clinicianId: "clinician-1"
  }), error => error.code === "PRIVACY_BLOCK");
});

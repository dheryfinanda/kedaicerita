import test from "node:test";
import assert from "node:assert/strict";
import {
  OPENAI_CLINICAL_DEFAULT_MODEL,
  OPENAI_CLINICAL_API_URL,
  openAiClinicalProviderStatus,
  callOpenAiClinicalModel
} from "../openai-clinical-adapter.js";

const readyEnv = () => ({
  AI_CLINICAL_EXTERNAL_PROVIDERS_ENABLED: "true",
  AI_OPENAI_CLINICAL_APPROVED: "true",
  AI_OPENAI_MODEL_VALIDATED: "true",
  AI_CLINICAL_PRIMARY_PROVIDER: "openai",
  OPENAI_API_KEY: "synthetic-test-key",
  OPENAI_CLINICAL_MODEL: OPENAI_CLINICAL_DEFAULT_MODEL
});
const clientConsent = {
  consentStatus: "setuju",
  aiOpenAIConsent: "setuju",
  aiOpenAIConsentNotes: "Persetujuan sintetis khusus OpenAI untuk pengujian adapter."
};
const jsonResponse = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { "content-type": "application/json" }
});

test("OpenAI clinical adapter remains blocked by default and requires every server gate", () => {
  assert.equal(openAiClinicalProviderStatus({}), "blocked_external_providers_disabled");
  assert.equal(openAiClinicalProviderStatus({ AI_CLINICAL_EXTERNAL_PROVIDERS_ENABLED: "true" }),
    "blocked_pending_clinical_data_processing_approval");
  assert.equal(openAiClinicalProviderStatus({
    AI_CLINICAL_EXTERNAL_PROVIDERS_ENABLED: "true",
    AI_OPENAI_CLINICAL_APPROVED: "true"
  }), "blocked_pending_model_validation");
  assert.equal(openAiClinicalProviderStatus({
    AI_CLINICAL_EXTERNAL_PROVIDERS_ENABLED: "true",
    AI_OPENAI_CLINICAL_APPROVED: "true",
    AI_OPENAI_MODEL_VALIDATED: "true"
  }), "blocked_not_selected_as_provider");
  assert.equal(openAiClinicalProviderStatus({
    AI_CLINICAL_EXTERNAL_PROVIDERS_ENABLED: "true",
    AI_OPENAI_CLINICAL_APPROVED: "true",
    AI_OPENAI_MODEL_VALIDATED: "true",
    AI_CLINICAL_PRIMARY_PROVIDER: "openai"
  }), "blocked_missing_credential");
  assert.equal(openAiClinicalProviderStatus(readyEnv()), "ready_client_consent_still_required");
});

test("global clinical kill switch blocks OpenAI before network access", async () => {
  const originalFetch = globalThis.fetch;
  let called = false;
  globalThis.fetch = async () => { called = true; throw new Error("Network must not be called"); };
  try {
    await assert.rejects(
      callOpenAiClinicalModel({ ...readyEnv(), AI_CLINICAL_EXTERNAL_PROVIDERS_ENABLED: "false" },
        "synthetic system", "synthetic payload", clientConsent),
      error => error.code === "OPENAI_CLINICAL_PROVIDER_NOT_READY" &&
        error.detail === "blocked_external_providers_disabled"
    );
    assert.equal(called, false);
  } finally { globalThis.fetch = originalFetch; }
});

test("provider-specific client consent is required before any network request", async () => {
  const originalFetch = globalThis.fetch;
  let called = false;
  globalThis.fetch = async () => { called = true; throw new Error("Network must not be called"); };
  try {
    await assert.rejects(
      callOpenAiClinicalModel(readyEnv(), "synthetic system", "synthetic payload", {
        consentStatus: "setuju",
        aiOpenAIConsent: "menolak",
        aiOpenAIConsentNotes: "Persetujuan ditolak."
      }),
      error => error.code === "OPENAI_CLIENT_CONSENT_REQUIRED"
    );
    assert.equal(called, false);
  } finally { globalThis.fetch = originalFetch; }
});

test("mocked Chat Completions request uses provider gate, bounded output, and JSON mode", async () => {
  const originalFetch = globalThis.fetch;
  let requestUrl = "";
  let requestHeaders = {};
  let requestBody = {};
  globalThis.fetch = async (url, init) => {
    requestUrl = String(url);
    requestHeaders = init.headers;
    requestBody = JSON.parse(init.body);
    return jsonResponse({
      model: OPENAI_CLINICAL_DEFAULT_MODEL,
      choices: [{ finish_reason: "stop", message: { role: "assistant", content: "{\"result\":\"synthetic draft\"}" } }],
      usage: { prompt_tokens: 12, completion_tokens: 8, total_tokens: 20 }
    });
  };
  try {
    const result = await callOpenAiClinicalModel(
      readyEnv(), "system synthetic", { assessment: "synthetic-only" }, clientConsent,
      { maxOutputTokens: 5000, responseMimeType: "application/json" }
    );
    assert.equal(requestUrl, OPENAI_CLINICAL_API_URL);
    assert.equal(requestHeaders.Authorization, "Bearer synthetic-test-key");
    assert.equal(requestUrl.includes("synthetic-test-key"), false);
    assert.equal(requestBody.model, OPENAI_CLINICAL_DEFAULT_MODEL);
    assert.equal(requestBody.messages[0].content, "system synthetic");
    assert.equal(requestBody.messages[1].content, JSON.stringify({ assessment: "synthetic-only" }));
    assert.equal(requestBody.max_completion_tokens, 5000);
    assert.deepEqual(requestBody.response_format, { type: "json_object" });
    assert.equal(result.text, "{\"result\":\"synthetic draft\"}");
    assert.equal(result.usage.total_tokens, 20);
  } finally { globalThis.fetch = originalFetch; }
});

test("rate-limit and credential failures return metadata only, not raw provider error text", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => jsonResponse({
    error: { type: "rate_limit_error", message: "Rate limited. sk-12345678901234567890" }
  }, 429);
  try {
    await assert.rejects(
      callOpenAiClinicalModel(readyEnv(), "system", "synthetic", clientConsent),
      error => error.code === "OPENAI_CLINICAL_RATE_LIMITED" &&
        error.httpStatus === 429 && !("providerMessage" in error) &&
        !String(error.message).includes("sk-")
    );
  } finally { globalThis.fetch = originalFetch; }
});

test("refusal, empty output, and truncated output are never treated as a clinical draft", async () => {
  const originalFetch = globalThis.fetch;
  try {
    globalThis.fetch = async () => jsonResponse({
      choices: [{ finish_reason: "stop", message: { refusal: "I cannot help.", content: null } }]
    });
    await assert.rejects(
      callOpenAiClinicalModel(readyEnv(), "system", "synthetic", clientConsent),
      error => error.code === "OPENAI_CLINICAL_REFUSAL"
    );
    globalThis.fetch = async () => jsonResponse({
      choices: [{ finish_reason: "length", message: { content: "partial" } }]
    });
    await assert.rejects(
      callOpenAiClinicalModel(readyEnv(), "system", "synthetic", clientConsent),
      error => error.code === "OPENAI_CLINICAL_OUTPUT_TRUNCATED"
    );
    globalThis.fetch = async () => jsonResponse({
      choices: [{ finish_reason: "stop", message: { content: "" } }]
    });
    await assert.rejects(
      callOpenAiClinicalModel(readyEnv(), "system", "synthetic", clientConsent),
      error => error.code === "OPENAI_CLINICAL_EMPTY_OUTPUT"
    );
  } finally { globalThis.fetch = originalFetch; }
});

test("network and abort failures are surfaced without retrying another provider", async () => {
  const originalFetch = globalThis.fetch;
  try {
    globalThis.fetch = async () => { throw new TypeError("fetch failed"); };
    await assert.rejects(
      callOpenAiClinicalModel(readyEnv(), "system", "synthetic", clientConsent),
      error => error.code === "OPENAI_CLINICAL_NETWORK_ERROR"
    );
    globalThis.fetch = async () => {
      const error = new Error("aborted");
      error.name = "AbortError";
      throw error;
    };
    await assert.rejects(
      callOpenAiClinicalModel(readyEnv(), "system", "synthetic", clientConsent),
      error => error.code === "OPENAI_CLINICAL_TIMEOUT"
    );
  } finally { globalThis.fetch = originalFetch; }
});

import test from "node:test";
import assert from "node:assert/strict";
import { anthropicProviderStatus, callAnthropicClinicalModel, ANTHROPIC_DEFAULT_MODEL } from "../anthropic-adapter.js";

test("Anthropic remains blocked unless all server-side gates pass", () => {
  assert.equal(anthropicProviderStatus({}), "blocked_external_providers_disabled");
  assert.equal(anthropicProviderStatus({AI_CLINICAL_EXTERNAL_PROVIDERS_ENABLED:"true"}), "blocked_pending_clinical_data_processing_approval");
  assert.equal(anthropicProviderStatus({AI_CLINICAL_EXTERNAL_PROVIDERS_ENABLED:"true",AI_ANTHROPIC_CLINICAL_APPROVED:"true"}), "blocked_pending_model_validation");
  assert.equal(anthropicProviderStatus({AI_CLINICAL_EXTERNAL_PROVIDERS_ENABLED:"true",AI_ANTHROPIC_CLINICAL_APPROVED:"true",AI_ANTHROPIC_MODEL_VALIDATED:"true"}), "blocked_not_selected_as_provider");
  assert.equal(anthropicProviderStatus({AI_CLINICAL_EXTERNAL_PROVIDERS_ENABLED:"true",AI_ANTHROPIC_CLINICAL_APPROVED:"true",AI_ANTHROPIC_MODEL_VALIDATED:"true",AI_CLINICAL_PRIMARY_PROVIDER:"anthropic"}), "blocked_missing_credential");
  assert.equal(anthropicProviderStatus({AI_CLINICAL_EXTERNAL_PROVIDERS_ENABLED:"true",AI_ANTHROPIC_CLINICAL_APPROVED:"true",AI_ANTHROPIC_MODEL_VALIDATED:"true",AI_CLINICAL_PRIMARY_PROVIDER:"anthropic",ANTHROPIC_API_KEY:"test-only"}), "ready_client_consent_still_required");
  assert.equal(anthropicProviderStatus({AI_CLINICAL_EXTERNAL_PROVIDERS_ENABLED:"false",AI_ANTHROPIC_CLINICAL_APPROVED:"true",AI_ANTHROPIC_MODEL_VALIDATED:"true",AI_CLINICAL_PRIMARY_PROVIDER:"anthropic",ANTHROPIC_API_KEY:"test-only"}), "blocked_external_providers_disabled");
});
test("adapter uses a currently documented Haiku model identifier", () => {
  assert.equal(ANTHROPIC_DEFAULT_MODEL, "claude-haiku-5-5");
});

test("global external-provider kill switch blocks the adapter before any network request", async () => {
  const originalFetch = globalThis.fetch;
  let fetchCalled = false;
  globalThis.fetch = async () => { fetchCalled = true; throw new Error("Network must not be called"); };
  try {
    await assert.rejects(
      callAnthropicClinicalModel({
        AI_CLINICAL_EXTERNAL_PROVIDERS_ENABLED: "false",
        AI_ANTHROPIC_CLINICAL_APPROVED: "true",
        AI_ANTHROPIC_MODEL_VALIDATED: "true",
        AI_CLINICAL_PRIMARY_PROVIDER: "anthropic",
        ANTHROPIC_API_KEY: "synthetic-test-key"
      }, "system", "synthetic payload"),
      error => error.code === "ANTHROPIC_PROVIDER_NOT_READY" && error.detail === "blocked_external_providers_disabled"
    );
    assert.equal(fetchCalled, false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("parallel drawing adapter accepts base64 image content blocks without requiring Anthropic to be the primary provider", async () => {
  const originalFetch = globalThis.fetch;
  let sent;
  globalThis.fetch = async (_url, init) => {
    sent = JSON.parse(init.body);
    return new Response(JSON.stringify({
      model: "claude-haiku-5-5",
      stop_reason: "end_turn",
      content: [{type:"text",text:"Pengamatan gambar sintetis."}],
      usage: {input_tokens:12,output_tokens:8}
    }), {status:200,headers:{"content-type":"application/json"}});
  };
  try {
    const env = {
      AI_CLINICAL_EXTERNAL_PROVIDERS_ENABLED:"true",
      AI_ANTHROPIC_CLINICAL_APPROVED:"true",
      AI_ANTHROPIC_MODEL_VALIDATED:"true",
      AI_CLINICAL_PRIMARY_PROVIDER:"cloudflare-workers-ai",
      ANTHROPIC_API_KEY:"synthetic-test-key",
      ANTHROPIC_MODEL:"claude-haiku-5-5"
    };
    const result = await callAnthropicClinicalModel(env,"system",[
      {type:"image",source:{type:"base64",media_type:"image/webp",data:"UklGRg=="}},
      {type:"text",text:"Gambar sintetis tanpa identitas."}
    ],{allowParallel:true,maxOutputTokens:3000});
    assert.equal(result.text,"Pengamatan gambar sintetis.");
    assert.equal(sent.model,"claude-haiku-5-5");
    assert.equal(sent.messages[0].content[0].type,"image");
    assert.equal(sent.messages[0].content[0].source.data,"UklGRg==");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

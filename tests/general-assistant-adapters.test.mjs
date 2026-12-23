import test from "node:test";
import assert from "node:assert/strict";
import {
  assistantProviderStatus,
  callGeneralAssistantProvider,
  getGeneralAssistantProviderOrder
} from "../assistant-provider-adapters.js";

const baseMessages = [{ role: "user", content: "Jelaskan fotosintesis secara singkat." }];
const response = body => new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });

test("all general assistant providers remain disabled unless explicitly enabled", () => {
  const status = assistantProviderStatus({
    OPENAI_API_KEY: "openai-test",
    ANTHROPIC_API_KEY: "anthropic-test",
    GEMINI_API_KEY: "gemini-test",
    AI: { run: async () => ({ response: "ok" }) }
  });
  assert.deepEqual(status.available, []);
  assert.deepEqual(getGeneralAssistantProviderOrder({}), []);
});

test("provider status requires both owner enable flag and provider credentials", () => {
  const status = assistantProviderStatus({
    AI_ASSISTANT_OPENAI_ENABLED: "true",
    OPENAI_API_KEY: "openai-test",
    AI_ASSISTANT_ANTHROPIC_ENABLED: "true",
    AI_ASSISTANT_GEMINI_ENABLED: "true",
    GEMINI_API_KEY: "gemini-test",
    AI_ASSISTANT_CLOUDFLARE_ENABLED: "true",
    AI: { run: async () => ({ response: "ok" }) },
    AI_ASSISTANT_CLOUDFLARE_MODEL: "@cf/test/model"
  });
  assert.equal(status.providers.openai.available, true);
  assert.equal(status.providers.anthropic.available, false);
  assert.equal(status.providers.gemini.available, true);
  assert.equal(status.providers.cloudflare.available, true);
});

test("disabled provider rejects before any outbound network call", async () => {
  const originalFetch = globalThis.fetch;
  let called = false;
  globalThis.fetch = async () => { called = true; throw new Error("unexpected network"); };
  try {
    await assert.rejects(
      callGeneralAssistantProvider("openai", { OPENAI_API_KEY: "test" }, baseMessages),
      error => error.code === "ASSISTANT_PROVIDER_NOT_READY"
    );
    assert.equal(called, false);
  } finally { globalThis.fetch = originalFetch; }
});

test("OpenAI adapter sends only supplied chat messages and parses the response", async () => {
  const originalFetch = globalThis.fetch;
  let requestUrl = "";
  let requestBody;
  let requestHeaders;
  globalThis.fetch = async (url, init) => {
    requestUrl = String(url);
    requestHeaders = init.headers;
    requestBody = JSON.parse(init.body);
    return response({ choices: [{ message: { content: "Jawaban OpenAI" } }] });
  };
  try {
    const result = await callGeneralAssistantProvider("openai", {
      AI_ASSISTANT_OPENAI_ENABLED: "true",
      OPENAI_API_KEY: "test-key",
      AI_ASSISTANT_OPENAI_MODEL: "gpt-4.1-mini"
    }, baseMessages);
    assert.equal(requestUrl, "https://api.openai.com/v1/chat/completions");
    assert.equal(requestBody.messages[1].content, baseMessages[0].content);
    assert.equal(result.text, "Jawaban OpenAI");
  } finally { globalThis.fetch = originalFetch; }
});

test("Anthropic adapter uses the separate general-assistant enable flag", async () => {
  const originalFetch = globalThis.fetch;
  let requestBody;
  globalThis.fetch = async (_url, init) => {
    requestBody = JSON.parse(init.body);
    return response({ content: [{ type: "text", text: "Jawaban Anthropic" }] });
  };
  try {
    const result = await callGeneralAssistantProvider("anthropic", {
      AI_ASSISTANT_ANTHROPIC_ENABLED: "true",
      ANTHROPIC_API_KEY: "test-key"
    }, baseMessages);
    assert.equal(requestBody.messages[0].content, baseMessages[0].content);
    assert.equal(result.text, "Jawaban Anthropic");
  } finally { globalThis.fetch = originalFetch; }
});

test("Gemini adapter maps assistant turns to model turns", async () => {
  const originalFetch = globalThis.fetch;
  let requestUrl = "";
  let requestBody;
  let requestHeaders;
  globalThis.fetch = async (url, init) => {
    requestUrl = String(url);
    requestHeaders = init.headers;
    requestBody = JSON.parse(init.body);
    return response({ candidates: [{ content: { parts: [{ text: "Jawaban Gemini" }] } }] });
  };
  try {
    const result = await callGeneralAssistantProvider("gemini", {
      AI_ASSISTANT_GEMINI_ENABLED: "true",
      GEMINI_API_KEY: "test-key"
    }, [{ role: "user", content: "Pertanyaan awal" }, { role: "assistant", content: "Sebelumnya" }, { role: "user", content: "Pertanyaan" }]);
    assert.match(requestUrl, /generativelanguage\.googleapis\.com/);
    assert.equal(requestHeaders["x-goog-api-key"], "test-key");
    assert.equal(requestUrl.includes("test-key"), false);
    assert.deepEqual(requestBody.contents.map(item => item.role), ["user", "model", "user"]);
    assert.equal(result.text, "Jawaban Gemini");
  } finally { globalThis.fetch = originalFetch; }
});

test("Cloudflare Workers AI adapter uses the configured binding and model", async () => {
  let model = "";
  let request;
  const result = await callGeneralAssistantProvider("cloudflare", {
    AI_ASSISTANT_CLOUDFLARE_ENABLED: "true",
    AI_ASSISTANT_CLOUDFLARE_MODEL: "@cf/test/model",
    AI: { run: async (modelId, payload) => { model = modelId; request = payload; return { response: "Jawaban Cloudflare" }; } }
  }, baseMessages);
  assert.equal(model, "@cf/test/model");
  assert.equal(request.messages[1].content, baseMessages[0].content);
  assert.equal(result.text, "Jawaban Cloudflare");
});


test("Cloudflare Workers AI uses the documented busy-capacity option", async () => {
  let runOptions;
  await callGeneralAssistantProvider("cloudflare", {
    AI_ASSISTANT_CLOUDFLARE_ENABLED: "true",
    AI_ASSISTANT_CLOUDFLARE_MODEL: "@cf/test/model",
    AI: { run: async (_model, _payload, options) => { runOptions = options; return { response: "Selesai" }; } }
  }, baseMessages, { timeoutMs: 28000 });
  assert.deepEqual(runOptions, { rejectIfBusy: true });
});

test("Gemini HTTP errors expose a safe provider status code for diagnosis", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({
    error: { code: 400, status: "INVALID_ARGUMENT", message: "Invalid request payload" }
  }), { status: 400, headers: { "content-type": "application/json" } });
  try {
    await assert.rejects(
      callGeneralAssistantProvider("gemini", {
        AI_ASSISTANT_GEMINI_ENABLED: "true",
        GEMINI_API_KEY: "test-key",
        AI_ASSISTANT_GEMINI_MODEL: "gemini-3.5-flash-lite"
      }, baseMessages),
      error => error.httpStatus === 400 && error.providerCode === "INVALID_ARGUMENT"
    );
  } finally { globalThis.fetch = originalFetch; }
});


test("Cloudflare Workers AI timeout race releases the fallback path", async () => {
  const started = Date.now();
  await assert.rejects(
    callGeneralAssistantProvider("cloudflare", {
      AI_ASSISTANT_CLOUDFLARE_ENABLED: "true",
      AI_ASSISTANT_CLOUDFLARE_MODEL: "@cf/test/model",
      AI: { run: async () => new Promise(() => {}) }
    }, baseMessages, { timeoutMs: 5000 }),
    error => error.code === "ASSISTANT_PROVIDER_TIMEOUT"
  );
  assert.ok(Date.now() - started >= 4900);
});


test("Gemini adapter removes leading model turn from a truncated history", async () => {
  const originalFetch = globalThis.fetch;
  let requestBody;
  globalThis.fetch = async (_url, init) => {
    requestBody = JSON.parse(init.body);
    return response({ candidates: [{ content: { parts: [{ text: "Jawaban" }] } }] });
  };
  try {
    await callGeneralAssistantProvider("gemini", {
      AI_ASSISTANT_GEMINI_ENABLED: "true",
      GEMINI_API_KEY: "test-key"
    }, [
      { role: "assistant", content: "Jawaban sebelumnya" },
      { role: "user", content: "Pertanyaan terbaru" },
      { role: "user", content: "Klarifikasi" }
    ]);
    assert.deepEqual(requestBody.contents, [
      { role: "user", parts: [{ text: "Pertanyaan terbaru\nKlarifikasi" }] }
    ]);
  } finally { globalThis.fetch = originalFetch; }
});


test("Cloudflare gpt-oss chat-completions response is parsed from choices", async () => {
  const result = await callGeneralAssistantProvider("cloudflare", {
    AI_ASSISTANT_CLOUDFLARE_ENABLED: "true",
    AI_ASSISTANT_CLOUDFLARE_MODEL: "@cf/openai/gpt-oss-20b",
    AI: { run: async () => ({ choices: [{ message: { role: "assistant", content: "Jawaban dari choices" } }] }) }
  }, baseMessages);
  assert.equal(result.text, "Jawaban dari choices");
});

test("Gemini provider error message is retained in bounded diagnostics", async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({
    error: { code: 400, status: "FAILED_PRECONDITION", message: "Gemini API is not enabled for this project" }
  }), { status: 400, headers: { "content-type": "application/json" } });
  try {
    await assert.rejects(
      callGeneralAssistantProvider("gemini", {
        AI_ASSISTANT_GEMINI_ENABLED: "true",
        GEMINI_API_KEY: "test-key",
        AI_ASSISTANT_GEMINI_MODEL: "gemini-3.5-flash-lite"
      }, baseMessages),
      error => error.httpStatus === 400 &&
        error.providerCode === "FAILED_PRECONDITION" &&
        error.providerMessage === "Gemini API is not enabled for this project"
    );
  } finally { globalThis.fetch = originalFetch; }
});

test("provider status and default automatic order include the supported OpenRouter adapter", () => {
  const env = {
    AI_ASSISTANT_GEMINI_ENABLED: "true",
    GEMINI_API_KEY: "gemini-test",
    AI_ASSISTANT_OPENAI_ENABLED: "true",
    OPENAI_API_KEY: "openai-test",
    AI_ASSISTANT_CLOUDFLARE_ENABLED: "true",
    AI_ASSISTANT_CLOUDFLARE_MODEL: "@cf/test/model",
    AI: { run: async () => ({ response: "ok" }) }
  };
  const status = assistantProviderStatus(env);
  assert.deepEqual(status.order, ["gemini", "groq", "openai", "cloudflare", "openrouter", "anthropic"]);
  assert.deepEqual(getGeneralAssistantProviderOrder(env), ["gemini", "openai", "cloudflare"]);
});

test("Gemini is blocked before network for client case requests", async () => {
  const originalFetch = globalThis.fetch;
  let called = false;
  globalThis.fetch = async () => { called = true; throw new Error("unexpected clinical Gemini request"); };
  try {
    await assert.rejects(
      callGeneralAssistantProvider("gemini", {
        AI_ASSISTANT_GEMINI_ENABLED: "true",
        GEMINI_API_KEY: "test-key"
      }, [{ role: "user", content: "Tolong interpretasikan hasil asesmen psikologis klien." }]),
      error => error.code === "ASSISTANT_GEMINI_NONCLINICAL_SCOPE_ONLY"
    );
    assert.equal(called, false);
  } finally { globalThis.fetch = originalFetch; }
});

test("Gemini general lookup uses its own no-client-data system instruction", async () => {
  const originalFetch = globalThis.fetch;
  let requestBody;
  globalThis.fetch = async (_url, init) => {
    requestBody = JSON.parse(init.body);
    return response({ candidates: [{ content: { parts: [{ text: "Langkah pengaturan aplikasi." }] } }] });
  };
  try {
    const result = await callGeneralAssistantProvider("gemini", {
      AI_ASSISTANT_GEMINI_ENABLED: "true",
      GEMINI_API_KEY: "test-key"
    }, [{ role: "user", content: "Bagaimana cara mengatur menu aplikasi?" }], {
      systemInstruction: "This clinical system instruction must not be sent to Gemini."
    });
    assert.match(requestBody.systemInstruction.parts[0].text, /informasi umum[\s\S]*Jangan menganalisis[\s\S]*klien/);
    assert.doesNotMatch(requestBody.systemInstruction.parts[0].text, /This clinical system instruction/);
    assert.equal(result.text, "Langkah pengaturan aplikasi.");
  } finally { globalThis.fetch = originalFetch; }
});

test("Gemini rejects multimodal and structured client payloads before network", async () => {
  const originalFetch = globalThis.fetch;
  let called = false;
  globalThis.fetch = async () => { called = true; throw new Error("unexpected Gemini request"); };
  try {
    await assert.rejects(
      callGeneralAssistantProvider("gemini", {
        AI_ASSISTANT_GEMINI_ENABLED: "true", GEMINI_API_KEY: "test-key"
      }, [{ role: "user", content: [{ type: "image_url", image_url: { url: "data:image/png;base64,AA==" } }] }]),
      error => error.code === "ASSISTANT_GEMINI_NONCLINICAL_SCOPE_ONLY"
    );
    assert.equal(called, false);
  } finally { globalThis.fetch = originalFetch; }
});

test("Gemini rejects client drawing requests before network", async () => {
  const originalFetch = globalThis.fetch;
  let called = false;
  globalThis.fetch = async () => { called = true; throw new Error("unexpected Gemini request"); };
  try {
    await assert.rejects(
      callGeneralAssistantProvider("gemini", {
        AI_ASSISTANT_GEMINI_ENABLED: "true", GEMINI_API_KEY: "test-key"
      }, [{ role: "user", content: "Tolong jelaskan gambar klien untuk asesmen mental." }]),
      error => error.code === "ASSISTANT_GEMINI_NONCLINICAL_SCOPE_ONLY"
    );
    assert.equal(called, false);
  } finally { globalThis.fetch = originalFetch; }
});

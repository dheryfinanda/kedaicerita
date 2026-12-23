// Anthropic clinical adapter. Fail-closed: never activates itself.
export const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";
export const ANTHROPIC_VERSION = "2023-06-01";
export const ANTHROPIC_DEFAULT_MODEL = "claude-haiku-5-5";
export const ANTHROPIC_TIMEOUT_MS = 45000;

export function anthropicProviderStatus(env = {}, options = {}) {
  if (String(env.AI_CLINICAL_EXTERNAL_PROVIDERS_ENABLED || "false") !== "true") return "blocked_external_providers_disabled";
  if (String(env.AI_ANTHROPIC_CLINICAL_APPROVED || "false") !== "true") return "blocked_pending_clinical_data_processing_approval";
  if (String(env.AI_ANTHROPIC_MODEL_VALIDATED || "false") !== "true") return "blocked_pending_model_validation";
  if (options.allowParallel !== true && String(env.AI_CLINICAL_PRIMARY_PROVIDER || "").toLowerCase() !== "anthropic") return "blocked_not_selected_as_provider";
  if (typeof env.ANTHROPIC_API_KEY !== "string" || !env.ANTHROPIC_API_KEY.trim()) return "blocked_missing_credential";
  return "ready_client_consent_still_required";
}

export async function callAnthropicClinicalModel(env, systemInstruction, userContent, options = {}) {
  const status = anthropicProviderStatus(env, {allowParallel: options.allowParallel === true});
  if (status !== "ready_client_consent_still_required") {
    const error = new Error("Provider Anthropic belum memenuhi seluruh gerbang aktivasi.");
    error.code = "ANTHROPIC_PROVIDER_NOT_READY";
    error.detail = status;
    throw error;
  }
  const model = String(env.ANTHROPIC_MODEL || ANTHROPIC_DEFAULT_MODEL).trim();
  const controller = new AbortController();
  const timeoutMs = Math.min(55000, Math.max(10000, Number(options.timeoutMs) || ANTHROPIC_TIMEOUT_MS));
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    let response;
    try {
      response = await fetch(ANTHROPIC_API_URL, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": env.ANTHROPIC_API_KEY.trim(),
          "anthropic-version": ANTHROPIC_VERSION
        },
        body: JSON.stringify({
          model,
          max_tokens: Number.isFinite(options.maxOutputTokens) ? Math.min(8192, Math.max(256, options.maxOutputTokens)) : 8192,
          system: String(systemInstruction || ""),
          messages: [{ role: "user", content: Array.isArray(userContent) ? userContent : typeof userContent === "string" ? userContent : JSON.stringify(userContent) }]
        }),
        signal: controller.signal
      });
    } catch (cause) {
      const error = new Error(cause && cause.name === "AbortError" ? "Provider Anthropic melewati batas waktu." : "Tidak dapat menghubungi provider Anthropic.");
      error.code = cause && cause.name === "AbortError" ? "ANTHROPIC_TIMEOUT" : "ANTHROPIC_NETWORK_ERROR";
      throw error;
    }
    if (!response.ok) {
      let providerType = "unknown", providerMessage = "";
      try {
        const body = await response.json();
        providerType = body && body.error && body.error.type || providerType;
        providerMessage = String(body && body.error && body.error.message || "").toLowerCase();
      } catch (_) {}
      let code = "ANTHROPIC_REQUEST_REJECTED";
      let message = "Permintaan ditolak provider Anthropic (" + providerType + ").";
      let statusCode = 502;
      if (providerMessage.includes("credit balance") || providerMessage.includes("insufficient credits")) {
        code = "ANTHROPIC_CREDIT_EXHAUSTED"; message = "Kredit API Anthropic tidak mencukupi."; statusCode = 503;
      } else if (response.status === 401) {
        code = "ANTHROPIC_KEY_INVALID"; message = "API key Anthropic ditolak."; statusCode = 502;
      } else if (response.status === 403) {
        code = "ANTHROPIC_PERMISSION_DENIED"; message = "API key Anthropic tidak memiliki izin."; statusCode = 502;
      } else if (response.status === 429) {
        code = "ANTHROPIC_RATE_LIMITED"; message = "Batas laju Anthropic tercapai."; statusCode = 429;
      } else if (response.status >= 500) {
        code = "ANTHROPIC_UNAVAILABLE"; message = "Layanan Anthropic sedang tidak tersedia."; statusCode = 502;
      }
      const error = new Error(message); error.code = code; error.httpStatus = statusCode; throw error;
    }
    let data;
    try { data = await response.json(); }
    catch (_) { const error = new Error("Respons Anthropic bukan JSON yang valid."); error.code = "ANTHROPIC_INVALID_RESPONSE"; throw error; }
    if (data.stop_reason === "refusal") {
      const error = new Error("Model menolak permintaan. Tidak ada draf yang disimpan."); error.code = "ANTHROPIC_REFUSAL"; throw error;
    }
    if (data.stop_reason === "max_tokens") {
      const error = new Error("Keluaran Anthropic terpotong. Tidak ada draf yang disimpan."); error.code = "ANTHROPIC_OUTPUT_TRUNCATED"; throw error;
    }
    const text = (Array.isArray(data.content) ? data.content : [])
      .filter(part => part && part.type === "text")
      .map(part => String(part.text || ""))
      .join("\n").trim();
    if (!text) { const error = new Error("Anthropic tidak mengembalikan teks."); error.code = "ANTHROPIC_EMPTY_OUTPUT"; throw error; }
    return { text, model: data.model || model, usage: data.usage || null };
  } finally {
    clearTimeout(timer);
  }
}

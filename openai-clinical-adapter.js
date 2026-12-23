// Isolated OpenAI clinical candidate adapter.
// This module is not connected to the production clinical router. Every gate
// defaults to blocked; tests must use synthetic data and a mocked fetch.
export const OPENAI_CLINICAL_API_URL = "https://api.openai.com/v1/chat/completions";
export const OPENAI_CLINICAL_DEFAULT_MODEL = "gpt-4.1-mini";
export const OPENAI_CLINICAL_TIMEOUT_MS = 45000;

function enabled(value) {
  return String(value || "false").toLowerCase() === "true";
}

function createError(message, code, detail) {
  const error = new Error(message);
  error.code = code;
  if (detail) error.detail = detail;
  return error;
}

export function openAiClinicalProviderStatus(env = {}) {
  if (!enabled(env.AI_CLINICAL_EXTERNAL_PROVIDERS_ENABLED)) {
    return "blocked_external_providers_disabled";
  }
  if (!enabled(env.AI_OPENAI_CLINICAL_APPROVED)) {
    return "blocked_pending_clinical_data_processing_approval";
  }
  if (!enabled(env.AI_OPENAI_MODEL_VALIDATED)) {
    return "blocked_pending_model_validation";
  }
  if (String(env.AI_CLINICAL_PRIMARY_PROVIDER || "").toLowerCase() !== "openai") {
    return "blocked_not_selected_as_provider";
  }
  if (typeof env.OPENAI_API_KEY !== "string" || !env.OPENAI_API_KEY.trim()) {
    return "blocked_missing_credential";
  }
  return "ready_client_consent_still_required";
}

function validateClientConsent(consent) {
  return Boolean(consent &&
    consent.consentStatus === "setuju" &&
    consent.aiOpenAIConsent === "setuju" &&
    typeof consent.aiOpenAIConsentNotes === "string" &&
    consent.aiOpenAIConsentNotes.trim());
}


export async function callOpenAiClinicalModel(env, systemInstruction, userContent, consent, options = {}) {
  const status = openAiClinicalProviderStatus(env);
  if (status !== "ready_client_consent_still_required") {
    throw createError(
      "Provider OpenAI klinis belum memenuhi seluruh gerbang aktivasi.",
      "OPENAI_CLINICAL_PROVIDER_NOT_READY",
      status
    );
  }
  if (!validateClientConsent(consent)) {
    throw createError(
      "Persetujuan eksplisit klien untuk pemrosesan oleh OpenAI belum tercatat. Tidak ada data yang dikirim.",
      "OPENAI_CLIENT_CONSENT_REQUIRED"
    );
  }

  const model = String(env.OPENAI_CLINICAL_MODEL || OPENAI_CLINICAL_DEFAULT_MODEL).trim();
  if (!model || model.length > 120) {
    throw createError("Model OpenAI klinis tidak valid.", "OPENAI_CLINICAL_MODEL_INVALID");
  }
  const rawContent = typeof userContent === "string" ? userContent : JSON.stringify(userContent);
  if (typeof rawContent !== "string" || !rawContent.trim() || rawContent.length > 90000) {
    throw createError("Muatan evaluasi OpenAI kosong atau melebihi batas aman.", "OPENAI_CLINICAL_INPUT_LIMIT");
  }

  const timeoutMs = Math.min(55000, Math.max(5000, Number(options.timeoutMs) || OPENAI_CLINICAL_TIMEOUT_MS));
  const maxOutputTokens = Math.min(8192, Math.max(256,
    Number.isFinite(options.maxOutputTokens) ? options.maxOutputTokens : 4096));
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const requestBody = {
      model,
      messages: [
        { role: "system", content: String(systemInstruction || "") },
        { role: "user", content: rawContent }
      ],
      max_completion_tokens: maxOutputTokens
    };
    if (options.responseMimeType === "application/json") {
      requestBody.response_format = { type: "json_object" };
    }

    let response;
    try {
      response = await fetch(OPENAI_CLINICAL_API_URL, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          Authorization: "Bearer " + env.OPENAI_API_KEY.trim()
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal
      });
    } catch (cause) {
      const timeout = cause && cause.name === "AbortError";
      throw createError(
        timeout ? "Permintaan OpenAI klinis melewati batas waktu." : "Tidak dapat menghubungi OpenAI.",
        timeout ? "OPENAI_CLINICAL_TIMEOUT" : "OPENAI_CLINICAL_NETWORK_ERROR"
      );
    }

    let data;
    try { data = await response.json(); }
    catch (_) {
      throw createError("Respons OpenAI bukan JSON yang valid.", "OPENAI_CLINICAL_INVALID_RESPONSE");
    }

    if (!response.ok) {
      const providerError = data && data.error && typeof data.error === "object" ? data.error : {};
      const rawCode = String(providerError.type || providerError.code || "");
      const providerCode = /^[A-Za-z0-9_.-]{1,80}$/.test(rawCode) ? rawCode : "";
      const code = response.status === 429 ? "OPENAI_CLINICAL_RATE_LIMITED" :
        response.status === 401 || response.status === 403 ? "OPENAI_CLINICAL_AUTH_FAILED" :
        response.status === 404 ? "OPENAI_CLINICAL_MODEL_NOT_FOUND" :
        "OPENAI_CLINICAL_REQUEST_FAILED";
      const error = createError(
        "OpenAI menolak permintaan evaluasi klinis (HTTP " + response.status + ").",
        code
      );
      error.httpStatus = response.status;
      error.providerCode = providerCode;
      throw error;
    }

    const choice = data && Array.isArray(data.choices) ? data.choices[0] : null;
    const message = choice && choice.message ? choice.message : {};
    if (message.refusal) {
      throw createError("Model OpenAI menolak permintaan. Tidak ada draf yang disimpan.", "OPENAI_CLINICAL_REFUSAL");
    }
    if (choice && choice.finish_reason === "length") {
      throw createError("Keluaran OpenAI terpotong. Tidak ada draf yang disimpan.", "OPENAI_CLINICAL_OUTPUT_TRUNCATED");
    }
    const content = message.content;
    const text = typeof content === "string" ? content.trim() :
      Array.isArray(content) ? content.map(part => String(part && (part.text || part.content) || "")).join("\n").trim() : "";
    if (!text) {
      throw createError("OpenAI tidak mengembalikan teks.", "OPENAI_CLINICAL_EMPTY_OUTPUT");
    }
    return {
      text,
      model: String(data.model || model),
      usage: data.usage || null
    };
  } finally {
    clearTimeout(timer);
  }
}

// General-purpose assistant adapters. These providers are isolated from all clinical AI routes.
// Each provider is disabled unless its dedicated AI_ASSISTANT_*_ENABLED flag is true.
const PROVIDER_ORDER = ["gemini", "groq", "openai", "cloudflare", "openrouter", "anthropic"];

function enabled(value) {
  return String(value || "false").toLowerCase() === "true";
}

export function assistantProviderStatus(env = {}) {
  const providers = {
    groq: {
      enabled: enabled(env.AI_ASSISTANT_GROQ_ENABLED),
      credentialConfigured: Boolean(String(env.GROQ_API_KEY || "").trim()),
      model: String(env.AI_ASSISTANT_GROQ_MODEL || "llama-3.3-70b-versatile"),
      integrationImplemented: true
    },
    openai: {
      enabled: enabled(env.AI_ASSISTANT_OPENAI_ENABLED),
      credentialConfigured: Boolean(String(env.OPENAI_API_KEY || "").trim()),
      model: String(env.AI_ASSISTANT_OPENAI_MODEL || "gpt-4.1-mini"),
      integrationImplemented: true
    },
    anthropic: {
      enabled: enabled(env.AI_ASSISTANT_ANTHROPIC_ENABLED),
      credentialConfigured: Boolean(String(env.ANTHROPIC_API_KEY || "").trim()),
      model: String(env.AI_ASSISTANT_ANTHROPIC_MODEL || "claude-haiku-4-5-20251001"),
      integrationImplemented: true
    },
    gemini: {
      enabled: enabled(env.AI_ASSISTANT_GEMINI_ENABLED),
      credentialConfigured: Boolean(String(env.GEMINI_API_KEY || "").trim()),
      model: String(env.AI_ASSISTANT_GEMINI_MODEL || "gemini-3.5-flash-lite"),
      integrationImplemented: true
    },
    cloudflare: {
      enabled: enabled(env.AI_ASSISTANT_CLOUDFLARE_ENABLED),
      credentialConfigured: Boolean(env.AI && typeof env.AI.run === "function"),
      model: String(env.AI_ASSISTANT_CLOUDFLARE_MODEL || ""),
      integrationImplemented: true
    },
    openrouter: {
      enabled: enabled(env.AI_ASSISTANT_OPENROUTER_ENABLED),
      credentialConfigured: Boolean(String(env.OPENROUTER_API_KEY || "").trim()),
      model: String(env.AI_ASSISTANT_OPENROUTER_MODEL || env.OPENROUTER_MODEL || "openrouter/auto"),
      integrationImplemented: true
    }
  };

  for (const [name, item] of Object.entries(providers)) {
    item.available = item.enabled && item.credentialConfigured &&
      (name !== "cloudflare" || Boolean(item.model.trim()));
    item.reason = item.available ? "ready" :
      !item.enabled ? "disabled_by_owner" :
      !item.credentialConfigured ? "missing_credential_or_binding" :
      "missing_model_configuration";
  }
  return {
    providers,
    available: PROVIDER_ORDER.filter(name => providers[name].available),
    order: PROVIDER_ORDER
  };
}

function createTimeout(timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  return { controller, clear: () => clearTimeout(timer) };
}

async function readProviderJson(response, provider) {
  let data;
  try { data = await response.json(); }
  catch (_) {
    const error = new Error("Respons " + provider + " tidak dapat dibaca.");
    error.code = "ASSISTANT_INVALID_PROVIDER_RESPONSE";
    throw error;
  }
  if (!response.ok) {
    const providerError = data && data.error && typeof data.error === "object" ? data.error : {};
    const rawProviderCode = String(providerError.status || providerError.code || "");
    const providerCode = /^[A-Za-z0-9_.-]{1,80}$/.test(rawProviderCode) ? rawProviderCode : "";
    const error = new Error("Provider " + provider + " menolak permintaan (HTTP " + response.status + ").");
    error.code = response.status === 429 ? "ASSISTANT_PROVIDER_RATE_LIMITED" :
      response.status === 401 || response.status === 403 ? "ASSISTANT_PROVIDER_AUTH_FAILED" :
      response.status === 404 ? "ASSISTANT_PROVIDER_NOT_FOUND" : "ASSISTANT_PROVIDER_REQUEST_FAILED";
    error.httpStatus = response.status;
    error.providerCode = providerCode;
    const rawMessage = String(providerError.message || "");
    error.providerMessage = rawMessage
      .replace(/(?:AIza[0-9A-Za-z_-]{20,}|sk-[A-Za-z0-9_-]{16,})/g, "[redacted]")
      .replace(/[\r\n\t]+/g, " ").slice(0, 180);
    throw error;
  }
  return data;
}

function normalizeGeminiContents(messages) {
  // Gemini requires the first conversational turn to be from the user and
  // rejects adjacent turns with the same role. A rolling 10-message window
  // can begin with an assistant turn, so normalize the bounded history.
  const normalized = [];
  for (const message of messages) {
    const role = message.role === "assistant" ? "model" : "user";
    const content = String(message.content || "").trim();
    if (!content) continue;
    const previous = normalized[normalized.length - 1];
    if (previous && previous.role === role) {
      previous.parts[0].text += "\n" + content;
    } else {
      normalized.push({ role, parts: [{ text: content }] });
    }
  }
  while (normalized.length && normalized[0].role === "model") normalized.shift();
  return normalized;
}

function extractText(provider, data) {
  let text = "";
  if (provider === "openai" || provider === "groq" || provider === "openrouter") {
    const content = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    text = typeof content === "string" ? content :
      Array.isArray(content) ? content.map(part => part && part.text || "").join("\n") : "";
  } else if (provider === "anthropic") {
    text = (Array.isArray(data && data.content) ? data.content : [])
      .filter(part => part && part.type === "text").map(part => String(part.text || "")).join("\n");
  } else if (provider === "gemini") {
    text = (data && data.candidates && data.candidates[0] && data.candidates[0].content &&
      Array.isArray(data.candidates[0].content.parts) ? data.candidates[0].content.parts : [])
      .map(part => String(part && part.text || "")).join("\n");
  } else if (provider === "cloudflare") {
    if (typeof data === "string") {
      text = data;
    } else {
      const choiceContent = data && data.choices && data.choices[0] &&
        data.choices[0].message && data.choices[0].message.content;
      const responseContent = data && (data.response || data.result && data.result.response);
      const outputText = data && (data.output_text || data.result && data.result.output_text);
      const responseOutput = data && data.output && Array.isArray(data.output)
        ? data.output.flatMap(item => Array.isArray(item.content) ? item.content : [])
          .filter(item => item && (item.type === "output_text" || item.type === "text"))
          .map(item => String(item.text || "")).join("\n")
        : "";
      const content = choiceContent !== undefined ? choiceContent : responseContent || outputText || responseOutput;
      text = typeof content === "string" ? content :
        Array.isArray(content) ? content.map(part => part && (part.text || part.content) || "").join("\n") : "";
    }
  }
  text = String(text || "").trim();
  if (!text) {
    const error = new Error("Provider " + provider + " tidak menghasilkan jawaban teks.");
    error.code = "ASSISTANT_EMPTY_PROVIDER_RESPONSE";
    throw error;
  }
  return text;
}

function isGeminiNonClinicalRequest(messages) {
  // Gemini dipakai untuk mencari informasi umum di AI Copilot, tidak untuk kasus
  // atau data klien. Muatan non-teks tetap ditolak.
  if (!Array.isArray(messages) || messages.some(message => typeof message?.content !== "string")) return true;
  const text = messages.filter(message => message.role !== "assistant").map(message => message.content).join("\n");
  return /\b(?:klien|pasien)\s+(?:saya|kami|ini|tersebut)\b|\b(?:catatan kasus|rekam medis klien|hasil (?:tes|test|asesmen) (?:klien|pasien))\b|\b(?:hasil(?: tes| test| asesmen)?(?: psikologis| psikologi)?|gambar|jawaban|jurnal|foto|data)\s+(?:klien|pasien)\b|\b(?:my|this) (?:client|patient)\b/i.test(text);
}

export async function callGeneralAssistantProvider(provider, env, messages, options = {}) {
  const status = assistantProviderStatus(env);
  const config = status.providers[provider];
  if (!config || !config.available) {
    const error = new Error("Provider " + provider + " belum diaktifkan atau belum dikonfigurasi.");
    error.code = "ASSISTANT_PROVIDER_NOT_READY";
    throw error;
  }
  if (provider === "gemini" && isGeminiNonClinicalRequest(messages)) {
    const error = new Error("Gemini hanya dipakai untuk informasi umum, bukan untuk kasus atau data klien.");
    error.code = "ASSISTANT_GEMINI_NONCLINICAL_SCOPE_ONLY";
    throw error;
  }
  const maxTokens = Math.min(1800, Math.max(128, Number(options.maxOutputTokens) || 1200));
  const timeoutMs = Math.min(30000, Math.max(5000, Number(options.timeoutMs) || (provider === "cloudflare" ? 28000 : 20000)));
  const { controller, clear } = createTimeout(timeoutMs);
  const system = provider === "gemini"
    ? "Anda membantu mencari dan menjelaskan informasi umum tentang topik apa pun dalam Bahasa Indonesia. Jangan menganalisis, menafsirkan, atau menerima data, gambar, atau kasus klien tertentu, dan jangan memberi diagnosis atau nasihat medis individual."
    : String(options.systemInstruction || "Anda adalah asisten umum yang membantu secara akurat, jelas, dan sopan. Jangan mengaku mengakses data aplikasi. Jangan membuat diagnosis atau keputusan klinis.");
  try {
    let data;
    if (provider === "groq") {
      const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "content-type": "application/json", Authorization: "Bearer " + env.GROQ_API_KEY.trim() },
        body: JSON.stringify({
          model: config.model,
          messages: [{ role: "system", content: system }, ...messages],
          max_tokens: maxTokens
        }),
        signal: controller.signal
      });
      data = await readProviderJson(response, provider);
    } else if (provider === "openai") {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: { "content-type": "application/json", Authorization: "Bearer " + env.OPENAI_API_KEY.trim() },
        body: JSON.stringify({
          model: config.model,
          messages: [{ role: "system", content: system }, ...messages],
          max_completion_tokens: maxTokens
        }),
        signal: controller.signal
      });
      data = await readProviderJson(response, provider);
    } else if (provider === "anthropic") {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-api-key": env.ANTHROPIC_API_KEY.trim(),
          "anthropic-version": "2023-06-01"
        },
        body: JSON.stringify({
          model: config.model,
          max_tokens: maxTokens,
          system,
          messages: messages.map(message => ({ role: message.role, content: message.content }))
        }),
        signal: controller.signal
      });
      data = await readProviderJson(response, provider);
    } else if (provider === "gemini") {
      const url = "https://generativelanguage.googleapis.com/v1beta/models/" +
        encodeURIComponent(config.model) + ":generateContent";
      const response = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY.trim() },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: normalizeGeminiContents(messages),
          generationConfig: { maxOutputTokens: maxTokens }
        }),
        signal: controller.signal
      });
      data = await readProviderJson(response, provider);
    } else if (provider === "openrouter") {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          Authorization: "Bearer " + env.OPENROUTER_API_KEY.trim(),
          "HTTP-Referer": "https://kedaicerita.dheryfnanda.workers.dev",
          "X-Title": "Asesmen Klinis App AI Copilot"
        },
        body: JSON.stringify({
          model: config.model,
          messages: [{ role: "system", content: system }, ...messages],
          max_tokens: maxTokens
        }),
        signal: controller.signal
      });
      data = await readProviderJson(response, provider);
    } else if (provider === "cloudflare") {
      // Workers AI binding options do not accept AbortSignal. Enforce a real
      // caller deadline with Promise.race, and reject queued requests when
      // model capacity is busy so fallback can proceed promptly.
      let deadlineTimer;
      const inference = env.AI.run(config.model, {
        messages: [{ role: "system", content: system }, ...messages],
        max_tokens: maxTokens
      }, { rejectIfBusy: true });
      const deadline = new Promise((_, reject) => {
        deadlineTimer = setTimeout(() => {
          const error = new Error("Provider cloudflare melewati batas waktu.");
          error.code = "ASSISTANT_PROVIDER_TIMEOUT";
          error.name = "TimeoutError";
          reject(error);
        }, timeoutMs);
      });
      try {
        data = await Promise.race([inference, deadline]);
      } finally {
        clearTimeout(deadlineTimer);
      }
    } else {
      const error = new Error("Provider tidak didukung.");
      error.code = "ASSISTANT_PROVIDER_UNSUPPORTED";
      throw error;
    }
    return { provider, model: config.model, text: extractText(provider, data) };
  } catch (cause) {
    if (cause && (cause.name === "AbortError" || (provider === "cloudflare" && /timeout|timed out|deadline|exceeded/i.test(String(cause.message || ""))))) {
      const error = new Error("Provider " + provider + " melewati batas waktu.");
      error.code = "ASSISTANT_PROVIDER_TIMEOUT";
      throw error;
    }
    if (cause && (cause instanceof TypeError || /network|fetch failed|connection/i.test(String(cause.message || "")))) {
      const error = new Error("Koneksi ke provider " + provider + " gagal.");
      error.code = "ASSISTANT_PROVIDER_NETWORK_ERROR";
      throw error;
    }
    throw cause;
  } finally {
    clear();
  }
}

export function getGeneralAssistantProviderOrder(env = {}) {
  const status = assistantProviderStatus(env);
  const configured = String(env.AI_ASSISTANT_AUTO_ORDER || PROVIDER_ORDER.join(","))
    .split(",").map(value => value.trim().toLowerCase()).filter(value => PROVIDER_ORDER.includes(value));
  return configured.filter((name, index) => status.providers[name].available && configured.indexOf(name) === index);
}

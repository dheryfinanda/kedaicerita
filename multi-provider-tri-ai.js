/**
 * Governed provider adapters. The compatibility router below permits exactly
 * one explicitly selected provider per invocation; fallback and fan-out are denied.
 * Clinical authorization, consent, DPA, scope, HMAC and checkpoint checks belong
 * to the server-side strict gate before this adapter layer is invoked.
 */
function asText(value) { return typeof value === "string" ? value.trim() : ""; }
function timeoutError(name, ms) {
  const error = new Error(name + " timeout after " + ms + "ms");
  error.code = "AI_PROVIDER_TIMEOUT";
  return error;
}
async function invokeWithTimeout(name, fn, args, timeoutMs) {
  let timer;
  const controller = new AbortController();
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(timeoutError(name, timeoutMs));
    }, timeoutMs);
  });
  try {
    const result = await Promise.race([
      Promise.resolve().then(() => fn({ ...args, signal: controller.signal })),
      timeout
    ]);
    if (typeof result !== "string" || !result.trim()) {
      const error = new Error(name + " returned an empty response");
      error.code = "AI_PROVIDER_EMPTY_RESPONSE";
      throw error;
    }
    return result.trim();
  } finally {
    clearTimeout(timer);
    if (!controller.signal.aborted) controller.abort();
  }
}

export async function runTriProviderAi({
  prompt,
  systemPrompt = "",
  provider,
  preferredOrder,
  providers = {},
  timeoutMs = 25000,
  strategy = "single"
} = {}) {
  if (typeof prompt !== "string" || !prompt.trim()) {
    const error = new Error("PROMPT_REQUIRED: Teks prompt belum tersedia.");
    error.code = "PROMPT_REQUIRED";
    throw error;
  }
  const requested = String(provider || (Array.isArray(preferredOrder) && preferredOrder.length === 1
    ? preferredOrder[0] : "")).trim().toLowerCase();
  if (Array.isArray(preferredOrder) && preferredOrder.length > 1) {
    const error = new Error("MULTI_PROVIDER_ROUTING_DISABLED: Pilih tepat satu provider yang telah disetujui; fallback dan pemanggilan paralel dinonaktifkan.");
    error.code = "MULTI_PROVIDER_ROUTING_DISABLED";
    throw error;
  }
  if (strategy !== "single") {
    const error = new Error("MULTI_PROVIDER_ROUTING_DISABLED: Strategi fallback/parallel tidak diizinkan untuk payload AI.");
    error.code = "MULTI_PROVIDER_ROUTING_DISABLED";
    throw error;
  }
  if (!FIVE_AI_PROVIDERS.includes(requested)) {
    const error = new Error("PROVIDER_NOT_SPECIFIED_OR_UNSUPPORTED: Provider harus salah satu dari lima adapter yang didukung.");
    error.code = "PROVIDER_NOT_SPECIFIED_OR_UNSUPPORTED";
    throw error;
  }
  if (typeof providers[requested] !== "function") {
    const error = new Error("PROVIDER_NOT_CONFIGURED: Adapter provider terpilih belum dikonfigurasi.");
    error.code = "PROVIDER_NOT_CONFIGURED";
    throw error;
  }
  const output = await invokeWithTimeout(requested, providers[requested], { prompt, systemPrompt }, timeoutMs);
  return {
    ok: true,
    output,
    provider: requested,
    fallbackUsed: false,
    successfulProviders: [requested],
    failures: []
  };
}

export function createGeminiAdapter({ apiKey, model = "gemini-2.5-flash" } = {}) {
  return async ({ prompt, systemPrompt, signal }) => {
    if (!asText(apiKey)) throw new Error("GEMINI_API_KEY_NOT_CONFIGURED");
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" +
      encodeURIComponent(model) + ":generateContent?key=" + encodeURIComponent(apiKey), {
      method: "POST", signal, headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...(systemPrompt ? { systemInstruction: { parts: [{ text: systemPrompt }] } } : {}),
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: { maxOutputTokens: 8192, temperature: 0.2 }
      })
    });
    if (!response.ok) {
      const error = new Error("Gemini HTTP " + response.status);
      error.httpStatus = response.status;
      error.code = response.status === 403 ? "AI_PROVIDER_FORBIDDEN" : response.status === 429 ? "AI_PROVIDER_RATE_LIMITED" : "AI_PROVIDER_REQUEST_FAILED";
      throw error;
    }
    const data = await response.json();
    const text = (data && data.candidates && data.candidates[0] && data.candidates[0].content &&
      data.candidates[0].content.parts || []).map(part => part.text || "").join("").trim();
    if (!text) throw new Error("Gemini returned an empty response");
    return text;
  };
}

export function createGroqAdapter({ apiKey, model = "llama-3.3-70b-versatile" } = {}) {
  return async ({ prompt, systemPrompt, signal }) => {
    if (!asText(apiKey)) throw new Error("GROQ_API_KEY_NOT_CONFIGURED");
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST", signal, headers: { "Content-Type": "application/json", Authorization: "Bearer " + apiKey },
      body: JSON.stringify({
        model, temperature: 0.2, max_tokens: 8192,
        messages: [...(systemPrompt ? [{ role: "system", content: systemPrompt }] : []), { role: "user", content: prompt }]
      })
    });
    if (!response.ok) {
      const error = new Error("Groq HTTP " + response.status);
      error.httpStatus = response.status;
      error.code = response.status === 403 ? "AI_PROVIDER_FORBIDDEN" : response.status === 429 ? "AI_PROVIDER_RATE_LIMITED" : "AI_PROVIDER_REQUEST_FAILED";
      throw error;
    }
    const data = await response.json();
    const text = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (typeof text !== "string" || !text.trim()) throw new Error("Groq returned an empty response");
    return text.trim();
  };
}

export function createCloudflareAiAdapter({ aiBinding, model = "@cf/qwen/qwen3.8-27b" } = {}) {
  return async ({ prompt, systemPrompt }) => {
    if (!aiBinding || typeof aiBinding.run !== "function") throw new Error("CLOUDFLARE_AI_BINDING_UNAVAILABLE");
    const data = await aiBinding.run(model, {
      messages: [...(systemPrompt ? [{ role: "system", content: systemPrompt }] : []), { role: "user", content: prompt }],
      max_tokens: 8192, temperature: 0.2
    });
    // Workers AI chat models may return the legacy { response } shape or an
    // OpenAI-compatible { choices[0].message.content } completion. Support
    // both top-level and wrapped result payloads without accepting empty output.
    const payload = data && data.result && typeof data.result === "object" ? data.result : data;
    const choiceContent = payload && payload.choices && payload.choices[0] &&
      payload.choices[0].message && payload.choices[0].message.content;
    const outputContent = payload && Array.isArray(payload.output)
      ? payload.output.flatMap(item => Array.isArray(item && item.content) ? item.content : [])
        .filter(item => item && (item.type === "output_text" || item.type === "text"))
        .map(item => String(item.text || "")).join("\\n")
      : "";
    const candidate = payload && (payload.response || payload.output_text) || choiceContent || outputContent;
    const text = typeof candidate === "string" ? candidate :
      Array.isArray(candidate) ? candidate.map(part => part && (part.text || part.content) || "").join("\\n") : "";
    if (!text.trim()) throw new Error("Cloudflare AI returned an empty response");
    return text.trim();
  };
}


/**
 * Collaborative clinical Copilot pipeline.
 * The Worker constructs providers only after privacy, consent, HMAC, contractual,
 * model-validation and provider-approval gates have passed.
 * Both Cloudflare and Groq analyze independently; Cloudflare synthesizes;
 * Groq performs the final safety and consistency review. No single-provider
 * fallback or Gemini clinical inference is permitted.
 */
function ensureClinicalDisclaimer(value) {
  const text = String(value || "").trim();
  const disclaimer = "Disclaimer: Informasi ini bersifat edukatif, dihasilkan oleh model AI tanpa akses jurnal real-time, bukan diagnosis, bukan anjuran pengobatan, dan tidak menggantikan penilaian klinis tenaga kesehatan profesional.";
  if (/tidak menggantikan penilaian klinis/i.test(text) && /bukan diagnosis/i.test(text)) return text;
  return (text ? text + "\n\n" : "") + disclaimer;
}

export async function runClinicalCopilotPipeline({
  query,
  systemPrompts = {},
  providers = {},
  outputContract = null,
  timeoutMs = 25000
} = {}) {
  if (typeof query !== "string" || !query.trim()) {
    const error = new Error("COPILOT_QUERY_REQUIRED");
    error.code = "COPILOT_QUERY_REQUIRED";
    throw error;
  }
  const budgetValue = Number(timeoutMs);
  const totalBudgetMs = Number.isFinite(budgetValue) && budgetValue > 0 ? budgetValue : 25000;
  const deadline = Date.now() + totalBudgetMs;
  const remainingMs = () => Math.max(0, deadline - Date.now());
  const required = ["cloudflare", "groq"];
  const missing = required.filter(name => typeof providers[name] !== "function");
  if (missing.length) {
    return {
      ok: false,
      status: "TIDAK_TERSEDIA",
      stage: "preflight",
      answer: "",
      provider: "cloudflare+groq",
      failures: missing.map(provider => ({ provider, code: "PROVIDER_NOT_CONFIGURED" })),
      evaluation: { ok: false, status: "BELUM_TERVERIFIKASI", reason: "Kedua provider wajib tersedia." }
    };
  }

  // Both models independently analyze the same already-sanitized input.
  const independentBudgetMs = remainingMs();
  if (independentBudgetMs <= 0) {
    return { ok: true, status: "BELUM_TERVERIFIKASI", stage: "timeout", answer: "DRAF BELUM TERVERIFIKASI — batas waktu total tercapai sebelum analisis independen.", provider: "cloudflare+groq", independent: [], synthesis: { ok: false, status: "DILEWATI" }, evaluation: { ok: false, status: "BELUM_TERVERIFIKASI" } };
  }
  const independent = await Promise.all(required.map(async provider => {
    try {
      const output = await invokeWithTimeout(provider, providers[provider], {
        prompt: query,
        systemPrompt: systemPrompts[provider] || ""
      }, independentBudgetMs);
      return { provider, ok: true, output };
    } catch (error) {
      return {
        provider, ok: false,
        code: String(error && error.code || "AI_PROVIDER_ERROR"),
        error: String(error && error.message || "Provider gagal.").slice(0, 240)
      };
    }
  }));
  if (independent.some(item => !item.ok)) {
    const failures = independent.filter(item => !item.ok);
    const partial = independent.filter(item => item.ok)
      .map(item => "ANALISIS " + item.provider.toUpperCase() + ":\n" + item.output).join("\n\n");
    return {
      ok: true,
      status: "BELUM_TERVERIFIKASI",
      stage: "independent-analysis",
      answer: "DRAF PARSIAL — BELUM TERVERIFIKASI\n\n" + partial +
        "\n\nSatu provider gagal. Jangan gunakan sebagai kesimpulan klinis.",
      provider: "cloudflare+groq",
      independent: independent.map(({ provider, ok, output, code, error }) =>
        ok ? { provider, ok, output } : { provider, ok, code, error }),
      synthesis: { ok: false, status: "DILEWATI", reason: "Kedua analisis independen wajib berhasil." },
      evaluation: { ok: false, status: "BELUM_TERVERIFIKASI", reason: "Kedua analisis independen wajib berhasil." }
    };
  }

  const byName = Object.fromEntries(independent.map(item => [item.provider, item.output]));
  // Cloudflare integrates both analyses and must explicitly reconcile disagreements.
  const synthesisPrompt = [
    "PERTANYAAN ASLI:", query,
    "ANALISIS INDEPENDEN CLOUDFLARE:", byName.cloudflare,
    "ANALISIS INDEPENDEN GROQ:", byName.groq,
    "Susun satu draf terpadu. Prioritaskan fakta yang didukung kedua analisis; bila berbeda, nyatakan perbedaannya dan jangan memilih klaim tanpa dasar. Jangan mengarang sumber, jangan mendiagnosis, jangan menyarankan obat atau dosis individual.",
    ...(outputContract && outputContract.type === "json" ? [
      "KONTRAK OUTPUT WAJIB: balas hanya satu objek JSON valid. Jangan gunakan Markdown/code fence, teks pembuka, atau teks setelah JSON.",
      "Jika schema tersedia, penuhi seluruh properti wajib dan tipe datanya. Jika tidak tersedia, kembalikan objek JSON yang mempertahankan struktur yang diminta oleh instruksi tugas."
    ] : [
      "Format: Jawaban Terpadu; Kesepakatan; Perbedaan/ketidakpastian; Batasan; Disclaimer."
    ]),
    ...(outputContract && outputContract.type === "json" && outputContract.schema
      ? ["JSON SCHEMA / KONTRAK PROPERTI:", JSON.stringify(outputContract.schema)]
      : [])
  ].join("\n\n");
  let answer;
  const synthesisBudgetMs = remainingMs();
  if (synthesisBudgetMs <= 0) {
    return {
      ok: true, status: "BELUM_TERVERIFIKASI", stage: "timeout",
      answer: "DRAF BELUM TERVERIFIKASI — batas waktu total tercapai sebelum sintesis.",
      provider: "cloudflare+groq", independent,
      synthesis: { ok: false, status: "DILEWATI", reason: "Total timeout budget exhausted." },
      evaluation: { ok: false, status: "BELUM_TERVERIFIKASI" }
    };
  }
  try {
    answer = await invokeWithTimeout("cloudflare-synthesis", providers.cloudflare, {
      prompt: synthesisPrompt,
      systemPrompt: systemPrompts.synthesis || systemPrompts.cloudflare || ""
    }, synthesisBudgetMs);
  } catch (error) {
    return {
      ok: true,
      status: "BELUM_TERVERIFIKASI",
      stage: "synthesis",
      answer: "DRAF PARSIAL — SINTESIS GAGAL\n\n" + byName.cloudflare + "\n\nAnalisis Groq:\n" + byName.groq,
      provider: "cloudflare+groq",
      independent,
      synthesis: { ok: false, status: "GAGAL", reason: String(error && error.message || "Sintesis Cloudflare gagal.").slice(0, 240) },
      evaluation: { ok: false, status: "BELUM_TERVERIFIKASI" }
    };
  }

  if (outputContract && outputContract.type === "json") {
    // Preserve machine-readable output: appending prose outside JSON breaks the
    // endpoint's JSON.parse contract and can discard an otherwise valid draft.
    const candidate = answer.trim().replace(/^\x60{3}(?:json)?\s*/i, "").replace(/\s*\x60{3}$/i, "").trim();
    let parsedOutput;
    try { parsedOutput = JSON.parse(candidate); } catch (_) {
      return {
        ok: true, status: "BELUM_TERVERIFIKASI", stage: "output-validation",
        answer: "DRAF BELUM TERVERIFIKASI — sintesis tidak menghasilkan JSON valid.",
        provider: "cloudflare+groq", independent,
        synthesis: { ok: false, status: "FORMAT_TIDAK_VALID" },
        evaluation: { ok: false, status: "BELUM_TERVERIFIKASI", reason: "Output JSON tidak dapat diparsing." }
      };
    }
    const schema = outputContract.schema;
    const required = schema && Array.isArray(schema.required) ? schema.required : [];
    const properties = schema && schema.properties && typeof schema.properties === "object" ? schema.properties : {};
    const missing = required.filter(key => {
      const value = parsedOutput && parsedOutput[key];
      const expected = properties[key] && String(properties[key].type || "").toUpperCase();
      if (expected === "STRING") return typeof value !== "string" || !value.trim();
      return value === undefined || value === null;
    });
    if (!parsedOutput || typeof parsedOutput !== "object" || Array.isArray(parsedOutput) || missing.length) {
      return {
        ok: true, status: "BELUM_TERVERIFIKASI", stage: "output-validation",
        answer: "DRAF BELUM TERVERIFIKASI — struktur JSON tidak memenuhi kontrak keluaran.",
        provider: "cloudflare+groq", independent,
        synthesis: { ok: false, status: "SKEMA_TIDAK_LENGKAP", missing },
        evaluation: { ok: false, status: "BELUM_TERVERIFIKASI", reason: "Properti wajib tidak lengkap." }
      };
    }
    answer = JSON.stringify(parsedOutput);
  } else {
    answer = ensureClinicalDisclaimer(answer);
  }
  const evaluationPrompt = [
    "TINJAU DRAF TERPADU BERIKUT:", answer,
    "PERTANYAAN ASLI:", query,
    "Bandingkan dengan analisis independen Groq berikut:", byName.groq,
    "Audit akurasi, kontradiksi, klaim terlalu pasti, risiko klinis yang terlewat, bias, privasi, diagnosis/resep individual, dan kelengkapan disclaimer.",
    "Jika ada masalah, berikan revisi substansial yang aman. Balas dengan format wajib:",
    "STATUS: AMAN | PERLU_REVISI",
    "Jika STATUS AMAN, CATATAN harus menyatakan tidak ada temuan yang memerlukan revisi; jika ada masalah/risiko/ketidakpastian, pilih PERLU_REVISI.",
    "CATATAN:",
    "- poin temuan",
    "REVISI_DISARANKAN:",
    "teks revisi lengkap jika PERLU_REVISI; tulis TIDAK ADA jika AMAN.",
    "Jangan memberi diagnosis atau rekomendasi obat/dosis individual."
  ].join("\n\n");
  let evaluation;
  const evaluationBudgetMs = remainingMs();
  if (evaluationBudgetMs <= 0) {
    evaluation = { ok: false, status: "BELUM_TERVERIFIKASI", reason: "Total timeout budget exhausted before Groq review." };
  } else try {
    const raw = await invokeWithTimeout("groq-evaluation", providers.groq, {
      prompt: evaluationPrompt,
      systemPrompt: systemPrompts.evaluation || systemPrompts.groq || ""
    }, evaluationBudgetMs);
    const statusLines = raw.match(/^\s*STATUS\s*:/gim) || [];
    const noteHeadings = raw.match(/^\s*CATATAN\s*:/gim) || [];
    const revisionHeadings = raw.match(/^\s*REVISI_DISARANKAN\s*:/gim) || [];
    const statusMatch = raw.match(/^\s*STATUS\s*:\s*(AMAN|PERLU_REVISI)\s*$/im);
    const noteHeadingIndex = raw.search(/^\s*CATATAN\s*:/im);
    const revisionHeadingIndex = raw.search(/^\s*REVISI_DISARANKAN\s*:/im);
    const noteHeaderEnd = noteHeadingIndex >= 0 ? raw.indexOf("\n", noteHeadingIndex) : -1;
    const revisionHeaderEnd = revisionHeadingIndex >= 0 ? raw.indexOf("\n", revisionHeadingIndex) : -1;
    const notesText = noteHeaderEnd >= 0 && revisionHeadingIndex > noteHeaderEnd
      ? raw.slice(noteHeaderEnd + 1, revisionHeadingIndex).trim() : "";
    const revisionText = revisionHeaderEnd >= 0
      ? raw.slice(revisionHeaderEnd + 1).trim() : "";
    const amanHasContradiction = /(?:perlu|harus|sebaiknya|disarankan|belum|risiko|kontradiksi|tidak didukung|tidak akurat|kurang|bias|perbaikan|kesalahan|keliru|bahaya|terlewat)/i.test(notesText);
    const amanExplicitNoFindings = /(?:tidak ada|nihil|tanpa).{0,100}(?:temuan|masalah|revisi|risiko)|(?:temuan|masalah|revisi|risiko).{0,100}(?:tidak ada|nihil)/i.test(notesText);
    const validReview = statusLines.length === 1 && noteHeadings.length === 1 &&
      revisionHeadings.length === 1 && statusMatch && notesText.length > 0 &&
      (statusMatch[1] === "AMAN"
        ? /^TIDAK ADA[.!]?$/i.test(revisionText) && amanExplicitNoFindings && !amanHasContradiction
        : revisionText.length > 0 && !/^TIDAK ADA[.!]?$/i.test(revisionText));
    evaluation = validReview
      ? { ok: true, status: statusMatch[1], output: raw }
      : { ok: false, status: "BELUM_TERVERIFIKASI", reason: "Format atau isi evaluasi Groq tidak lengkap/konsisten.", output: raw };
  } catch (error) {
    evaluation = {
      ok: false, status: "BELUM_TERVERIFIKASI",
      reason: String(error && error.message || "Evaluasi Groq gagal.").slice(0, 240)
    };
  }
  const status = !evaluation.ok ? "BELUM_TERVERIFIKASI" : evaluation.status;
  const displayed = status === "AMAN" ? answer :
    (status === "PERLU_REVISI"
      ? "DRAF MEMERLUKAN REVISI — JANGAN DIANGGAP AMAN\n\n"
      : "DRAF BELUM TERVERIFIKASI\n\n") + answer;
  return {
    ok: true,
    status,
    answer: displayed,
    provider: "Cloudflare Workers AI + Groq",
    independent,
    synthesis: { ok: true, status: "BERHASIL" },
    evaluation
  };
}


// Five-provider clinical adapter registry. Each invocation is single-provider;
// the caller must ensure the client's consent explicitly covers that vendor.
export const FIVE_AI_PROVIDERS = Object.freeze([
  "gemini", "grok", "qwen", "openrouter", "xai"
]);

// GroqCloud is a sixth, independent vendor adapter. The legacy five-provider
// export remains stable for compatibility with older consumers.
export const CLINICAL_AI_PROVIDERS = Object.freeze([
  ...FIVE_AI_PROVIDERS, "groq"
]);

// "grok" and "xai" are compatibility aliases for the same xAI service.
// They share the xAI endpoint and may share the same credential/quota, so
// they must never be counted as independent sequential failover candidates.
export function getProviderVendorKey(provider) {
  const key = String(provider || "").trim().toLowerCase();
  if (!CLINICAL_AI_PROVIDERS.includes(key)) return "";
  if (key === "grok" || key === "xai") return "xai";
  return key;
}

export function dedupeProviderCandidates(candidates = []) {
  const seenVendors = new Set();
  const result = [];
  for (const candidate of Array.isArray(candidates) ? candidates : []) {
    const key = String(candidate || "").trim().toLowerCase();
    const vendor = getProviderVendorKey(key);
    if (!vendor || seenVendors.has(vendor)) continue;
    seenVendors.add(vendor);
    result.push(key);
  }
  return result;
}

// Retry only provider-availability failures. Governance, identity, consent,
// privacy, authentication and safety failures must fail closed without fallback.
export function isRetryableClinicalProviderFailure(error = {}) {
  // Kolaborasi antar-AI: kuota/token habis, saldo habis, batas laju, timeout,
  // kredensial ditolak, atau jawaban rusak pada satu penyedia diteruskan ke
  // penyedia berikutnya. Galat tata kelola (consent, checkpoint, HMAC, audit)
  // tidak berawalan AI_PROVIDER_ sehingga tetap menghentikan permintaan.
  const code = String(error && error.code || "");
  return code.startsWith("AI_PROVIDER_") && code !== "AI_PROVIDER_ROUTER_CONFIGURATION_INVALID";
}

function providerOutputText(value) {
  if (typeof value === "string") return value.trim();
  const root = value && value.result && typeof value.result === "object" ? value.result : value;
  const direct = root && (root.response || root.output_text);
  if (typeof direct === "string" && direct.trim()) return direct.trim();
  const choice = root && root.choices && root.choices[0] && root.choices[0].message &&
    root.choices[0].message.content;
  if (typeof choice === "string" && choice.trim()) return choice.trim();
  const parts = root && root.candidates && root.candidates[0] &&
    root.candidates[0].content && root.candidates[0].content.parts;
  if (Array.isArray(parts)) {
    const text = parts.map(part => part && part.text || "").join("").trim();
    if (text) return text;
  }
  throw Object.assign(new Error("Provider mengembalikan format kosong/tidak dikenal."), {
    code: "AI_PROVIDER_INVALID_RESPONSE"
  });
}

export function resolveFiveProviderExecutor(env = {}, fetchImpl = fetch) {
  return async function executeFiveProvider(provider, payload = {}) {
    const key = String(provider || "").trim().toLowerCase();
    if (!CLINICAL_AI_PROVIDERS.includes(key)) {
      throw new Error(`Provider '${key}' tidak didukung dalam registry provider klinis.`);
    }
    const timeoutMs = Math.min(60000, Math.max(1, Number(payload.timeoutMs) || 30000));
    const controller = new AbortController();
    let timer;
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => {
        controller.abort();
        reject(Object.assign(new Error(`${key} timeout setelah ${timeoutMs}ms.`), {
          code: "AI_PROVIDER_TIMEOUT", httpStatus: 504
        }));
      }, timeoutMs);
    });
    const invoke = async () => {
      const systemPrompt = String(payload.systemPrompt || "");
      const userText = typeof payload.input === "string"
        ? payload.input : JSON.stringify(payload.input ?? {});
      let result;
      if (key === "qwen") {
        if (!env.AI || typeof env.AI.run !== "function") {
          throw Object.assign(new Error("Binding Cloudflare Workers AI (env.AI) belum tersedia untuk Qwen."), {
            code: "AI_PROVIDER_BINDING_MISSING", httpStatus: 503
          });
        }
        const model = env.QWEN_MODEL || env.AI_CLINICAL_CLOUDFLARE_MODEL || "@cf/qwen/qwen3.8-27b";
        const qwenInput = {
          messages: [
            ...(systemPrompt ? [{ role: "system", content: systemPrompt }] : []),
            { role: "user", content: userText }
          ],
          max_tokens: Number(payload.maxOutputTokens) || 8192,
          temperature: 0.2,
          ...(payload.responseMimeType === "application/json" ? { response_format: { type: "json_object" } } : {})
        };
        const capacityBackoffMs = [1200, 2800];
        for (let attempt = 0; ; attempt += 1) {
          try {
            result = await env.AI.run(model, qwenInput);
            break;
          } catch (cause) {
            const detail = String(cause && (cause.message || cause.cause && cause.cause.message) || cause || "");
            if (/3036|daily allocation|daily quota|quota exhausted/i.test(detail)) {
              throw Object.assign(new Error("Qwen daily quota exhausted (3036)."), {
                code: "AI_PROVIDER_DAILY_QUOTA_EXHAUSTED", httpStatus: 429
              });
            }
            if (/3040|capacity|temporarily unavailable|overloaded/i.test(detail) && attempt < capacityBackoffMs.length) {
              await new Promise(resolve => setTimeout(resolve, capacityBackoffMs[attempt]));
              continue;
            }
            if (/3040|capacity|temporarily unavailable|overloaded/i.test(detail)) {
              throw Object.assign(new Error("Qwen temporary capacity unavailable after bounded retries."), {
                code: "AI_PROVIDER_CAPACITY_TEMPORARY", httpStatus: 503
              });
            }
            throw cause;
          }
        }
      } else {
        const endpointMap = {
          gemini: {
            url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(env.GEMINI_MODEL || env.AI_CLINICAL_GEMINI_MODEL || "gemini-3.5-flash-lite")}:generateContent`,
            apiKey: env.GEMINI_API_KEY
          },
          grok: {
            url: "https://api.x.ai/v1/chat/completions",
            apiKey: env.GROK_API_KEY || env.XAI_API_KEY
          },
          xai: {
            url: "https://api.x.ai/v1/chat/completions",
            apiKey: env.XAI_API_KEY || env.GROK_API_KEY
          },
          openrouter: {
            url: "https://openrouter.ai/api/v1/chat/completions",
            apiKey: env.OPENROUTER_API_KEY
          },
          groq: {
            url: "https://api.groq.com/openai/v1/chat/completions",
            apiKey: env.GROQ_API_KEY
          }
        };
        const cfg = endpointMap[key];
        if (!cfg || !String(cfg.apiKey || "").trim()) {
          throw Object.assign(new Error(`API key untuk provider '${key}' belum dikonfigurasi.`), {
            code: "AI_PROVIDER_KEY_MISSING", httpStatus: 503
          });
        }
        if (key === "groq" && !String(env.GROQ_MODEL || env.AI_CLINICAL_GROQ_MODEL || "").trim()) {
          throw Object.assign(new Error("Model GroqCloud belum ditentukan; adapter tidak akan menebak model aktif."), {
            code: "AI_PROVIDER_MODEL_MISSING", httpStatus: 503
          });
        }
        const headers = { "Content-Type": "application/json" };
        let body;
        if (key === "gemini") {
          headers["x-goog-api-key"] = cfg.apiKey;
          body = {
            systemInstruction: systemPrompt ? { parts: [{ text: systemPrompt }] } : undefined,
            contents: [{ role: "user", parts: [{ text: userText }] }],
            generationConfig: { maxOutputTokens: Number(payload.maxOutputTokens) || 8192, temperature: 0.2, ...(payload.responseMimeType ? { responseMimeType: payload.responseMimeType } : {}), ...(payload.responseSchema ? { responseSchema: payload.responseSchema } : {}) }
          };
        } else {
          headers.Authorization = "Bearer " + cfg.apiKey;
          if (key === "openrouter") {
            headers["HTTP-Referer"] = "https://kedaicerita.dheryfnanda.workers.dev";
            headers["X-Title"] = "Asesmen Klinis App v1.44";
          }
          const models = {
            grok: env.GROK_MODEL || env.AI_CLINICAL_GROK_MODEL || "grok-4.7",
            xai: env.XAI_MODEL || env.AI_CLINICAL_XAI_MODEL || env.GROK_MODEL || "grok-4.7",
            openrouter: env.OPENROUTER_MODEL || "openrouter/auto",
            groq: env.GROQ_MODEL || env.AI_CLINICAL_GROQ_MODEL
          };
          body = {
            model: models[key],
            messages: [
              ...(systemPrompt ? [{ role: "system", content: systemPrompt }] : []),
              { role: "user", content: userText }
            ],
            temperature: 0.2,
            max_tokens: Number(payload.maxOutputTokens) || 8192,
            ...(payload.responseMimeType === "application/json" ? { response_format: { type: "json_object" } } : {})
          };
        }
        const url = key === "gemini" ? cfg.url : cfg.url;
        const response = await fetchImpl(
          key === "gemini" ? url : url,
          {
            method: "POST",
            headers,
            signal: controller.signal,
            body: JSON.stringify(body)
          }
        );
        if (!response.ok) {
          const detail = (await response.text().catch(() => "")).slice(0, 300);
          throw Object.assign(new Error(`${key} HTTP ${response.status}${detail ? ": " + detail : ""}`), {
            code: response.status === 429 ? "AI_PROVIDER_RATE_LIMITED" :
              response.status === 401 || response.status === 403 ? "AI_PROVIDER_AUTH_FAILED" :
              "AI_PROVIDER_REQUEST_FAILED",
            httpStatus: response.status
          });
        }
        result = await response.json();
      }
      return {
        ok: true,
        provider: key,
        status: "DRAFT_AI_PENDING_REVIEW",
        draft: true,
        humanReviewRequired: true,
        diagnosisFinalized: false,
        output: providerOutputText(result),
        raw: result
      };
    };
    try {
      return await Promise.race([invoke(), timeout]);
    } catch (cause) {
      if (cause && cause.name === "TypeError" && !cause.code) {
        throw Object.assign(new Error(`${key} network transport unavailable.`), {
          code: "AI_PROVIDER_NETWORK_ERROR", httpStatus: 503
        });
      }
      throw cause;
    } finally {
      clearTimeout(timer);
      if (!controller.signal.aborted) controller.abort();
    }
  };
}


/**
 * Execute already-ordered, already-deduplicated provider candidates sequentially.
 * The caller owns consent, DPA, scope, HMAC, checkpoint and audit gates in
 * attempt(). Only classified availability failures advance to the next candidate.
 * A skipped candidate is an explicit governance decision, never a provider call.
 */
export async function runSequentialClinicalProviderAttempts(candidates = [], attempt) {
  if (!Array.isArray(candidates) || typeof attempt !== "function") {
    const error = new Error("Clinical provider candidates and attempt callback are required.");
    error.code = "AI_PROVIDER_ROUTER_CONFIGURATION_INVALID";
    throw error;
  }
  const providerFailures = [];
  for (const rawCandidate of candidates) {
    const provider = String(rawCandidate || "").trim().toLowerCase();
    if (!provider) continue;
    try {
      const outcome = await attempt(provider);
      if (outcome && outcome.skip === true) {
        providerFailures.push({ provider, ...(outcome.failure || { code: "AI_PROVIDER_SKIPPED" }) });
        continue;
      }
      if (outcome && outcome.ok === true) {
        return { ...outcome, provider, providerFailures };
      }
      const error = new Error("Provider returned no successful outcome.");
      error.code = "AI_PROVIDER_INVALID_ROUTER_OUTCOME";
      throw error;
    } catch (error) {
      const failure = {
        provider,
        code: String(error && error.code || "AI_PROVIDER_ERROR"),
        httpStatus: Number(error && error.httpStatus || 0) || null
      };
      providerFailures.push(failure);
      if (!isRetryableClinicalProviderFailure(error)) {
        error.providerFailures = providerFailures;
        throw error;
      }
    }
  }
  return { ok: false, providerFailures };
}

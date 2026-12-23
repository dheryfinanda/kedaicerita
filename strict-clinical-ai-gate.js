// strict-clinical-ai-gate.js
// Server-side governance gate for asesmen-klinis-app v1.44.

const RELEASE_META = Object.freeze({ appVersion: "1.44", androidVersionCode: 25 });

function parseBoolEnv(value, defaultValue = false) {
  if (value === undefined || value === null || value === "") return defaultValue;
  return String(value).trim().toLowerCase() === "true";
}

export function parseActiveProviderList(csv) {
  return [
    ...new Set(
      String(csv ?? "")
        .split(",")
        .map((item) => item.trim().toLowerCase())
        .filter(Boolean)
    )
  ];
}

// Alias kompatibilitas agar impor lama di worker.js / tests tetap bekerja.
export const parseApprovedProviderList = parseActiveProviderList;

export function evaluateStrictClinicalGate(requestCtx = {}, env = {}) {
  const deny = (httpStatus, code, reason, provider = null) => ({
    allowed: false, httpStatus, code, reason, provider, releaseMeta: RELEASE_META
  });
  if (!parseBoolEnv(env.AI_ENABLED, false)) {
    return deny(403, "AI_DISABLED_IN_CONFIG", "Sakelar AI belum aktif pada konfigurasi.");
  }
  if (!parseBoolEnv(env.CLINICAL_GATE_ENABLED, true)) {
    return deny(403, "CLINICAL_GATE_DISABLED_IN_CONFIG", "Gerbang klinis dinonaktifkan pada konfigurasi.");
  }
  const isPreview = parseBoolEnv(env.IS_PREVIEW, false) ||
    String(env.APP_ENV ?? "").trim().toLowerCase() === "preview";
  if (isPreview && !parseBoolEnv(env.PREVIEW_AI_ISOLATED_ENABLED, false)) {
    return deny(403, "PREVIEW_ISOLATED", "Lingkungan preview terisolasi dan tidak diizinkan mengakses jalur klinis produksi.");
  }
  if (requestCtx.clinicalRoleVerified !== true) {
    return deny(403, "CLINICAL_GATE_CLOSED", "Gerbang klinis tertutup: otorisasi klinis belum terverifikasi.");
  }
  if (requestCtx.consentVerified !== true) {
    return deny(403, "BACKEND_CONSENT_REQUIRED", "Gerbang klinis tertutup: persetujuan klien belum tervalidasi di backend.");
  }
  if (requestCtx.piiSanitizedBackend !== true) {
    return deny(403, "BACKEND_PII_SANITIZATION_REQUIRED", "Gerbang klinis tertutup: data belum melewati sanitasi PII di backend.");
  }
  if (requestCtx.hmacValid !== true) {
    return deny(401, "HMAC_SIGNATURE_INVALID", "Akses ditolak: tanda tangan HMAC tidak valid atau hilang.");
  }
  if (requestCtx.checkpointValid !== true) {
    return deny(409, "SESSION_CHECKPOINT_INVALID", "Akses ditolak: checkpoint sesi tidak valid atau tidak sinkron.");
  }
  const provider = String(requestCtx.requestedProvider ?? "").trim().toLowerCase();
  if (!provider) return deny(400, "PROVIDER_NOT_SPECIFIED", "Provider AI belum ditentukan.");
  const activeProviders = parseActiveProviderList(
    env.ACTIVE_AI_PROVIDERS === undefined || env.ACTIVE_AI_PROVIDERS === null
      ? "gemini,grok,qwen,openrouter,xai" : env.ACTIVE_AI_PROVIDERS
  );
  const clinicalScopeProviders = new Set(parseActiveProviderList(env.CLINICAL_AI_CLINICAL_SCOPE_APPROVED_PROVIDERS));
  const mediaScopeProviders = new Set(parseActiveProviderList(env.CLINICAL_AI_MEDIA_SCOPE_APPROVED_PROVIDERS));
  const policyMap = requestCtx.providerApprovalMap && typeof requestCtx.providerApprovalMap === "object"
    ? requestCtx.providerApprovalMap : {};
  const policy = policyMap[provider] && typeof policyMap[provider] === "object" ? policyMap[provider] : {};
  const providerValidated = policy.providerValidated === true;
  const clinicalScopeAllowed = requestCtx.isClinicalData === true
    ? policy.clinicalScopeAllowed === true && clinicalScopeProviders.has(provider) : true;
  const sensitiveMediaScopeAllowed = requestCtx.containsSensitiveMedia === true
    ? policy.sensitiveMediaScopeAllowed === true && mediaScopeProviders.has(provider) &&
      parseBoolEnv(env.CLINICAL_AI_ALLOW_SENSITIVE_MEDIA, false)
    : true;
  if (!activeProviders.includes(provider) || !providerValidated ||
      !clinicalScopeAllowed || !sensitiveMediaScopeAllowed) {
    return deny(428, "PROVIDER_INACTIVE_OR_VALIDATION_PENDING",
      `Provider '${provider}' belum aktif atau belum lolos validasi teknis/ruang lingkup untuk jalur data ini; tidak ada fallback otomatis.`, provider);
  }
  return {
    allowed: true, httpStatus: 200, code: "CLINICAL_GATE_OPEN",
    reason: `Gerbang klinis terbuka untuk provider '${provider}'.`,
    provider, releaseMeta: RELEASE_META
  };
}

export async function invokeApprovedProviderOnce({ requestCtx, env, sanitizedPayload, executor } = {}) {
  const gate = evaluateStrictClinicalGate(requestCtx, env);
  if (!gate.allowed) {
    return {
      ok: false, status: gate.httpStatus,
      body: {
        ok: false, aiActive: false, clinicalGateOpen: false, provider: gate.provider,
        fallbackUsed: false, code: gate.code, message: gate.reason,
        version: RELEASE_META.appVersion, androidVersionCode: RELEASE_META.androidVersionCode
      }
    };
  }
  if (typeof executor !== "function") {
    return {
      ok: false, status: 500,
      body: {
        ok: false, aiActive: true, clinicalGateOpen: false, provider: gate.provider,
        fallbackUsed: false, code: "PROVIDER_EXECUTOR_MISSING",
        message: "Executor provider belum terkonfigurasi.",
        version: RELEASE_META.appVersion, androidVersionCode: RELEASE_META.androidVersionCode
      }
    };
  }
  const data = await executor(gate.provider, sanitizedPayload);
  return {
    ok: true, status: 200,
    body: {
      ok: true, aiActive: true, clinicalGateOpen: true, provider: gate.provider,
      fallbackUsed: false, code: gate.code, data,
      version: RELEASE_META.appVersion, androidVersionCode: RELEASE_META.androidVersionCode
    }
  };
}

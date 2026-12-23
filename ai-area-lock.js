/**
 * Server/client shared AI area policy.
 * This is an authorization guard, not merely a UI visibility helper.
 */
export const AI_BLOCKED_AREAS = Object.freeze([
  "CLIENT_RECORDS", "REKAM_KLIEN", "REKAM_KLINIS",
  "SUMMARY_WORKSPACE", "SUMMARY_WORKSHEET", "LEMBAR_KERJA_RINGKASAN", "RINGKASAN_KERJA"
]);

const BLOCKED_TERMS = Object.freeze([
  "client-records", "client_records", "rekam-klien", "rekam-klinis",
  "rekam_klinis", "rekam-klinis-dewasa", "adult-clinical-record",
  "lembar-kerja-ringkasan", "lembar_kerja_ringkasan", "summary-workspace",
  "summary-worksheet"
]);

function asText(value) {
  return typeof value === "string" ? value.trim() : "";
}

export function normalizeAreaContext(input = {}) {
  const rawArea = [
    input.area, input.sourceArea, input.module, input.moduleId
  ].map(asText).filter(Boolean).join(" ").toUpperCase().replace(/[\s-]+/g, "_");
  const rawTarget = [
    input.route, input.view, input.pathname, input.path, input.caller,
    input.activeMenu, input.screen
  ].map(asText).filter(Boolean).join(" ").toLowerCase().replace(/[\s_]+/g, "-");
  return { rawArea, rawTarget };
}

export function isAiBlockedArea(input = {}) {
  const { rawArea, rawTarget } = normalizeAreaContext(input);
  if (AI_BLOCKED_AREAS.some(area => rawArea.includes(area))) return true;
  return BLOCKED_TERMS.some(term =>
    rawArea.toLowerCase().includes(term) || rawTarget.includes(term)
  );
}

export function assertAiAllowedForArea(input = {}) {
  if (isAiBlockedArea(input)) {
    const error = new Error("AI_AREA_BLOCKED: AI tidak tersedia pada Lembar Kerja Ringkasan dan Rekam Klien.");
    error.code = "AI_AREA_BLOCKED";
    error.status = 403;
    throw error;
  }
  return true;
}

export function requestAreaContext(request, supplied = {}) {
  let pathname = "";
  try {
    const referrer = request && request.headers && request.headers.get("Referer");
    if (referrer) pathname = new URL(referrer).pathname;
  } catch (_) {}
  return {
    ...(supplied && typeof supplied === "object" ? supplied : {}),
    route: [asText(supplied.route), pathname].filter(Boolean).join(" ")
  };
}

export function applyAiAreaLockToUi(context = {}, elements = {}) {
  const blocked = isAiBlockedArea(context);
  const { aiButtons = [], copilotContainer = null, noticeEl = null } = elements;
  for (const button of aiButtons) {
    if (!button) continue;
    button.disabled = blocked;
    button.hidden = blocked;
    button.setAttribute("aria-disabled", String(blocked));
  }
  if (copilotContainer) {
    copilotContainer.hidden = blocked;
    copilotContainer.dataset.aiBlocked = String(blocked);
  }
  if (noticeEl) {
    noticeEl.hidden = !blocked;
    if (blocked) noticeEl.textContent = "Fitur AI dinonaktifkan pada area Lembar Kerja Ringkasan dan Rekam Klien.";
  }
  return !blocked;
}

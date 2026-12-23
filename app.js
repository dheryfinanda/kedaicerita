const SESSION_CONFIG = {
  sesi1:{key:"sesi1",label:"Sesi 1",title:"Trauma & Regulasi",subtitle:"DERS-16, LEC-5 & PCL-5",instruments:["DERS-16","LEC-5","PCL-5"]},
  sesi2:{key:"sesi2",label:"Sesi 2",title:"Perkembangan & Relasi",subtitle:"ACEs, Pola Asuh & Bullying",instruments:["ACES","POLA-ASUH","BULLYING"]},
  sesi3:{key:"sesi3",label:"Sesi 3",title:"Kondisi Terkini & Fungsi Harian",subtitle:"PANAS, WHO-5, PHQ-9, GAD-7, DASS-21 & WHODAS 2.0",instruments:["PANAS-20","WHO-5","PHQ-9","GAD-7","DASS-21","WHODAS-2-12"]},
  sesi4:{key:"sesi4",label:"Sesi 4",title:"Check-in Kondisi Psikologis Terkini (Eksploratif)",subtitle:"Check-in eksploratif buatan aplikasi (25 butir)",instruments:["KONDISI-TERKINI-25"]},
  sesi5:{key:"sesi5",label:"Sesi 5",title:"Afek, Minat, Energi & Regulasi Emosi (Eksploratif)",subtitle:"Formulir asli aplikasi · 15 butir · belum tervalidasi",instruments:["EKSPLORASI-AFEK-15"]},
  sesi6:{key:"sesi6",label:"Sesi 6",title:"Pola Perubahan Mood & Energi (Eksploratif)",subtitle:"Formulir asli aplikasi · 16 butir · bukan skrining bipolar",instruments:["EKSPLORASI-MOOD-16"]},
  sesi7:{key:"sesi7",label:"Sesi 7",title:"Temperamen & Respons Emosional (Eksploratif)",subtitle:"Formulir asli aplikasi · 15 butir",instruments:["EKSPLORASI-TEMPERAMEN-15"]},
  sesi8:{key:"sesi8",label:"Sesi 8",title:"Gaya Kepribadian & Penyesuaian (Eksploratif)",subtitle:"Formulir asli aplikasi · 15 butir · bukan alat diagnosis kepribadian",instruments:["EKSPLORASI-KEPRIBADIAN-15"]},
  sesi9:{key:"sesi9",label:"Sesi 9",title:"Pola Emosi, Relasi & Identitas Diri (Eksploratif)",subtitle:"Formulir asli aplikasi · 15 butir · bukan skrining borderline",instruments:["EKSPLORASI-RELASI-15"]},
  sesi10:{key:"sesi10",label:"Sesi 10",title:"Dukungan Sosial, Stres & Adaptasi (Eksploratif)",subtitle:"Formulir asli aplikasi · 16 butir",instruments:["EKSPLORASI-DUKUNGAN-16"]},
  sesi11:{key:"sesi11",label:"Sesi 11",title:"Relasi Interpersonal & Perilaku Sosial (Eksploratif)",subtitle:"Formulir asli aplikasi · 16 butir",instruments:["EKSPLORASI-INTERPERSONAL-16"]},
  sesi12:{key:"sesi12",label:"Sesi 12",title:"Keluarga, Keamanan & Fungsi Sosial (Eksploratif)",subtitle:"Formulir asli aplikasi · 16 butir · tinjauan keamanan konselor",instruments:["EKSPLORASI-KELUARGA-16"]},
  sesi13:{key:"sesi13",label:"Sesi 13",title:"Kebutuhan, Kekuatan & Rencana Dukungan (Eksploratif)",subtitle:"Formulir asli aplikasi · 16 butir",instruments:["EKSPLORASI-RENCANA-DUKUNGAN-16"]},
  sesi14:{key:"sesi14",label:"Sesi 14",title:"Psikologi Komunikasi Interpersonal & Digital (Eksploratif)",subtitle:"7 instrumen orisinal · 140 butir · belum tervalidasi",instruments:["PK-KKI-01","PK-KK-02","PK-KD-03","PK-AK-04","PK-HKI-05","PK-PIR-06","PK-KKD-07"]},
    sesi15:{key:"sesi15",label:"Sesi 15",title:"Psikologi Positif Relasi, Keintiman & Kesejahteraan Seksual Laki-Laki Belum Menikah (Eksploratif)",subtitle:"Formulir orisinal aplikasi · 28 butir · inklusif semua orientasi seksual · non-diagnostik",instruments:["EKSPLORASI-RELASI-SEKSUAL-28"]},
    sesi16:{key:"sesi16",label:"Sesi 16",title:"Psikologi Kognitif, Preferensi Kepribadian & Kekuatan Karakter (Eksploratif)",subtitle:"19 instrumen · 442 butir · laporan diri · eksploratif · non-diagnostik",instruments:["KOG-MK-01","KOG-PS-02","KOG-KI-03","KOG-FK-04","KOG-PP-05","KOG-PPN-06","KOG-PL-07","KOG-PM-08","KOG-MT-09","KOG-BK-10","KOG-PA-11","KOG-DK-12","KOG-RK-13","KOG-PK-14","KOG-PR-15","PREF-KEPRIBADIAN-32","IPIP-BIG5-50-ID","EKSPLORASI-ENAM-DIMENSI-36","EKSPLORASI-KEKUATAN-KARAKTER-24"]},
    sesi17:{key:"sesi17",label:"Sesi 17",title:"Kecerdasan Emosional, Empati, Pemecahan Masalah & Pengelolaan Kemarahan (Eksploratif)",subtitle:"4 instrumen orisinal · 80 butir · laporan diri · belum tervalidasi psikometrik · non-diagnostik",instruments:["S17-EI-01","S17-EMP-02","S17-PS-03","S17-AM-04"]},
    sesi18:{key:"sesi18",label:"Sesi 18",title:"Asesmen Pertahanan Diri dan Mekanisme Pertahanan Psikologis (Eksploratif)",subtitle:"7 instrumen orisinal · 180 butir · 36 domain · laporan diri · belum tervalidasi · non-diagnostik",instruments:["S18-DMA-01","S18-CSA-02","S18-PRA-03","S18-AA-04","S18-PBA-05","S18-ISPA-06","S18-CRA-07"]},
    sesi19:{key:"sesi19",label:"Sesi 19",title:"Psikologi Tidur dan Pemulihan (Eksploratif)",subtitle:"1 instrumen orisinal · 24 butir · 4 dimensi · laporan diri · belum tervalidasi · non-diagnostik",instruments:["IPTP-24"]},
    sesi20:{key:"sesi20",label:"Sesi 20",title:"Psikologi Duka, Kehilangan, dan Adaptasi (Eksploratif)",subtitle:"1 instrumen orisinal · 24 butir · 4 dimensi · laporan diri · belum tervalidasi · non-diagnostik",instruments:["DKA-24"]},
    sesi21:{key:"sesi21",label:"Sesi 21",title:"Psikologi Fungsi Akademik dan Pekerjaan (Eksploratif)",subtitle:"1 instrumen orisinal · 24 butir · 4 dimensi · laporan diri · belum tervalidasi · non-diagnostik",instruments:["FAKP-24"]},
    sesi22:{key:"sesi22",label:"Sesi 22",title:"Psikologi Makna Hidup, Nilai, dan Tujuan Pribadi (Eksploratif)",subtitle:"1 instrumen orisinal · 24 butir · 4 dimensi · laporan diri · belum tervalidasi · non-diagnostik",instruments:["PMNT-24"]},
    sesi23:{key:"sesi23",label:"Sesi 23",title:"Psikologi Kesejahteraan Digital (Eksploratif)",subtitle:"1 instrumen orisinal · 24 butir · 4 dimensi · laporan diri · belum tervalidasi · non-diagnostik",instruments:["KSD-24"]},
    sesi24:{key:"sesi24",label:"Sesi 24",title:"Kesejahteraan Sosial Masyarakat (Eksploratif)",subtitle:"1 instrumen orisinal · 24 butir · 6 domain · laporan diri atau pendampingan petugas · belum tervalidasi · non-diagnostik",instruments:["KSM-24"]},
    sesi25:{key:"sesi25",label:"Sesi 25",title:"Eksplorasi Trauma, Pengalaman Masa Lalu & Narasi Emosional (Eksploratif)",subtitle:"ACE-IQ 29 · MACE-52 52 · CECA.Q 68 · TAT 20 slot · SSCT 60 butir · SCT eksploratif · narasi tematik",instruments:["ACE-IQ-ID-29","MACE-52-WORKING-ID","CECAQ-ID-WORKING","TAT-ADMIN-20","SSCT-SACKS-60-ID","SCT-EKSPLORASI-08","NARASI-TEMATIK-04"]}
};

const SESSION_KEYS = Object.freeze(Object.keys(SESSION_CONFIG));
// Cermin tampilan saja; keputusan akhir ada di QUESTIONNAIRE_SERVER_POLICY (worker.js).
const QUESTIONNAIRE_SESSION_POLICY = Object.freeze(Object.fromEntries(Array.from({ length: 25 }, function (_, i) {
  var open = i + 1 <= 24;
  return ["sesi" + (i + 1), Object.freeze(open
    ? { enabled: true, mode: "owner_approved", reason: "" }
    : { enabled: false, mode: "removed", reason: "Sesi 25 dikeluarkan dari pengisian klien oleh pemilik aplikasi." })];
})));
function getQuestionnaireSessionPolicy(sessionKey) {
  return QUESTIONNAIRE_SESSION_POLICY[sessionKey] || { enabled: false, mode: "blocked", reason: "Sesi tidak terdaftar dalam kebijakan pengisian." };
}

function generateClientId() {
  var bytes = new Uint8Array(8);
  if (window.crypto && window.crypto.getRandomValues) {
    window.crypto.getRandomValues(bytes);
    return "CLI-" + Array.from(bytes, function (b) { return b.toString(16).padStart(2, "0"); }).join("").toUpperCase();
  }
  return "CLI-" + Math.random().toString(36).substring(2, 12).toUpperCase();
}

function getInitialClientId() {
  try {
    var params = new URLSearchParams(window.location.search);
    var fromUrl = (params.get("client") || params.get("clientId") || "").trim();
    if (fromUrl) return fromUrl;
  } catch (e) {}

  // Counselor-selected IDs survive a browser/app restart. Keep the former
  // sessionStorage value as a migration fallback for existing installations.
  var saved = "";
  try {
    saved = localStorage.getItem("asesmen_client_id") || "";
    if (!saved) saved = sessionStorage.getItem("asesmen_client_id") || "";
  } catch (e) {
    try { saved = sessionStorage.getItem("asesmen_client_id") || ""; } catch (_) {}
  }
  return /^[A-Za-z0-9_-]{1,100}$/.test(saved) ? saved : "";
}

function saveClientIdToStorage(id) {
  var value = String(id || "").trim();
  if (!value) return;
  try { localStorage.setItem("asesmen_client_id", value); } catch (e) {}
  try { sessionStorage.setItem("asesmen_client_id", value); } catch (e) {}
}

async function selectCounselorClient(clientId) {
  var selectedId = String(clientId || "").trim();
  if (!/^[A-Za-z0-9_-]{1,100}$/.test(selectedId)) {
    throw new Error("Pilih klien dengan ID yang valid.");
  }
  var changed = String(state.clientId || "") !== selectedId;
  state.clientId = selectedId;
  state.clientDeviceId = getClientDeviceId(selectedId);
  state.clientAccessReady = false;
  state.serverRecord = null;
  state.loadedSubmission = false;
  state.meta.clientName = "";
  state.meta.normalizedClientName = "";
  state.meta.identity = {};
  state.meta.activeSessionKey = "sesi1";
  state.lockedOtherSessionsForClient = false;
  state.sessionAccess = SESSION_KEYS.reduce(function(access,key){access[key]=key==="sesi1";return access;},{});
  if (changed) {
    state.answers = {};
    state.bullyingContextAnswers = [];
    state.timingByInstrument = {};
    state.lastComputed = null;
    state.lastInstrumentValidation = {};
    var nameInput = el("client-full-name");
    if (nameInput) nameInput.value = "";
  }
  saveClientIdToStorage(selectedId);
  saveClientShareToken("");
  if (el("client-id-custom-input")) el("client-id-custom-input").value = selectedId;
  if (el("client-id-display")) el("client-id-display").value = selectedId;
  updateShareLinkUI();
  renderSessionCards();
  renderClinicianReport();
  window.dispatchEvent(new CustomEvent("clinical:client-selected", { detail:{ clientId:selectedId } }));
  if (state.clinicianUnlocked && state.counselorToken) {
    await syncClientSessionFromServer();
    if (state.clientAccessReady) await loadClinicalDocumentation();
    else throw new Error(state.lastClientSaveError || "Data ID Klien belum berhasil dimuat dari server.");
  }
  return { clientId:selectedId, loaded:Boolean(state.clientAccessReady) };
}

window.selectCounselorClient = selectCounselorClient;
window.getPsychToolsSessionCatalog = function () {
  return SESSION_KEYS.filter(function (key) { return getQuestionnaireSessionPolicy(key).mode !== "removed"; }).map(function (key) {
    var cfg = SESSION_CONFIG[key];
    var policy = getQuestionnaireSessionPolicy(key);
    return {
      key: cfg.key, label: cfg.label, title: cfg.title, subtitle: cfg.subtitle,
      enabled: policy.enabled === true, status: policy.enabled === true ? "available" : "paused", statusLabel: policy.enabled === true ? "Siap dibagikan" : "Belum tersedia",
      statusExplanation: (policy.enabled === true ? "" : "Pengisian kuesioner umum Sesi 1–25 sedang dijeda (HTTP 410). Penerbitan tautan tidak tersedia; jangan gunakan tautan lama. ") + (cfg.key === "sesi24" ? "Sesi 24 memuat KSM-24, formulir eksploratif orisinal 24 butir dalam enam domain untuk pemetaan kebutuhan kesejahteraan sosial masyarakat. Skor total dan domain bersifat deskriptif, tanpa norma atau cut-off, belum tervalidasi, bukan instrumen resmi pemerintah, dan bukan dasar tunggal keputusan bantuan sosial." : cfg.key === "sesi20" ? "Sesi 20 memuat DKA-24, satu instrumen orisinal (24 butir, 4 dimensi) untuk eksplorasi pengalaman emosional terkait kehilangan, dampak fungsi harian, penyesuaian terhadap perubahan, serta hambatan dukungan. Skor deskriptif saja; belum tervalidasi, tanpa norma/cut-off, dan bukan diagnosis." : cfg.key === "sesi19" ? "Sesi 19 memuat IPTP-24, satu instrumen orisinal (24 butir, 4 dimensi) untuk eksplorasi pola tidur, hambatan rutinitas, dampak fungsi harian, dan pemulihan. Skor deskriptif saja; belum tervalidasi, tanpa norma/cut-off, dan bukan diagnosis." : cfg.key === "sesi18" ? "Sesi 18 memuat tujuh instrumen orisinal (180 butir, 36 domain) untuk eksplorasi pola pertahanan psikologis, coping, resiliensi, asertivitas, batas pribadi, perlindungan interpersonal, dan respons konflik. Domain dilaporkan terpisah; belum tervalidasi, tanpa norma/cut-off, dan bukan diagnosis." : cfg.key === "sesi17" ? "Sesi 17 memuat empat instrumen orisinal (80 butir) untuk eksplorasi kecerdasan emosional, empati, pemecahan masalah, dan pengelolaan kemarahan. Laporan diri deskriptif; belum tervalidasi, tanpa norma atau cut-off, dan bukan diagnosis." : cfg.key === "sesi16" ? "Sesi 16 memuat 19 instrumen eksplorasi kognitif dan preferensi/kepribadian (442 butir). MBTI 40 butir telah dipisahkan ke Menu 6 dan tidak mengubah riwayat jawaban Sesi 16." : cfg.key === "sesi15" ? "Sesi 15 memuat satu instrumen eksploratif relasi dan kesejahteraan seksual (28 butir), bukan alat diagnosis." : cfg.key === "sesi14" ? "Sesi 14 memuat tujuh instrumen orisinal (140 butir) untuk eksplorasi komunikasi. Instrumen belum tervalidasi secara psikometrik dan tidak menghasilkan diagnosis atau cut-off klinis." : "Formulir " + cfg.label + " tersedia dalam katalog.")
    };
  });
};

function getInitialClientShareToken(clientId) {
  try {
    var hash = new URLSearchParams((window.location.hash || "").replace(/^#/, ""));
    var fromUrl = hash.get("access") || "";
    if (fromUrl) return fromUrl;
    var saved = JSON.parse(sessionStorage.getItem("asesmen_client_share") || "null");
    if (saved && saved.clientId === clientId && typeof saved.token === "string") return saved.token;
  } catch (e) {}
  return "";
}

function saveClientShareToken(token) {
  state.clientShareToken = token || "";
  try {
    if (state.clientShareToken) {
      sessionStorage.setItem("asesmen_client_share", JSON.stringify({ clientId: state.clientId, token: state.clientShareToken }));
    } else {
      sessionStorage.removeItem("asesmen_client_share");
    }
  } catch (e) {}
}

function getClientDeviceId(clientId) {
  if (!String(clientId || "").trim()) return "";
  var key = "asesmen_device_" + clientId;
  var existing = "";
  try { existing = localStorage.getItem(key) || ""; } catch (e) {}
  if (!/^[A-Fa-f0-9]{64}$/.test(existing)) {
    try { existing = sessionStorage.getItem(key) || ""; } catch (e) {}
  }
  if (/^[A-Fa-f0-9]{64}$/.test(existing)) return existing;
  if (!window.crypto || !window.crypto.getRandomValues) return "";
  var bytes = new Uint8Array(32);
  window.crypto.getRandomValues(bytes);
  var created = Array.from(bytes, function (byte) {
    return byte.toString(16).padStart(2, "0");
  }).join("");
  try { localStorage.setItem(key, created); } catch (e) {
    try { sessionStorage.setItem(key, created); } catch (ignored) {}
  }
  return created;
}
function getSavedCounselorToken() {
  try {
    return localStorage.getItem("asesmen_counselor_token") ||
      sessionStorage.getItem("asesmen_counselor_token") || "";
  } catch (e) {
    try { return sessionStorage.getItem("asesmen_counselor_token") || ""; } catch (_) { return ""; }
  }
}

function setSavedCounselorToken(token) {
  if (token) {
    try { localStorage.setItem("asesmen_counselor_token", token); } catch (e) {}
    try { sessionStorage.setItem("asesmen_counselor_token", token); } catch (e) {}
  } else {
    try { localStorage.removeItem("asesmen_counselor_token"); } catch (e) {}
    try { sessionStorage.removeItem("asesmen_counselor_token"); } catch (e) {}
  }
}

const initialClientId = getInitialClientId();
const state = {
  affirmativeClientFlow: false,
  researchClientFlow: false,
  questionnaireCode: "",
  questionnaireLink: null,
  clientId: initialClientId,
  clientShareToken: getInitialClientShareToken(initialClientId),
  clientDeviceId: getClientDeviceId(initialClientId),
  clientAccessReady: false,
  clinicalReview: window.ClinicalApaExtension
    ? Object.assign({}, window.ClinicalApaExtension.DEFAULT_REVIEW)
    : {
        suicidalIdeation: false, intentPlan: false, protectiveFactor: false, safetyPlan: "",
        refSomatic: false, refPsychoticDissoc: false, refPharmacotherapy: false, spkjNotes: "",
        predisposing: "", precipitating: "", maintaining: "", protectiveCrossVal: ""
      },
  counselorToken: getSavedCounselorToken(),
  meta: {
    clientName: "",
    normalizedClientName: "",
    ageGender: "",
    eduJob: "",
    activeSessionKey: "sesi1",
    examiner: "Dhery.Finanda"
  },
  counselorProfile: { name: "Dhery.Finanda", photoDataUrl: "", profession: "" },
  counselorProfileDraftPhoto: "",
  serverRecord: {
    clientId: "",
    clientName: "",
    allowedSession: "sesi1",
    allowedQuestionnaires: { lgbtqHivAwareness:false, hivResearch:false },
    completedSessions: [],
    lockedByName: false
  },
  sessionAccess: SESSION_KEYS.reduce(function(access,key){access[key]=key==="sesi1";return access;},{}),
  completedByClient: {},
  lockedOtherSessionsForClient: false,
  selectedIds: ["DERS-16", "LEC-5", "PCL-5"],
  queue: [],
  currentIndex: 0,
  answers: {},
  timingByInstrument: {},
  consentLog: null,
  soapNote: {},
  bullyingContextAnswers: ["", "", "", ""],
  clinicianUnlocked: Boolean(getSavedCounselorToken()),
  lastComputed: null,
  noteManuallyEdited: false,
  loadedSubmission: false,
  clinicalDocumentation: {},
  lgbtqAffirmative: window.LgbtqAffirmativeModule ? Object.assign({}, window.LgbtqAffirmativeModule.DEFAULT_LGBTQ_DATA) : { enabled: false, consentConfirmed: false },
  lgbtqHivAwareness: window.LgbtqHivAwarenessHub ? window.LgbtqHivAwarenessHub.getDefaultHubState() : null
};
window.AsesmenCounselorSession = Object.freeze({
  getToken: function () {
    return state.clinicianUnlocked && state.counselorToken ? String(state.counselorToken) : "";
  }
});
window.getClientJournalingContext = function () { return { clientId: state.clientId, counselorToken: state.counselorToken, clientName: state.meta.clientName || "" }; };

var clientDraftSaveTimer = null;
var clientDraftSaveChain = Promise.resolve();
var clientSessionCompleting = false;
var clinicalDocumentationLoadSequence = 0;
var clinicalDocumentationSaveSequence = 0;
var clinicalDocumentationEditSequence = 0;
var clinicalAuditLoadSequence = 0;
var clinicalReportStatusLoadSequence = 0;

function el(id) {
  return document.getElementById(id);
}

function captureClientSessionContext(overrides) {
  var source = overrides || {};
  return {
    clientId: String(source.clientId !== undefined ? source.clientId : state.clientId || "").trim(),
    shareToken: source.shareToken !== undefined ? String(source.shareToken || "") : String(state.clientShareToken || ""),
    deviceId: source.deviceId !== undefined ? String(source.deviceId || "") : String(state.clientDeviceId || ""),
    counselorToken: source.counselorToken !== undefined ? String(source.counselorToken || "") : String(state.counselorToken || ""),
    questionnaireCode: source.questionnaireCode !== undefined ? String(source.questionnaireCode || "") : String(state.questionnaireCode || ""),
    sessionKey: String(source.sessionKey !== undefined ? source.sessionKey : state.meta.activeSessionKey || "sesi1")
  };
}

function isClientSessionContextCurrent(context) {
  return Boolean(context && context.clientId &&
    String(state.clientId || "") === context.clientId &&
    String(state.clientShareToken || "") === context.shareToken &&
    String(state.clientDeviceId || "") === context.deviceId &&
    String(state.counselorToken || "") === context.counselorToken &&
    String(state.questionnaireCode || "") === context.questionnaireCode &&
    String(state.meta.activeSessionKey || "sesi1") === context.sessionKey);
}

function normalizeName(name) {
  return String(name || "").trim().toLowerCase().replace(/\s+/g, " ");
}

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getClientShareUrl() {
  try {
    var u = new URL(window.location.href);
    u.searchParams.set("client", state.clientId);
    throw new Error("Gunakan tautan khusus per sesi yang diterbitkan konselor.");
    u.hash = state.clientShareToken ? "access=" + encodeURIComponent(state.clientShareToken) : "";
    return u.toString();
  } catch (e) {
    return window.location.origin + window.location.pathname + "?client=" + encodeURIComponent(state.clientId);
  }
}

function updateShareLinkUI() {
  var idInput = el("client-id-custom-input");
  var linkInput = el("client-share-link-input");
  if (idInput && document.activeElement !== idInput) {
    idInput.value = state.clientId;
  }
  if (linkInput) {
    // Preserve a generated link during same-client background refreshes.
    // Clear it only when the counselor switches to a different Client ID.
    var currentClientId = String(state.clientId || "");
    var displayedClientId = String(linkInput.dataset.clientId || "");
    if (displayedClientId !== currentClientId) {
      linkInput.value = "";
      linkInput.dataset.clientId = currentClientId;
    }
  }
}

function applyServerRecordToState(record) {
  if (!record) return;
  state.loadedSubmission = false;
  state.serverRecord = record;
  state.allowedQuestionnaires = Object.assign({ lgbtqHivAwareness:false, hivResearch:false }, record.allowedQuestionnaires || {});
  renderQuestionnairePermissionButtons();
  if (window.LgbtqHivAwarenessHub) state.lgbtqHivAwareness = record.lgbtqHivAwareness || window.LgbtqHivAwarenessHub.getDefaultHubState();
  state.timingByInstrument = record.timingByInstrument && typeof record.timingByInstrument === "object" ? record.timingByInstrument : {};
  state.consentLog = record.consentLog || state.consentLog;
  state.soapNote = record.soapNote && typeof record.soapNote === "object" ? record.soapNote : state.soapNote;
  if (window.LgbtqAffirmativeModule) {
    state.lgbtqAffirmative = window.LgbtqAffirmativeModule.applyLgbtqDataToUI(record.lgbtqAffirmative || window.LgbtqAffirmativeModule.DEFAULT_LGBTQ_DATA);
    window.LgbtqAffirmativeModule.setClientConsentRecord(state.lgbtqAffirmative.clientConsent || null);
  }
  if (record.clinicalReview && window.ClinicalApaExtension) {
    state.clinicalReview = window.ClinicalApaExtension.applyReviewToUI(record.clinicalReview);
  }
  state.clientId = record.clientId || state.clientId;
  // A signed client questionnaire link is authoritative even when this
  // device still has a counselor token. Never restore another session (often
  // the last-issued Sesi 13) over the session explicitly named by that link.
  var linkedSession = state.questionnaireCode && state.questionnaireLink &&
    state.questionnaireLink.module === "session" &&
    SESSION_KEYS.indexOf(state.questionnaireLink.sessionKey) !== -1
      ? state.questionnaireLink.sessionKey : "";
  if (state.counselorToken && record.submissions && typeof record.submissions === "object") {
    var completedForRestore = Array.isArray(record.completedSessions) ? record.completedSessions : [];
    var allowedRestoreKey = SESSION_KEYS.indexOf(record.allowedSession) !== -1
      ? record.allowedSession : "";
    var restoreKey = linkedSession
      ? (record.submissions[linkedSession] && record.submissions[linkedSession].answers ? linkedSession : "")
      : (allowedRestoreKey && record.submissions[allowedRestoreKey]
          ? allowedRestoreKey
          : completedForRestore.slice().reverse().find(function (key) {
              return SESSION_KEYS.indexOf(key) !== -1 && record.submissions[key] && record.submissions[key].answers;
            }) || "");
    var savedSubmission = restoreKey && record.submissions[restoreKey] ? record.submissions[restoreKey] : null;
    if (savedSubmission && savedSubmission.answers) {
      state.meta = Object.assign({}, state.meta, savedSubmission.meta || {});
      if (state.meta.identity) delete state.meta.identity.whatsapp;
      state.meta.activeSessionKey = restoreKey;
      state.selectedIds = SESSION_CONFIG[restoreKey].instruments.slice();
      state.answers = savedSubmission.answers;
      state.bullyingContextAnswers = Array.isArray(savedSubmission.bullyingContextAnswers)
        ? savedSubmission.bullyingContextAnswers.slice() : ["", "", "", ""];
      state.loadedSubmission = true;
      state.lastComputed = null;
    }
  }
  saveClientIdToStorage(state.clientId);

  var completed = Array.isArray(record.completedSessions) ? record.completedSessions : [];
  var norm = normalizeName(record.clientName || state.meta.clientName);

  if (record.clientName && !el("client-full-name").value.trim()) {
    el("client-full-name").value = record.clientName;
  }
  if (record.clientName) {
    state.meta.clientName = record.clientName;
    state.meta.normalizedClientName = normalizeName(record.clientName);
  }
  if (record.clientIdentity && typeof record.clientIdentity === "object" &&
      typeof record.clientIdentity.fullName === "string" && record.clientIdentity.fullName.trim()) {
    var savedIdentity = record.clientIdentity;
    state.clientIdentityLocked = true;
    state.meta.clientName = savedIdentity.fullName;
    state.meta.normalizedClientName = normalizeName(savedIdentity.fullName);
    state.meta.identity = Object.assign({clientId:state.clientId}, savedIdentity);
    var identityFields = {
      "client-full-name":savedIdentity.fullName,
      "client-birth-date":savedIdentity.birthDate || "",
      "client-address":savedIdentity.address || "",
      "client-gender":savedIdentity.gender || "",
      "client-education":savedIdentity.education || "",
      "client-occupation":savedIdentity.occupation || ""
    };
    Object.keys(identityFields).forEach(function(id) {
      var field = el(id); if (field) field.value = identityFields[id];
    });
    var fieldsPanel = el("client-identity-fields");
    if (fieldsPanel) fieldsPanel.hidden = true;
    var confirmationPanel = el("client-identity-confirmation");
    if (confirmationPanel) confirmationPanel.hidden = false;
    var confirmationText = el("client-identity-confirmation-text");
    if (confirmationText) confirmationText.textContent =
      savedIdentity.fullName + (savedIdentity.birthDate ? " • Tanggal lahir " + savedIdentity.birthDate : "") +
      " • ID Klien " + state.clientId;
    updateClientAgePreview();
  } else {
    state.clientIdentityLocked = false;
    var fieldsPanel = el("client-identity-fields");
    if (fieldsPanel) fieldsPanel.hidden = false;
    var confirmationPanel = el("client-identity-confirmation");
    if (confirmationPanel) confirmationPanel.hidden = true;
    ["client-birth-date","client-address","client-gender","client-education","client-occupation"].forEach(function(id) {
      var field = el(id); if (field) field.value = "";
    });
    if (el("client-full-name") && record.clientName) el("client-full-name").value = record.clientName;
    state.meta.identity = {};
  }
  if (norm) {
    state.completedByClient[norm] = completed.slice();
  }

  state.lockedOtherSessionsForClient = Boolean(record.lockedByName);
  var allowed = linkedSession || (SESSION_KEYS.indexOf(record.allowedSession) !== -1 ? record.allowedSession : "sesi1");
  state.sessionAccess = SESSION_KEYS.reduce(function (access, key) {
    access[key] = key === allowed;
    return access;
  }, {});

  if (linkedSession) {
    // Reassert the signed invite after any server-record hydration/restoration.
    state.meta.activeSessionKey = linkedSession;
    state.selectedIds = SESSION_CONFIG[linkedSession].instruments.slice();
  } else if (SESSION_KEYS.indexOf(allowed) !== -1 && !(state.counselorToken && state.loadedSubmission)) {
    state.meta.activeSessionKey = allowed;
    state.selectedIds = SESSION_CONFIG[allowed].instruments.slice();
  }
  updateShareLinkUI();
}

async function syncClientSessionFromServer() {
  var requestContext = captureClientSessionContext();
  if (!requestContext.clientId) return;
  function isCurrent() { return isClientSessionContextCurrent(requestContext); }
  try {
    if (!requestContext.counselorToken || state.questionnaireCode) {
      if (!requestContext.shareToken || !requestContext.deviceId) {
        throw new Error("Link asesmen tidak valid. Buka tautan terbaru dari konselor pada perangkat yang diizinkan.");
      }
      var claimRes = await fetch("/api/client-access/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Client-Share-Token": requestContext.shareToken },
        body: JSON.stringify({ clientId: requestContext.clientId, deviceId: requestContext.deviceId })
      });
      if (!isCurrent()) return;
      var claimData = await claimRes.json().catch(function () { return {}; });
      if (!isCurrent()) return;
      if (!claimRes.ok || !claimData.ok) {
        state.clientAccessReady = false;
        var claimError = el("portal-error");
        if (claimError) {
          claimError.textContent = claimData.message || "Link asesmen tidak dapat digunakan pada perangkat ini.";
          claimError.classList.remove("hidden");
        }
        renderSessionCards();
        return;
      }
    }
    if (!isCurrent()) return;
    var headers = { Accept: "application/json" };
    if (requestContext.shareToken) headers["X-Client-Share-Token"] = requestContext.shareToken;
    if (requestContext.deviceId) headers["X-Client-Device-ID"] = requestContext.deviceId;
    if (state.questionnaireCode) headers["X-Questionnaire-Code"] = state.questionnaireCode;
    if (requestContext.counselorToken) headers.Authorization = "Bearer " + requestContext.counselorToken;
    var res = await fetch("/api/client-session?clientId=" + encodeURIComponent(requestContext.clientId), {
      method: "GET",
      headers: headers
    });
    if (!isCurrent()) return;
    if (!res.ok) {
      state.clientAccessReady = false;
      if (res.status === 401 && requestContext.counselorToken) {
        state.counselorToken = "";
        state.clinicianUnlocked = false;
        setSavedCounselorToken("");
        var authBox = el("clinician-auth-box");
        var reportPanel = el("clinician-report-panel");
        if (authBox) authBox.classList.remove("hidden");
        if (reportPanel) reportPanel.classList.add("hidden");
        updateWallpaperBackground();
        updateCounselorHeader();
      }
      if (res.status === 401) {
        var errorBox = el("portal-error");
        if (errorBox) {
          errorBox.textContent = "Akses belum terverifikasi atau tautan telah diganti. Gunakan tautan terbaru dari konselor.";
          errorBox.classList.remove("hidden");
        }
      }
      renderSessionCards();
      return;
    }
    var data = await res.json();
    if (!isCurrent()) return;
    if (data && data.ok && data.record) {
      if (String(data.record.clientId || "") !== requestContext.clientId) {
        throw new Error("Server mengembalikan catatan untuk ID klien yang berbeda. Data tidak diterapkan ke tampilan.");
      }
      state.clientAccessReady = true;
      applyServerRecordToState(data.record);
      var recoveryContext = captureClientSessionContext();
      if (window.ClinicalHubBootstrap && typeof window.ClinicalHubBootstrap.activateClient === "function") {
        window.ClinicalHubBootstrap.activateClient({
          clientId: recoveryContext.clientId,
          shareToken: recoveryContext.shareToken,
          deviceId: recoveryContext.deviceId,
          questionnaireCode: recoveryContext.questionnaireCode,
          clientName: state.meta.clientName,
          sessionKey: recoveryContext.sessionKey,
          onRecover: function (submission, timingByInstrument) {
            if (!isClientSessionContextCurrent(recoveryContext)) return;
            if (!submission || typeof submission !== "object") return;
            if (submission.meta && submission.meta.clientName) state.meta.clientName = submission.meta.clientName;
            if (submission.sessionKey && submission.sessionKey !== recoveryContext.sessionKey) return;
            buildQuestionQueue(recoveryContext.sessionKey);
            if (recoveryContext.sessionKey === "sesi25") {
              restoreSession25DraftAnswers(submission.answers);
            } else {
              state.answers = submission.answers && typeof submission.answers === "object" ? submission.answers : state.answers;
            }
            state.bullyingContextAnswers = Array.isArray(submission.bullyingContextAnswers)
              ? submission.bullyingContextAnswers : ["", "", "", ""];
            state.timingByInstrument = timingByInstrument && typeof timingByInstrument === "object" ? timingByInstrument : {};
            state.currentIndex = resolveQuestionQueueResumeIndex(submission);
            renderCurrentQuestion();
          }
        });
      }
      renderSessionCards();
      if (state.clinicianUnlocked) renderClinicianReport();
    }
  } catch (e) {
    if (!isCurrent()) return;
    state.clientAccessReady = false;
    var portalError = el("portal-error");
    if (portalError) {
      portalError.textContent = e && e.message ? e.message : "Koneksi ke server gagal saat memverifikasi link. Periksa koneksi internet lalu muat ulang link terbaru dari konselor.";
      portalError.classList.remove("hidden");
    }
    renderSessionCards();
  }
}

async function pushClientProgressToServer(payload) {
  payload = payload || {};
  var requestContext = captureClientSessionContext({
    clientId: payload.clientId !== undefined ? payload.clientId : state.clientId,
    shareToken: payload.clientShareToken !== undefined ? payload.clientShareToken : state.clientShareToken,
    deviceId: payload.clientDeviceId !== undefined ? payload.clientDeviceId : state.clientDeviceId,
    counselorToken: payload.counselorToken !== undefined ? payload.counselorToken : state.counselorToken,
    questionnaireCode: payload.questionnaireCode !== undefined ? payload.questionnaireCode : state.questionnaireCode,
    sessionKey: payload.sessionKey || state.meta.activeSessionKey
  });
  if (!requestContext.clientId) return null;
  function isCurrent() { return isClientSessionContextCurrent(requestContext); }
  var reviewPayload = payload.clinicalReview !== undefined
    ? payload.clinicalReview
    : (window.ClinicalApaExtension ? window.ClinicalApaExtension.readReviewFromUI() : state.clinicalReview);
  if (isCurrent()) state.clinicalReview = reviewPayload;
  var requestBody = {
    clientId: requestContext.clientId,
    clientName: payload.clientName !== undefined ? payload.clientName : state.meta.clientName,
    clientIdentity: payload.clientIdentity !== undefined ? payload.clientIdentity :
      (state.meta.identity && state.meta.identity.fullName ? state.meta.identity : undefined),
    sessionKey: requestContext.sessionKey,
    completed: Boolean(payload.completed),
    submission: payload.submission || null,
    clinicalReview: reviewPayload,
    timingByInstrument: payload.timingByInstrument !== undefined ? payload.timingByInstrument : state.timingByInstrument,
    consentLog: payload.consentLog !== undefined ? payload.consentLog : state.consentLog,
    soapNote: payload.soapNote !== undefined ? payload.soapNote : (requestContext.counselorToken ? state.soapNote : undefined),
    // Optional sensitive modules are sent only by their own explicit save action.
    // Do not let stale/legacy LGBTQ data block identity or standard-session saves.
    lgbtqAffirmative: payload.lgbtqAffirmative !== undefined ? payload.lgbtqAffirmative : undefined,
    lgbtqHivAwareness: payload.lgbtqHivAwareness !== undefined ? payload.lgbtqHivAwareness : undefined
  };
  var finalSubmission = payload.completed === true;
  // Final submissions include the complete answer snapshot and require a
  // separate acknowledgement window; local snapshot preparation is not part
  // of this network deadline.
  var saveTimeoutMs = finalSubmission ? 30000 : 25000;
  var saveController = typeof AbortController !== "undefined" ? new AbortController() : null;
  var saveTimeout = saveController ? window.setTimeout(function () { saveController.abort(); }, saveTimeoutMs) : null;
  try {
    var res = await fetch("/api/client-session", {
      method: "POST",
      headers: Object.assign(
        { "Content-Type": "application/json" },
        requestContext.shareToken ? { "X-Client-Share-Token": requestContext.shareToken } : {},
        requestContext.deviceId ? { "X-Client-Device-ID": requestContext.deviceId } : {},
        requestContext.questionnaireCode ? { "X-Questionnaire-Code": requestContext.questionnaireCode } : {},
        requestContext.counselorToken ? { Authorization: "Bearer " + requestContext.counselorToken } : {}
      ),
      body: JSON.stringify(requestBody),
      signal: saveController ? saveController.signal : undefined
    });
    var data = await res.json().catch(function () { return null; });
    if (saveTimeout) window.clearTimeout(saveTimeout);
    if (!isCurrent()) return null;
    if (!res.ok || !data || !data.ok || !data.record) {
      state.lastClientSaveError = ((data && data.message) || "Server menolak penyimpanan.") + " (HTTP " + res.status + ").";
      return null;
    }
    if (String(data.record.clientId || "") !== requestContext.clientId) {
      state.lastClientSaveError = "ID klien pada respons server tidak cocok dengan permintaan. Data tidak diterapkan.";
      return null;
    }
    state.lastClientSaveError = "";
    if (payload.completed && window.ClinicalHubBootstrap &&
        typeof window.ClinicalHubBootstrap.clearClientSubmissionQueue === "function") {
      window.ClinicalHubBootstrap.clearClientSubmissionQueue(requestContext.clientId, requestContext.sessionKey);
    }
    applyServerRecordToState(data.record);
    renderSessionCards();
    return data.record;
  } catch (e) {
    if (saveTimeout) window.clearTimeout(saveTimeout);
    if (isCurrent()) state.lastClientSaveError = e && e.name === "AbortError"
      ? (finalSubmission
          ? "Server belum mengonfirmasi penyimpanan dalam 30 detik. Jawaban pada perangkat tetap dipertahankan; periksa status server sebelum mencoba mengirim ulang."
          : "Waktu penyimpanan draf melebihi 25 detik. Draf terenkripsi tetap dipertahankan.")
      : (e && e.message ? e.message : "Koneksi server gagal saat menyimpan.");
    return null;
  }
}

async function ensureClientShareToken() {
  // Server mengembalikan token yang sama selama masih berlaku, sehingga tautan yang sudah dikirim
  // (sesi lain atau jurnaling) tidak mati. Reset hanya lewat reissueClientShareToken().
  var current = function () {
    if (!state.counselorToken) throw new Error("Login konselor diperlukan untuk membuat tautan akses klien.");
    return requestClientShareToken({ clientId: state.clientId, daysValid: 7 });
  };
  if (state.clientShareToken) {
    const expiry = Date.parse(state.serverRecord && state.serverRecord.linkExpiresAt || "");
    if (!Number.isFinite(expiry) || expiry <= Date.now()) return current();
    if (expiry < Date.now() + 7 * 24 * 60 * 60 * 1000 - 60 * 1000) {
      if (!state.counselorToken) throw new Error("Login konselor diperlukan untuk memperpanjang tautan akses klien.");
      const extendResponse = await fetch("/api/client-retention", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + state.counselorToken },
        body: JSON.stringify({ clientId: state.clientId, action: "set_ttl", daysValid: 7 })
      });
      const extendData = await extendResponse.json().catch(function () { return {}; });
      if (extendResponse.status === 409) return current();
      if (!extendResponse.ok || !extendData.ok || !extendData.record) {
        throw new Error(extendData.message || "Masa berlaku tautan belum berhasil diperpanjang.");
      }
      state.serverRecord = Object.assign({}, state.serverRecord || {}, extendData.record);
    }
    return state.clientShareToken;
  }
  return current();
}

async function requestClientShareToken(payload) {
  var res = await fetch("/api/client-share", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + state.counselorToken },
    body: JSON.stringify(payload)
  });
  var data = await res.json().catch(function () { return {}; });
  if (!res.ok || !data.ok || !data.token) throw new Error(data.message || "Gagal membuat token akses klien.");
  saveClientShareToken(data.token);
  state.serverRecord = Object.assign({}, state.serverRecord || {}, {
    linkDaysValid: data.expiresInDays || 7,
    linkExpiresAt: new Date(data.expiresAt).toISOString()
  });
  updateShareLinkUI();
  return data.token;
}

async function reissueClientShareToken() {
  if (!state.counselorToken) throw new Error("Hanya konselor yang login yang dapat menerbitkan ulang link.");
  return requestClientShareToken({ clientId: state.clientId, daysValid: 7, action: "reissue" });
}

async function createAndCopyQuestionnaireLink(type, shouldCopy) {
  if (!state.counselorToken) throw new Error("Login konselor diperlukan.");
  const policy = getQuestionnaireSessionPolicy(type);
  if (!policy.enabled) throw new Error(policy.reason);
  if (!state.clientId || !/^[A-Za-z0-9_-]{1,100}$/.test(state.clientId)) throw new Error("Pilih atau buat ID klien terlebih dahulu.");
  const expectedSessionKey = SESSION_KEYS.indexOf(type) !== -1 ? type : "";
  const expectedModule = expectedSessionKey ? "session" : (["affirmative","research","personality-mbti40","personality-big5","personality-hexaco","personality-via","personality-attachment","personality-love-language","personality-disc"].includes(type) ? type : "");
  if (!expectedModule) throw new Error("Jenis tautan kuesioner tidak dikenal.");
  const shareToken = await ensureClientShareToken();
  const response = await fetch("/api/questionnaire-link", {
    method:"POST",
    headers:{"Content-Type":"application/json",Authorization:"Bearer "+state.counselorToken},
    body:JSON.stringify({clientId:state.clientId,type:type})
  });
  const data = await response.json().catch(function(){return {};});
  if (!response.ok || !data.ok || !data.code) throw new Error(data.message || "Kode tautan khusus gagal dibuat.");
  if (data.type !== type || data.module !== expectedModule ||
      (expectedSessionKey && data.sessionKey !== expectedSessionKey) ||
      (!expectedSessionKey && data.sessionKey)) {
    throw new Error("Server mengembalikan tautan untuk sesi atau modul yang berbeda. Tautan tidak dibagikan; periksa pemetaan kuesioner.");
  }
  const url = new URL(window.location.href);
  url.search = "";
  if (type === "personality-mbti40") url.pathname = "/personality.html";
  else if (type.startsWith("personality-")) {
    url.pathname = "/personality-assessment.html";
    url.searchParams.set("instrument", type.slice("personality-".length));
  }
  url.searchParams.set("client", state.clientId);
  url.searchParams.set("q", data.code);
  url.searchParams.set("module", expectedModule);
  if (expectedSessionKey) url.searchParams.set("session", expectedSessionKey);
  url.hash = "access=" + encodeURIComponent(shareToken);
  const value = url.toString();
  if (el("client-share-link-input")) {
    el("client-share-link-input").value = value;
    el("client-share-link-input").dataset.clientId = state.clientId;
  }
  const qrHost = el("client-research-qr");
  if (qrHost) {
    if (type === "research") { qrHost.classList.remove("hidden"); renderQuestionnaireQr("client-research-qr", value); }
    else { qrHost.classList.add("hidden"); qrHost.innerHTML = ""; }
  }
  let copied = false;
  if (shouldCopy !== false && navigator.clipboard && navigator.clipboard.writeText) {
    try { await navigator.clipboard.writeText(value); copied = true; }
    catch (_) { copied = false; }
  }
  const labels = SESSION_KEYS.reduce(function(map,key){map[key]=SESSION_CONFIG[key].label;return map;},{affirmative:"LGBTQ+ dan HIV Awareness",research:"Penelitian HIV, IMS, dan Sikap Sosial"});
  const message = "Link khusus " + (labels[type] || "kuisioner") + " berhasil dibuat. Berlaku 7 hari." +
    (shouldCopy === false ? "" : copied ? " Link sudah disalin." : " Link tersedia di kolom; silakan salin secara manual jika clipboard diblokir.");
  const status = el("questionnaire-link-status");
  if (status) status.textContent = message;
  return {url:value,message:message,type:type,sessionKey:expectedSessionKey || data.sessionKey || ""};
}
window.createAndCopyQuestionnaireLink = createAndCopyQuestionnaireLink;

async function requestCounselorLogin(password, username) {
  var res = await fetch("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username: username,
      password: password
    })
  });
  var data = await res.json().catch(function () { return {}; });
  if (!res.ok || !data.ok || !data.token) {
    throw new Error(data.message || "Login konselor gagal.");
  }
  return data.token;
}

async function requestAllowSessionOnServer(targetSession) {
  if (!state.counselorToken) {
    throw new Error("Token login konselor tidak ditemukan. Silakan login ulang.");
  }
  var res = await fetch("/api/allow-session", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + state.counselorToken
    },
    body: JSON.stringify({
      clientId: state.clientId,
      targetSession: targetSession
    })
  });
  var data = await res.json().catch(function () { return {}; });
  if (!res.ok || !data.ok || !data.record) {
    throw new Error(data.message || "Gagal memperbarui izin sesi di server.");
  }
  applyServerRecordToState(data.record);
  return data.record;
}

async function requestQuestionnairePermission(questionnaireKey, enabled) {
  if (!state.counselorToken) throw new Error("Login konselor diperlukan.");
  var response = await fetch("/api/allow-questionnaire", {
    method:"POST",
    headers:{"Content-Type":"application/json",Authorization:"Bearer "+state.counselorToken},
    body:JSON.stringify({clientId:state.clientId,questionnaireKey:questionnaireKey,enabled:enabled})
  });
  var data = await response.json().catch(function(){return {};});
  if (!response.ok || !data.ok || !data.record) throw new Error(data.message || "Gagal memperbarui izin kuesioner.");
  applyServerRecordToState(data.record);
  renderQuestionnairePermissionButtons();
  return data.record;
}
function renderQuestionnairePermissionButtons() {
  [["btn-allow-q-lgbtq"],["btn-allow-q-research"]].forEach(function(pair){
    var button=el(pair[0]); if(!button)return;
    button.setAttribute("aria-pressed","false");
    button.classList.remove("border-emerald-300","bg-emerald-50");
    var status=button.querySelector("[data-permission-status]");
    if(status)status.textContent="Klik untuk membuat tautan khusus";
  });
}
async function createAndCopySpecialQuestionnaireLink(type) {
  if (!["affirmative","research"].includes(type)) throw new Error("Jenis kuesioner khusus tidak valid.");
  if (!state.counselorToken || !state.clientId) throw new Error("Login konselor dan ID Klien aktif diperlukan.");
  var questionnaireKey = type === "affirmative" ? "lgbtqHivAwareness" : "hivResearch";
  var wasEnabled = Boolean(state.serverRecord && state.serverRecord.allowedQuestionnaires &&
    state.serverRecord.allowedQuestionnaires[questionnaireKey] === true);
  if (!wasEnabled) await requestQuestionnairePermission(questionnaireKey, true);
  try {
    return await createAndCopyQuestionnaireLink(type, true);
  } catch (error) {
    if (!wasEnabled) {
      try { await requestQuestionnairePermission(questionnaireKey, false); } catch (_) {}
    }
    throw error;
  }
}
window.createAndCopySpecialQuestionnaireLink = createAndCopySpecialQuestionnaireLink;
async function toggleQuestionnairePermission(questionnaireKey) {
  var type = questionnaireKey === "lgbtqHivAwareness" ? "affirmative" : "research";
  try {
    const result = await createAndCopySpecialQuestionnaireLink(type);
    alert(result.message + " " + result.url);
  } catch(error) { alert(error.message || "Gagal membuat tautan kuesioner."); }
}
window.toggleQuestionnairePermission = toggleQuestionnairePermission;

function updateWallpaperBackground() {
  var portal = el("view-portal");
  var clinicianView = el("view-clinician");
  var authBox = el("clinician-auth-box");
  var portalVisible = portal && !portal.classList.contains("hidden");
  var loginVisible = clinicianView &&
    !clinicianView.classList.contains("hidden") &&
    authBox && !authBox.classList.contains("hidden");

  document.body.classList.toggle("wallpaper-active", Boolean(portalVisible || loginVisible));
}

function renderCounselorAvatar(photoId, initialsId, name, photoDataUrl) {
  var photo = el(photoId);
  var initials = el(initialsId);
  var label = String(name || "Konselor").trim() || "Konselor";
  var letters = label.split(/[ .]+/).filter(Boolean).slice(0, 2)
    .map(function (part) { return part.charAt(0); }).join("").toUpperCase();
  if (photo) {
    if (photoDataUrl) { photo.src = photoDataUrl; photo.classList.remove("hidden"); }
    else { photo.removeAttribute("src"); photo.classList.add("hidden"); }
  }
  if (initials) {
    initials.textContent = letters || "K";
    initials.classList.toggle("hidden", Boolean(photoDataUrl));
  }
}


// VAPID public key is fetched dynamically from /api/push-public-key so keys can be rotated in Worker env/secrets.

function decodePushKey(value) {
  var normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  var binary = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
  return Uint8Array.from(binary, function (ch) { return ch.charCodeAt(0); });
}

function setNotificationStatus(message, isError) {
  var node = el("counselor-notification-status");
  if (!node) return;
  node.textContent = message;
  node.classList.toggle("text-red-600", Boolean(isError));
  node.classList.toggle("text-slate-500", !isError);
}

var counselorNotificationRefreshTimer = null;
var counselorNotificationLoadInFlight = false;

var counselorNotificationSeenStorageKey = "asesmen-klinis:notification-seen:v1";
var counselorNotificationSeenIds = (function(){
  try {
    var saved = JSON.parse(localStorage.getItem(counselorNotificationSeenStorageKey) || "[]");
    return new Set(Array.isArray(saved) ? saved.filter(function(id){return typeof id==="string";}) : []);
  } catch (_) { return new Set(); }
})();
var counselorNotificationInitialLoadComplete = false;
var counselorNotificationAudioContext = null;
function persistCounselorNotificationSeenIds() {
  try { localStorage.setItem(counselorNotificationSeenStorageKey,JSON.stringify(Array.from(counselorNotificationSeenIds).slice(-300))); } catch (_) {}
}
function announceCounselorNotification(item) {
  var urgent = item && (item.urgency === true || item.severity === "urgent");
  var toast = document.getElementById("counselor-live-toast");
  if (!toast) {
    toast = document.createElement("div"); toast.id = "counselor-live-toast";
    toast.setAttribute("role","status"); toast.setAttribute("aria-live","assertive");
    toast.style.cssText = "position:fixed;z-index:12000;top:calc(14px + env(safe-area-inset-top));right:12px;left:12px;max-width:440px;margin-left:auto;padding:14px 16px;border:1px solid #d7e4ef;border-radius:16px;background:rgba(255,255,255,.97);box-shadow:0 16px 40px rgba(15,23,42,.2);color:#172b4d;font:600 13px/1.5 system-ui,sans-serif;display:none";
    document.body.appendChild(toast);
  }
  toast.textContent = (urgent ? "⚠️ " : "🔔 ") + String(item.title || "Pemberitahuan baru") + " — " + String(item.body || "");
  toast.style.display = "block"; toast.style.borderColor = urgent ? "#f59e0b" : "#d7e4ef";
  window.clearTimeout(toast._hideTimer);
  toast._hideTimer = window.setTimeout(function(){ toast.style.display = "none"; }, urgent ? 12000 : 7000);
  if ("vibrate" in navigator) { try { navigator.vibrate(urgent ? [220,90,220,90,360] : [100,50,100]); } catch (_) {} }
  if (counselorNotificationAudioContext && counselorNotificationAudioContext.state === "running") {
    try {
      var ctx = counselorNotificationAudioContext;
      [0, urgent ? 0.2 : 0.12].forEach(function(delay,index) {
        var oscillator=ctx.createOscillator(), gain=ctx.createGain();
        oscillator.type="sine"; oscillator.frequency.value=urgent?(index?660:880):740;
        gain.gain.setValueAtTime(0.0001,ctx.currentTime+delay);
        gain.gain.exponentialRampToValueAtTime(0.12,ctx.currentTime+delay+0.015);
        gain.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+delay+0.16);
        oscillator.connect(gain); gain.connect(ctx.destination);
        oscillator.start(ctx.currentTime+delay); oscillator.stop(ctx.currentTime+delay+0.18);
      });
    } catch (_) {}
  }
}
function mountAsesmenPwaControls() {
  if ("serviceWorker" in navigator && window.isSecureContext) {
    navigator.serviceWorker.register("/sw-v11.js",{scope:"/",updateViaCache:"none"}).catch(function(error){console.warn("PWA service worker registration failed:",error);});
    navigator.serviceWorker.addEventListener("message",function(event){
      if(!event.data||!state.counselorToken)return;
      if(event.data.type==="asesmen-push-notification"){
        window.setTimeout(loadCounselorNotifications,250);
      } else if(event.data.type==="asesmen-notification-opened"&&event.data.notificationId){
        markCounselorNotificationRead(event.data.notificationId);
      }
    });
  }
  fetch("/api/version",{cache:"no-store",headers:{Accept:"application/json"}}).then(function(response){if(!response.ok)throw new Error("version endpoint unavailable");return response.json();}).then(function(data){
    var label=document.getElementById("app-version-label");if(label&&data.version)label.textContent="AsesmenKlinisApp v."+String(data.version).replace(/^v\.?/i,"");if(data.version)document.documentElement.dataset.appVersion=data.version;
  }).catch(function(){var label=document.getElementById("app-version-label");if(label)label.textContent="AsesmenKlinisApp v.1.44";});
}

async function loadCounselorNotifications() {
  if (!state.counselorToken || counselorNotificationLoadInFlight) return;
  counselorNotificationLoadInFlight = true;
  var requestToken = state.counselorToken;
  try {
    var openedNotificationId=new URLSearchParams(window.location.search).get("notificationId")||"";
    if(openedNotificationId&&state.lastOpenedNotificationId!==openedNotificationId){
      state.lastOpenedNotificationId=openedNotificationId;
      const readResponse=await fetch("/api/notifications/read",{
        method:"POST",cache:"no-store",
        headers:{Authorization:"Bearer "+requestToken,"Content-Type":"application/json",Accept:"application/json"},
        body:JSON.stringify({ids:[openedNotificationId]})
      });
      if(readResponse.ok){
        counselorNotificationSeenIds.add(openedNotificationId);
        persistCounselorNotificationSeenIds();
        const cleanUrl=new URL(window.location.href);
        cleanUrl.searchParams.delete("notificationId");
        history.replaceState(history.state,"",cleanUrl.pathname+cleanUrl.search+cleanUrl.hash);
      }
    }
    var response = await fetch("/api/notifications", {
      cache: "no-store",
      headers: { Authorization: "Bearer " + requestToken, Accept: "application/json" }
    });
    if (requestToken !== state.counselorToken) return;
    if (!response.ok) throw new Error("Tidak dapat memuat pemberitahuan.");
    var data = await response.json();
    if (requestToken !== state.counselorToken) return;
    var items = Array.isArray(data.notifications) ? data.notifications : [];
    var freshItems = [];
    if (!counselorNotificationInitialLoadComplete) {
      // Treat existing unread history as already announced after a fresh install.
      items.forEach(function(item){if(item.id)counselorNotificationSeenIds.add(item.id);});
      counselorNotificationInitialLoadComplete = true;
      persistCounselorNotificationSeenIds();
    } else {
      items.forEach(function(item){
        if(item.id&&!counselorNotificationSeenIds.has(item.id)){
          counselorNotificationSeenIds.add(item.id);
          freshItems.push(item);
        }
      });
      if(freshItems.length)persistCounselorNotificationSeenIds();
      freshItems.reverse().forEach(announceCounselorNotification);
    }
    var notificationButton=el("btn-counselor-notifications");
    var notificationPanel=el("counselor-notification-panel");
    var panelClosed=!notificationPanel||notificationPanel.classList.contains("hidden");
    if(notificationButton){
      notificationButton.setAttribute("aria-label","Pemberitahuan konselor, "+items.length+" aktivitas terbaru");
      notificationButton.style.position=notificationButton.style.position||"relative";
      var iconBadge=notificationButton.querySelector(".counselor-live-badge");
      if(!iconBadge){iconBadge=document.createElement("span");iconBadge.className="counselor-live-badge";iconBadge.style.cssText="position:absolute;top:-4px;right:-4px;min-width:18px;height:18px;padding:0 4px;border-radius:999px;background:#dc2626;color:#fff;border:2px solid #fff;font:800 10px/14px system-ui,sans-serif;text-align:center";notificationButton.appendChild(iconBadge);}
      iconBadge.textContent=items.length>9?"9+":String(items.length);
      iconBadge.hidden=!(panelClosed&&items.length);
    }
    if(typeof navigator.setAppBadge==="function"&&panelClosed&&items.length){try{navigator.setAppBadge(items.length);}catch(_){}}
    else if(typeof navigator.clearAppBadge==="function"){try{navigator.clearAppBadge();}catch(_){}}
    var list = el("counselor-notification-list");
    var count = el("counselor-notification-count");
    var updated = el("counselor-notification-updated");
    if (count) count.textContent = String(items.length);
    if (updated) updated.textContent = "Diperbarui " + new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
    if (!list) return;
    if (!items.length) {
      list.innerHTML = '<p class="text-xs text-slate-500">Tidak ada pemberitahuan baru. Semua aktivitas sebelumnya sudah dibaca.</p>';
      return;
    }
    list.innerHTML = items.map(function (item) {
      var date = item.createdAt ? new Date(item.createdAt).toLocaleString("id-ID") : "";
      return '<article class="rounded-xl border border-slate-100 bg-slate-50 p-3">' +
        '<p class="text-xs font-bold text-slate-800">' + escapeHtml(item.title || "Pembaruan") + '</p>' +
        '<p class="mt-1 text-xs text-slate-600">' + escapeHtml(item.body || "") + '</p>' +
        '<p class="mt-1 text-[10px] text-slate-400">' + escapeHtml(date) + '</p>' +
        '<button type="button" data-notification-read="' + escapeHtml(item.id || "") + '" class="mt-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[10px] font-bold text-slate-600 hover:bg-slate-100">Tandai dibaca</button>' +
      '</article>';
    }).join("");
  } catch (error) {
    if (requestToken === state.counselorToken) {
      var updated = el("counselor-notification-updated");
      if (updated) updated.textContent = "Pembaruan gagal";
      setNotificationStatus(error.message || "Gagal memuat pemberitahuan.", true);
    }
  } finally {
    counselorNotificationLoadInFlight = false;
  }
}

async function markCounselorNotificationRead(notificationId) {
  if(!state.counselorToken||!notificationId)return;
  try {
    const response=await fetch("/api/notifications/read",{
      method:"POST",cache:"no-store",
      headers:{Authorization:"Bearer "+state.counselorToken,"Content-Type":"application/json",Accept:"application/json"},
      body:JSON.stringify({ids:[notificationId]})
    });
    const data=await response.json().catch(function(){return {};});
    if(!response.ok||!data.ok)throw new Error(data.message||"Status baca pemberitahuan gagal disimpan.");
    counselorNotificationSeenIds.add(notificationId);
    persistCounselorNotificationSeenIds();
    await loadCounselorNotifications();
  } catch(error) {
    setNotificationStatus(error.message||"Pemberitahuan belum dapat ditandai dibaca.",true);
  }
}

function startCounselorNotificationPolling() {
  if (counselorNotificationRefreshTimer !== null) return;
  counselorNotificationRefreshTimer = window.setInterval(function () {
    if (!document.hidden && state.counselorToken) loadCounselorNotifications();
  }, 12000);
}

function stopCounselorNotificationPolling() {
  if (state.counselorToken && !document.hidden) return;
  if (counselorNotificationRefreshTimer === null) return;
  window.clearInterval(counselorNotificationRefreshTimer);
  counselorNotificationRefreshTimer = null;
}

async function enableCounselorPushNotifications() {
  if (!state.counselorToken) {
    setNotificationStatus("Silakan login sebagai konselor terlebih dahulu.", true);
    return;
  }
  if (!("Notification" in window) || !("serviceWorker" in navigator) || !("PushManager" in window)) {
    setNotificationStatus("Browser ini belum mendukung notifikasi aplikasi. Coba Chrome atau browser yang mendukung PWA.", true);
    return;
  }
  if (!window.isSecureContext) {
    setNotificationStatus("Notifikasi memerlukan koneksi HTTPS.", true);
    return;
  }
  try {
    try { var AudioCtor=window.AudioContext||window.webkitAudioContext;if(AudioCtor){counselorNotificationAudioContext=counselorNotificationAudioContext||new AudioCtor();if(counselorNotificationAudioContext.state==="suspended")await counselorNotificationAudioContext.resume();} } catch (_) {}
    var permission = Notification.permission;
    if (permission !== "granted") permission = await Notification.requestPermission();
    if (permission !== "granted") {
      setNotificationStatus(permission === "denied"
        ? "Izin ditolak. Ubah izin notifikasi situs ini melalui pengaturan browser/ponsel."
        : "Izin notifikasi belum diberikan.", true);
      return;
    }
    setNotificationStatus("Menyiapkan notifikasi pada perangkat...");
    var registration = await navigator.serviceWorker.register("/sw-v11.js", { scope: "/", updateViaCache: "none" });
    await navigator.serviceWorker.ready;
    var subscription = await registration.pushManager.getSubscription();
    if (!subscription) {
      var keyResponse = await fetch("/api/push-public-key");
      var keyData = await keyResponse.json().catch(function () { return {}; });
      if (!keyResponse.ok || !keyData.publicKey) {
        setNotificationStatus(keyData.message || "Layanan notifikasi belum dikonfigurasi.", true);
        return;
      }
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: decodePushKey(keyData.publicKey)
      });
    }
    var response = await fetch("/api/push-subscription", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + state.counselorToken
      },
      body: JSON.stringify({ subscription: subscription.toJSON() })
    });
    var data = await response.json();
    if (!response.ok || !data.ok) throw new Error(data.message || "Pendaftaran notifikasi gagal.");
    setNotificationStatus("Notifikasi aktif untuk kuesioner, jurnal, dan sinyal urgensi. Suara/getar mengikuti izin dan pengaturan perangkat.");
    var button = el("btn-enable-counselor-notifications");
    if (button) button.textContent = "Notifikasi aktif";
    await loadCounselorNotifications();
  } catch (error) {
    setNotificationStatus(error.message || "Tidak dapat mengaktifkan notifikasi.", true);
  }
}

function updateCounselorHeader() {
  var actions = el("counselor-top-actions");
  var topbar = el("app-topbar");
  var reportPanel = el("clinician-report-panel");
  var clinicianView = el("view-clinician");
  var authBox = el("clinician-auth-box");
  var isAuthenticated = Boolean(state.clinicianUnlocked && state.counselorToken &&
    reportPanel && !reportPanel.classList.contains("hidden") &&
    clinicianView && !clinicianView.classList.contains("hidden"));
  var loginVisible = Boolean(clinicianView && !clinicianView.classList.contains("hidden") &&
    authBox && !authBox.classList.contains("hidden"));
  if (actions) actions.classList.toggle("hidden", !isAuthenticated);
  if (isAuthenticated && "Notification" in window && Notification.permission === "granted") {
    setNotificationStatus("Izin notifikasi perangkat sudah diberikan.");
  }
  if (topbar) topbar.classList.toggle("hidden", !isAuthenticated);
  // Apply the authenticated workspace layout only after login succeeds.
  document.body.classList.toggle("counselor-dashboard-active", isAuthenticated);
  if (isAuthenticated) document.body.classList.remove("wallpaper-active");
  document.body.classList.toggle("auth-login-active", loginVisible && !isAuthenticated);

  var profile = state.counselorProfile || {};
  var name = String(profile.name || state.meta.examiner || "Dhery.Finanda").trim() || "Konselor";
  var profession = String(profile.profession || "").trim();
  var professionNode = el("counselor-display-profession");
  if (professionNode) professionNode.textContent = profession || "Pekerjaan belum dipilih";
  state.meta.examiner = name;
  var nameNode = el("counselor-display-name");
  if (nameNode) nameNode.textContent = name;
  renderCounselorAvatar("counselor-profile-photo", "counselor-profile-initials", name, profile.photoDataUrl || "");
  renderCounselorAvatar("counselor-profile-preview-photo", "counselor-profile-preview-initials", name,
    state.counselorProfileDraftPhoto || profile.photoDataUrl || "");
  var avatarButton = el("counselor-profile-avatar");
  if (avatarButton) {
    avatarButton.setAttribute("aria-label", "Edit foto dan profil konselor " + name);
    avatarButton.setAttribute("title", "Klik foto untuk edit profil");
  }
}


async function loadCounselorProfile() {
  if (!state.counselorToken) return;
  try {
    var res = await fetch("/api/counselor-profile", {
      method: "GET",
      headers: { Accept: "application/json", Authorization: "Bearer " + state.counselorToken }
    });
    var data = await res.json().catch(function () { return {}; });
    if (!res.ok || !data.ok || !data.profile) return;
    state.counselorProfile = {
      name: String(data.profile.name || "Dhery.Finanda"),
      photoDataUrl: String(data.profile.photoDataUrl || ""),
      profession: String(data.profile.profession || ""),
      whatsapp: String(data.profile.whatsapp || "")
    };
    state.meta.examiner = state.counselorProfile.name;
    updateCounselorHeader();
  } catch (err) {
    // Profil tetap memakai nilai lokal sampai server dapat dijangkau.
  }
}

function updateCounselorProfilePreview(photoDataUrl) {
  var profile = state.counselorProfile || {};
  renderCounselorAvatar("counselor-profile-preview-photo", "counselor-profile-preview-initials",
    profile.name || "Dhery.Finanda", photoDataUrl || profile.photoDataUrl || "");
}

function openCounselorProfileEditor() {
  var modal = el("counselor-profile-modal");
  if (!modal) return;
  var profile = state.counselorProfile || {};
  state.counselorProfileDraftPhoto = "";
  el("counselor-profile-name-input").value = profile.name || "Dhery.Finanda";
  el("counselor-profile-profession-input").value = profile.profession || "";
  el("counselor-profile-whatsapp-input").value = profile.whatsapp || "";
  el("counselor-profile-photo-input").value = "";
  el("counselor-profile-error").classList.add("hidden");
  updateCounselorProfilePreview(profile.photoDataUrl || "");
  modal.classList.remove("hidden");
  window.setTimeout(function () { el("counselor-profile-name-input").focus(); }, 0);
}

function closeCounselorProfileEditor() {
  var modal = el("counselor-profile-modal");
  if (modal) modal.classList.add("hidden");
  state.counselorProfileDraftPhoto = "";
}

function compressCounselorPhoto(file) {
  return new Promise(function (resolve, reject) {
    var allowed = ["image/jpeg", "image/png", "image/webp"];
    if (!file || allowed.indexOf(file.type) === -1) {
      reject(new Error("Pilih foto berformat JPG, PNG, atau WebP."));
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      reject(new Error("Ukuran foto maksimal 10 MB sebelum dioptimalkan."));
      return;
    }
    var reader = new FileReader();
    reader.onerror = function () { reject(new Error("Foto tidak dapat dibaca.")); };
    reader.onload = function () {
      var image = new Image();
      image.onerror = function () { reject(new Error("Format foto tidak dapat dibuka.")); };
      image.onload = function () {
        var size = 384;
        var crop = Math.min(image.width, image.height);
        var sx = (image.width - crop) / 2;
        var sy = (image.height - crop) / 2;
        var canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        var context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("Peramban tidak mendukung pemrosesan foto."));
          return;
        }
        context.drawImage(image, sx, sy, crop, crop, 0, 0, size, size);
        var output = canvas.toDataURL("image/jpeg", 0.78);
        if (output.length > 700000) {
          reject(new Error("Foto masih terlalu besar setelah dioptimalkan. Coba foto lain."));
          return;
        }
        resolve(output);
      };
      image.src = String(reader.result || "");
    };
    reader.readAsDataURL(file);
  });
}

async function saveCounselorProfile() {
  var errorNode = el("counselor-profile-error");
  var saveButton = el("btn-save-counselor-profile");
  var name = el("counselor-profile-name-input").value.trim();
  var profession = el("counselor-profile-profession-input").value;
  var whatsapp = el("counselor-profile-whatsapp-input").value.replace(/\D/g, "").slice(0,15);
  if (whatsapp && (whatsapp.length < 8 || whatsapp.length > 15)) { errorNode.textContent = "Nomor WhatsApp harus berisi 8–15 digit termasuk kode negara."; errorNode.classList.remove("hidden"); return; }
  if (name.length < 2 || name.length > 120) {
    errorNode.textContent = "Masukkan nama lengkap antara 2 sampai 120 karakter.";
    errorNode.classList.remove("hidden");
    return;
  }
  if (["Peer Counselor", "Psikolog Klinis", "Psikiatri"].indexOf(profession) === -1) {
    errorNode.textContent = "Pilih pekerjaan: Peer Counselor, Psikolog Klinis, atau Psikiatri.";
    errorNode.classList.remove("hidden");
    return;
  }
  if (!state.counselorToken) {
    errorNode.textContent = "Sesi login telah berakhir. Silakan login kembali.";
    errorNode.classList.remove("hidden");
    return;
  }
  saveButton.disabled = true;
  saveButton.textContent = "Menyimpan...";
  errorNode.classList.add("hidden");
  try {
    var payload = { name: name, profession: profession, whatsapp: whatsapp };
    if (state.counselorProfileDraftPhoto) payload.photoDataUrl = state.counselorProfileDraftPhoto;
    var res = await fetch("/api/counselor-profile", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + state.counselorToken },
      body: JSON.stringify(payload)
    });
    var data = await res.json().catch(function () { return {}; });
    if (!res.ok || !data.ok || !data.profile) throw new Error(data.message || "Profil gagal disimpan.");
    state.counselorProfile = {
      name: String(data.profile.name || name),
      photoDataUrl: String(data.profile.photoDataUrl || ""),
      profession: String(data.profile.profession || profession),
      whatsapp: String(data.profile.whatsapp || whatsapp)
    };
    state.meta.examiner = state.counselorProfile.name;
    updateCounselorHeader();
    closeCounselorProfileEditor();
  } catch (err) {
    errorNode.textContent = err.message || "Profil gagal disimpan. Periksa koneksi internet.";
    errorNode.classList.remove("hidden");
  } finally {
    saveButton.disabled = false;
    saveButton.textContent = "Simpan";
  }
}

// Client-link views only: block text selection/copy and request native FLAG_SECURE in Android WebView.
(function installClientQuestionnairePrivacyGuards() {
  if (window.__clientQuestionnairePrivacyGuardsInstalled) return;
  window.__clientQuestionnairePrivacyGuardsInstalled = true;
  ["contextmenu", "copy", "cut", "selectstart", "dragstart"].forEach(function (eventName) {
    document.addEventListener(eventName, function (event) {
      if (!document.body.classList.contains("client-questionnaire-protected")) return;
      event.preventDefault();
      if (eventName === "copy" || eventName === "cut") event.stopPropagation();
    }, true);
  });
})();

function showQuestionnairesDisabled() {
  var message = arguments.length ? arguments[0] : "Tautan kuesioner tidak lagi berlaku. Minta tautan sesi terbaru kepada konselor."
  var notice = el("questionnaires-disabled-notice");
  if (notice) {
    notice.classList.remove("hidden");
    notice.textContent = message;
  }
  showView("portal");
}

var asesmenAppBackNavigationInstalled = false;
function installAsesmenAppBackNavigation() {
  if(asesmenAppBackNavigationInstalled)return;
  asesmenAppBackNavigationInstalled=true;
  try {
    history.replaceState(Object.assign({},history.state||{},{
      asesmenAppShell:true,asesmenAppBase:true,dashboardSection:"overview"
    }),"",window.location.href);
    history.pushState({
      asesmenAppShell:true,backGuard:true,dashboardSection:"overview"
    },"",window.location.href);
  } catch (_) {}
  window.addEventListener("popstate",function(event){
    if(event.state&&event.state.asesmenAppShell){
      if(event.state.asesmenAppBase){
        try {
          history.pushState({
            asesmenAppShell:true,backGuard:true,
            dashboardSection:event.state.dashboardSection||"overview"
          },"",window.location.href);
        } catch (_) {}
      }
      return;
    }
    // Keep the installed app on its own shell instead of leaving the app
    // when Android/browser back gestures reach the first in-app history entry.
    try { history.pushState({asesmenAppShell:true,backGuard:true,dashboardSection:"overview"},"",window.location.href); } catch (_) {}
  });

  var touchStartPoint=null;
  document.addEventListener("touchstart",function(event){
    if(!event.touches||event.touches.length!==1){touchStartPoint=null;return;}
    var target=event.target;
    if(target&&target.closest&&target.closest("input,textarea,select,button,a,canvas,[data-swipe-ignore],.overflow-x-auto,[role=slider]")){
      touchStartPoint=null;return;
    }
    touchStartPoint={x:event.touches[0].clientX,y:event.touches[0].clientY,at:Date.now()};
  },{passive:true});
  document.addEventListener("touchend",function(event){
    if(!touchStartPoint||!event.changedTouches||!event.changedTouches.length)return;
    var start=touchStartPoint;touchStartPoint=null;
    var end=event.changedTouches[0],dx=end.clientX-start.x,dy=end.clientY-start.y;
    if(Math.abs(dx)<76||Math.abs(dy)>58||Date.now()-start.at>900)return;
    // On the counselor dashboard, move through the visible section order.
    // On client/other screens, use the browser's in-app history stack.
    var nav = document.getElementById("counselor-bottom-nav");
    var tabs = nav ? Array.from(nav.querySelectorAll("[data-section]")) : [];
    var activeIndex = tabs.findIndex(function (tab) { return tab.getAttribute("aria-selected") === "true"; });
    if (activeIndex >= 0) {
      var targetIndex = activeIndex + (dx < 0 ? -1 : 1);
      if (targetIndex >= 0 && targetIndex < tabs.length) {
        tabs[targetIndex].click();
        return;
      }
    }
    if (dx < 0) history.back();
    else history.forward();
  },{passive:true});
  document.addEventListener("touchcancel",function(){touchStartPoint=null;},{passive:true});
}

function showView(viewName) {
  var isClientQuestionnaireView = ["portal", "consent", "lgbtq", "quiz", "done"].indexOf(viewName) !== -1;
  document.body.classList.toggle("client-questionnaire-protected", isClientQuestionnaireView);
  if (window.AndroidPrivacy && typeof window.AndroidPrivacy.setClientScreenProtection === "function") {
    try { window.AndroidPrivacy.setClientScreenProtection(isClientQuestionnaireView); } catch (_) {}
  }
  document.body.classList.toggle("client-quiz-active", viewName === "quiz");
  document.body.classList.toggle("questionnaire-ui-active", ["questionnaire-menu","consent","lgbtq","quiz","done"].indexOf(viewName)!==-1);
  document.body.classList.toggle("client-affirmative-active", state.affirmativeClientFlow && (viewName === "consent" || viewName === "lgbtq"));
  ["portal", "questionnaire-menu", "consent", "lgbtq", "quiz", "done", "clinician"].forEach(function (v) {
    var node = el("view-" + v);
    if (node) {
      node.classList.toggle("hidden", v !== viewName);
    }
  });
  // Remove the first-paint guard only after the intended view has been selected.
  document.documentElement.classList.add("app-view-ready");
  updateWallpaperBackground();
  updateCounselorHeader();

  var cfg = SESSION_CONFIG[state.meta.activeSessionKey];
  var subtitles = {
    portal: "Mode Klien - Check-in Eksploratif",
    "questionnaire-menu": "Mode Klien - Pilih Kuesioner",
    consent: "Mode Klien - " + (cfg ? cfg.label : "Sesi"),
    lgbtq: "Mode Klien - Kuesioner Khusus LGBTQ+ & HIV/IMS",
    quiz: "Mode Klien - Pengisian " + (cfg ? cfg.label : "Sesi"),
    done: "Mode Klien - Sesi Selesai",
    clinician: "Dashboard Konselor - Kontrol Sesi, Link Klien & Cetak PDF"
  };
  el("mode-subtitle").textContent = subtitles[viewName] || "";
  document.dispatchEvent(new Event("app:viewchange"));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function isSessionAllowedForClient(sessionKey) {
  // Any completed session remains read-only even while its signed link is
  // within its seven-day lifetime. The Worker enforces the same rule.
  var completed = state.serverRecord && Array.isArray(state.serverRecord.completedSessions)
    ? state.serverRecord.completedSessions : [];
  if (completed.includes(sessionKey)) return false;
  if (state.questionnaireCode && state.questionnaireLink) {
    if (state.questionnaireLink.module === "session") return state.questionnaireLink.sessionKey === sessionKey;
    if (state.questionnaireLink.module === "affirmative" || state.questionnaireLink.module === "research") return true;
  }
  return Boolean(state.sessionAccess && state.sessionAccess[sessionKey]);
}

function calculateClientAge(dateValue) {
  if (!dateValue) return "";
  var birth = new Date(dateValue + "T00:00:00");
  var today = new Date();
  if (Number.isNaN(birth.getTime()) || birth > today) return "";
  var years = today.getFullYear() - birth.getFullYear();
  var months = today.getMonth() - birth.getMonth();
  var days = today.getDate() - birth.getDate();
  if (days < 0) {
    months -= 1;
    var daysInPreviousMonth = new Date(today.getFullYear(), today.getMonth(), 0).getDate();
    days += daysInPreviousMonth;
  }
  if (months < 0) { years -= 1; months += 12; }
  return years + "th/" + months + "bulan/" + days + "hari";
}

function updateClientAgePreview() {
  var birthInput = el("client-birth-date");
  var preview = el("client-age-live");
  if (!birthInput || !preview) return;
  var age = calculateClientAge(birthInput.value);
  var ageYears = age ? Number(age.split("th/")[0]) : null;
  preview.textContent = ageYears !== null && ageYears < 18
    ? "Usia " + ageYears + " tahun — kuesioner hanya untuk klien dewasa (18+)"
    : (age || (birthInput.value ? "Tanggal lahir tidak valid" : "Belum dihitung"));
}
function calculateClientAgeYears(dateValue) {
  var formatted = calculateClientAge(dateValue);
  return formatted ? Number(formatted.split("th/")[0]) : null;
}

function renderSessionCards() {
  var nextIdentity = el("btn-next-identity");
  if (nextIdentity) nextIdentity.disabled = !state.clientAccessReady;
  var grid = el("session-cards-grid");
  if (!grid) return;
  grid.innerHTML = "";

  var currentNorm = normalizeName(el("client-full-name").value) || state.meta.normalizedClientName;
  var doneList = currentNorm ? (state.completedByClient[currentNorm] || []) : [];

  Object.keys(SESSION_CONFIG).forEach(function (key) {
    var cfg = SESSION_CONFIG[key];
    var isCompleted = doneList.indexOf(key) !== -1;
    var isAllowed = cfg.enabled !== false && state.clientAccessReady && isSessionAllowedForClient(key, currentNorm) && !isCompleted;

    var statusLabel = "Terkunci";
    var statusClass = "bg-white/60 text-slate-500 border-slate-200/80";
    var cardClass = "glass-card opacity-75";
    var btnClass = "bg-slate-200/80 text-slate-500 cursor-not-allowed";
    var btnText = "Terkunci";

    if (isCompleted) {
      statusLabel = "Selesai Diisi";
      statusClass = "bg-emerald-50/90 text-emerald-700 border-emerald-200";
      cardClass = "glass-card border-emerald-300/70";
      btnClass = "bg-emerald-600 text-white cursor-not-allowed";
      btnText = "Sudah Selesai";
    } else if (isAllowed) {
      statusLabel = "Terbuka untuk Diisi";
      statusClass = "bg-cornflower-light/90 text-cornflower-deep border-cornflower-soft";
      cardClass = "glass-card border-cornflower/60";
      btnClass = "bg-cornflower hover:bg-cornflower-dark text-white shadow-sm cursor-pointer";
      btnText = "Mulai " + cfg.label + " ->";
    }

    var card = document.createElement("div");
    card.className = "rounded-2xl p-4 flex flex-col justify-between gap-4 transition " + cardClass;
    card.innerHTML =
      "<div>" +
        '<div class="flex items-center justify-between gap-2 mb-2">' +
          '<span class="text-xs font-extrabold uppercase tracking-wider text-cornflower-deep">' + cfg.label + "</span>" +
          '<span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ' + statusClass + '">' + statusLabel + "</span>" +
        "</div>" +
        '<h3 class="text-base font-bold text-slate-900">' + cfg.title + "</h3>" +
        '<p class="text-xs text-slate-600 mt-1">' + cfg.subtitle + "</p>" +
      "</div>" +
      '<button type="button" data-session-key="' + key + '" ' + (isAllowed ? "" : "disabled") + ' class="w-full py-2.5 px-3 rounded-xl text-xs font-semibold transition ' + btnClass + '">' +
        btnText +
      "</button>";

    var btn = card.querySelector("button");
    if (isAllowed) {
      btn.addEventListener("click", function () {
        handleSelectSession(key);
      });
    }

    grid.appendChild(card);
  });
}

function renderClientQuestionnaireMenu() {
  var host = el("client-questionnaire-menu-options");
  if (!host) return;
  // A mutable client-wide allowedSession is not a safe source for a
  // respondent questionnaire route. Legacy generic links must fail closed.
  var signedSession = state.questionnaireCode && state.questionnaireLink &&
    state.questionnaireLink.module === "session" &&
    SESSION_KEYS.indexOf(state.questionnaireLink.sessionKey) !== -1
      ? state.questionnaireLink.sessionKey : "";
  if (!signedSession) {
    host.innerHTML = '<p class="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Tautan menu umum sudah tidak digunakan karena tidak mengunci satu sesi. Minta tautan khusus Sesi 1–25 dari konselor.</p>';
    return;
  }
  var session = SESSION_CONFIG[signedSession];
  host.innerHTML = '<button type="button" data-client-module="session" class="glass-card w-full rounded-xl border border-slate-200 bg-white p-4 text-left"><strong class="block text-sm text-slate-900">' +
    escapeHtml(session.label + ": " + session.title) +
    '</strong><span class="text-xs text-slate-600">Tautan ini hanya membuka sesi yang diterbitkan konselor.</span></button>';
  var button = host.querySelector("[data-client-module=session]");
  if (button) button.addEventListener("click", function () { handleSelectSession(signedSession); });
}
async function handleSelectSession(sessionKey) {
  var signedLink = state.questionnaireCode && state.questionnaireLink ? state.questionnaireLink : null;
  var signedModule = signedLink ? String(signedLink.module || "") : "";
  var isSessionModule = signedModule === "session" &&
    SESSION_KEYS.indexOf(signedLink.sessionKey) !== -1 &&
    sessionKey === signedLink.sessionKey;
  var isSpecialModule = ["affirmative","research"].includes(signedModule) && sessionKey === signedModule;
  if (!isSessionModule && !isSpecialModule) {
    el("portal-error").textContent = "Tautan tidak mengunci satu sesi atau modul kuesioner yang valid. Minta tautan khusus yang benar kepada konselor.";
    el("portal-error").classList.remove("hidden");
    return;
  }
  sessionKey = isSessionModule ? signedLink.sessionKey : signedModule;
  // Defense in depth: reject any value outside the canonical 19-session allow-list.
  if (isSessionModule && SESSION_KEYS.indexOf(sessionKey) === -1) {
    el("portal-error").textContent = "Nomor sesi pada tautan tidak dikenali. Pengisian dihentikan.";
    el("portal-error").classList.remove("hidden");
    return;
  }
  if (isSessionModule && (!SESSION_CONFIG[sessionKey] || SESSION_CONFIG[sessionKey].enabled === false)) {
    el("portal-error").textContent = "Sesi tidak tersedia pada aplikasi. Pengisian dihentikan untuk mencegah jawaban masuk ke sesi yang salah.";
    el("portal-error").classList.remove("hidden");
    return;
  }
  if (!state.clientAccessReady) {
    el("portal-error").textContent = "Akses belum terverifikasi. Buka tautan khusus yang diberikan konselor atau hubungi konselor untuk tautan baru.";
    el("portal-error").classList.remove("hidden");
    return;
  }
  if (isSpecialModule) {
    var permissions = state.serverRecord && state.serverRecord.allowedQuestionnaires || {};
    var permitted = signedModule === "affirmative"
      ? permissions.lgbtqHivAwareness === true
      : permissions.hivResearch === true;
    if (!permitted) {
      el("portal-error").textContent = "Konselor belum mengaktifkan izin untuk modul kuesioner khusus ini.";
      el("portal-error").classList.remove("hidden");
      return;
    }
  }

  var canonicalIdentity = state.serverRecord && state.serverRecord.clientIdentity
    ? state.serverRecord.clientIdentity : null;
  var rawName = String(canonicalIdentity && canonicalIdentity.fullName || el("client-full-name").value || "").trim();
  var normName = normalizeName(rawName);
  if (!rawName) {
    el("portal-error").textContent = "Identitas klien belum tersimpan. Lengkapi identitas awal atau hubungi konselor.";
    el("portal-error").classList.remove("hidden");
    return;
  }
  if (state.lockedOtherSessionsForClient && state.meta.normalizedClientName &&
      state.meta.normalizedClientName !== normName) {
    el("portal-error").textContent = "Nama klien tidak sesuai dengan identitas yang telah dikunci pada ID Klien ini. Hubungi konselor untuk verifikasi.";
    el("portal-error").classList.remove("hidden");
    return;
  }
  if (isSessionModule && !isSessionAllowedForClient(sessionKey, normName)) {
    el("portal-error").textContent = SESSION_CONFIG[sessionKey].label + " belum terbuka atau sudah selesai diisi.";
    el("portal-error").classList.remove("hidden");
    return;
  }

  if (canonicalIdentity) {
    state.meta.identity = Object.assign({ clientId:state.clientId }, canonicalIdentity);
  } else {
    var birthDate = el("client-birth-date").value;
    var ageText = calculateClientAge(birthDate);
    state.meta.identity = {
      clientId:state.clientId, fullName:rawName, birthDate:birthDate, age:ageText,
      address:el("client-address").value.trim(), gender:el("client-gender").value,
      education:el("client-education").value, occupation:el("client-occupation").value.trim()
    };
  }
  state.meta.clientName = rawName;
  state.meta.normalizedClientName = normName;
  var identityAgeText = state.meta.identity.age || calculateClientAge(state.meta.identity.birthDate);
  state.meta.ageGender = identityAgeText + " / " + state.meta.identity.gender;
  state.meta.eduJob = state.meta.identity.education + " / " + state.meta.identity.occupation;
  state.meta.activeSessionKey = sessionKey;
  state.noteManuallyEdited = false;

  // Consent and signature are deliberately reset on every newly opened session/module.
  // A prior session's consent must never be silently reused.
  state.consentLog = null;
  state.meta.consent = null;
  resetConsentSignature();
  var savedRecord = await pushClientProgressToServer({
    clientId:state.clientId,
    clientName:rawName,
    clientIdentity:canonicalIdentity ? undefined : state.meta.identity,
    sessionKey:sessionKey,
    completed:false,
    consentLog:null
  });
  if (!savedRecord) {
    el("portal-error").textContent = "Identitas belum berhasil diverifikasi atau disimpan: " +
      (state.lastClientSaveError || "akses server belum dapat diverifikasi") + ". Periksa koneksi dan coba kembali.";
    el("portal-error").classList.remove("hidden");
    return;
  }
  if (isSessionModule && state.questionnaireLink.sessionKey !== sessionKey) {
    el("portal-error").textContent = "Sesi pada tautan berubah saat data dimuat. Pengisian dihentikan untuk mencegah jawaban masuk ke sesi yang salah.";
    el("portal-error").classList.remove("hidden");
    return;
  }
  if (isSessionModule) {
    state.meta.activeSessionKey = sessionKey;
    state.selectedIds = SESSION_CONFIG[sessionKey].instruments.slice();
  } else {
    state.meta.activeSessionKey = signedModule;
    state.selectedIds = [];
  }

  var launchParams = new URLSearchParams(window.location.search);
  if (launchParams.get("module") === "menu") {
    renderClientQuestionnaireMenu();
    showView("questionnaire-menu");
    return;
  }
  if (signedModule === "research") {
    var researchPrivacyNotice = el("research-privacy-notice");
    if (researchPrivacyNotice) researchPrivacyNotice.classList.remove("hidden");
    state.researchClientFlow = true;
    state.affirmativeClientFlow = false;
    state.selectedIds = [];
    el("consent-session-badge").textContent = "Kuisioner Penelitian HIV, IMS, dan Sikap Sosial";
    el("consent-client-name").textContent = rawName;
    var researchConsentLabel = el("consent-checkbox").closest("label");
    var researchConsentText = researchConsentLabel && researchConsentLabel.querySelector("span");
    if (researchConsentText && researchConsentText.lastChild) {
      researchConsentText.lastChild.textContent = ") memahami bahwa jawaban dan data demografis penelitian disimpan pada rekaman ID klien di aplikasi, dapat dilihat oleh konselor yang berwenang, tidak anonim, dan saya setuju berpartisipasi secara sukarela.";
    }
    el("consent-checkbox").checked = false;
    el("consent-error").classList.add("hidden");
    el("btn-begin-quiz").textContent = "Lanjut ke Kuisioner Penelitian HIV, IMS, dan Sikap Sosial →";
    showView("consent");
    var researchSignatureCanvas = el("consent-signature-pad");
    if (researchSignatureCanvas && researchSignatureCanvas._resizeSignaturePad) researchSignatureCanvas._resizeSignaturePad();
    return;
  }
  if (signedModule === "affirmative") {
    state.affirmativeClientFlow = true;
    state.researchClientFlow = false;
    state.selectedIds = [];
    el("consent-session-badge").textContent = "Kuesioner Khusus LGBTQ+ dan HIV Awareness";
    el("consent-client-name").textContent = rawName;
    var affirmativeConsentLabel = el("consent-checkbox").closest("label");
    var affirmativeConsentText = affirmativeConsentLabel && affirmativeConsentLabel.querySelector("span");
    if (affirmativeConsentText && affirmativeConsentText.lastChild) {
      affirmativeConsentText.lastChild.textContent = ") telah membaca informasi ini, memahami tujuan dan penggunaan hasil, serta secara sukarela bersedia mengisi kuisioner khusus LGBTQ+ dan HIV Awareness.";
    }
    el("consent-checkbox").checked = false;
    el("consent-error").classList.add("hidden");
    el("btn-begin-quiz").textContent = "Lanjut ke Kuisioner LGBTQ+ dan HIV Awareness →";
    showView("consent");
    var affirmativeSignatureCanvas = el("consent-signature-pad");
    if (affirmativeSignatureCanvas && affirmativeSignatureCanvas._resizeSignaturePad) affirmativeSignatureCanvas._resizeSignaturePad();
    return;
  }

  state.researchClientFlow = false;
  state.affirmativeClientFlow = false;
  state.selectedIds = SESSION_CONFIG[sessionKey].instruments.slice();
  el("consent-session-badge").textContent = SESSION_CONFIG[sessionKey].label + ": " + SESSION_CONFIG[sessionKey].title;
  el("consent-client-name").textContent = rawName;
  el("consent-checkbox").checked = false;
  el("consent-error").classList.add("hidden");
  el("btn-begin-quiz").textContent = "Lanjut ke Kuesioner →";
  showView("consent");
  var signatureCanvas = el("consent-signature-pad");
  if (signatureCanvas && signatureCanvas._resizeSignaturePad) signatureCanvas._resizeSignaturePad();
}
function getQuestionQueueItemKey(item) {
  if (!item) return "";
  return [String(item.kind || "standard"), String(item.instrumentId || ""), String(item.itemIndex)].join(":");
}
function findFirstUnansweredQuestionIndex(queue) {
  for (var index = 0; index < queue.length; index++) {
    var item = queue[index];
    if (!item || item.kind === "bullying-context") continue;
    var values = state.answers && state.answers[item.instrumentId];
    var answer = Array.isArray(values) ? values[item.itemIndex] : null;
    if (item.kind === "age-chronology" && (!Array.isArray(answer) || answer.length === 0)) return index;
    if (item.kind === "dual-parent") {
      if (!answer || answer.ibu === null || answer.ibu === undefined || answer.ayah === null || answer.ayah === undefined) return index;
    } else if (answer === null || answer === undefined || answer === "") {
      return index;
    }
  }
  return Math.max(0, queue.length - 1);
}
function restoreSession25DraftAnswers(savedAnswers) {
  // Keep initialized defaults for missing legacy/partial instrument arrays.
  // Restore only valid snapshots so a recovered queue cannot dereference holes.
  if (!savedAnswers || typeof savedAnswers !== "object" || Array.isArray(savedAnswers)) return;
  ["ACE-IQ-ID-29", "MACE-52-WORKING-ID", "CECAQ-ID-WORKING", "SSCT-SACKS-60-ID", "SCT-EKSPLORASI-08", "NARASI-TEMATIK-04"].forEach(function (id) {
    var instrument = INSTRUMENTS && INSTRUMENTS[id];
    var values = savedAnswers[id];
    if (!instrument || !Array.isArray(values) || values.length !== instrument.items.length) return;
    if (id === "ACE-IQ-ID-29" || id === "CECAQ-ID-WORKING") {
      state.answers[id] = values.map(function (value, index) {
        var scale = Array.isArray(instrument.itemScales && instrument.itemScales[index])
          ? instrument.itemScales[index] : instrument.scale;
        var allowed = scale.map(function (option) { return option.value; });
        return Number.isInteger(value) && allowed.indexOf(value) !== -1 ? value : null;
      });
    } else if (id === "MACE-52-WORKING-ID") {
      state.answers[id] = values.map(function (ages) {
        if (!Array.isArray(ages)) return [];
        if (ages.indexOf(-1) !== -1) return [-1];
        if (ages.indexOf(0) !== -1) return [0];
        return Array.from(new Set(ages.filter(function (age) {
          return Number.isInteger(age) && age >= 1 && age <= 18;
        }))).sort(function (left, right) { return left - right; });
      });
    } else {
      var maxLength = instrument.maxLength || (id === "NARASI-TEMATIK-04" ? 3000 : 2000);
      state.answers[id] = values.map(function (value) {
        return typeof value === "string" && value.length <= maxLength ? value : "";
      });
    }
  });
}
function resolveQuestionQueueResumeIndex(submission) {
  submission = submission && typeof submission === "object" ? submission : {};
  var key = String(submission.currentQuestionKey || "");
  if (key) {
    var keyedIndex = state.queue.findIndex(function(item) { return getQuestionQueueItemKey(item) === key; });
    if (keyedIndex >= 0) return keyedIndex;
  }
  var savedIndex = Number(submission.currentQuestionIndex);
  if (Number.isInteger(savedIndex) && savedIndex >= 0 && savedIndex < state.queue.length) return savedIndex;
  return findFirstUnansweredQuestionIndex(state.queue);
}
function currentClientSubmission() {
  var currentItem = state.queue[state.currentIndex];
  return {
    sessionKey: state.meta.activeSessionKey,
    meta: state.meta,
    answers: state.answers,
    bullyingContextAnswers: state.bullyingContextAnswers,
    currentQuestionIndex: state.currentIndex,
    currentQuestionKey: getQuestionQueueItemKey(currentItem)
  };
}

function scheduleClientDraftSave() {
  if (clientSessionCompleting) return;
  if (!state.clientAccessReady || !state.clientShareToken || !state.meta.clientName) return;
  if (clientDraftSaveTimer) window.clearTimeout(clientDraftSaveTimer);
  var requestContext = captureClientSessionContext();
  var snapshot = JSON.parse(JSON.stringify(currentClientSubmission()));
  var timingSnapshot = JSON.parse(JSON.stringify(state.timingByInstrument || {}));
  var clientNameSnapshot = String(state.meta.clientName || "");
  var reviewSnapshot = window.ClinicalApaExtension
    ? window.ClinicalApaExtension.readReviewFromUI()
    : state.clinicalReview;
  var consentSnapshot = state.consentLog == null ? null : JSON.parse(JSON.stringify(state.consentLog));
  var soapSnapshot = requestContext.counselorToken
    ? JSON.parse(JSON.stringify(state.soapNote || {})) : undefined;
  if (window.ClinicalHubBootstrap && typeof window.ClinicalHubBootstrap.queueClientSubmission === "function") {
    window.ClinicalHubBootstrap.queueClientSubmission({
      clientId: requestContext.clientId, clientName: clientNameSnapshot,
      sessionKey: requestContext.sessionKey, shareToken: requestContext.shareToken,
      deviceId: requestContext.deviceId, questionnaireCode: requestContext.questionnaireCode,
      submission: snapshot,
      timingByInstrument: timingSnapshot,
      consentLog: consentSnapshot
    });
    return;
  }
  clientDraftSaveTimer = window.setTimeout(function () {
    clientDraftSaveTimer = null;
    clientDraftSaveChain = clientDraftSaveChain.then(function () {
      return pushClientProgressToServer({
        clientId: requestContext.clientId,
        clientShareToken: requestContext.shareToken,
        clientDeviceId: requestContext.deviceId,
        counselorToken: requestContext.counselorToken,
        questionnaireCode: requestContext.questionnaireCode,
        clientName: clientNameSnapshot,
        sessionKey: requestContext.sessionKey,
        completed: false,
        submission: snapshot,
        timingByInstrument: timingSnapshot,
        clinicalReview: reviewSnapshot,
        consentLog: consentSnapshot,
        soapNote: soapSnapshot
      });
    }).catch(function () {});
  }, 650);
}

function buildQuestionQueue(sessionKey) {
  var targetSessionKey = sessionKey || state.meta.activeSessionKey;
  var sessionConfig = SESSION_CONFIG[targetSessionKey];
  if (!sessionConfig || targetSessionKey !== state.meta.activeSessionKey) {
    throw new Error("Sesi kuesioner tidak cocok dengan tautan aktif. Buka kembali tautan sesi yang benar.");
  }
  var instrumentIds = sessionConfig.instruments.slice();
  if (typeof INSTRUMENTS === "undefined" || !instrumentIds.length || instrumentIds.some(function (id) { return !INSTRUMENTS[id] || !Array.isArray(INSTRUMENTS[id].items) || !INSTRUMENTS[id].items.length; })) {
    throw new Error("Bank pertanyaan " + sessionConfig.label + " belum lengkap. Pengisian dihentikan untuk mencegah salah asesmen.");
  }
  var assigned = Object.create(null), fingerprints = Object.create(null);
  SESSION_KEYS.forEach(function (key) {
    var config = SESSION_CONFIG[key];
    if (!config || !Array.isArray(config.instruments) || !config.instruments.length) {
      throw new Error("Pemetaan instrumen " + key + " tidak lengkap.");
    }
    var allItems = [];
    config.instruments.forEach(function (id) {
      if (assigned[id]) throw new Error("Instrumen " + id + " dipakai lebih dari satu sesi (" + assigned[id] + " dan " + key + ").");
      assigned[id] = key;
      var instrument = INSTRUMENTS[id];
      // A missing bank in another session must not block the currently selected
      // session. The active session was validated above; a selected missing bank
      // is still a hard failure. Full catalog integrity is checked when assets load.
      if (!instrument || !Array.isArray(instrument.items) || !instrument.items.length || !Array.isArray(instrument.scale) || instrument.scale.length < 2) {
        if (key === targetSessionKey) throw new Error("Bank pertanyaan atau skala instrumen " + id + " tidak tersedia.");
        return;
      }
      allItems = allItems.concat(instrument.items.map(function (text) { return String(text).trim(); }));
    });
    var fingerprint = JSON.stringify(allItems);
    if (fingerprints[fingerprint]) throw new Error("Bank pertanyaan " + key + " terduplikasi dengan " + fingerprints[fingerprint] + ". Pengisian dihentikan.");
    fingerprints[fingerprint] = key;
  });
  if (SESSION_KEYS.length !== 25) throw new Error("Katalog harus memuat tepat 25 sesi.");
  var queue = [];
  state.queueSessionKey = targetSessionKey;
  state.selectedIds = instrumentIds;
  state.timingByInstrument = {};
  state.answers = {};
  state.bullyingContextAnswers = ["", "", "", ""];

  state.selectedIds.forEach(function (id, secIdx) {
    var inst = typeof INSTRUMENTS !== "undefined" ? INSTRUMENTS[id] : null;
    if (!inst) return;

    if (inst.type === "age-chronology") {
      state.answers[id] = inst.items.map(function () { return []; });
    } else if (inst.type === "dual-parent") {
      state.answers[id] = inst.items.map(function () {
        return { ibu: null, ayah: null };
      });
    } else {
      state.answers[id] = inst.items.map(function () {
        return null;
      });
    }

    // Examiner-administered instruments must never be presented as self-report items to clients.
    // Their response slots remain in the submission schema for a separate clinician workflow.
    if (inst.administrationMode === "examiner-only") return;

    inst.items.forEach(function (qText, idx) {
      queue.push({
        kind: inst.type === "age-chronology" ? "age-chronology" : (inst.type === "dual-parent" ? "dual-parent" : (inst.type === "free-text" ? "free-text" : "standard")),
        sessionKey: targetSessionKey,
        instrumentId: id,
        itemIndex: idx,
        questionText: qText,
        scale: Array.isArray(inst.itemScales) && Array.isArray(inst.itemScales[idx]) ? inst.itemScales[idx] : (inst.allowNotApplicable && Array.isArray(inst.notApplicableIndexes) && inst.notApplicableIndexes.indexOf(idx) === -1 ? inst.scale.filter(function(option){return option.value !== 4;}) : inst.scale),
        instruction: inst.clientInstruction,
        maxLength: inst.maxLength || 2000,
        sectionTitle: "Bagian " + (secIdx + 1) + ": " + inst.title
      });
    });

    if (inst.type === "bullying") {
      queue.push({
        kind: "bullying-context",
        sessionKey: targetSessionKey,
        instrumentId: id,
        itemIndex: inst.items.length,
        questionText: "Pertanyaan Kontekstual (Diisi Bila Ada Pengalaman Perundungan)",
        questions: inst.contextualQuestions,
        instruction: "Tuliskan jawaban singkat pada poin yang relevan dengan pengalaman Anda.",
        sectionTitle: "Bagian " + (secIdx + 1) + ": " + inst.title
      });
    }
  });

  state.queue = queue;
  state.currentIndex = 0;
}

function renderCurrentQuestion() {
  if (state.queueSessionKey !== state.meta.activeSessionKey) {
    throw new Error("Identitas sesi berubah ketika kuesioner masih terbuka. Pengisian dihentikan untuk melindungi jawaban.");
  }
  var item = state.queue[state.currentIndex];
  if (item && item.sessionKey && item.sessionKey !== state.queueSessionKey) {
    throw new Error("Pertanyaan tidak berasal dari sesi aktif. Pengisian dihentikan.");
  }
  if (!item) return;
  if (item.instrumentId && item.kind !== "bullying-context") {
    if (!state.timingByInstrument) state.timingByInstrument = {};
    if (!state.timingByInstrument[item.instrumentId] || !state.timingByInstrument[item.instrumentId].startedAt) {
      state.timingByInstrument[item.instrumentId] = { startedAt: Date.now(), finishedAt: null };
    }
  }

  var total = state.queue.length;
  var pct = Math.round(((state.currentIndex + 1) / total) * 100);

  var activeSessionConfig = SESSION_CONFIG[state.meta.activeSessionKey];
  el("quiz-section-badge").textContent =
    (activeSessionConfig ? activeSessionConfig.label + " — " : "") + item.sectionTitle;
  window.QuestionnaireUI.updateProgress({ current:state.currentIndex+1, total:total, label:el("quiz-progress-text"), bar:el("quiz-progress-bar") });
  el("quiz-progress-bar").style.width = pct + "%";
  el("quiz-instruction").textContent = item.instruction;
  el("quiz-question-text").textContent =
    item.kind === "bullying-context"
      ? item.questionText
      : (item.itemIndex + 1) + ". " + item.questionText;

  var optionsBox = el("quiz-options");
  optionsBox.innerHTML = "";

  if (item.kind === "age-chronology") {
    var selectedAges=Array.isArray(state.answers[item.instrumentId][item.itemIndex])?state.answers[item.instrumentId][item.itemIndex]:[];
    var cw=document.createElement("div"), note=document.createElement("p"), grid=document.createElement("div");
    cw.className="space-y-3"; note.className="text-xs text-slate-600"; note.textContent="Pilih semua usia yang sesuai, “Tidak pernah / tidak ada usia yang sesuai”, atau “Tidak ingin menjawab”. Ketiga keadaan saling eksklusif. Setiap butir harus memiliki satu respons sebelum dikirim.";
    grid.className="grid grid-cols-3 sm:grid-cols-6 gap-2";
    item.scale.forEach(function(opt){var label=document.createElement("label"),input=document.createElement("input"),span=document.createElement("span");label.className="flex items-center gap-2 rounded-lg border border-slate-200 p-2 text-sm";input.type="checkbox";input.value=String(opt.value);input.checked=selectedAges.indexOf(opt.value)!==-1;input.addEventListener("change",function(){var next=state.answers[item.instrumentId][item.itemIndex].slice();if(input.checked){if(opt.value<=0){next=[opt.value];}else{next=next.filter(function(v){return v>0;});if(next.indexOf(opt.value)===-1)next.push(opt.value);}}else{next=next.filter(function(v){return v!==opt.value;});}next.sort(function(a,b){return a-b;});state.answers[item.instrumentId][item.itemIndex]=next;el("btn-next-question").disabled=next.length===0;scheduleClientDraftSave();});span.textContent=opt.label;label.append(input,span);grid.appendChild(label);});
    cw.append(note,grid);optionsBox.appendChild(cw);el("btn-next-question").disabled=selectedAges.length===0;
  } else if (item.kind === "standard") {
    var currentAnswer = state.answers[item.instrumentId][item.itemIndex];
    window.QuestionnaireUI.renderChoices(optionsBox, {
      name: "quiz-" + item.instrumentId + "-" + item.itemIndex,
      selectedValue: currentAnswer,
      ariaLabel: "Pilihan jawaban untuk pertanyaan " + (item.itemIndex + 1),
      options: item.scale.map(function (opt) { return { value: opt.value, label: opt.label }; }),
      onChange: function (value) {
        state.answers[item.instrumentId][item.itemIndex] = value;
        scheduleClientDraftSave();
        renderCurrentQuestion();
      }
    });
    el("btn-next-question").disabled = currentAnswer === null;
  } else if (item.kind === "dual-parent") {
    var currentPair = state.answers[item.instrumentId][item.itemIndex] || { ibu: null, ayah: null };
    ["ibu", "ayah"].forEach(function (role) {
      var roleLabel = role === "ibu" ? "Figur Ibu (atau Pengganti Ibu)" : "Figur Ayah (atau Pengganti Ayah)";
      var block = document.createElement("div");
      block.className = "qf-parent-card";
      var heading = document.createElement("div");
      heading.className = "text-xs font-bold uppercase tracking-wider text-cornflower-deep";
      heading.textContent = roleLabel;
      var grid = document.createElement("div");
      window.QuestionnaireUI.renderChoices(grid, {
        name: "quiz-" + item.instrumentId + "-" + item.itemIndex + "-" + role,
        selectedValue: currentPair[role],
        ariaLabel: roleLabel,
        options: item.scale.map(function (opt) { return { value: opt.value, label: opt.label }; }),
        onChange: function (value) {
          state.answers[item.instrumentId][item.itemIndex][role] = value;
          scheduleClientDraftSave();
          renderCurrentQuestion();
        }
      });
      block.append(heading, grid);
      optionsBox.appendChild(block);
    });
    el("btn-next-question").disabled = currentPair.ibu === null || currentPair.ayah === null;
  } else if (item.kind === "free-text") {
    var currentNarrative = state.answers[item.instrumentId][item.itemIndex];
    if (currentNarrative === null || currentNarrative === undefined) { currentNarrative = ""; state.answers[item.instrumentId][item.itemIndex] = ""; }
    var narrativeWrap = document.createElement("div"), narrativeHint = document.createElement("p"), narrativeInput = document.createElement("textarea");
    narrativeWrap.className = "space-y-2"; narrativeHint.className = "text-xs text-slate-600";
    narrativeHint.textContent = "Jawaban bersifat sukarela. Anda boleh melewati pertanyaan ini atau menulis sesingkat yang Anda inginkan.";
    narrativeInput.className = "glass-input w-full min-h-36 px-3.5 py-3 rounded-xl focus:outline-none text-sm";
    narrativeInput.maxLength = item.maxLength || 2000; narrativeInput.rows = 6;
    narrativeInput.setAttribute("aria-label", "Jawaban naratif untuk pertanyaan " + (item.itemIndex + 1));
    narrativeInput.placeholder = "Tuliskan jawaban Anda di sini (opsional)…"; narrativeInput.value = currentNarrative;
    narrativeInput.addEventListener("input", function (event) { state.answers[item.instrumentId][item.itemIndex] = event.target.value; scheduleClientDraftSave(); });
    narrativeWrap.append(narrativeHint, narrativeInput); optionsBox.appendChild(narrativeWrap);
    el("btn-next-question").disabled = false;
  } else if (item.kind === "bullying-context") {
    item.questions.forEach(function (qLabel, qIdx) {
      var wrap = document.createElement("div");
      wrap.className = "space-y-1";
      wrap.innerHTML =
        '<label class="block text-xs font-semibold text-slate-700">' + escapeHtml(qLabel) + "</label>" +
        '<input type="text" value="' + escapeHtml(state.bullyingContextAnswers[qIdx]) + '" placeholder="Tulis jawaban singkat atau kosongkan..." class="glass-input w-full px-3.5 py-2 rounded-xl focus:outline-none text-sm" />';
      wrap.querySelector("input").addEventListener("input", function (e) {
        state.bullyingContextAnswers[qIdx] = e.target.value;
        scheduleClientDraftSave();
      });
      optionsBox.appendChild(wrap);
    });
    el("btn-next-question").disabled = false;
  }

  el("btn-next-question").textContent = state.currentIndex === total - 1 ? "Selesai & Kirim" : "Berikutnya";
}

async function completeActiveSession() {
  if (clientSessionCompleting) return;
  clientSessionCompleting = true;
  var submitButton = el("btn-next-question");
  var serverConfirmed = false;
  if (submitButton) {
    submitButton.disabled = true;
    submitButton.setAttribute("aria-busy", "true");
    submitButton.textContent = "Menyimpan jawaban…";
  }

  try {
    if (clientDraftSaveTimer) {
      window.clearTimeout(clientDraftSaveTimer);
      clientDraftSaveTimer = null;
    }

    var activeKey = state.meta.activeSessionKey;
    if (!SESSION_CONFIG[activeKey]) {
      throw new Error("Sesi kuesioner tidak dikenali. Muat ulang tautan resmi dari konselor.");
    }
    if (!state.clientId || !state.clientShareToken || !state.clientDeviceId) {
      throw new Error("Identitas atau token akses klien tidak lengkap. Minta konselor menerbitkan ulang tautan sesi.");
    }

    var bootstrap = window.ClinicalHubBootstrap;
    if (bootstrap && typeof bootstrap.flushClientQueueAndWait === "function") {
      var pendingDraftsSynced = await bootstrap.flushClientQueueAndWait({
        clientId: state.clientId,
        clientName: state.meta.clientName,
        sessionKey: activeKey,
        shareToken: state.clientShareToken,
        deviceId: state.clientDeviceId,
        questionnaireCode: state.questionnaireCode,
        submission: currentClientSubmission(),
        timingByInstrument: state.timingByInstrument || {},
        consentLog: state.consentLog || undefined
      });
      // Draft synchronization is best-effort only. The authoritative final
      // snapshot below is sent directly to the Worker and must not be blocked
      // by an earlier draft timeout or local queue failure.
      void pendingDraftsSynced;
    }

    // The final request carries the complete in-memory answer snapshot.
    // Never serialize it behind a best-effort draft request.
    activeKey = state.meta.activeSessionKey;
    if (!SESSION_CONFIG[activeKey]) {
      throw new Error("Sesi aktif berubah saat pengiriman berlangsung. Muat ulang tautan sesi yang benar.");
    }

    var scores = computeScores();
    Object.keys(state.timingByInstrument || {}).forEach(function (instrumentId) {
      var timingEntry = state.timingByInstrument[instrumentId];
      if (timingEntry && timingEntry.startedAt && !timingEntry.finishedAt) timingEntry.finishedAt = Date.now();
    });

    var savedRecord = await pushClientProgressToServer({
      clientId: state.clientId,
      clientShareToken: state.clientShareToken,
      clientDeviceId: state.clientDeviceId,
      questionnaireCode: state.questionnaireCode,
      clientName: state.meta.clientName,
      sessionKey: activeKey,
      completed: true,
      consentLog: state.consentLog,
      timingByInstrument: state.timingByInstrument || {},
      submission: {
        sessionKey: activeKey,
        meta: state.meta,
        answers: state.answers,
        bullyingContextAnswers: state.bullyingContextAnswers,
        scores: scores
      }
    });

    if (!savedRecord) {
      throw new Error(state.lastClientSaveError ||
        "Server belum mengonfirmasi penyimpanan. Periksa koneksi atau minta konselor memeriksa tautan akses.");
    }

    serverConfirmed = true;
    state.noteManuallyEdited = false;
    renderSessionCards();
    updateClientCompletionScreen();
    showView("done");
  } catch (error) {
    var message = error && error.message ? error.message : "Terjadi kesalahan yang tidak diketahui saat mengirim jawaban.";
    console.error("[questionnaire-submit] Gagal menyelesaikan sesi:", error);
    alert("Kuesioner belum berhasil dikirim. " + message + " Jawaban tidak dinyatakan selesai sebelum server mengonfirmasi penyimpanan.");
  } finally {
    if (!serverConfirmed) {
      clientSessionCompleting = false;
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.removeAttribute("aria-busy");
        submitButton.textContent = state.currentIndex === state.queue.length - 1 ? "Selesai & Kirim" : "Berikutnya";
      }
    }
  }
}

function updateClientCompletionScreen() {
  var norm = state.meta.normalizedClientName || normalizeName(state.meta.clientName);
  var completed = norm ? (state.completedByClient[norm] || []) : [];
  var message = el("completion-message");
  var completedSession = SESSION_CONFIG[state.meta.activeSessionKey] ? SESSION_CONFIG[state.meta.activeSessionKey].label : "Sesi";
  if (message) message.textContent = "Jawaban Kuesioner " + completedSession + " Anda telah berhasil dikirim. Terima kasih atas kesediaan dan partisipasi Anda. Silakan tutup halaman ini.";
}

function computeScores() {
  var results = {};
  var validationByInstrument = {};
  var activeSession = state.meta.activeSessionKey || "sesi1";
  var serverSubmission = state.serverRecord && state.serverRecord.submissions && state.serverRecord.submissions[activeSession];
  var answerSource = serverSubmission && serverSubmission.answers ? serverSubmission.answers : (state.answers || {});
  var bullyingContext = serverSubmission && Array.isArray(serverSubmission.bullyingContextAnswers)
    ? serverSubmission.bullyingContextAnswers : state.bullyingContextAnswers;
  state.selectedIds.forEach(function (id) {
    var inst = typeof INSTRUMENTS !== "undefined" ? INSTRUMENTS[id] : null;
    if (!inst || inst.administrationMode === "examiner-only" || typeof inst.score !== "function") return;
    var savedAnswers = Array.isArray(answerSource[id]) ? answerSource[id] : [];
    var scored = window.InstrumentScoring && typeof window.InstrumentScoring.scoreInstrument === "function"
      ? window.InstrumentScoring.scoreInstrument(id, savedAnswers, inst.type === "bullying" ? bullyingContext : undefined)
      : { ok:false, score:null, validation:{ok:false,answeredCount:0,totalItems:inst.items.length,
          missingCount:inst.items.length,invalidCount:0,message:"Validator instrumen belum tersedia."} };
    validationByInstrument[id] = scored.validation || {ok:false,answeredCount:0,totalItems:inst.items.length,
      missingCount:inst.items.length,invalidCount:0,message:"Hasil validasi tidak tersedia."};
    if (scored.ok && scored.score) results[id] = scored.score;
  });
  state.lastInstrumentValidation = validationByInstrument;
  return results;
}

function generateInterventions(scores) {
  var alerts = [];
  var recs = [];
  if (!scores || !Object.keys(scores).length) return { alerts: alerts, recs: recs };

  if (scores["PHQ-9"] && scores["PHQ-9"].item9 >= 1) {
    alerts.push({
      type: "critical",
      title: "TINDAK LANJUT KESELAMATAN (PHQ-9 Item 9 positif)",
      detail: "Lakukan penilaian langsung dan segera mengenai pikiran/niat/rencana, akses sarana, faktor protektif, serta kebutuhan perlindungan. Respons item ini tidak menetapkan tingkat risiko dengan sendirinya; tentukan safety plan atau rujukan berdasarkan asesmen klinis."
    });
  }

  var highPcl = scores["PCL-5"] && scores["PCL-5"].total >= 31;
  // Non-standardized measures (ACES, DERS-16, bullying, and parenting)
  // are descriptive/exploratory only; their local cutoffs must not drive clinical
  // severity labels or automated treatment recommendations.
  var severeDistress =
    (scores["DASS-21"] && scores["DASS-21"].severity === "severe") ||
    (scores["PHQ-9"] && scores["PHQ-9"].severity === "severe") ||
    (scores["GAD-7"] && scores["GAD-7"].severity === "severe");

  var moderateDistress =
    (scores["DASS-21"] && scores["DASS-21"].severity === "moderate") ||
    (scores["PHQ-9"] && scores["PHQ-9"].severity === "moderate") ||
    (scores["GAD-7"] && scores["GAD-7"].severity === "moderate");

  if (highPcl) {
    alerts.push({
      type: "warning",
      title: "TINJAUAN LANJUT PCL-5",
      detail: "Skor mencapai cut-off skrining yang sering digunakan. Lakukan wawancara dan evaluasi diagnostik yang sesuai; skor PCL-5 sendiri tidak menetapkan diagnosis PTSD."
    });
  }

  if (scores["WHODAS-2-12"] && Number.isFinite(scores["WHODAS-2-12"].total) && scores["WHODAS-2-12"].total >= 25) {
    recs.push({
      phase: "Pemulihan Fungsi Sehari-Hari & Partisipasi Peran (WHODAS 2.0)",
      focus: "Mengurangi dampak keluhan terhadap aktivitas harian, pekerjaan/studi, dan relasi sosial.",
      actions: [
        "Identifikasi area aktivitas harian yang paling terhambat dan pecah menjadi target mikro yang realistis.",
        "Evaluasi kebutuhan dukungan lingkungan/keluarga serta pertimbangkan rujukan medis bila hendaya sangat berat."
      ]
    });
  }

  if (scores["DERS-16"]) {
    recs.push({
      phase: "Eksplorasi Regulasi Emosi (DERS-16)",
      focus: "Gunakan skor total dan subskala sebagai petunjuk area yang perlu dieksplorasi; DERS-16 tidak memiliki satu cut-off diagnostik universal.",
      actions: [
        "Tanyakan situasi pemicu, emosi dominan, respons tubuh, dan strategi yang biasa digunakan klien.",
        "Verifikasi dampak kesulitan regulasi emosi terhadap fungsi sehari-hari melalui wawancara.",
        "Pertimbangkan latihan keterampilan regulasi emosi atau toleransi distres secara kolaboratif sesuai kebutuhan dan kesiapan klien."
      ]
    });
  }

  if (scores["LEC-5"] && ((scores["LEC-5"].directCount || 0) + (scores["LEC-5"].witnessCount || 0) > 0)) {
    recs.push({
      phase: "Klarifikasi Paparan Peristiwa Menekan (LEC-5)",
      focus: "Terdapat laporan paparan peristiwa yang perlu diklarifikasi secara sensitif; LEC-5 memetakan paparan dan bukan ukuran diagnosis atau keparahan gejala.",
      actions: [
        "Tanyakan hanya sejauh diperlukan dan dengan persetujuan klien tentang konteks, waktu, dampak saat ini, dan kebutuhan dukungan.",
        "Hindari meminta detail traumatis yang tidak diperlukan; perhatikan stabilitas, keselamatan, dan kendali klien selama wawancara.",
        "Gunakan PCL-5 dan wawancara klinis secara terpisah bila relevan untuk mengevaluasi gejala."
      ]
    });
  }

  if (scores["PCL-5"]) {
    recs.push({
      phase: "Tinjauan Gejala Pascaperistiwa (PCL-5)",
      focus: "Tinjau pola gejala dan dampak fungsional bersama riwayat paparan; skor PCL-5 adalah skrining dan tidak menetapkan PTSD.",
      actions: [
        "Klarifikasi durasi, frekuensi, distress, gangguan fungsi, dan hubungan gejala dengan peristiwa yang dimaksud.",
        "Periksa konteks, diagnosis banding, kondisi komorbid, faktor protektif, dan preferensi klien.",
        "Jika skor mencapai rentang skrining yang sering digunakan, lakukan evaluasi klinis lanjutan; jangan menyimpulkan diagnosis dari skor."
      ]
    });
  }

  if (highPcl || severeDistress) {
    recs.push({
      phase: "Prioritas 1 - Fase Stabilisasi & Regulasi Emosi",
      focus: "Memperkuat kapasitas regulasi emosi dan keamanan afektif klien.",
      actions: [
        "Klarifikasi gejala, kebutuhan, sumber daya, dan faktor protektif melalui wawancara.",
        "Tawarkan keterampilan coping/grounding sebagai pilihan suportif sesuai kebutuhan dan persetujuan klien.",
        "Susun safety plan hanya bila asesmen risiko individual menunjukkan kebutuhan."
      ]
    });
  }

  if (highPcl) {
    recs.push({
      phase: "Evaluasi Klinis Lanjutan terkait Trauma",
      focus: "Menentukan apakah gejala, durasi, dampak fungsi, dan kriteria diagnostik memerlukan pemeriksaan lebih lanjut.",
      actions: [
        "Lengkapi wawancara klinis, riwayat trauma, dampak pada fungsi, faktor protektif, dan diagnosis banding.",
        "Diskusikan pilihan intervensi berbasis bukti hanya setelah kebutuhan, kesiapan, preferensi klien, dan kompetensi klinisi dinilai."
      ]
    });
  }

  if (
    (scores["PHQ-9"] && scores["PHQ-9"].total >= 10) ||
    (scores["GAD-7"] && scores["GAD-7"].total >= 10) ||
    moderateDistress
  ) {
    recs.push({
      phase: "Pertimbangan Evaluasi Gejala Afektif dan Kecemasan",
      focus: "Skor skrining berada pada rentang yang perlu ditindaklanjuti; konfirmasi gejala, durasi, gangguan fungsi, dan konteks sebelum menetapkan rencana.",
      actions: [
        "Lengkapi wawancara klinis dan evaluasi kebutuhan/diagnosis banding.",
        "Pilih intervensi berbasis bukti bersama klien setelah formulasi kasus dan preferensi klien dipertimbangkan."
      ]
    });
  }

  if (scores["ACES"] || scores["BULLYING"] || scores["POLA-ASUH"]) {
    // Exploration is offered as a clinical question, not a risk classification.
    recs.push({
      phase: "Eksplorasi Pola Kelekatan, Pola Asuh & Relasi",
      focus: "Mengaitkan pengalaman masa kecil, pola asuh orang tua/perundungan, dan pola kelekatan dalam relasi saat ini.",
      actions: [
        "Klarifikasi pengalaman relasional dan konteks perkembangan melalui wawancara; jangan menyimpulkan pola atau risiko dari skor eksploratif saja.",
        "Eksplorasi batas relasional, dukungan sosial, dan kebutuhan klien sesuai hasil wawancara."
      ]
    });
  }

  if (scores["WHO-5"] && scores["WHO-5"].total < 50 && recs.length === 0) {
    recs.push({
      phase: "Penguatan Kesejahteraan Psikologis (Well-being)",
      focus: "Skor kesejahteraan berada di bawah ambang skrining WHO-5 (<50%); bukan diagnosis.",
      actions: ["Psikoedukasi rutinitas pemulihan, kualitas tidur, dan pemantauan kondisi harian."]
    });
  }

  if (!recs.length) {
    recs.push({
      phase: "Tinjauan Klinis & Konseling Suportif",
      focus: "Tidak ada pemicu rekomendasi otomatis dari skor yang tersedia; integrasikan hasil dengan wawancara, observasi, fungsi harian, dan preferensi klien.",
      actions: ["Klarifikasi tujuan sesi dan penguatan strategi koping adaptif."]
    });
  }

  return { alerts: alerts, recs: recs };
}

function generateAPAClinicalNote(scores, alerts, recs) {
  var m = state.meta;
  var cfg = SESSION_CONFIG[m.activeSessionKey];
  var dateStr = new Date().toLocaleDateString("id-ID", { day: "2-digit", month: "long", year: "numeric" });
  var clientName = m.clientName || "[Nama Klien]";
  var demoParts = [];
  if (m.ageGender) demoParts.push(m.ageGender);
  if (m.eduJob) demoParts.push(m.eduJob);
  if (m.identity && m.identity.address) demoParts.push("Alamat: " + m.identity.address);
  var demoText = demoParts.length ? " (" + demoParts.join(", ") + ")" : "";

  var lines = [];
  lines.push("1. IDENTITAS & PROSEDUR ASESMEN");
  lines.push(
    "Pada " + dateStr + ", klien " + clientName + demoText + " (ID: " + state.clientId + ") menyelesaikan " +
    (cfg ? cfg.label + " (" + cfg.title + ")" : "sesi asesmen") +
    " dengan persetujuan sadar (informed consent). Instrumen yang diadministrasikan: " +
    state.selectedIds.join(", ") + "."
  );
  lines.push("");

  lines.push("2. SINTESIS TEMUAN PSIKOMETRIS (DATA OBJEKTIF)");
  Object.keys(scores).forEach(function (id) {
    var sc = scores[id];
    var inst = INSTRUMENTS[id];
    lines.push("- " + (inst ? inst.shortName : id) + ": " + sc.display + " -> Interpretasi: " + sc.level + ".");
  });
  Object.keys(state.lastInstrumentValidation || {}).filter(function(id) {
    return !state.lastInstrumentValidation[id].ok;
  }).forEach(function(id) {
    var validation = state.lastInstrumentValidation[id];
    lines.push("- " + id + ": skor tidak dihitung (" + (validation.answeredCount || 0) + "/" +
      (validation.totalItems || 0) + " butir lengkap; " + (validation.missingCount || 0) +
      " kosong; " + (validation.invalidCount || 0) + " tidak valid).");
  });
  lines.push("");

  var validityRes = state.lastComputed && state.lastComputed.validity;
  if (!validityRes && window.ResponseValidityModule) {
    validityRes = window.ResponseValidityModule.assessValidity({ answersByInstrument: state.answers, timingByInstrument: state.timingByInstrument, instrumentsMap: INSTRUMENTS, scores: scores });
  }
  if (validityRes && window.ResponseValidityModule) {
    lines.push(window.ResponseValidityModule.buildValidityApaText(validityRes));
    lines.push("");
  }

  if (window.ClinicalApaExtension) {
    var rev = window.ClinicalApaExtension.readReviewFromUI();
    state.clinicalReview = rev;
    lines.push(window.ClinicalApaExtension.buildApaExtensionText(rev, alerts));
    lines.push("");
  }

  if (window.LgbtqAffirmativeModule && state.lgbtqAffirmative && state.lgbtqAffirmative.enabled && state.lgbtqAffirmative.consentConfirmed) {
    var affirmativeSummary = window.LgbtqAffirmativeModule.buildLgbtqApaSummaryText(state.lgbtqAffirmative);
    if (affirmativeSummary) { lines.push(affirmativeSummary); lines.push(""); }
  }

  lines.push("3. EVALUASI RISIKO & KESELAMATAN (SAFETY SCREENING)");
  if (alerts.length > 0) {
    alerts.forEach(function (a) {
      lines.push("- [PERHATIAN] " + a.title + ": " + a.detail);
    });
  } else {
    lines.push("- Tidak terdeteksi indikator risiko krisis akut pada butir skrining yang diisi; tetap lakukan pemantauan klinis berkala.");
  }
  lines.push("");

  lines.push("4. IMPRESI KLINIS & RENCANA TINDAK LANJUT");
  lines.push(
    "Catatan: Hasil ini merupakan data laporan diri/skrining, bukan diagnosis. Integrasikan dengan wawancara, observasi, riwayat, fungsi sehari-hari, konteks budaya/bahasa, dan sumber informasi relevan. Verifikasi manual, versi, izin penggunaan, serta validitas instrumen untuk populasi klien."
  );
  recs.forEach(function (r) {
    lines.push("- " + r.phase + ": " + r.focus);
  });
  lines.push("");

  lines.push("5. OBSERVASI PERILAKU & CATATAN TAMBAHAN PEMERIKSA (ISI/EDIT DI SINI)");
  lines.push("- Penampilan, afek, kontak mata, & kooperativitas: [Tambahkan observasi sesi]");
  lines.push("- Dinamika wawancara & kesepakatan sesi berikutnya: [Tambahkan catatan tindak lanjut]");

  return lines.join("\n");
}

function severityBadgeClass(sev) {
  if (sev === "descriptive") return "bg-slate-100 text-slate-700 border-slate-200";
  if (sev === "screen-positive") return "bg-amber-100 text-amber-800 border-amber-200";
  if (sev === "severe") return "bg-red-100 text-red-800 border-red-200";
  if (sev === "moderate") return "bg-amber-100 text-amber-800 border-amber-200";
  if (sev === "mild") return "bg-cornflower-light text-cornflower-deep border-cornflower-soft";
  return "bg-emerald-50 text-emerald-700 border-emerald-200";
}

function renderClinicianReport() {
  updateShareLinkUI();
  var scores = computeScores();
  var gen = generateInterventions(scores);
  var validityRes = window.ResponseValidityModule
    ? window.ResponseValidityModule.assessValidity({
        answersByInstrument: state.answers,
        timingByInstrument: state.timingByInstrument,
        instrumentsMap: INSTRUMENTS,
        scores: scores
      })
    : null;
  var validityBox = el("response-validity-box");
  if (validityBox && window.ResponseValidityModule) {
    validityBox.innerHTML = window.ResponseValidityModule.renderValiditySummaryHtml(validityRes);
  }
  state.lastComputed = {
    scores: scores,
    alerts: gen.alerts,
    recs: gen.recs,
    validity: validityRes,
    instrumentValidation: state.lastInstrumentValidation || {},
    timestamp: new Date().toLocaleString("id-ID")
  };

  var clientLabel = state.meta.clientName || "Belum Ada Klien Terdaftar";
  var sessLabel = SESSION_CONFIG[state.meta.activeSessionKey] ? SESSION_CONFIG[state.meta.activeSessionKey].label : "-";
  var doneList = state.meta.normalizedClientName ? (state.completedByClient[state.meta.normalizedClientName] || []) : [];

  var identity = state.meta.identity || {};
  var identitySummary = identity.birthDate
    ? " • Usia: " + (identity.age || "-") + " • Jenis kelamin: " + (identity.gender || "-") +
      " • Pendidikan: " + (identity.education || "-") + " • Pekerjaan: " + (identity.occupation || "-") +
      " • Alamat: " + (identity.address || "-")
    : "";
  el("clinician-client-status").textContent =
    "ID: " + state.clientId + " - Klien: " + clientLabel + identitySummary + " - Sesi Aktif: " + sessLabel + " - Selesai: " + (doneList.length ? doneList.join(", ").toUpperCase() : "Belum ada");
  el("report-client-title").textContent = clientLabel;
  el("report-meta").textContent = "ID Klien: " + state.clientId + " - Sesi: " + sessLabel + " - Waktu: " + state.lastComputed.timestamp;
  var alertBox = el("clinical-alerts");
  alertBox.innerHTML = "";
  gen.alerts.forEach(function (a) {
    var isCrit = a.type === "critical";
    var div = document.createElement("div");
    div.className = "p-4 rounded-2xl border " + (isCrit ? "bg-red-50/90 border-red-300 text-red-900" : "bg-amber-50/90 border-amber-300 text-amber-900");
    div.innerHTML = '<div class="font-bold text-sm">' + escapeHtml(a.title) + '</div><p class="text-xs mt-1">' + escapeHtml(a.detail) + "</p>";
    alertBox.appendChild(div);
  });

  var grid = el("score-cards-grid");
  grid.innerHTML = "";
  grid.className = "score-results-host";
  var incompleteInstrumentIds = Object.keys(state.lastInstrumentValidation || {}).filter(function(id) {
    return !state.lastInstrumentValidation[id].ok;
  });
  var scoreIds = Object.keys(scores);
  if (!scoreIds.length && !incompleteInstrumentIds.length) {
    var emptyScore = document.createElement("p");
    emptyScore.className = "score-empty-state";
    emptyScore.textContent = "Belum ada hasil asesmen yang tersedia untuk sesi aktif.";
    grid.appendChild(emptyScore);
  } else if (scoreIds.length) {
    var table = document.createElement("table");
    table.className = "skor-table";
    table.setAttribute("aria-label", "Ringkasan skor dan hasil instrumen");
    var thead = document.createElement("thead");
    var headerRow = document.createElement("tr");
    ["Instrumen", "Sesi", "Skor", "Interpretasi"].forEach(function(label) {
      var th = document.createElement("th");
      th.scope = "col";
      th.textContent = label;
      headerRow.appendChild(th);
    });
    thead.appendChild(headerRow);
    table.appendChild(thead);
    var tbody = document.createElement("tbody");
    var activeSession = SESSION_CONFIG[state.meta.activeSessionKey] || {};
    var sessionLabel = activeSession.label || String(state.meta.activeSessionKey || "Sesi");
    scoreIds.forEach(function(id) {
      var sc = scores[id] || {};
      var inst = INSTRUMENTS[id] || {};
      var row = document.createElement("tr");
      var instrumentCell = document.createElement("td");
      instrumentCell.setAttribute("data-label", "Instrumen");
      var instrumentName = document.createElement("strong");
      instrumentName.className = "score-instrument-name";
      instrumentName.textContent = inst.shortName || id;
      instrumentCell.appendChild(instrumentName);
      if (inst.title && inst.title !== (inst.shortName || id)) {
        var instrumentTitle = document.createElement("span");
        instrumentTitle.className = "score-instrument-title";
        instrumentTitle.textContent = inst.title;
        instrumentCell.appendChild(instrumentTitle);
      }
      row.appendChild(instrumentCell);

      var sessionCell = document.createElement("td");
      sessionCell.setAttribute("data-label", "Sesi");
      sessionCell.textContent = sessionLabel;
      row.appendChild(sessionCell);

      var scoreCell = document.createElement("td");
      scoreCell.setAttribute("data-label", "Skor");
      var display = String(sc.display || "Skor tersedia").trim();
      var scoreLines = [];
      var groupedScore = display.match(/^([^()]*)\(([^()]*)\)(.*)$/);
      if (groupedScore && /:\s*/.test(groupedScore[2])) {
        var totalText = groupedScore[1].trim();
        if (totalText) scoreLines.push({text:totalText,primary:true});
        groupedScore[2].split(/[;|]/).forEach(function(part) {
          if (part.trim()) scoreLines.push({text:part.trim(),primary:false});
        });
        groupedScore[3].split(/[;|]/).forEach(function(part) {
          if (part.trim()) scoreLines.push({text:part.trim(),primary:false});
        });
      } else {
        display.split(/[;|]/).map(function(part) { return part.trim(); }).filter(Boolean)
          .forEach(function(part,index) { scoreLines.push({text:part,primary:index===0}); });
      }
      if (!scoreLines.length) scoreLines.push({text:display,primary:true});
      scoreLines.forEach(function(line) {
        var span = document.createElement(line.primary ? "strong" : "span");
        span.className = line.primary ? "score-total" : "subskala";
        span.textContent = line.text;
        scoreCell.appendChild(span);
      });
      row.appendChild(scoreCell);

      var interpretationCell = document.createElement("td");
      interpretationCell.setAttribute("data-label", "Interpretasi");
      if (sc.level) {
        var level = document.createElement("strong");
        level.className = "score-level";
        level.textContent = sc.level;
        interpretationCell.appendChild(level);
      }
      if (sc.interpretationNote) {
        var note = document.createElement("span");
        note.className = "score-interpretation-note";
        note.textContent = sc.interpretationNote;
        interpretationCell.appendChild(note);
      }
      if (!sc.level && !sc.interpretationNote) interpretationCell.textContent = "Perlu ditinjau bersama data asesmen lainnya.";
      row.appendChild(interpretationCell);
      tbody.appendChild(row);
    });
    table.appendChild(tbody);
    grid.appendChild(table);
  }

  if (state.meta.activeSessionKey === "sesi16" && window.Session16CounselorGuide) {
    var guideHost = document.createElement("div");
    guideHost.innerHTML = window.Session16CounselorGuide.render(scores, escapeHtml);
    if (guideHost.firstElementChild) grid.appendChild(guideHost.firstElementChild);
  }

  incompleteInstrumentIds.forEach(function(id) {
    var validation = state.lastInstrumentValidation[id] || {};
    var inst = INSTRUMENTS[id] || {};
    var card = document.createElement("div");
    card.className = "glass-card rounded-2xl border border-amber-200 bg-amber-50/60 p-4 space-y-2";
    var badge = document.createElement("span");
    badge.className = "inline-flex rounded-full border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-bold text-amber-900";
    badge.textContent = "Belum dapat dihitung";
    var title = document.createElement("h4");
    title.className = "text-sm font-bold text-slate-900";
    title.textContent = inst.shortName || id;
    var detail = document.createElement("p");
    detail.className = "text-xs leading-relaxed text-slate-700";
    detail.textContent = (validation.answeredCount || 0) + "/" + (validation.totalItems || inst.items.length || 0) +
      " butir lengkap. " + (validation.missingCount || 0) + " belum dijawab; " +
      (validation.invalidCount || 0) + " tidak valid. Skor dan interpretasi tidak ditampilkan sampai seluruh butir wajib valid.";
    card.append(badge,title,detail);
    grid.appendChild(card);
  });

  if (state.meta.activeSessionKey === "sesi25") {
    var examinerOnlyInstrument = INSTRUMENTS["TAT-ADMIN-20"];
    if (examinerOnlyInstrument && examinerOnlyInstrument.administrationMode === "examiner-only") {
      var tatCard = document.createElement("div");
      tatCard.className = "glass-card rounded-2xl border border-slate-200 bg-white p-4 space-y-2";
      var tatBadge = document.createElement("span");
      tatBadge.className = "inline-flex rounded-full border border-slate-300 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700";
      tatBadge.textContent = "Administrasi pemeriksa";
      var tatTitle = document.createElement("h4");
      tatTitle.className = "text-sm font-bold text-slate-900";
      tatTitle.textContent = examinerOnlyInstrument.shortName || "TAT";
      var tatDetail = document.createElement("p");
      tatDetail.className = "text-xs leading-relaxed text-slate-700";
      tatDetail.textContent = "TAT tidak diisi melalui tautan klien dan tidak masuk validasi kelengkapan kuesioner. Catatan 20 slot, narasi, serta observasi dikelola pada panel Administrasi & Pencatatan TAT oleh pemeriksa.";
      tatCard.append(tatBadge,tatTitle,tatDetail);
      grid.appendChild(tatCard);
    }
  }

  var recBox = el("intervention-recommendations");
  recBox.innerHTML = "";
  if (!gen.recs.length) {
    var emptyRecommendation = document.createElement("p");
    emptyRecommendation.className = "rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600";
    emptyRecommendation.textContent = "Rekomendasi belum dapat disusun karena belum ada hasil skoring lengkap pada sesi aktif. Pilih klien dan sesi dari menu Hasil Asesmen terlebih dahulu.";
    recBox.appendChild(emptyRecommendation);
  }
  gen.recs.forEach(function (r) {
    var item = document.createElement("div");
    item.className = "glass-card p-4 rounded-xl space-y-1.5";
    item.innerHTML =
      '<div class="text-sm font-bold text-cornflower-deep">' + escapeHtml(r.phase) + "</div>" +
      '<p class="text-xs text-slate-700">' + escapeHtml(r.focus) + "</p>" +
      '<ul class="list-disc list-inside text-xs text-slate-700 space-y-1 pt-1">' +
        r.actions.map(function (act) { return "<li>" + escapeHtml(act) + "</li>"; }).join("") +
      "</ul>";
    recBox.appendChild(item);
  });
  refreshAiProviderStatus();
  ensureAutomaticAiDraft();

}


var aiClinicalDraft = null;
var clinicalReportEditRevision = 0;
var aiAutoDraftInFlightKeys = new Set();
var clinicalFinalizeContext = null;
async function refreshAiProviderStatus() {
  if (!state.counselorToken) return;
  try {
    var response = await fetch("/api/ai-clinical-assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + state.counselorToken },
      body: JSON.stringify({ action: "status" })
    });
    var data = await response.json().catch(function () { return {}; });
    if (!response.ok || !data.ok) throw new Error(data.message || "Status AI tidak dapat diperiksa.");
    var statusNode = el("ai-provider-readiness");
    if (statusNode) {
      statusNode.textContent = data.message || "Status provider AI berhasil diperiksa.";
      statusNode.classList.toggle("text-red-700", !data.available);
      statusNode.classList.toggle("text-emerald-700", Boolean(data.available));
    }
  } catch (error) {
    var statusNode = el("ai-provider-readiness");
    if (statusNode) {
      statusNode.textContent = error.message || "Status layanan AI tidak dapat diperiksa.";
      statusNode.classList.add("text-red-700");
    }
  }
}

function setAiClinicalStatus(message, isError) {
  var node = el("ai-clinical-status");
  if (!node) return;
  node.textContent = message;
  node.classList.toggle("text-red-600", Boolean(isError));
  node.classList.toggle("text-slate-500", !isError);
}
function getActiveAiDraftBackup() {
  if (!window.AssessmentDraftBackup || !state.clientId) return null;
  return window.AssessmentDraftBackup.read(state.clientId, state.meta.activeSessionKey || "sesi1");
}
function renderAiClinicalDraft(draft, skipStatusRefresh) {
  var backup = getActiveAiDraftBackup();
  if ((!draft || !draft.content) && backup && backup.currentDraft) {
    draft = Object.assign({}, backup.currentDraft, { restoredFromSessionBackup: true });
  }
  aiClinicalDraft = draft || null;
  if (!skipStatusRefresh) refreshClinicalReportStatus();
  var box = el("ai-clinical-result");
  if (!box) return;
  if (!draft || !draft.content) { box.classList.add("hidden"); return; }
  if (window.AssessmentDraftBackup && state.clientId) {
    window.AssessmentDraftBackup.save(state.clientId, state.meta.activeSessionKey || "sesi1", draft);
  }
  box.classList.remove("hidden");
  var sectionHost = el("clinical-report-editor") || el("ai-clinical-sections");
  if (sectionHost) {
    var sectionTitles = [
      "Ringkasan Skor & Hasil Instrumen",
      "Rekomendasi Arah Intervensi Klinis",
      "Hasil Asesmen Psikologis",
      "Evaluasi Validitas Protokol & Kualitas Respons",
      "Validitas Silang (Triangulasi Data)",
      "Formulasi Kasus (Case Conceptualization)",
      "Rumusan Masalah Klinis & Rencana Tindak Lanjut"
    ];
    var normalized = String(draft.content || "")
      .replace(/\\r/g, "")
      .replace(/\\n/g, "\n")
      .replace(/\/n/g, "\n");
    var aliases = [
      "(?:RINGKASAN SKOR\s*(?:&|DAN)\s*HASIL INSTRUMEN|HASIL SKORING)",
      "REKOMENDASI ARAH INTERVENSI KLINIS",
      "(?:HASIL ASESMEN PSIKOLOGIS|INTERPRETASI SKOR TERHADAP NORMA\s*(?:&|DAN)\s*BATASAN KLINIS)",
      "EVALUASI VALIDITAS PROTOKOL\s*(?:&|DAN)\s*KUALITAS RESPONS",
      "VALIDITAS SILANG\s*\(TRIANGULASI DATA\)",
      "FORMULASI KASUS\s*\(CASE CONCEPTUALIZATION\)",
      "RUMUSAN MASALAH KLINIS\s*(?:&|DAN)\s*RENCANA TINDAK LANJUT"
    ];
    var combined = new RegExp("(?:^|\\n)\s*(?:#{1,4}\s*)?(?:\\*\\*)?(?:[1-7][.)\s:-]+)?(" + aliases.join("|") + ")(?:\\*\\*)?\s*[:：-]?\s*", "ig");
    var matches = [], match;
    while ((match = combined.exec(normalized)) !== null) matches.push({ index: match.index, end: combined.lastIndex, title: match[1] });
    var contents = sectionTitles.map(function() { return ""; });
    matches.forEach(function(current, index) {
      var sectionIndex = aliases.findIndex(function(alias) {
        return new RegExp("^(?:" + alias + ")$", "i").test(current.title);
      });
      if (sectionIndex < 0) return;
      var next = matches[index + 1];
      contents[sectionIndex] = normalized.slice(current.end, next ? next.index : normalized.length).trim();
    });
    if (!matches.length) contents[0] = normalized.trim();
    var sectionKeys = ["scoringResult","recommendationDirection","normAndCutoffInterpretation","protocolValidityEvaluation","crossValidationTriangulation","caseConceptualization","clinicalIssuesAndFollowUp"];
    sectionHost.innerHTML = "";
    sectionTitles.forEach(function(title, index) {
      var card = document.createElement("section");
      card.className = "rounded-2xl border border-slate-200 bg-white p-4 space-y-2";
      var heading = document.createElement("h4");
      heading.className = "text-sm font-bold text-slate-900";
      heading.textContent = (index + 1) + ". " + title;
      var editor = document.createElement("textarea");
      editor.className = "clinical-report-section-editor w-full min-h-32 rounded-xl border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-700 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100";
      editor.dataset.sectionKey = sectionKeys[index];
      editor.setAttribute("aria-label", "Edit " + title);
      editor.maxLength = 12000;
      editor.value = draft.sections && typeof draft.sections[sectionKeys[index]] === "string" ? draft.sections[sectionKeys[index]].replace(/\\r/g, "").replace(/\\n/g, "\n").replace(/\/n/g, "\n") : contents[index] || "";
      if (index === 1 && !String(editor.value || "").trim()) {
        editor.value = "Arah intervensi belum dapat ditetapkan dari skor saja. Tinjau keluhan utama, fungsi sehari-hari, konteks, preferensi dan tujuan klien, faktor protektif, kebutuhan keselamatan, serta kompetensi pemeriksa. Susun opsi secara kolaboratif dan dokumentasikan alasan klinis; bagian ini bukan diagnosis atau keputusan terapi otomatis.";
      }
      card.appendChild(heading);
      card.appendChild(editor);
      sectionHost.appendChild(card);
    });
    var statusBadge = el("clinical-report-status-badge");
    var locked = Boolean(statusBadge && statusBadge.dataset.status === "final");
    sectionHost.querySelectorAll(".clinical-report-section-editor").forEach(function(editor) { editor.readOnly = locked; });
  }
  el("ai-provider-label").textContent = (draft.model === "none" ? "Metode: " : "Model: ") + (draft.provider || "AI") + " • " + (draft.createdAt ? new Date(draft.createdAt).toLocaleString("id-ID") : "waktu tidak tersedia");
  el("ai-clinical-review").textContent = "STATUS DRAF: belum ditinjau/disetujui. Periksa seluruh fakta, sumber bukti, keselamatan, kesesuaian budaya, preferensi klien, kompetensi, dan batasan instrumen. Jangan gunakan rekomendasi ini sebagai diagnosis atau keputusan otomatis.";
}
async function requestAiClinicalDraft(loadOnly) {
  if (!state.counselorToken) { setAiClinicalStatus("Login konselor diperlukan.", true); return null; }
  if (!state.lastComputed) renderClinicianReport();
  var requestContext = captureClinicalReportContext();
  if (!isClinicalReportContextCurrent(requestContext)) return null;
  setAiClinicalStatus(loadOnly ? "Memuat draf tersimpan..." : "Menyusun draf analisis. Proses dapat memerlukan waktu...", false);
  try {
    var requestSessionKey = requestContext.sessionKey;
    var response = await fetch("/api/ai-clinical-assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + requestContext.token },
      body: JSON.stringify({
        action: loadOnly ? "load" : "generate",
        clientId: requestContext.clientId,
        sessionKey: requestSessionKey,
        instrumentContext: (function () {
          var sessionKey = requestSessionKey;
          var submission = state.serverRecord && state.serverRecord.submissions && state.serverRecord.submissions[sessionKey];
          var answers = (submission && submission.answers) || state.answers || {};
          var ids = (SESSION_CONFIG[sessionKey] && SESSION_CONFIG[sessionKey].instruments) || [];
          return ids.map(function(id) {
            var inst = INSTRUMENTS[id], values = answers[id];
            if (!inst || !Array.isArray(values)) return null;
            return {id:id,title:inst.title||id,items:inst.items.map(function(item,index) {
              var question=typeof item==="string"?item:(item.text||item.question||("Butir "+(index+1)));
              var value=values[index];
              var option=(inst.scale||[]).find(function(entry){return entry.value===value;});
              return {question:question,response:option?option.label:value};
            })};
          }).filter(Boolean);
        })()
      })
    });
    var data = await response.json().catch(function () { return {}; });
    if (!isClinicalReportContextCurrent(requestContext)) return null;
    if (!response.ok || !data.ok) throw new Error(data.message || "Layanan AI tidak tersedia.");
    if (data.draft) {
      renderAiClinicalDraft(data.draft);
      setAiClinicalStatus(loadOnly ? "Draf tersimpan berhasil dimuat." : "Draf berhasil dibuat dan disimpan. Belum disetujui.", false);
    } else {
      renderAiClinicalDraft(null);
      setAiClinicalStatus("Belum ada draf tersimpan untuk klien ini.", false);
    }
    return data.draft || null;
  } catch (error) {
    if (!isClinicalReportContextCurrent(requestContext)) return null;
    // Keep the last available draft visible when the network/server response fails.
    renderAiClinicalDraft(null);
    setAiClinicalStatus(error.message || "Gagal memproses permintaan AI. Draf sesi terakhir dipulihkan bila tersedia.", true);
    return null;
  }
}

async function generateAndSaveDeterministicClinicalDraft(sessionKey) {
  var requestContext = captureClinicalReportContext(sessionKey);
  if (!isClinicalReportContextCurrent(requestContext)) return null;
  var completed = state.serverRecord && Array.isArray(state.serverRecord.completedSessions)
    ? state.serverRecord.completedSessions : [];
  if (!completed.includes(requestContext.sessionKey)) {
    setAiClinicalStatus("Sesi belum selesai dan tersimpan di server.", true);
    return null;
  }
  setAiClinicalStatus("Server memverifikasi jawaban tersimpan dan menyusun enam bagian analisis tanpa AI eksternal...", false);
  try {
    var response = await fetch("/api/ai-clinical-assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + requestContext.token },
      body: JSON.stringify({
        action: "save-deterministic-draft",
        clientId: requestContext.clientId,
        sessionKey: requestContext.sessionKey
      })
    });
    var data = await response.json().catch(function () { return {}; });
    if (!isClinicalReportContextCurrent(requestContext)) return null;
    if (!response.ok || !data.ok || !data.draft) {
      throw new Error(data.message || "Server belum dapat membuat draf deterministik.");
    }
    renderAiClinicalDraft(data.draft);
    setAiClinicalStatus(data.refreshed
      ? "Ringkasan disinkronkan dengan hasil asesmen terbaru. Catatan yang diedit konselor dipertahankan."
      : "Enam bagian analisis dihitung di Worker dari jawaban tersimpan. Tidak ada AI/API eksternal yang dipanggil. Wajib ditinjau konselor.", false);
    return data.draft;
  } catch (error) {
    if (!isClinicalReportContextCurrent(requestContext)) return null;
    // Restore the session-scoped snapshot; never clear a previously rendered draft on failure.
    renderAiClinicalDraft(null);
    setAiClinicalStatus(error.message || "Analisis deterministik tidak dapat dibuat. Draf sesi terakhir dipulihkan bila tersedia.", true);
    return null;
  }
}

async function ensureAutomaticAiDraft() {
  if (!state.counselorToken || !state.clientId) return;
  var requestContext = captureClinicalReportContext();
  var completed = state.serverRecord && Array.isArray(state.serverRecord.completedSessions)
    ? state.serverRecord.completedSessions : [];
  if (!completed.includes(requestContext.sessionKey) || !SESSION_CONFIG[requestContext.sessionKey]) return;
  var runKey = requestContext.clientId + ":" + requestContext.sessionKey;
  if (aiAutoDraftInFlightKeys.has(runKey)) return;
  aiAutoDraftInFlightKeys.add(runKey);
  try {
    // Always refresh from the latest server-stored assessment answers.
    // The Worker preserves counselor-edited sections while recalculating derived sections.
    await generateAndSaveDeterministicClinicalDraft(requestContext.sessionKey);
  } catch (error) {
    if (isClinicalReportContextCurrent(requestContext)) {
      setAiClinicalStatus(error.message || "Analisis lokal tidak dapat dibuat.", true);
    }
  } finally {
    aiAutoDraftInFlightKeys.delete(runKey);
  }
}

function createCounselorSummaryText() {
  if (!state.lastComputed) renderClinicianReport();
  var snapshot = state.lastComputed || { scores: {}, alerts: [] };
  var lines = [
    "Ringkasan Asesmen - Klien: " + (state.meta.clientName || "-"),
    "ID Klien: " + state.clientId,
    "Konselor: " + (state.counselorProfile.name || state.meta.examiner || "-")
  ];
  Object.keys(snapshot.scores || {}).forEach(function (id) {
    var score = snapshot.scores[id];
    lines.push(id + ": " + score.display + " (" + score.level + ")");
  });
  (snapshot.alerts || []).forEach(function (item) {
    lines.push("Perhatian: " + item.title + " - " + item.detail);
  });
  if (window.LgbtqAffirmativeModule && state.lgbtqAffirmative && state.lgbtqAffirmative.enabled) {
    lines.push(window.LgbtqAffirmativeModule.buildLgbtqApaSummaryText(state.lgbtqAffirmative));
  }
  return lines.join("\n");
}

function buildPrintableDocument() {
  if (!state.lastComputed) renderClinicianReport();
  var scores = state.lastComputed.scores;
  var recs = state.lastComputed.recs;
  var alerts = state.lastComputed.alerts || [];
  var m = state.meta;

  var scoreRows = Object.keys(scores).map(function (id) {
    var sc = scores[id];
    return "<tr><td><strong>" + escapeHtml(id) + "</strong></td><td>" + escapeHtml(INSTRUMENTS[id].title) + "</td><td><strong>" + escapeHtml(sc.display) + "</strong></td><td>" + escapeHtml(sc.level) + "</td></tr>";
  }).join("");
  var alertRows = alerts.map(function (item) {
    return "<p><strong>" + escapeHtml(item.title) + ":</strong> " + escapeHtml(item.detail) + "</p>";
  }).join("");
  var rev = window.ClinicalApaExtension ? window.ClinicalApaExtension.readReviewFromUI() : state.clinicalReview;
  state.clinicalReview = rev;
  var extHtml = window.ClinicalApaExtension ? window.ClinicalApaExtension.buildPrintExtensionHtml(rev) : "";
  var recommendationRows = recs.map(function (r) {
    return "<p><strong>" + escapeHtml(r.phase) + ":</strong> " + escapeHtml(r.focus) + "</p>";
  }).join("");
  var clinicalDoc = state.clinicalDocumentation || {};
  var clinicalLabels = {
    referral: "Tujuan / pertanyaan rujukan", background: "Latar belakang relevan", interview: "Ringkasan wawancara",
    observation: "Observasi langsung / status mental", informants: "Sumber informasi / multi-informan",
    functioning: "Fungsi sehari-hari & konteks", riskAssessment: "Temuan asesmen risiko & faktor protektif",
    safetyPlan: "Rencana keselamatan / respons krisis", referralPlan: "Rujukan dan tindak lanjut",
    protectiveFactors: "Kekuatan dan faktor pelindung", formulation: "Formulasi / hipotesis klinis sementara",
    limitations: "Keterbatasan asesmen",
    s25InterviewReadiness: "Sesi 25 — Kesiapan, persetujuan, dan batas wawancara",
    s25InterviewNarrative: "Sesi 25 — Ringkasan narasi klien",
    s25InterviewTimeline: "Sesi 25 — Kronologi umum dan konteks",
    s25InterviewImpact: "Sesi 25 — Dampak saat ini dan fungsi",
    s25InterviewTriggers: "Sesi 25 — Pemicu, respons, dan kebutuhan",
    s25InterviewCoping: "Sesi 25 — Koping, dukungan, dan sumber daya",
    s25ThemeCandidates: "Sesi 25 — Tema/kategori sementara",
    s25ThemeEvidence: "Sesi 25 — Bukti tekstual dan sumber",
    s25ThemeCounterevidence: "Sesi 25 — Data alternatif dan ketidakpastian",
    s25ThemeClientCheck: "Sesi 25 — Konfirmasi/koreksi klien",
    s25ThemeFormulation: "Sesi 25 — Sintesis sementara lintas sumber",
    s25ThemeNextSteps: "Sesi 25 — Kebutuhan dukungan dan langkah berikutnya",
    clientAge: "Usia klien", guardianName: "Nama orang tua / wali",
    guardianRelationship: "Hubungan orang tua / wali", consentStatus: "Persetujuan klien",
    guardianConsent: "Persetujuan orang tua / wali", childAssent: "Assent anak / remaja",
    consentNotes: "Catatan proses persetujuan", aiCloudflareConsent: "Persetujuan pemrosesan AI klinis Qwen / Cloudflare Workers AI", aiCloudflareConsentNotes: "Catatan persetujuan Qwen / Cloudflare Workers AI"
  };
  var clinicalRows = Object.keys(clinicalLabels).map(function (key) {
    var value = String(clinicalDoc[key] || "").trim();
    return value ? "<p><strong>" + escapeHtml(clinicalLabels[key]) + ":</strong><br>" + escapeHtml(value).replace(/\n/g, "<br>") + "</p>" : "";
  }).join("");
  var riskStatusLabel = ({ belum: "Belum diperiksa / belum diketahui", "tidak-teridentifikasi": "Tidak teridentifikasi pada pemeriksaan saat ini", "perlu-pendalaman": "Perlu pendalaman lebih lanjut", "ada-kekhawatiran": "Ada kekhawatiran keselamatan", "rujukan-darurat": "Perlu tindakan segera / rujukan darurat" })[clinicalDoc.riskStatus] || "Belum diperiksa / belum diketahui";
  var consentRow = m.consent && m.consent.accepted ? "<p><strong>Persetujuan digital:</strong> Disetujui pada " + escapeHtml(new Date(m.consent.acceptedAt).toLocaleString("id-ID")) + " (versi " + escapeHtml(m.consent.version) + ").</p>" : "<p><strong>Persetujuan digital:</strong> Tidak tercatat pada data sesi ini.</p>";

  var affirmativeClinicalText = window.LgbtqAffirmativeModule && state.lgbtqAffirmative && state.lgbtqAffirmative.enabled
    ? window.LgbtqAffirmativeModule.buildLgbtqApaSummaryText(state.lgbtqAffirmative) : "";
  var affirmativeClinicalHtml = affirmativeClinicalText
    ? '<div style="margin-top:10px;border:1px solid #A5B4FC;padding:8px;"><strong>Konteks Konseling Afirmatif (rahasia; laporan diri)</strong><p style="white-space:pre-wrap;">' + escapeHtml(affirmativeClinicalText) + '</p><p><em>Gunakan secara kontekstual untuk Case Conceptualization, SOAP, dan pertimbangan Safety Plan setelah verifikasi langsung. Informasi ini tidak otomatis menetapkan diagnosis atau risiko.</em></p></div>' : "";

  var aiDraftHtml = aiClinicalDraft && aiClinicalDraft.content
    ? '<div style="margin-top:10px;border:1px solid #CBD5E1;padding:8px;"><strong>' + (aiClinicalDraft.model === "none" ? "ANALISIS KLINIS BERBASIS ATURAN" : "ANALISIS KLINIS — BELUM DISETUJUI KONSELOR") + '</strong><p style="white-space:pre-wrap;">' + escapeHtml(aiClinicalDraft.content) + '</p><p><em>Metode/provider: ' + escapeHtml(aiClinicalDraft.provider || "Tidak diketahui") + '. Wajib ditinjau konselor; bukan diagnosis atau keputusan klinis.</em></p></div>'
    : "";

  el("print-report-container").innerHTML =
    '<div><div style="font-size:12pt;font-weight:800;color:#1E3A8A;border-bottom:2px solid #6495ED;padding-bottom:6px;margin-bottom:10px;">LEMBAR ASESMEN PRAKTIK PROFESI PSIKOLOGI - RAHASIA</div>' +
    "<p><strong>Nama Klien:</strong> " + escapeHtml(m.clientName || "-") + " | <strong>ID:</strong> " + escapeHtml(state.clientId) + " | <strong>Sesi:</strong> " + escapeHtml(SESSION_CONFIG[m.activeSessionKey] ? SESSION_CONFIG[m.activeSessionKey].label : "-") + "</p>" +
    "<p><strong>Konselor:</strong> " + escapeHtml(state.counselorProfile.name || m.examiner || "-") + "</p>" +
    '<table class="clinical-table"><thead><tr><th>Instrumen</th><th>Aspek</th><th>Skor</th><th>Interpretasi</th></tr></thead><tbody>' + scoreRows + "</tbody></table>" +
    extHtml +
    affirmativeClinicalHtml +
    (alertRows ? '<div style="margin-top:10px;border:1px solid #DC2626;padding:8px;"><strong>Indikator Perhatian Klinis:</strong>' + alertRows + "</div>" : "") +
    '<div style="margin-top:10px;border:1px solid #6495ED;padding:8px;"><strong>Rekomendasi Intervensi:</strong>' + recommendationRows + "</div>" +
    aiDraftHtml +
    '<div style="margin-top:10px;border:1px solid #CBD5E1;padding:8px;"><strong>Dokumentasi Klinis &amp; Pertimbangan Profesional</strong><p><strong>Status pemeriksaan keselamatan:</strong>' + escapeHtml(riskStatusLabel) + "</p>" + consentRow + clinicalRows + "</div></div>";
}

function openClinicianDashboard() {
  showView("clinician");
  updateShareLinkUI();
  if (state.clinicianUnlocked && state.counselorToken) {
    el("clinician-auth-box").classList.add("hidden");
    el("clinician-report-panel").classList.remove("hidden");
    syncClientSessionFromServer().then(loadClinicalDocumentation);
    renderClinicianReport();
  } else {
    el("clinician-auth-box").classList.remove("hidden");
    el("clinician-report-panel").classList.add("hidden");
    // Do not display or retain the counselor username on the login screen.
    if (el("clinician-username-input")) el("clinician-username-input").value = "";
    if (el("clinician-password-input")) el("clinician-password-input").value = "";
    el("pin-error").classList.add("hidden");
  }
  loadCounselorProfile();
  updateWallpaperBackground();
  updateCounselorHeader();
  window.dispatchEvent(new Event("counselor:dashboard-ready"));
}

async function allowSessionFromClinician(targetKey) {
  try {
    const result = await createAndCopyQuestionnaireLink(targetKey, true);
    alert(result.message + " " + result.url);
  } catch (err) { alert(err.message || "Gagal membuat tautan sesi."); }
}


const CLINICAL_FIELD_MAP = {
  referral: "clinical-referral",
  background: "clinical-background",
  interview: "clinical-interview",
  observation: "clinical-observation",
  informants: "clinical-informants",
  functioning: "clinical-functioning",
  riskStatus: "clinical-risk-status",
  riskAssessment: "clinical-risk-assessment",
  safetyPlan: "clinical-safety-plan",
  referralPlan: "clinical-referral-plan",
  protectiveFactors: "clinical-protective-factors",
  formulation: "clinical-formulation",
  limitations: "clinical-limitations",
  consentStatus: "clinical-consent-status", clientAge: "clinical-client-age",
  guardianName: "clinical-guardian-name", guardianRelationship: "clinical-guardian-relationship",
  guardianConsent: "clinical-guardian-consent", childAssent: "clinical-child-assent",
  consentNotes: "clinical-consent-notes",
  aiCloudflareConsent: "clinical-ai-cloudflare-consent-status",
  aiCloudflareConsentNotes: "clinical-ai-cloudflare-consent-notes",
  riskSuicidalIdeation: "risk-suicidal-ideation", riskIntentPlan: "risk-intent-plan",
  riskProtectiveFactor: "risk-protective-factor", clinicianSafetyPlan: "clinician-safety-plan",
  refSpkjSomatic: "ref-spkj-somatic", refSpkjPsychoticDissoc: "ref-spkj-psychotic-dissoc",
  refSpkjPharmacotherapy: "ref-spkj-pharmacotherapy", clinicianSpkjNotes: "clinician-spkj-notes",
  ccPredisposing: "cc-predisposing", ccPrecipitating: "cc-precipitating",
  ccMaintaining: "cc-maintaining", ccProtective: "cc-protective",
  s25InterviewReadiness: "s25-interview-readiness",
  s25InterviewNarrative: "s25-interview-narrative",
  s25InterviewTimeline: "s25-interview-timeline",
  s25InterviewImpact: "s25-interview-impact",
  s25InterviewTriggers: "s25-interview-triggers",
  s25InterviewCoping: "s25-interview-coping",
  s25ThemeCandidates: "s25-theme-candidates",
  s25ThemeEvidence: "s25-theme-evidence",
  s25ThemeCounterevidence: "s25-theme-counterevidence",
  s25ThemeClientCheck: "s25-theme-client-check",
  s25ThemeFormulation: "s25-theme-formulation",
  s25ThemeNextSteps: "s25-theme-next-steps"
};

function setClinicalDocumentationStatus(message, isError) {
  var node = el("clinical-documentation-status");
  if (!node) return;
  node.textContent = message;
  node.classList.toggle("text-red-600", Boolean(isError));
  node.classList.toggle("text-slate-500", !isError);
}

function activeClinicalReportSession() {
  return state.meta && SESSION_KEYS.includes(state.meta.activeSessionKey)
    ? state.meta.activeSessionKey : "sesi1";
}
function captureClinicalReportContext(sessionKey) {
  return {
    clientId: String(state.clientId || "").trim(),
    sessionKey: sessionKey || activeClinicalReportSession(),
    token: state.counselorToken || ""
  };
}
function isClinicalReportContextCurrent(context) {
  return Boolean(context && context.clientId && context.token &&
    String(state.clientId) === context.clientId &&
    state.counselorToken === context.token &&
    activeClinicalReportSession() === context.sessionKey);
}
function renderCriticalFlagsUI(flags) {
  var listEl = el("critical-flags-list");
  var countEl = el("critical-flags-count");
  var master = el("chk-ack-critical-flags");
  flags = Array.isArray(flags) ? flags : [];
  if (countEl) countEl.textContent = flags.length + " Item";
  if (master) master.checked = false;
  if (!listEl) return;
  listEl.textContent = "";
  if (!flags.length) {
    var empty = document.createElement("li");
    empty.className = "critical-empty";
    empty.textContent = "Tidak ada flag kritis otomatis yang terdeteksi oleh pemeriksaan server. Ini bukan bukti bahwa risiko tidak ada.";
    listEl.appendChild(empty);
    return;
  }
  flags.forEach(function (flag, index) {
    var item = document.createElement("li");
    item.className = "critical-item";
    var check = document.createElement("input");
    check.type = "checkbox";
    check.className = "critical-item-check";
    check.id = "critical-flag-" + index;
    var label = document.createElement("label");
    label.htmlFor = check.id;
    label.textContent = String(flag && (flag.label || flag.code) || "Flag kritis");
    item.appendChild(check); item.appendChild(label); listEl.appendChild(item);
    check.addEventListener("change", function () {
      var checks = Array.from(listEl.querySelectorAll(".critical-item-check"));
      if (master) master.checked = checks.length > 0 && checks.every(function (node) { return node.checked; });
    });
  });
  if (master) master.onchange = function () {
    listEl.querySelectorAll(".critical-item-check").forEach(function (node) { node.checked = master.checked; });
  };
}
function openClinicalFinalizeModal(flags, context) {
  var requestContext = context || captureClinicalReportContext();
  if (!isClinicalReportContextCurrent(requestContext)) return false;
  clinicalFinalizeContext = {
    clientId: requestContext.clientId,
    sessionKey: requestContext.sessionKey,
    token: requestContext.token
  };
  var modal = el("finalize-confirm-modal");
  if (!modal) return false;
  var summary = modal.querySelector("[data-confirm-summary]");
  var warning = modal.querySelector("[data-confirm-warnings]");
  var ackWrap = modal.querySelector("[data-flag-ack-wrap]");
  var ack = modal.querySelector("[data-flag-ack-checkbox]");
  var name = modal.querySelector("[data-examiner-name]");
  if (summary) summary.textContent = "Klien: " + requestContext.clientId + "\nSesi: " + requestContext.sessionKey.toUpperCase() +
    "\nFlag kritis terdeteksi: " + flags.length + "\n\nServer akan memeriksa kembali enam bagian draf sebelum finalisasi.";
  if (warning) { warning.hidden = !flags.length; warning.textContent = flags.length
    ? "Finalisasi memerlukan pengakuan eksplisit bahwa seluruh flag kritis telah ditinjau."
    : "Tidak ada flag kritis otomatis. Pemeriksa tetap wajib melakukan penilaian klinis dan pemeriksaan keselamatan sesuai konteks."; }
  if (ackWrap) ackWrap.hidden = !flags.length;
  if (ack) ack.checked = false;
  if (name) name.value = "";
  modal.hidden = false;
  modal.classList.add("is-open");
  if (name) name.focus();
  return true;
}
function closeClinicalFinalizeModal() {
  var modal = el("finalize-confirm-modal");
  if (modal) { modal.hidden = true; modal.classList.remove("is-open"); }
  clinicalFinalizeContext = null;
}
function renderClinicalReportStatus(data, message) {
  var badge = el("clinical-report-status-badge");
  var contentSaveBtn = el("btn-report-save-content");
  var finalBtn = el("btn-report-finalize");
  var archiveBtn = el("btn-report-archive");
  var reopenBtn = el("btn-report-reopen");
  var statusNode = el("clinical-report-status-message");
  if (!data || !data.state) return;
  var report = data.state;
  var status = String(report.status || "draft");
  var labels = {
    draft: "DRAF",
    submitted: "DIKIRIM",
    pending_review: "MENUNGGU PEMERIKSAAN",
    in_review: "SEDANG DITINJAU",
    approved: "DISETUJUI",
    archived: "DIARSIPKAN",
    legacy_unverified: "STATUS PERSETUJUAN LAMA BELUM TERVERIFIKASI",
    reopened_draft: "SEDANG DITINJAU"
  };
  var locked = ["approved","archived","legacy_unverified","final"].includes(status);
  renderCriticalFlagsUI(data.criticalFlags || report.criticalFlags || []);
  if (badge) {
    badge.textContent = labels[status] || "STATUS TIDAK DIKENAL";
    badge.dataset.status = status;
    badge.classList.toggle("bg-emerald-50", status === "approved" || status === "archived");
    badge.classList.toggle("text-emerald-800", status === "approved" || status === "archived");
    badge.classList.toggle("border-emerald-200", status === "approved" || status === "archived");
  }
  if (contentSaveBtn) contentSaveBtn.disabled = locked;
  document.querySelectorAll(".clinical-report-section-editor").forEach(function(editor) { editor.readOnly = locked; });
  if (finalBtn) {
    finalBtn.disabled = !data.draftAvailable || !["submitted","pending_review","in_review"].includes(status);
    finalBtn.textContent = status === "submitted" ? "Kirim ke Antrean Pemeriksaan" :
      status === "pending_review" ? "Mulai Pemeriksaan" :
      status === "in_review" ? "Setujui Laporan" : "Tahap Pemeriksaan Selesai";
  }
  if (archiveBtn) {
    archiveBtn.hidden = status !== "approved";
    archiveBtn.disabled = status !== "approved";
  }
  if (reopenBtn) {
    reopenBtn.hidden = !["approved","legacy_unverified"].includes(status);
    reopenBtn.disabled = !["approved","legacy_unverified"].includes(status);
  }
  var details = {
    draft: "Sumber hasil asesmen belum tersedia. Laporan tidak dapat diproses.",
    submitted: "Hasil asesmen telah dikirim dan siap dimasukkan ke antrean pemeriksaan.",
    pending_review: "Laporan berada di antrean pemeriksa dan belum boleh dianggap final.",
    in_review: "Pemeriksa sedang meninjau isi, bukti, dan flag keselamatan. Persetujuan tetap keputusan manusia.",
    approved: "Disetujui " + (report.finalizedAt ? new Date(report.finalizedAt).toLocaleString("id-ID") : "") +
      (report.finalizedBy ? " oleh " + report.finalizedBy : "") + ".",
    archived: "Laporan telah diarsipkan " + (report.archivedAt ? new Date(report.archivedAt).toLocaleString("id-ID") : "") + ".",
    legacy_unverified: "Status final historis tidak memiliki metadata pemeriksa yang cukup. Buka kembali dan tinjau ulang sebelum persetujuan baru."
  };
  if (statusNode) statusNode.textContent = message || details[status] || "Status laporan tidak dikenal. Perlu pemeriksaan administrator.";
}
async function refreshClinicalReportStatus() {
  if (!window.ClinicalReportStatusManager || !state.counselorToken || !state.clientId) return null;
  var requestClientId = String(state.clientId);
  var requestSessionKey = activeClinicalReportSession();
  var requestToken = state.counselorToken;
  var requestSequence = ++clinicalReportStatusLoadSequence;
  function isCurrent() {
    return requestSequence === clinicalReportStatusLoadSequence &&
      String(state.clientId) === requestClientId &&
      state.counselorToken === requestToken &&
      activeClinicalReportSession() === requestSessionKey;
  }
  try {
    var data = await window.ClinicalReportStatusManager.load(requestClientId, requestSessionKey, requestToken);
    if (!isCurrent()) return null;
    clinicalReportEditRevision = data.record && Number.isInteger(data.record.editRevision) ? data.record.editRevision : 0;
    renderClinicalReportStatus(data);
    if (data.record && data.record.draft && data.record.draft.content) {
      renderAiClinicalDraft(data.record.draft, true);
    }
    return data;
  } catch (error) {
    if (!isCurrent()) return null;
    var node = el("clinical-report-status-message");
    if (node) node.textContent = error.message || "Status laporan tidak dapat dimuat.";
    return null;
  }
}
async function saveClinicalReportContent(showAlert, expectedContext) {
  var requestContext = expectedContext || captureClinicalReportContext();
  if (!window.ClinicalReportStatusManager || !isClinicalReportContextCurrent(requestContext)) return false;
  var sections = {};
  document.querySelectorAll(".clinical-report-section-editor").forEach(function(editor) {
    if (editor.dataset.sectionKey) sections[editor.dataset.sectionKey] = editor.value;
  });
  var required = ["scoringResult","recommendationDirection","normAndCutoffInterpretation","protocolValidityEvaluation","crossValidationTriangulation","caseConceptualization","clinicalIssuesAndFollowUp"];
  if (required.some(function(key) { return typeof sections[key] !== "string"; })) {
    if (showAlert !== false) alert("Tujuh bagian laporan belum tersedia. Muat draf lengkap terlebih dahulu.");
    return false;
  }
  var button = el("btn-report-save-content");
  if (button) button.disabled = true;
  var requestRevision = clinicalReportEditRevision;
  try {
    var result = await window.ClinicalReportStatusManager.saveSections(
      requestContext.clientId, requestContext.sessionKey, requestContext.token, sections, requestRevision
    );
    if (!isClinicalReportContextCurrent(requestContext)) return false;
    var savedRevision = result.editRevision;
    clinicalReportEditRevision = savedRevision;
    await refreshClinicalReportStatus();
    if (!isClinicalReportContextCurrent(requestContext)) return false;
    var node = el("clinical-report-status-message");
    if (node && showAlert !== false) node.textContent = "Perubahan isi laporan tersimpan. Revisi server: " + savedRevision + ".";
    return true;
  } catch (error) {
    if (isClinicalReportContextCurrent(requestContext) && showAlert !== false) {
      alert(error.message || "Perubahan laporan gagal disimpan. Muat ulang sebelum mencoba lagi.");
    }
    // Keep the unsaved text in the editor on conflict; refreshing here would overwrite it.
    return false;
  } finally {
    if (isClinicalReportContextCurrent(requestContext) && button) {
      button.disabled = Boolean(el("clinical-report-status-badge") && el("clinical-report-status-badge").dataset.status === "final");
    }
  }
}
async function saveClinicalReportDraftStatus() {
  var requestContext = captureClinicalReportContext();
  if (!window.ClinicalReportStatusManager || !isClinicalReportContextCurrent(requestContext)) return false;
  try {
    var data = await window.ClinicalReportStatusManager.saveDraft(
      requestContext.clientId, requestContext.sessionKey, requestContext.token
    );
    if (!isClinicalReportContextCurrent(requestContext)) return false;
    renderClinicalReportStatus({ state: data.state, draftAvailable: true }, "Status Draf tersimpan di server.");
    return true;
  } catch (error) {
    if (isClinicalReportContextCurrent(requestContext)) alert(error.message || "Status draf gagal disimpan.");
    return false;
  }
}
async function finalizeClinicalReportStatus() {
  var requestContext = captureClinicalReportContext();
  if (!isClinicalReportContextCurrent(requestContext)) return;
  var loaded = await refreshClinicalReportStatus();
  if (!isClinicalReportContextCurrent(requestContext) || !loaded) return;
  var status = String(loaded.state && loaded.state.status || "draft");
  if (status === "submitted" || status === "pending_review") {
    var manager = window.ClinicalReportStatusManager;
    var message = status === "submitted" ? "Laporan berhasil dikirim ke antrean pemeriksaan." : "Pemeriksaan dimulai. Laporan kini berstatus Sedang Ditinjau.";
    try {
      var result = status === "submitted"
        ? await manager.queueReview(requestContext.clientId, requestContext.sessionKey, requestContext.token)
        : await manager.startReview(requestContext.clientId, requestContext.sessionKey, requestContext.token);
      if (!isClinicalReportContextCurrent(requestContext)) return;
      renderClinicalReportStatus({state:result.state,draftAvailable:true,criticalFlags:loaded.criticalFlags||[]},message);
      return;
    } catch(error) {
      if (isClinicalReportContextCurrent(requestContext)) alert(error.message || "Perubahan status laporan gagal.");
      return;
    }
  }
  if (status !== "in_review") {
    alert("Laporan hanya dapat disetujui setelah masuk tahap Sedang Ditinjau.");
    return;
  }
  var flags = Array.isArray(loaded.criticalFlags) ? loaded.criticalFlags : [];
  openClinicalFinalizeModal(flags, requestContext);
}
async function submitClinicalReportFinalization() {
  var modal = el("finalize-confirm-modal");
  var requestContext = clinicalFinalizeContext;
  if (!modal) return;
  if (!isClinicalReportContextCurrent(requestContext)) {
    closeClinicalFinalizeModal();
    alert("Konteks klien atau sesi berubah. Muat ulang status laporan sebelum persetujuan.");
    return;
  }
  var contentSaved = await saveClinicalReportContent(false, requestContext);
  if (!isClinicalReportContextCurrent(requestContext)) {
    closeClinicalFinalizeModal();
    return;
  }
  if (!contentSaved) { alert("Simpan atau sinkronkan perubahan isi laporan terlebih dahulu sebelum persetujuan."); return; }
  var flags = await refreshClinicalReportStatus();
  if (!isClinicalReportContextCurrent(requestContext) || !flags) {
    closeClinicalFinalizeModal();
    return;
  }
  var criticalFlags = Array.isArray(flags.criticalFlags) ? flags.criticalFlags : [];
  var ack = modal.querySelector("[data-flag-ack-checkbox]");
  var examiner = modal.querySelector("[data-examiner-name]");
  if (criticalFlags.length && (!ack || !ack.checked)) {
    alert("Centang konfirmasi setelah meninjau seluruh flag kritis.");
    if (ack) ack.focus();
    return;
  }
  if (!examiner || !examiner.value.trim()) {
    alert("Nama/identitas pemeriksa wajib diisi.");
    if (examiner) examiner.focus();
    return;
  }
  var submit = modal.querySelector("[data-confirm-submit]");
  if (submit) submit.disabled = true;
  try {
    var result = await window.ClinicalReportStatusManager.approve(
      requestContext.clientId, requestContext.sessionKey, requestContext.token,
      examiner.value.trim(), criticalFlags.length === 0 || ack.checked
    );
    closeClinicalFinalizeModal();
    if (!isClinicalReportContextCurrent(requestContext)) return;
    renderClinicalReportStatus({ state: result.state, criticalFlags: result.state.criticalFlags || criticalFlags, draftAvailable: true },
      "Laporan disetujui pemeriksa dan dikunci di server.");
  } catch (error) {
    var details = error.details || {};
    var extra = Array.isArray(details.emptySections) ? "\nBagian kosong: " + details.emptySections.join(", ") : "";
    if (isClinicalReportContextCurrent(requestContext)) {
      alert((error.message || "Persetujuan gagal.") + extra);
      await refreshClinicalReportStatus();
    } else {
      closeClinicalFinalizeModal();
    }
  } finally { if (submit) submit.disabled = false; }
}
async function archiveClinicalReportStatus() {
  var requestContext = captureClinicalReportContext();
  if (!isClinicalReportContextCurrent(requestContext)) return false;
  var loaded = await refreshClinicalReportStatus();
  if (!isClinicalReportContextCurrent(requestContext) || !loaded || !loaded.state || loaded.state.status !== "approved") return false;
  if (!window.confirm("Arsipkan laporan yang telah disetujui? Laporan akan dikunci dan tidak dapat diedit.")) return false;
  try {
    var result = await window.ClinicalReportStatusManager.archive(requestContext.clientId, requestContext.sessionKey, requestContext.token);
    if (!isClinicalReportContextCurrent(requestContext)) return false;
    renderClinicalReportStatus({state:result.state,criticalFlags:loaded.criticalFlags||[],draftAvailable:true},"Laporan berhasil diarsipkan.");
    return true;
  } catch(error) {
    if (isClinicalReportContextCurrent(requestContext)) alert(error.message || "Laporan gagal diarsipkan.");
    return false;
  }
}

async function reopenClinicalReportStatus() {
  var requestContext = captureClinicalReportContext();
  if (!isClinicalReportContextCurrent(requestContext)) return false;
  var reason = window.prompt("Tuliskan alasan membuka kembali laporan yang disetujui/status lama untuk ditinjau ulang:");
  if (!reason || !reason.trim()) return false;
  if (!window.confirm("Buka kembali laporan untuk pemeriksaan ulang? Status akan menjadi Sedang Ditinjau.")) return false;
  if (!isClinicalReportContextCurrent(requestContext)) {
    alert("Konteks klien atau sesi berubah. Muat ulang status laporan sebelum membuka kembali.");
    return false;
  }
  try {
    var result = await window.ClinicalReportStatusManager.reopen(
      requestContext.clientId, requestContext.sessionKey, requestContext.token, reason.trim()
    );
    if (!isClinicalReportContextCurrent(requestContext)) return false;
    renderClinicalReportStatus({ state: result.state, draftAvailable: true }, "Laporan dibuka kembali dan harus ditinjau serta disetujui ulang.");
    return true;
  } catch (error) {
    if (isClinicalReportContextCurrent(requestContext)) alert(error.message || "Laporan tidak dapat dibuka kembali.");
    return false;
  }
}

function collectClinicalDocumentationValues() {
  var values = {};
  Object.keys(CLINICAL_FIELD_MAP).forEach(function (field) {
    var node = el(CLINICAL_FIELD_MAP[field]);
    values[field] = node ? (node.type === "checkbox" ? node.checked : node.value) : "";
  });
  return values;
}
function applyClinicalDocumentationValues(values) {
  if (!values || typeof values !== "object") return false;
  Object.keys(CLINICAL_FIELD_MAP).forEach(function (field) {
    if (!Object.prototype.hasOwnProperty.call(values, field)) return;
    var node = el(CLINICAL_FIELD_MAP[field]);
    if (node) {
      if (node.type === "checkbox") node.checked = values[field] === true || values[field] === "true";
      else node.value = values[field] == null ? "" : String(values[field]);
    }
  });
  state.clinicalDocumentation = values;
  return true;
}
function saveClinicalDocumentationSessionBackup(values, clientId) {
  var targetClientId = String(clientId || state.clientId || "").trim();
  if (!window.AssessmentDraftBackup || !targetClientId) return null;
  return window.AssessmentDraftBackup.save(targetClientId, "documentation", {
    content: JSON.stringify(values),
    sections: values,
    provider: "local-session-backup",
    model: "none"
  });
}
function restoreClinicalDocumentationSessionBackup(clientId) {
  var targetClientId = String(clientId || state.clientId || "").trim();
  if (!window.AssessmentDraftBackup || !targetClientId) return false;
  var saved = window.AssessmentDraftBackup.read(targetClientId, "documentation");
  if (!saved || !saved.currentDraft || typeof saved.currentDraft.content !== "string") return false;
  try { return applyClinicalDocumentationValues(JSON.parse(saved.currentDraft.content)); }
  catch (_) { return false; }
}
function bindClinicalDocumentationAutosave() {
  Object.keys(CLINICAL_FIELD_MAP).forEach(function (field) {
    var node = el(CLINICAL_FIELD_MAP[field]);
    if (!node || node.dataset.sessionBackupBound === "true") return;
    node.dataset.sessionBackupBound = "true";
    var persist = function () {
      clinicalDocumentationEditSequence += 1;
      saveClinicalDocumentationSessionBackup(collectClinicalDocumentationValues());
    };
    node.addEventListener("input", persist);
    node.addEventListener("change", persist);
  });
}

async function loadClinicalDocumentation() {
  if (!state.counselorToken || !state.clientId) return;
  bindClinicalDocumentationAutosave();
  var requestClientId = String(state.clientId);
  var requestToken = state.counselorToken;
  var requestSequence = ++clinicalDocumentationLoadSequence;
  var editSequenceAtLoad = clinicalDocumentationEditSequence;
  function isCurrent() {
    return requestSequence === clinicalDocumentationLoadSequence &&
      String(state.clientId) === requestClientId &&
      state.counselorToken === requestToken;
  }
  refreshClinicalReportStatus();
  setClinicalDocumentationStatus("Memuat dokumentasi untuk " + requestClientId + "...");
  Object.keys(CLINICAL_FIELD_MAP).forEach(function (field) {
    var node = el(CLINICAL_FIELD_MAP[field]);
    if (node) {
      if (node.type === "checkbox") node.checked = false;
      else node.value = ["riskStatus", "consentStatus", "guardianConsent", "childAssent", "aiCloudflareConsent"].includes(field) ? "belum" : "";
    }
  });
  state.clinicalDocumentation = {};
  try {
    var response = await fetch("/api/clinical-documentation?clientId=" + encodeURIComponent(requestClientId), {
      headers: { Authorization: "Bearer " + requestToken, Accept: "application/json" }
    });
    var data = await response.json().catch(function () { return null; });
    if (!isCurrent()) return;
    if (!response.ok || !data || !data.ok) throw new Error(data && data.message || "Dokumentasi gagal dimuat.");
    loadClinicalAudit(requestClientId, requestToken);
    if (clinicalDocumentationEditSequence !== editSequenceAtLoad) {
      setClinicalDocumentationStatus("Ada perubahan formulir saat data dimuat. Perubahan terbaru dipertahankan; simpan untuk menyinkronkannya.", true);
      return;
    }
    var doc = data.documentation || {};
    var localBackup = window.AssessmentDraftBackup
      ? window.AssessmentDraftBackup.read(requestClientId, "documentation") : null;
    var localIsNewer = Boolean(localBackup && localBackup.currentDraft &&
      Date.parse(localBackup.updatedAt || "") > Date.parse(doc.updatedAt || "1970-01-01T00:00:00.000Z"));
    if (localIsNewer) {
      try {
        applyClinicalDocumentationValues(JSON.parse(localBackup.currentDraft.content));
        setClinicalDocumentationStatus("Draf lokal sesi ini dipulihkan karena lebih baru daripada catatan server. Simpan untuk menyinkronkannya.", true);
      } catch (_) { applyClinicalDocumentationValues(doc); }
    } else {
      applyClinicalDocumentationValues(doc);
    }
    state.clinicalDocumentation = localIsNewer ? state.clinicalDocumentation : doc;
    if (!localIsNewer) setClinicalDocumentationStatus(doc.updatedAt
      ? "Terakhir disimpan " + new Date(doc.updatedAt).toLocaleString("id-ID") + " • " + requestClientId
      : "Belum ada catatan tersimpan untuk " + requestClientId + ".");
  } catch (error) {
    if (!isCurrent()) return;
    if (clinicalDocumentationEditSequence !== editSequenceAtLoad) {
      setClinicalDocumentationStatus("Ada perubahan formulir saat data dimuat. Perubahan terbaru dipertahankan; periksa koneksi lalu simpan.", true);
      return;
    }
    if (restoreClinicalDocumentationSessionBackup(requestClientId)) {
      setClinicalDocumentationStatus("Server tidak dapat dihubungi. Draf dokumentasi dari sesi browser dipulihkan; simpan kembali saat koneksi tersedia.", true);
    } else {
      setClinicalDocumentationStatus(error.message || "Dokumentasi gagal dimuat.", true);
    }
  }
}

async function loadClinicalAudit(clientId, token) {
  var requestClientId = String(clientId || state.clientId || "");
  var requestToken = token || state.counselorToken;
  var requestSequence = ++clinicalAuditLoadSequence;
  var node = el("clinical-audit-list");
  if (!node || !requestToken || !requestClientId) return;
  function isCurrent() {
    return requestSequence === clinicalAuditLoadSequence &&
      String(state.clientId) === requestClientId &&
      state.counselorToken === requestToken;
  }
  node.textContent = "Memuat riwayat aktivitas...";
  try {
    var response = await fetch("/api/clinical-audit?clientId=" + encodeURIComponent(requestClientId), {
      headers: { Authorization: "Bearer " + requestToken, Accept: "application/json" }
    });
    var data = await response.json().catch(function () { return null; });
    if (!isCurrent()) return;
    if (!response.ok || !data || !data.ok) throw new Error("Riwayat aktivitas tidak dapat dimuat.");
    var integrityNode = el("clinical-audit-integrity-status");
    if (integrityNode) {
      var integrity = data.integrity || {};
      if (integrity.status === "legacy_unverified" && integrity.signingEnabled === false &&
          integrity.verificationComplete === false) {
        integrityNode.textContent = "Belum diverifikasi secara kriptografis. Riwayat tersimpan secara transaksional; penandatanganan dan verifikasi HMAC belum diaktifkan.";
      } else {
        integrityNode.textContent = "Status integritas tidak tersedia. Jangan menganggap riwayat ini telah terverifikasi.";
      }
    }
    node.replaceChildren();
    if (!Array.isArray(data.entries) || !data.entries.length) {
      node.textContent = "Belum ada riwayat aktivitas.";
      return;
    }
    data.entries.slice(0, 20).forEach(function (entry) {
      var item = document.createElement("li");
      item.textContent = new Date(entry.at).toLocaleString("id-ID") + " — " + entry.actor + " — " +
        (entry.action === "view_documentation" ? "Melihat dokumentasi" : "Memperbarui dokumentasi") +
        (entry.fields && entry.fields.length ? " (" + entry.fields.join(", ") + ")" : "");
      node.appendChild(item);
    });
  } catch (error) {
    if (isCurrent()) {
      node.textContent = error.message || "Gagal memuat audit.";
      var integrityNode = el("clinical-audit-integrity-status");
      if (integrityNode) integrityNode.textContent = "Status integritas tidak dapat diperiksa karena riwayat audit gagal dimuat.";
    }
  }
}
async function saveClinicalDocumentation() {
  var requestClientId = String(state.clientId || "").trim();
  var requestToken = state.counselorToken;
  if (!requestToken) {
    setClinicalDocumentationStatus("Login konselor diperlukan untuk menyimpan catatan.", true);
    return;
  }
  if (!requestClientId) {
    setClinicalDocumentationStatus("Pilih klien terlebih dahulu sebelum menyimpan.", true);
    return;
  }
  var requestSequence = ++clinicalDocumentationSaveSequence;
  var editSequenceAtSave = clinicalDocumentationEditSequence;
  var button = el("btn-save-clinical-documentation");
  if (button) { button.disabled = true; button.textContent = "Menyimpan..."; }
  var documentation = collectClinicalDocumentationValues();
  var backupContent = JSON.stringify(documentation);
  saveClinicalDocumentationSessionBackup(documentation, requestClientId);
  setClinicalDocumentationStatus("Menyimpan dokumentasi...");
  try {
    var response = await fetch("/api/clinical-documentation", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + requestToken },
      body: JSON.stringify({ clientId: requestClientId, documentation: documentation })
    });
    var data = await response.json().catch(function () { return null; });
    if (!response.ok || !data || !data.ok) throw new Error(data && data.message || "Dokumentasi gagal disimpan.");
    if (window.AssessmentDraftBackup && typeof window.AssessmentDraftBackup.clearIfMatches === "function") {
      window.AssessmentDraftBackup.clearIfMatches(requestClientId, "documentation", backupContent);
    }
    var sameContext = String(state.clientId) === requestClientId && state.counselorToken === requestToken;
    var hasNewerEdits = clinicalDocumentationEditSequence !== editSequenceAtSave;
    if (sameContext && requestSequence === clinicalDocumentationSaveSequence) {
      if (!hasNewerEdits) state.clinicalDocumentation = data.documentation;
      setClinicalDocumentationStatus(hasNewerEdits
        ? "Data yang dikirim tersimpan, tetapi ada perubahan baru yang belum tersinkron. Tekan Simpan Dokumentasi Klinis kembali."
        : "Tersimpan " + new Date(data.documentation.updatedAt).toLocaleString("id-ID") + " • " + requestClientId, hasNewerEdits);
    }
  } catch (error) {
    if (String(state.clientId) === requestClientId && state.counselorToken === requestToken &&
        requestSequence === clinicalDocumentationSaveSequence) {
      setClinicalDocumentationStatus(error.message || "Dokumentasi gagal disimpan.", true);
    }
  } finally {
    if (requestSequence === clinicalDocumentationSaveSequence && button) {
      button.disabled = false;
      button.textContent = "Simpan Dokumentasi Klinis";
    }
  }
}


var signaturePadHasInk = false;
function initConsentSignaturePad() {
  var canvas = el("consent-signature-pad");
  if (!canvas || canvas.dataset.initialized === "true") return;
  canvas.dataset.initialized = "true";
  var ctx = canvas.getContext("2d");
  if (!ctx) {
    var unavailableStatus = el("signature-status");
    if (unavailableStatus) unavailableStatus.textContent = "Area tanda tangan tidak dapat diaktifkan pada perangkat ini.";
    return;
  }
  canvas.style.touchAction = "none";
  canvas.style.pointerEvents = "auto";
  canvas.style.userSelect = "none";
  canvas.style.webkitUserSelect = "none";
  var drawing = false;
  function resizeCanvas() {
    var rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    var ratio = Math.max(1, window.devicePixelRatio || 1);
    var previous = signaturePadHasInk ? canvas.toDataURL("image/png") : "";
    canvas.width = Math.round(rect.width * ratio);
    canvas.height = Math.round(160 * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.strokeStyle = "#142B4A";
    if (previous) {
      var image = new Image();
      image.onload = function () { ctx.drawImage(image, 0, 0, rect.width, 160); };
      image.src = previous;
    }
  }
  canvas._resizeSignaturePad = resizeCanvas;
  resizeCanvas();
  canvas.addEventListener("pointerdown", function (event) {
    if (event.button !== undefined && event.button !== 0) return;
    event.preventDefault();
    var rect = canvas.getBoundingClientRect();
    var x = event.clientX - rect.left;
    var y = event.clientY - rect.top;
    drawing = true;
    try { if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId); } catch (_) {}
    // Mark the first contact as ink and draw a dot so a tap is also registered.
    ctx.beginPath(); ctx.arc(x, y, 1.25, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(x, y);
    signaturePadHasInk = true;
    var status = el("signature-status");
    if (status) status.textContent = "Tanda tangan sudah dibuat.";
  });
  canvas.addEventListener("pointermove", function (event) {
    if (!drawing) return;
    event.preventDefault();
    var rect = canvas.getBoundingClientRect();
    ctx.lineTo(event.clientX - rect.left, event.clientY - rect.top); ctx.stroke();
    signaturePadHasInk = true;
    var status = el("signature-status");
    if (status) status.textContent = "Tanda tangan sudah dibuat.";
  });
  function stopDrawing() { drawing = false; }
  canvas.addEventListener("pointerup", stopDrawing);
  canvas.addEventListener("pointercancel", stopDrawing);
  canvas.addEventListener("lostpointercapture", stopDrawing);
  window.addEventListener("resize", resizeCanvas);
  var clear = el("btn-clear-signature");
  if (clear) clear.addEventListener("click", resetConsentSignature);
}
function captureCompactConsentSignature() {
  var source = el("consent-signature-pad");
  if (!source || !signaturePadHasInk) throw new Error("Tanda tangan elektronik belum tersedia.");
  var sizes = [{ width: 512, height: 128 }, { width: 384, height: 96 }, { width: 256, height: 64 }];
  for (var i = 0; i < sizes.length; i++) {
    var target = document.createElement("canvas");
    target.width = sizes[i].width;
    target.height = sizes[i].height;
    var context = target.getContext("2d");
    if (!context) continue;
    context.drawImage(source, 0, 0, target.width, target.height);
    var dataUrl = target.toDataURL("image/png");
    // The Worker stores only a cryptographic hash for general consent and
    // retains this compact image only for the separately consented affirmative module.
    if (dataUrl.length <= 120000) return dataUrl;
  }
  throw new Error("Tanda tangan terlalu besar untuk dikirim. Hapus tanda tangan lalu bubuhkan ulang dengan lebih ringkas.");
}

function resetConsentSignature() {
  var canvas = el("consent-signature-pad");
  if (canvas) canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
  signaturePadHasInk = false;
  var status = el("signature-status");
  if (status) status.textContent = "Belum ada tanda tangan.";
}

function initResearchClientModule() {
  var mount = el("lgbtq-affirmative-mount");
  if (!mount || !window.LgbtqHivAwarenessHub) return;
  var heading = el("view-lgbtq") && el("view-lgbtq").querySelector("h2");
  if (heading) heading.textContent = "Kuisioner Penelitian HIV, IMS, dan Sikap Sosial";
  var intro = el("view-lgbtq") && el("view-lgbtq").querySelector(".border-b p");
  if (intro) intro.textContent = "Mohon jawab seluruh pernyataan. Pilihan jawaban dan hasil skor tidak ditampilkan kepada klien.";
  var researchPrivacyNotice = el("research-privacy-notice");
  if (researchPrivacyNotice) researchPrivacyNotice.classList.remove("hidden");
  var back = el("btn-back-from-lgbtq"); if (back) back.classList.add("hidden");
  window.LgbtqHivAwarenessHub.mountHub("lgbtq-affirmative-mount", state.lgbtqHivAwareness || window.LgbtqHivAwarenessHub.getDefaultHubState(), async function(updated) {
    state.lgbtqHivAwareness = updated;
    var saved = await pushClientProgressToServer({ completed: false, lgbtqHivAwareness: updated });
    if (!saved) throw new Error(state.lastClientSaveError || "Jawaban belum tersimpan di server.");
    state.lgbtqHivAwareness = saved.lgbtqHivAwareness || updated;
    return saved;
  }, { clientMode: true });
}

function initLgbtqClientModule() {
  var mount = el("lgbtq-affirmative-mount");
  if (!mount || !window.LgbtqAffirmativeModule) return;
  mount.innerHTML = window.LgbtqAffirmativeModule.renderClientAffirmativePanelHtml();
  window.LgbtqAffirmativeModule.bindLgbtqModuleEvents({
    onSave: async function (data) {
      state.lgbtqAffirmative = data;
      var saved = await pushClientProgressToServer({ completed: false, lgbtqAffirmative: data });
      if (!saved) throw new Error(state.lastClientSaveError || "Data belum tersimpan di server.");
      state.lgbtqAffirmative = Object.assign({}, data, saved.lgbtqAffirmative || {});
      return saved;
    }
  });
}

function renderQuestionnaireQr(containerId, url) {
  var host = el(containerId); if (!host) return; host.innerHTML = "";
  if (!window.QRCode) { host.textContent = "QR Code belum tersedia. Tautan tetap dapat disalin."; return; }
  new window.QRCode(host, { text: url, width: 176, height: 176, correctLevel: window.QRCode.CorrectLevel.M });
}
function resetQuestionnaireLinkCards() {
  ["lgbtq-client-link-input", "research-client-link-input"].forEach(function(id) { if (el(id)) el(id).value = ""; });
  ["lgbtq-client-qr", "research-client-qr"].forEach(function(id) { if (el(id)) el(id).innerHTML = ""; });
  ["lgbtq-link-status", "research-link-status"].forEach(function(id) { if (el(id)) el(id).textContent = "Pilih klien, lalu buat tautan khusus."; });
}

var clientSummaryState = { clientId: "", revision: 0, summary: null, loading: false, saving: false, dirty: false, requestId: 0 };
function clientSummaryElement(id) { return document.getElementById(id); }
function clientSummarySetFeedback(message, isError) {
  var node = clientSummaryElement("client-summary-feedback");
  if (node) { node.textContent = message; node.classList.toggle("text-red-700", Boolean(isError)); node.classList.toggle("text-slate-600", !isError); }
}
function clientSummaryLines(value) {
  return String(value || "").split(/\r?\n/).map(function (line) { return line.trim(); }).filter(Boolean);
}
function clientSummaryDefault(clientId) {
  var today = new Date().toLocaleDateString("en-CA");
  var session = SESSION_CONFIG[state.meta.activeSessionKey] ? SESSION_CONFIG[state.meta.activeSessionKey].label : "Sesi evaluasi";
  return {
    schema_version: "1.0.0", document_type: "client_psychological_summary",
    release_control: { release_status: "draft", reviewed_by_practitioner: false, released_at: null, privacy_mask_third_party: true },
    header_meta: { document_id: "", client_id: clientId, client_display_name: state.meta.clientName || state.serverRecord.clientName || clientId, evaluation_date: today, session_range: { from: 1, to: 1, label: session }, practitioner: { name: state.counselorProfile && state.counselorProfile.name || state.meta.examiner || "Pemeriksa", role_label: "", credential_number: "" }, service_purpose: "Umpan balik perkembangan proses, pemahaman kondisi psikologis, dan penyelarasan langkah lanjutan." },
    clinical_formulation_client_view: { summary_label: "Formulasi Kondisi Psikologis Saat Ini", diagnostic_or_working_statement: "", assessment_highlights: [], key_triggers_safe: [], client_strengths: [] },
    progress_tracking: { improvements: [], focus_areas: [], session_engagement_note: "" },
    action_plan: { next_session_focus: "", home_practice: [], referral_or_collaboration: "" },
    ethics_and_acknowledgment: { disclaimer_text: "Dokumen ini merupakan ringkasan komunikatif untuk mendukung pemahaman klien. Catatan proses mentah dan informasi rahasia pihak ketiga tidak dicantumkan.", client_clarification_note: "Klien berhak bertanya, meminta penjelasan ulang, atau menyampaikan sudut pandang tambahan.", practitioner_signed: false, client_discussed: false, discussion_date: "" }
  };
}
function clientSummarySetField(id, value) {
  var node = clientSummaryElement(id);
  if (node) node.value = value == null ? "" : String(value);
}
function clientSummaryLoadIntoForm(summary) {
  clientSummaryState.dirty = false;
  var meta = summary.header_meta || {}, form = summary.clinical_formulation_client_view || {}, progress = summary.progress_tracking || {}, action = summary.action_plan || {}, ethics = summary.ethics_and_acknowledgment || {};
  clientSummarySetField("cs-edit-client-name", meta.client_display_name || meta.client_id);
  clientSummarySetField("cs-edit-date", meta.evaluation_date);
  clientSummarySetField("cs-edit-session-range", meta.session_range && meta.session_range.label);
  clientSummarySetField("cs-edit-practitioner", meta.practitioner && meta.practitioner.name);
  clientSummarySetField("cs-edit-formulation", form.diagnostic_or_working_statement);
  clientSummarySetField("cs-edit-assessment-highlights", (form.assessment_highlights || []).map(function (item) { return item.functional_meaning || ""; }).filter(Boolean).join("\n"));
  clientSummarySetField("cs-edit-triggers", (form.key_triggers_safe || []).join("\n"));
  clientSummarySetField("cs-edit-strengths", (form.client_strengths || []).join("\n"));
  clientSummarySetField("cs-edit-improvements", (progress.improvements || []).join("\n"));
  clientSummarySetField("cs-edit-focus-areas", (progress.focus_areas || []).join("\n"));
  clientSummarySetField("cs-edit-engagement", progress.session_engagement_note);
  clientSummarySetField("cs-edit-next-focus", action.next_session_focus);
  clientSummarySetField("cs-edit-home-practice", (action.home_practice || []).map(function (item) { return typeof item === "string" ? item : [item.task, item.safety_note].filter(Boolean).join(" — "); }).join("\n"));
  clientSummarySetField("cs-edit-referral", action.referral_or_collaboration);
  clientSummarySetField("cs-edit-discussion-date", ethics.discussion_date);
  var discussed = clientSummaryElement("cs-edit-discussed"); if (discussed) discussed.checked = Boolean(ethics.client_discussed);
  var status = summary.release_control && summary.release_control.release_status || "draft";
  var badge = clientSummaryElement("client-summary-status-badge");
  if (badge) badge.textContent = status === "ready_for_discussion" ? "Siap Dibahas" : status === "released_to_client" ? "Dibahas Bersama Klien" : "Draf Pemeriksa";
  clientSummaryRenderPreview(summary);
}
function clientSummaryCollectForm() {
  var current = clientSummaryState.summary || clientSummaryDefault(state.clientId);
  var next = JSON.parse(JSON.stringify(current));
  var val = function (id) { var node = clientSummaryElement(id); return node ? node.value.trim() : ""; };
  var form = next.clinical_formulation_client_view || (next.clinical_formulation_client_view = {});
  var progress = next.progress_tracking || (next.progress_tracking = {});
  var action = next.action_plan || (next.action_plan = {});
  var meta = next.header_meta || (next.header_meta = {});
  var ethics = next.ethics_and_acknowledgment || (next.ethics_and_acknowledgment = {});
  meta.client_display_name = val("cs-edit-client-name");
  meta.evaluation_date = val("cs-edit-date");
  meta.session_range = Object.assign({}, meta.session_range || {}, { label: val("cs-edit-session-range") });
  meta.practitioner = Object.assign({}, meta.practitioner || {}, { name: val("cs-edit-practitioner") });
  form.diagnostic_or_working_statement = val("cs-edit-formulation");
  form.assessment_highlights = clientSummaryLines(val("cs-edit-assessment-highlights")).map(function (meaning) { return { instrument_code: "", client_friendly_title: "Makna Hasil Asesmen", functional_meaning: meaning }; });
  form.key_triggers_safe = clientSummaryLines(val("cs-edit-triggers"));
  form.client_strengths = clientSummaryLines(val("cs-edit-strengths"));
  progress.improvements = clientSummaryLines(val("cs-edit-improvements"));
  progress.focus_areas = clientSummaryLines(val("cs-edit-focus-areas"));
  progress.session_engagement_note = val("cs-edit-engagement");
  action.next_session_focus = val("cs-edit-next-focus");
  action.home_practice = clientSummaryLines(val("cs-edit-home-practice")).map(function (line) { return { task: line, safety_note: "Hentikan latihan apabila muncul rasa kewalahan dan diskusikan dengan profesional." }; });
  action.referral_or_collaboration = val("cs-edit-referral");
  ethics.client_discussed = Boolean(clientSummaryElement("cs-edit-discussed") && clientSummaryElement("cs-edit-discussed").checked);
  ethics.discussion_date = val("cs-edit-discussion-date");
  return next;
}
function clientSummarySetText(id, value, fallback) {
  var node = clientSummaryElement(id); if (node) node.textContent = value == null || String(value).trim() === "" ? (fallback || "Belum dicatat.") : String(value);
}
function clientSummaryRenderList(id, values) {
  var node = clientSummaryElement(id); if (!node) return;
  node.textContent = "";
  (Array.isArray(values) ? values : []).forEach(function (value) { var li = document.createElement("li"); li.textContent = String(value); node.appendChild(li); });
  if (!node.children.length) { var li = document.createElement("li"); li.textContent = "Belum dicatat pada periode ini."; node.appendChild(li); }
}
function clientSummaryRenderPreview(summary) {
  var meta = summary.header_meta || {}, form = summary.clinical_formulation_client_view || {}, progress = summary.progress_tracking || {}, action = summary.action_plan || {}, ethics = summary.ethics_and_acknowledgment || {};
  var status = summary.release_control && summary.release_control.release_status || "draft";
  clientSummarySetText("cs-print-status", status === "ready_for_discussion" ? "Siap Dibahas" : status === "released_to_client" ? "Dibahas Bersama Klien" : "Draf Pemeriksa");
  clientSummarySetText("cs-print-name", meta.client_display_name || meta.client_id);
  clientSummarySetText("cs-print-range", meta.session_range && meta.session_range.label);
  clientSummarySetText("cs-print-date", meta.evaluation_date);
  clientSummarySetText("cs-print-practitioner", meta.practitioner && meta.practitioner.name);
  clientSummarySetText("cs-print-signature", meta.practitioner && meta.practitioner.name);
  clientSummarySetText("cs-print-discussion", ethics.client_discussed ? ethics.discussion_date || "Telah dibahas" : "Belum dikonfirmasi");
  clientSummarySetText("cs-print-formulation", form.diagnostic_or_working_statement);
  clientSummaryRenderList("cs-print-highlights", (form.assessment_highlights || []).map(function (h) { return h.functional_meaning; }).filter(Boolean));
  clientSummaryRenderList("cs-print-triggers", form.key_triggers_safe);
  clientSummaryRenderList("cs-print-strengths", form.client_strengths);
  clientSummaryRenderList("cs-print-improvements", progress.improvements);
  clientSummaryRenderList("cs-print-focus", progress.focus_areas);
  clientSummarySetText("cs-print-engagement", progress.session_engagement_note);
  clientSummarySetText("cs-print-next", action.next_session_focus);
  clientSummaryRenderList("cs-print-practice", (action.home_practice || []).map(function (x) { return typeof x === "string" ? x : [x.task, x.safety_note].filter(Boolean).join(" — "); }));
  clientSummarySetText("cs-print-referral", action.referral_or_collaboration);
}
async function openClientSummaryWorkspace() {
  var clientId = String(state.clientId || "").trim(), token = String(state.counselorToken || "");
  if (!state.clinicianUnlocked || !token) { clientSummarySetFeedback("Login konselor diperlukan.", true); return; }
  if (!clientId) { clientSummarySetFeedback("Pilih atau muat klien terlebih dahulu.", true); return; }
  var panel = clientSummaryElement("client-summary-workspace");
  if (panel) panel.classList.remove("hidden");
  clientSummarySetFeedback("Memuat ringkasan dari server…", false);
  var requestId = ++clientSummaryState.requestId;
  clientSummaryState.clientId = clientId; clientSummaryState.loading = true;
  try {
    var response = await fetch("/api/client-psychological-summary?clientId=" + encodeURIComponent(clientId), { headers: { Authorization: "Bearer " + token, Accept: "application/json" }, cache: "no-store" });
    var payload = await response.json();
    if (requestId !== clientSummaryState.requestId || clientId !== state.clientId || token !== state.counselorToken) return;
    if (!response.ok || !payload.ok) throw new Error(payload.message || "Ringkasan gagal dimuat.");
    clientSummaryState.revision = Number(payload.revision) || 0;
    clientSummaryState.summary = payload.client_summary || clientSummaryDefault(clientId);
    clientSummaryLoadIntoForm(clientSummaryState.summary);
    clientSummarySetFeedback(payload.found ? "Ringkasan tersimpan berhasil dimuat." : "Dokumen baru siap diisi. Simpan setelah selesai mengedit.", false);
    var menuStatus = clientSummaryElement("client-summary-menu-status"); if (menuStatus) menuStatus.textContent = "Dokumen untuk klien: " + clientId;
  } catch (error) { if (requestId === clientSummaryState.requestId) clientSummarySetFeedback(error.message || "Gagal memuat ringkasan.", true); }
  finally { if (requestId === clientSummaryState.requestId) clientSummaryState.loading = false; }
}
window.importJournal30Summary = async function (journalStore) {
  const clientId = String(state.clientId || "").trim();
  if (!clientId || !state.clinicianUnlocked || !state.counselorToken) {
    throw new Error("Login pemeriksa dan klien aktif diperlukan untuk mengisi ringkasan.");
  }
  if (!journalStore || String(journalStore.client_id || "") !== clientId) {
    throw new Error("Data jurnaling tidak cocok dengan klien yang sedang dipilih.");
  }
  const summaryWorkspace = clientSummaryElement("client-summary-workspace");
  const summaryAlreadyOpen = clientSummaryState.clientId === clientId && clientSummaryState.summary &&
    summaryWorkspace && !summaryWorkspace.classList.contains("hidden");
  if (!summaryAlreadyOpen) {
    if (clientSummaryState.clientId !== clientId) { clientSummaryState.summary = null; clientSummaryState.revision = 0; }
    await openClientSummaryWorkspace();
  }
  if (!clientSummaryState.summary || clientSummaryState.clientId !== clientId ||
      clientSummaryState.loading || clientId !== state.clientId) {
    throw new Error("Ringkasan klien belum berhasil dimuat. Coba buka Lembar Ringkasan terlebih dahulu.");
  }

  const summary = JSON.parse(JSON.stringify(clientSummaryState.summary));
  const entries = Object.values(journalStore.entries || {})
    .filter(function (entry) { return entry && entry.observation_metrics; })
    .sort(function (left, right) { return Number(left.day_number) - Number(right.day_number); });
  if (!entries.length) throw new Error("Belum ada entri jurnaling untuk direkap.");

  const average = function (items, key) {
    const values = items.map(function (entry) { return Number(entry.observation_metrics[key]); })
      .filter(function (value) { return Number.isFinite(value) && value >= 1 && value <= 10; });
    return values.length ? values.reduce(function (sum, value) { return sum + value; }, 0) / values.length : null;
  };
  const fmt = function (value) { return value == null ? "belum tersedia" : value.toFixed(1) + "/10"; };
  const firstPhase = entries.filter(function (entry) { return Number(entry.day_number) >= 1 && Number(entry.day_number) <= 10; });
  const lastPhase = entries.filter(function (entry) { return Number(entry.day_number) >= 21 && Number(entry.day_number) <= 30; });
  const avgDistress = average(entries, "distress_or_mood_scale");
  const avgSleep = average(entries, "sleep_quality_scale");
  const avgRegulation = average(entries, "emotion_regulation_ease_scale");
  const overwhelmDays = entries.filter(function (entry) { return Boolean(entry.observation_metrics.overwhelm_flag); })
    .map(function (entry) { return Number(entry.day_number); });
  const comparison = [];
  if (firstPhase.length && lastPhase.length) {
    [["Tekanan/emosi","distress_or_mood_scale"],["Kualitas tidur","sleep_quality_scale"],["Kemudahan regulasi emosi","emotion_regulation_ease_scale"]]
      .forEach(function (item) {
        const early = average(firstPhase, item[1]), late = average(lastPhase, item[1]);
        if (early != null && late != null) {
          const delta = late - early;
          comparison.push(item[0] + ": fase awal " + fmt(early) + ", fase akhir " + fmt(late) +
            " (selisih " + (delta > 0 ? "+" : "") + delta.toFixed(1) + ").");
        }
      });
  }
  const descriptive = "Rekap deskriptif Jurnaling 30 Hari (" + entries.length + "/30 entri): rata-rata tekanan/emosi " +
    fmt(avgDistress) + "; kualitas tidur " + fmt(avgSleep) + "; kemudahan regulasi emosi " + fmt(avgReg) +
    "; tanda kewalahan tercatat " + overwhelmDays.length + " hari" +
    (overwhelmDays.length ? " (hari " + overwhelmDays.join(", ") + ")" : "") + "." +
    (comparison.length ? " Perbandingan fase awal dan akhir: " + comparison.join(" ") :
      " Perbandingan fase awal dan akhir belum tersedia/ belum memadai.");
  const form = summary.clinical_formulation_client_view || (summary.clinical_formulation_client_view = {});
  const highlights = Array.isArray(form.assessment_highlights) ? form.assessment_highlights : [];
  form.assessment_highlights = highlights.filter(function (item) { return item && item.instrument_code !== "JURNAL-30"; });
  form.assessment_highlights.push({
    instrument_code: "JURNAL-30",
    client_friendly_title: "Rekap deskriptif jurnaling 30 hari",
    functional_meaning: descriptive
  });
  const progress = summary.progress_tracking || (summary.progress_tracking = {});
  const priorEngagementNotes = String(progress.session_engagement_note || "").split(/\r?\n/)
    .filter(function (line) { return line.trim().toLowerCase().indexOf("partisipasi jurnaling:") !== 0; });
  progress.session_engagement_note = priorEngagementNotes.concat(
    "Partisipasi jurnaling: " + entries.length + " dari 30 hari; data bersifat laporan diri dan deskriptif."
  ).filter(Boolean).join("\n");
  summary.release_control = Object.assign({}, summary.release_control || {}, {
    release_status: "draft", reviewed_by_practitioner: false, released_at: null
  });
  clientSummaryState.summary = summary;
  clientSummaryLoadIntoForm(summary);
  // Loading the generated draft populates the form and resets dirty; restore the unsaved state afterwards.
  clientSummaryState.dirty = true;
  clientSummarySetFeedback("Rekap jurnaling dimasukkan sebagai draf. Tinjau, edit, lalu simpan secara manual; belum diterbitkan kepada klien.", false);
  const workspace = clientSummaryElement("client-summary-workspace");
  if (workspace) workspace.classList.remove("hidden");
  return { entries: entries.length, overwhelmDays: overwhelmDays.length };
};

async function saveClientSummary(action) {
  if (clientSummaryState.saving) return;
  var clientId = clientSummaryState.clientId, token = String(state.counselorToken || "");
  if (!clientId || clientId !== state.clientId || !token) { clientSummarySetFeedback("Konteks klien berubah. Muat ulang dokumen sebelum menyimpan.", true); return; }
  var summary = clientSummaryCollectForm();
  if (action === "ready" && (summary.clinical_formulation_client_view.diagnostic_or_working_statement.length < 15 || !summary.action_plan.next_session_focus)) {
    clientSummarySetFeedback("Lengkapi gambaran kondisi (minimal 15 karakter) dan fokus sesi berikutnya sebelum menandai Siap Dibahas.", true); return;
  }
  if (action === "discussed") {
    if (!clientSummaryState.summary || !clientSummaryState.summary.release_control || clientSummaryState.summary.release_control.release_status !== "ready_for_discussion") { clientSummarySetFeedback("Tandai dokumen Siap Dibahas dan simpan terlebih dahulu.", true); return; }
    if (!summary.ethics_and_acknowledgment.client_discussed) { clientSummarySetFeedback("Centang konfirmasi diskusi setelah pembahasan benar-benar berlangsung.", true); return; }
    if (!window.confirm("Konfirmasi bahwa ringkasan ini benar-benar telah dibahas bersama klien? Status akan dicatat sebagai Dibahas Bersama Klien.")) return;
  }
  clientSummaryState.saving = true;
  clientSummarySetFeedback("Menyimpan ringkasan ke server…", false);
  try {
    var response = await fetch("/api/client-psychological-summary", {
      method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify({ clientId: clientId, action: action, expectedRevision: clientSummaryState.revision, client_summary: summary })
    });
    var payload = await response.json();
    if (clientId !== state.clientId || token !== state.counselorToken) return;
    if (response.status === 409) throw new Error(payload.message || "Dokumen berubah di perangkat lain. Muat ulang sebelum menyimpan.");
    if (!response.ok || !payload.ok) throw new Error(payload.message || "Penyimpanan gagal.");
    clientSummaryState.revision = Number(payload.revision) || clientSummaryState.revision;
    clientSummaryState.summary = payload.client_summary;
    clientSummaryLoadIntoForm(payload.client_summary);
    clientSummarySetFeedback(action === "ready" ? "Ringkasan tersimpan dan siap dibahas." : action === "discussed" ? "Waktu diskusi berhasil dicatat." : "Draf ringkasan berhasil disimpan.", false);
  } catch (error) { clientSummarySetFeedback(error.message || "Gagal menyimpan ringkasan.", true); }
  finally { clientSummaryState.saving = false; }
}
function bindClientSummaryActions() {
  var open = clientSummaryElement("btn-open-client-summary");
  if (open && !open.dataset.bound) { open.dataset.bound = "1"; open.addEventListener("click", openClientSummaryWorkspace); }
  var bind = function (id, fn) { var node = clientSummaryElement(id); if (node && !node.dataset.bound) { node.dataset.bound = "1"; node.addEventListener("click", fn); } };
  bind("btn-client-summary-save", function () { saveClientSummary("draft"); });
  bind("btn-client-summary-ready", function () { saveClientSummary("ready"); });
  bind("btn-client-summary-discussed", function () { saveClientSummary("discussed"); });
  bind("btn-client-summary-close", function () { var panel = clientSummaryElement("client-summary-workspace"); if (panel) panel.classList.add("hidden"); });
  bind("btn-client-summary-print", function () {
    if (clientSummaryState.dirty) { clientSummarySetFeedback("Ada perubahan yang belum disimpan. Simpan atau tandai Siap Dibahas sebelum membuat PDF.", true); return; }
    var summary = clientSummaryCollectForm();
    if (summary.release_control && summary.release_control.release_status === "draft") { clientSummarySetFeedback("PDF ini masih berstatus Draf Pemeriksa. Simpan dan tinjau sebelum diberikan kepada klien.", true); return; }
    clientSummaryRenderPreview(summary);
    window.print();
  });
  ["cs-edit-client-name","cs-edit-date","cs-edit-session-range","cs-edit-practitioner","cs-edit-formulation","cs-edit-assessment-highlights","cs-edit-triggers","cs-edit-strengths","cs-edit-improvements","cs-edit-focus-areas","cs-edit-engagement","cs-edit-next-focus","cs-edit-home-practice","cs-edit-referral","cs-edit-discussed","cs-edit-discussion-date"].forEach(function (id) {
    var node = clientSummaryElement(id);
    if (node && !node.dataset.bound) { node.dataset.bound = "1"; node.addEventListener("input", function () { clientSummaryState.dirty = true; if (clientSummaryState.summary) clientSummaryRenderPreview(clientSummaryCollectForm()); clientSummarySetFeedback("Perubahan belum disimpan.", false); }); node.addEventListener("change", function () { clientSummaryState.dirty = true; if (clientSummaryState.summary) clientSummaryRenderPreview(clientSummaryCollectForm()); }); }
  });
}

async function initApp() {
  // Bind the client consent signature pad after the DOM is ready.
  initConsentSignaturePad();
  installAsesmenAppBackNavigation();
  var settingsButton = el("btn-counselor-settings");
  var settingsModal = el("counselor-settings-modal");
  var closeSettingsButton = el("btn-close-counselor-settings");
  if (settingsButton && settingsModal && settingsButton.dataset.bound !== "true") {
    settingsButton.dataset.bound = "true";
    settingsButton.addEventListener("click", function () { settingsModal.classList.remove("hidden"); });
    if (closeSettingsButton) closeSettingsButton.addEventListener("click", function () { settingsModal.classList.add("hidden"); });
    settingsModal.addEventListener("click", function (event) {
      if (event.target === settingsModal) settingsModal.classList.add("hidden");
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") settingsModal.classList.add("hidden");
    });
  }
  mountAsesmenPwaControls();
  window.addEventListener("clinical:client-deleted", function(event) {
    const deletedId = event && event.detail && event.detail.clientId;
    if (!deletedId || String(state.clientId) !== String(deletedId)) return;
    state.clientId = "";
    state.clientAccessReady = false;
    state.serverRecord = null;
    state.meta.clientName = "";
    state.meta.normalizedClientName = "";
    state.questionnaireCode = "";
    state.questionnaireLink = null;
    saveClientShareToken("");
    updateShareLinkUI();
  });
  const incomingParams = new URLSearchParams(window.location.search);
  const incomingCode = incomingParams.get("q") || "";
  if (incomingCode) {
    try {
      const response = await fetch("/api/questionnaire-link?code=" + encodeURIComponent(incomingCode), {headers:{Accept:"application/json"},cache:"no-store"});
      const resolved = await response.json().catch(function(){return {};});
      if (!response.ok || !resolved.ok || !resolved.clientId) throw new Error(resolved.message || "Tautan kuisioner tidak valid.");
      const linkedClientId = (incomingParams.get("client") || "").trim();
      if (linkedClientId && linkedClientId !== resolved.clientId) throw new Error("ID Klien pada tautan tidak sesuai dengan kode kuesioner.");
      const expectedSessionKey = incomingParams.get("session") || "";
      const isSessionLink = resolved.module === "session" &&
        SESSION_KEYS.indexOf(resolved.sessionKey) !== -1 && resolved.type === resolved.sessionKey;
      const isSpecialModuleLink = ["affirmative","research"].includes(resolved.module) &&
        resolved.type === resolved.module && !resolved.sessionKey;
      if (!isSessionLink && !isSpecialModuleLink) {
        throw new Error("Metadata tautan tidak menunjuk ke satu sesi atau modul kuesioner yang valid. Pengisian dihentikan.");
      }
      if (isSessionLink && expectedSessionKey &&
          (SESSION_KEYS.indexOf(expectedSessionKey) === -1 || resolved.sessionKey !== expectedSessionKey)) {
        throw new Error("Nomor sesi pada tautan tidak sesuai dengan sesi yang diterbitkan konselor. Minta tautan baru.");
      }
      const expectedModule = incomingParams.get("module") || "";
      if (isSpecialModuleLink && expectedModule && expectedModule !== resolved.module) {
        throw new Error("Jenis modul pada tautan tidak sesuai dengan modul yang diterbitkan konselor.");
      }
      state.clientId = resolved.clientId;
      state.clientDeviceId = getClientDeviceId(resolved.clientId);
      state.clientShareToken = getInitialClientShareToken(resolved.clientId);
      state.questionnaireCode = incomingCode;
      state.questionnaireLink = resolved;
      incomingParams.set("module", resolved.module);
      if (resolved.sessionKey) incomingParams.set("session", resolved.sessionKey);
      history.replaceState(null, "", window.location.pathname + "?" + incomingParams.toString() + window.location.hash);
    } catch (error) {
      state.questionnaireLinkError = error.message || "Tautan kuisioner tidak dapat diverifikasi.";
    }
  }
  // Client form controls are bound below; hydrate and verify the signed session link.
  // invitation before exposing the client portal. Scoring remains separate.
  updateShareLinkUI();
  el("client-full-name").addEventListener("input", renderSessionCards);
  if (el("client-birth-date")) el("client-birth-date").addEventListener("change", updateClientAgePreview);
  if (el("client-id-display")) el("client-id-display").value = state.clientId;
  if (el("btn-next-identity")) el("btn-next-identity").addEventListener("click", function () {
    if (state.clientIdentityLocked && state.serverRecord && state.serverRecord.clientIdentity) {
      el("portal-error").classList.add("hidden");
      var linkedModule = state.questionnaireLink && state.questionnaireLink.module;
      handleSelectSession(linkedModule === "session" ? state.questionnaireLink.sessionKey : linkedModule);
      return;
    }
    var required = ["client-full-name","client-birth-date","client-address","client-gender","client-education","client-occupation"];
    var invalid = required.find(function (id) { var node = el(id); return !node || !node.value.trim(); });
    var age = calculateClientAge(el("client-birth-date").value);
    var ageYears = calculateClientAgeYears(el("client-birth-date").value);
    if (invalid || !age || ageYears === null || ageYears < 18) {
      el("portal-error").textContent = ageYears !== null && ageYears < 18
        ? "Kuesioner ini hanya untuk klien dewasa berusia 18 tahun ke atas. Riwayat masa kecil dijawab secara retrospektif oleh klien dewasa."
        : (!age && el("client-birth-date").value ? "Tanggal lahir tidak valid atau berada di masa depan." : "Mohon lengkapi seluruh kolom wajib sebelum melanjutkan.");
      el("portal-error").classList.remove("hidden");
      if (invalid) el(invalid).focus();
      return;
    }
    el("portal-error").classList.add("hidden");
    var linkedModule = state.questionnaireLink && state.questionnaireLink.module;
    handleSelectSession(linkedModule === "session" ? state.questionnaireLink.sessionKey :
      (["affirmative","research"].includes(linkedModule) ? linkedModule : (new URLSearchParams(window.location.search).get("session") || "sesi1")));
  });

  if (el("client-id-custom-input")) {
    el("client-id-custom-input").addEventListener("input", function (e) {
      var val = e.target.value.trim();
      if (val) {
        state.clientId = val;
        state.clientDeviceId = getClientDeviceId(val);
        state.clientAccessReady = false;
        saveClientIdToStorage(val);
        saveClientShareToken("");
        updateShareLinkUI();
        syncClientSessionFromServer().then(function () { if (state.clinicianUnlocked) loadClinicalDocumentation(); });
      }
    });
  }

  if (el("btn-new-client-id")) {
    el("btn-new-client-id").addEventListener("click", async function () {
      var button = el("btn-new-client-id");
      var status = el("clinician-client-status");
      if (!state.counselorToken || !state.clinicianUnlocked) {
        if (status) status.textContent = "Login konselor diperlukan untuk membuat ID Klien.";
        return;
      }
      if (button) { button.dataset.creating = "true"; button.disabled = true; button.textContent = "Membuat ID..."; }
      if (status) status.textContent = "Menyimpan ID Klien baru ke server...";
      try {
        var response = await fetch("/api/client-register", {
          method:"POST",
          headers:{ "Content-Type":"application/json", Authorization:"Bearer " + state.counselorToken },
          body:JSON.stringify({})
        });
        var data = await response.json().catch(function () { return {}; });
        if (!response.ok || !data.ok || !data.client || !data.client.clientId) {
          throw new Error(data.message || "ID Klien belum berhasil dibuat.");
        }
        await selectCounselorClient(data.client.clientId);
        if (window.refreshPsychToolsClientList) await window.refreshPsychToolsClientList();
        if (status) status.textContent = "ID Klien " + data.client.clientId + " berhasil dibuat dan disimpan. ID ini dapat dipilih kembali kapan saja.";
      } catch (error) {
        if (status) status.textContent = error.message || "Pembuatan ID Klien gagal. Data lama tetap aman.";
      } finally {
        if (button) { delete button.dataset.creating; button.disabled = false; button.textContent = "Buat ID Klien Baru"; }
      }
    });
  }

  if (el("btn-copy-client-link")) {
    el("btn-copy-client-link").addEventListener("click", async function () {
      try {
        const result = await createAndCopyQuestionnaireLink("research", true);
        if (el("client-share-link-input")) { el("client-share-link-input").value = result.url; el("client-share-link-input").dataset.clientId = state.clientId; }
        el("btn-copy-client-link").textContent = "Link Penelitian Tersalin";
        setTimeout(function(){ el("btn-copy-client-link").textContent = "Salin Link Klien"; }, 1600);
      } catch (error) { alert(error.message || "Gagal membuat link penelitian."); }
    });
  }

  if (el("btn-reset-client-device")) {
    el("btn-reset-client-device").addEventListener("click", async function () {
      var status = el("clinician-client-status");
      if (!state.clientId) { if (status) status.textContent = "Pilih ID Klien terlebih dahulu."; return; }
      if (!window.confirm("Reset akses perangkat klien " + state.clientId + "? Semua tautan lama klien ini berhenti berlaku. Kirim tautan baru setelahnya.")) return;
      try {
        await reissueClientShareToken();
        if (status) status.textContent = "Akses perangkat direset. Buat dan kirim tautan baru dari kartu Kuesioner atau Jurnaling.";
      } catch (error) { if (status) status.textContent = error.message || "Reset akses belum berhasil."; }
    });
  }

  if (el("btn-reissue-client-link")) {
    el("btn-reissue-client-link").addEventListener("click", async function () {
      try {
        const target = state.meta.activeSessionKey || "sesi1";
        const result = await createAndCopyQuestionnaireLink(target, true);
        alert("Tautan baru untuk " + (SESSION_CONFIG[target]?.label || target) + " berhasil dibuat. " + result.url);
      } catch (error) { alert(error.message || "Gagal membuat ulang tautan sesi."); }
    });
  }

  if (el("btn-share-client-link-wa")) {
    el("btn-share-client-link-wa").addEventListener("click", async function () {
      try {
        const targetSession = state.meta.activeSessionKey || "sesi1";
        const link = await createAndCopyQuestionnaireLink(targetSession, false);
        const title = SESSION_CONFIG[targetSession]?.label || "Sesi";
        const message = "Halo, silakan isi kuisioner " + title + " melalui tautan khusus berikut: " + link.url;
        window.open("https://wa.me/?text=" + encodeURIComponent(message), "_blank", "noopener,noreferrer");
      } catch (error) { alert(error.message || "Gagal membuat tautan sesi."); }
    });
  }

  if (el("counselor-profile-avatar")) {
    el("counselor-profile-avatar").addEventListener("click", openCounselorProfileEditor);
  }
  if (el("btn-close-counselor-profile")) el("btn-close-counselor-profile").addEventListener("click", closeCounselorProfileEditor);
  if (el("btn-cancel-counselor-profile")) el("btn-cancel-counselor-profile").addEventListener("click", closeCounselorProfileEditor);
  if (el("btn-save-counselor-profile")) el("btn-save-counselor-profile").addEventListener("click", saveCounselorProfile);
  if (el("counselor-profile-modal")) {
    el("counselor-profile-modal").addEventListener("click", function (event) {
      if (event.target === el("counselor-profile-modal")) closeCounselorProfileEditor();
    });
  }
  if (el("counselor-profile-photo-input")) {
    el("counselor-profile-photo-input").addEventListener("change", async function (event) {
      var file = event.target.files && event.target.files[0];
      if (!file) return;
      try {
        state.counselorProfileDraftPhoto = await compressCounselorPhoto(file);
        updateCounselorProfilePreview(state.counselorProfileDraftPhoto);
        el("counselor-profile-error").classList.add("hidden");
      } catch (err) {
        state.counselorProfileDraftPhoto = "";
        event.target.value = "";
        el("counselor-profile-error").textContent = err.message || "Foto tidak dapat diproses.";
        el("counselor-profile-error").classList.remove("hidden");
      }
    });
  }

  el("btn-begin-quiz").addEventListener("click", async function () {
    if (!el("consent-checkbox").checked || !signaturePadHasInk) {
      el("consent-error").textContent = !el("consent-checkbox").checked
        ? "Centang persetujuan dan bubuhkan tanda tangan sebelum melanjutkan."
        : "Tanda tangan elektronik wajib dibubuhkan sebelum melanjutkan.";
      el("consent-error").classList.remove("hidden");
      return;
    }
    el("consent-error").classList.add("hidden");
    var compactConsentSignature = "";
    try {
      compactConsentSignature = captureCompactConsentSignature();
    } catch (signatureError) {
      el("consent-error").textContent = signatureError && signatureError.message
        ? signatureError.message : "Tanda tangan elektronik belum dapat diproses. Coba bubuhkan ulang.";
      el("consent-error").classList.remove("hidden");
      return;
    }
    state.meta.consent = {
      accepted: true, version: state.affirmativeClientFlow ? "lgbtq-hiv-awareness-consent-2026-12-v1" : "consent-2026-12-05-v1",
      acceptedAt: new Date().toISOString(), clientName: state.meta.clientName,
      sessionKey: state.meta.activeSessionKey, signatureMethod: "touchscreen-or-pointer",
      signatureDataUrl: compactConsentSignature
    };
    var baseConsentLog = state.affirmativeClientFlow
      ? { accepted: true, version: "lgbtq-hiv-awareness-consent-2026-12-v1", acceptedAt: state.meta.consent.acceptedAt, clientNameAtConsent: state.meta.clientName }
      : (window.ClinicalGovernanceSuite
        ? window.ClinicalGovernanceSuite.buildConsentRecord(state.meta.clientName, true)
        : { accepted: true, version: "consent-2026-12-07-v2", acceptedAt: new Date().toISOString(), clientNameAtConsent: state.meta.clientName });
    // Pemberitahuan pemrosesan otomatis ada di formulir yang ditandatangani klien.
    var qwenConsentSelected = Boolean(el("consent-auto-processing-notice"));
    state.consentLog = Object.assign({}, baseConsentLog, {
      aiProcessingConsent: false,
      aiQwenConsent: qwenConsentSelected,
      aiQwenConsentVersion: qwenConsentSelected ? "qwen-client-ai-consent-2026-12-v1" : null,
      aiQwenConsentProvider: qwenConsentSelected ? "qwen" : null,
      aiMultiProviderConsentVersion: qwenConsentSelected ? "five-provider-client-ai-consent-2026-12-v2" : null,
      signatureMethod: "touchscreen-or-pointer",
      signatureDataUrl: state.meta.consent.signatureDataUrl
    });
    var consentSaved = await pushClientProgressToServer({
      clientName: state.meta.clientName, sessionKey: state.meta.activeSessionKey,
      completed: false, consentLog: state.consentLog
    });
    if (!consentSaved) {
      el("consent-error").textContent = "Persetujuan belum berhasil dicatat ke server. " +
        (state.lastClientSaveError ? "Rincian: " + state.lastClientSaveError : "Periksa koneksi dan coba kembali.");
      el("consent-error").classList.remove("hidden");
      return;
    }
    if (state.researchClientFlow) {
      initResearchClientModule();
      showView("lgbtq");
      return;
    }
    if (state.affirmativeClientFlow) {
      var affirmativeData = Object.assign({}, state.lgbtqAffirmative || {}, {
        enabled: true, consentConfirmed: true,
        clientConsent: {
          accepted: true, version: "lgbtq-hiv-awareness-consent-2026-12-v1",
          acceptedAt: state.meta.consent.acceptedAt, clientName: state.meta.clientName,
          signatureMethod: "touchscreen-or-pointer",
          signatureDataUrl: state.meta.consent.signatureDataUrl
        }
      });
      var affirmativeSaved = await pushClientProgressToServer({
        clientName: state.meta.clientName, sessionKey: state.meta.activeSessionKey,
        completed: false, lgbtqAffirmative: affirmativeData
      });
      if (!affirmativeSaved) {
        el("consent-error").textContent = "Persetujuan kuisioner khusus belum berhasil dicatat. Silakan coba kembali.";
        el("consent-error").classList.remove("hidden");
        return;
      }
      state.lgbtqAffirmative = Object.assign({}, affirmativeData, affirmativeSaved.lgbtqAffirmative || {});
      if (window.LgbtqAffirmativeModule) window.LgbtqAffirmativeModule.applyLgbtqDataToUI(state.lgbtqAffirmative);
      showView("lgbtq");
      return;
    }
    try { buildQuestionQueue(state.meta.activeSessionKey); }
    catch (queueError) {
      el("consent-error").textContent = queueError.message || "Bank pertanyaan sesi tidak dapat diverifikasi. Silakan hubungi konselor.";
      el("consent-error").classList.remove("hidden");
      return;
    }
    scheduleClientDraftSave();
    renderCurrentQuestion();
    showView("quiz");
  });

  el("btn-next-question").addEventListener("click", function () {
    var currentItem = state.queue[state.currentIndex];
    if (currentItem && currentItem.instrumentId && currentItem.kind !== "bullying-context") {
      var currentInstrument = INSTRUMENTS[currentItem.instrumentId];
      if (currentInstrument && currentItem.itemIndex === currentInstrument.items.length - 1) {
        var timingEntry = state.timingByInstrument[currentItem.instrumentId];
        if (timingEntry && !timingEntry.finishedAt) timingEntry.finishedAt = Date.now();
      }
    }
    if (state.currentIndex < state.queue.length - 1) {
      state.currentIndex += 1;
      renderCurrentQuestion();
    } else {
      completeActiveSession();
    }
  });

  el("btn-cancel-pin").addEventListener("click", function () {
    el("clinician-username-input").value = "";
    el("clinician-password-input").value = "";
    el("pin-error").classList.add("hidden");
    el("clinician-username-input").focus();
  });

  var passwordVisibilityButton = el("btn-toggle-login-password");
  if (passwordVisibilityButton) {
    passwordVisibilityButton.addEventListener("click", function () {
      var passwordInput = el("clinician-password-input");
      if (!passwordInput) return;
      var reveal = passwordInput.type === "password";
      passwordInput.type = reveal ? "text" : "password";
      passwordVisibilityButton.setAttribute("aria-pressed", reveal ? "true" : "false");
      passwordVisibilityButton.setAttribute("aria-label", reveal ? "Sembunyikan password" : "Tampilkan password");
    });
  }

  window.addEventListener("asesmen:counselor-session-expired", function () {
    state.counselorToken = "";
    state.clinicianUnlocked = false;
    setSavedCounselorToken("");
    var authBox = el("clinician-auth-box");
    var reportPanel = el("clinician-report-panel");
    if (authBox) authBox.classList.remove("hidden");
    if (reportPanel) reportPanel.classList.add("hidden");
    var passwordInput = el("clinician-password-input");
    var usernameInput = el("clinician-username-input");
    if (passwordInput) passwordInput.value = "";
    if (usernameInput) usernameInput.value = "";
    var errorNode = el("pin-error");
    if (errorNode) {
      errorNode.textContent = "Sesi konselor berakhir atau ditolak server. Silakan login kembali.";
      errorNode.classList.remove("hidden");
    }
    showView("clinician");
    updateWallpaperBackground();
    updateCounselorHeader();
  });

  el("btn-counselor-logout").addEventListener("click", function () {
    // Revoke the persistent HttpOnly session cookie before clearing local state.
    fetch("/api/logout", { method: "POST", cache: "no-store" }).catch(function () {});
    state.counselorToken = "";
    state.clinicianUnlocked = false;
    setSavedCounselorToken("");
    el("clinician-password-input").value = "";
    el("clinician-auth-box").classList.remove("hidden");
    el("clinician-report-panel").classList.add("hidden");
    el("pin-error").classList.add("hidden");
    el("clinician-username-input").value = "";

    stopCounselorNotificationPolling();
    var notificationPanel = el("counselor-notification-panel");
    var notificationButton = el("btn-counselor-notifications");
    if (notificationPanel) notificationPanel.classList.add("hidden");
    if (notificationButton) notificationButton.setAttribute("aria-expanded", "false");

    showView("clinician");
    updateWallpaperBackground();
    updateCounselorHeader();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  el("btn-counselor-notifications").addEventListener("click", function (event) {
    event.stopPropagation();
    var panel = el("counselor-notification-panel");
    var button = el("btn-counselor-notifications");
    if (!panel || !button) return;
    var willOpen = panel.classList.contains("hidden");
    panel.classList.toggle("hidden", !willOpen);
    button.setAttribute("aria-expanded", willOpen ? "true" : "false");
    if (willOpen) {
      loadCounselorNotifications();
      if (!document.hidden) startCounselorNotificationPolling();
    } else {
      stopCounselorNotificationPolling();
    }
  });

  el("btn-enable-counselor-notifications").addEventListener("click", enableCounselorPushNotifications);

  document.addEventListener("click", function (event) {
    var panel = el("counselor-notification-panel");
    var button = el("btn-counselor-notifications");
    if (!panel || !button) return;
    if (!panel.contains(event.target) && !button.contains(event.target)) {
      panel.classList.add("hidden");
      button.setAttribute("aria-expanded", "false");
      stopCounselorNotificationPolling();
    }
  });

  var notificationList = el("counselor-notification-list");
  if(notificationList)notificationList.addEventListener("click",function(event){
    var button=event.target.closest("[data-notification-read]");
    if(!button)return;
    button.disabled=true;
    button.textContent="Menyimpan…";
    markCounselorNotificationRead(button.dataset.notificationRead);
  });
  var refreshNotificationsButton = el("btn-refresh-counselor-notifications");
  if (refreshNotificationsButton) refreshNotificationsButton.addEventListener("click", loadCounselorNotifications);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden || !state.counselorToken) { stopCounselorNotificationPolling(); return; }
    loadCounselorNotifications(); startCounselorNotificationPolling();
  });

  el("btn-verify-pin").addEventListener("click", async function () {
    var userInput = el("clinician-username-input") ? el("clinician-username-input").value.trim() : "";
    var pwd = el("clinician-password-input") ? el("clinician-password-input").value : "";
    if (!userInput || !pwd) {
      el("pin-error").textContent = "Silakan lengkapi User dan Password.";
      el("pin-error").classList.remove("hidden");
      return;
    }
    try {
      var token = await requestCounselorLogin(pwd, userInput);
      state.counselorToken = token;
      setSavedCounselorToken(token);
      state.clinicianUnlocked = true;
      await loadCounselorProfile();
      el("pin-error").classList.add("hidden");
      el("clinician-auth-box").classList.add("hidden");
      el("clinician-report-panel").classList.remove("hidden");
      window.dispatchEvent(new Event("counselor:dashboard-ready"));
      updateWallpaperBackground();
      updateCounselorHeader();
      await syncClientSessionFromServer();
      if (window.refreshPsychToolsClientList) await window.refreshPsychToolsClientList();
      await loadClinicalDocumentation();
      counselorNotificationSeenIds = null;
      await loadCounselorNotifications();
      startCounselorNotificationPolling();
      renderClinicianReport();
    } catch (err) {
      state.clinicianUnlocked = false;
      setSavedCounselorToken("");
      el("pin-error").textContent = err.message || "User atau password salah. Silakan coba lagi.";
      el("pin-error").classList.remove("hidden");
    }
  });

  el("btn-save-clinical-documentation").addEventListener("click", saveClinicalDocumentation);
  bindClientSummaryActions();
  if (el("btn-report-save-content")) el("btn-report-save-content").addEventListener("click", function() { saveClinicalReportContent(true); });
  if (el("btn-report-finalize")) el("btn-report-finalize").addEventListener("click", finalizeClinicalReportStatus);
  if (el("btn-report-archive")) el("btn-report-archive").addEventListener("click", archiveClinicalReportStatus);
  if (el("btn-report-reopen")) el("btn-report-reopen").addEventListener("click", reopenClinicalReportStatus);
  if (el("chk-ack-critical-flags")) el("chk-ack-critical-flags").addEventListener("change", function () {
    var list = el("critical-flags-list");
    if (list) list.querySelectorAll(".critical-item-check").forEach(function (node) { node.checked = this.checked; }, this);
  });
  if (el("finalize-confirm-modal")) {
    var finalizeModal = el("finalize-confirm-modal");
    var cancelFinalize = finalizeModal.querySelector("[data-confirm-cancel]");
    var submitFinalize = finalizeModal.querySelector("[data-confirm-submit]");
    if (cancelFinalize) cancelFinalize.addEventListener("click", closeClinicalFinalizeModal);
    if (submitFinalize) submitFinalize.addEventListener("click", submitClinicalReportFinalization);
    finalizeModal.addEventListener("click", function (event) { if (event.target === finalizeModal) closeClinicalFinalizeModal(); });
    document.addEventListener("keydown", function (event) { if (event.key === "Escape" && !finalizeModal.hidden) closeClinicalFinalizeModal(); });
  }

  // Sesi 1–21 dapat dibagikan secara terpisah setelah ID klien terverifikasi.
  // Sesi lain tetap terkunci; K1/K2 menggunakan alur HIV/Psikososial terpisah.

  el("btn-print-pdf").addEventListener("click", function () {
    buildPrintableDocument();
    window.print();
  });

  el("btn-copy-summary").addEventListener("click", function () {
    if (!state.lastComputed) return;
    var txt = createCounselorSummaryText();
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt);
    }
    el("btn-copy-summary").textContent = "Tersalin";
    setTimeout(function () { el("btn-copy-summary").textContent = "Salin Ringkasan"; }, 1500);
  });

  el("btn-share-wa").addEventListener("click", function () {
    if (!state.lastComputed) return;
    var txt = createCounselorSummaryText();
    window.open("https://wa.me/?text=" + encodeURIComponent(txt), "_blank", "noopener,noreferrer");
  });

  renderSessionCards();
  renderQuestionnairePermissionButtons();
  // The app opens on counselor login by default. Client questionnaire links
  // keep their existing flow when an explicit client ID is present in the URL.
  var launchParams = new URLSearchParams(window.location.search);
  var launchClientId = (launchParams.get("client") || launchParams.get("clientId") || "").trim();
  var launchAccessToken = new URLSearchParams(window.location.hash.replace(/^#/, "")).get("access") || "";
  // Require the share token as well as a client identifier. This prevents a
  // stale query string from opening the questionnaire instead of counselor login.
  var hasExplicitClientLink = Boolean((state.questionnaireLink && state.questionnaireCode) || (launchClientId && /^[A-Za-z0-9_-]{24,256}$/.test(launchAccessToken)));
  if (state.questionnaireLinkError) {
    showQuestionnairesDisabled(state.questionnaireLinkError);
    return;
  }
  if (state.questionnaireCode || hasExplicitClientLink || launchParams.has("module") || launchParams.has("session")) {
    var questionnaireLink = state.questionnaireLink;
    var module = questionnaireLink && questionnaireLink.module ? questionnaireLink.module : "";
    var sessionKey = module === "session" ? questionnaireLink.sessionKey : "";
    var isSessionLink = module === "session" && SESSION_KEYS.indexOf(sessionKey) !== -1 &&
      questionnaireLink.type === sessionKey;
    var isSpecialModuleLink = ["affirmative","research"].includes(module) &&
      questionnaireLink.type === module && !questionnaireLink.sessionKey;
    if (!questionnaireLink || (!isSessionLink && !isSpecialModuleLink)) {
      showQuestionnairesDisabled("Tautan ini tidak valid atau bukan tautan kuesioner khusus yang dapat dibagikan. Minta tautan terbaru kepada konselor.");
      return;
    }
    state.meta.activeSessionKey = isSessionLink ? sessionKey : module;
    state.selectedIds = isSessionLink ? SESSION_CONFIG[sessionKey].instruments.slice() : [];
    state.sessionAccess = SESSION_KEYS.reduce(function (access, key) {
      access[key] = isSessionLink && key === sessionKey;
      return access;
    }, {});
    try { await syncClientSessionFromServer(); } catch (_) {}
    if (!state.clientAccessReady) {
      showQuestionnairesDisabled("Akses klien belum berhasil diverifikasi. Pastikan tautan lengkap dan masih berlaku, lalu coba lagi.");
      return;
    }
    if (isSpecialModuleLink) {
      var specialPermissions = state.serverRecord && state.serverRecord.allowedQuestionnaires || {};
      var specialAllowed = module === "affirmative"
        ? specialPermissions.lgbtqHivAwareness === true
        : specialPermissions.hivResearch === true;
      if (!specialAllowed) {
        showQuestionnairesDisabled("Izin konselor untuk modul kuesioner khusus ini sudah tidak aktif. Hubungi konselor untuk tautan baru.");
        return;
      }
    }
    if (isSessionLink && state.serverRecord && Array.isArray(state.serverRecord.completedSessions) &&
        state.serverRecord.completedSessions.includes(sessionKey)) {
      updateClientCompletionScreen();
      showView("done");
      return;
    }
    state.researchClientFlow = false;
    state.affirmativeClientFlow = false;
    showView("portal");
    return;
  }
  if (state.counselorToken) {
    // Upgrade a still-valid legacy session to an HttpOnly persistent cookie
    // without forcing the owner to sign in again after this deployment.
    try {
      var upgradeResponse = await fetch("/api/session/upgrade", {
        method: "POST",
        headers: { "Authorization": "Bearer " + state.counselorToken },
        cache: "no-store"
      });
      var upgradeData = await upgradeResponse.json().catch(function () { return {}; });
      if (upgradeResponse.ok && upgradeData.ok && upgradeData.token) {
        state.counselorToken = upgradeData.token;
        state.clinicianUnlocked = true;
        setSavedCounselorToken(upgradeData.token);
      } else if (upgradeResponse.status === 401) {
        state.counselorToken = "";
        state.clinicianUnlocked = false;
        setSavedCounselorToken("");
      }
    } catch (_) {}
    if (state.counselorToken) await loadCounselorProfile();
  }
  openClinicianDashboard();
  if (state.counselorToken) { loadCounselorNotifications(); startCounselorNotificationPolling(); }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}

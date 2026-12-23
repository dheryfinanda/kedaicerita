import { runDrawingAiParallel, isDrawingAiProcessingAvailable } from "./drawing-ai-parallel.js";

const LINK_PREFIX = "drawing-link:";
const RESULT_PREFIX = "drawing-result:";
const LINK_TTL_SECONDS = 7 * 24 * 60 * 60;
const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const PHOTO_KINDS = ["htp"];
const ANSWER_FIELDS = [
  "story", "household", "treeDescription", "personDescription",
  "firstDrawn", "feeling", "anythingElse"
];

const DRAWING_CLEANUP_PREFIX = "drawing-cleanup-pending:";

function isSafeDrawingCleanupTask(task) {
  if (!task || task.schemaVersion !== 1 ||
      typeof task.clientId !== "string" || !/^[A-Za-z0-9_-]{1,100}$/.test(task.clientId) ||
      typeof task.sessionId !== "string" || !/^[A-Za-z0-9_-]{16,40}$/.test(task.sessionId) ||
      !Array.isArray(task.keys) || task.keys.length < 1 || task.keys.length > 4) return false;
  const expectedPrefix = "drawing/" + task.clientId + "/" + task.sessionId + "/";
  return task.keys.every(key => typeof key === "string" &&
    key.startsWith(expectedPrefix) &&
    /^[A-Za-z0-9_-]+\.(?:webp|jpg)$/.test(key.slice(expectedPrefix.length)));
}

async function queueAndCleanupDrawingPhotos(env, clientId, sessionId, keys) {
  const taskKey = DRAWING_CLEANUP_PREFIX + clientId + ":" + sessionId;
  const task = {
    schemaVersion:1, clientId, sessionId, keys:[...new Set(keys)],
    attempts:0, createdAt:new Date().toISOString(), updatedAt:new Date().toISOString()
  };
  if (!isSafeDrawingCleanupTask(task)) {
    console.error("drawing_photo_cleanup_rejected");
    return {pending:true, reason:"invalid_task"};
  }
  let queued = false;
  try {
    await env.ASESMEN_KV.put(taskKey, JSON.stringify(task));
    queued = true;
  } catch (_) {
    console.error("drawing_photo_cleanup_queue_unavailable");
  }
  let failed = false;
  for (const key of task.keys) {
    try { await env.DRAWING_PHOTOS.delete(key); }
    catch (_) { failed = true; }
  }
  if (!failed) {
    if (queued) {
      try { await env.ASESMEN_KV.delete(taskKey); }
      catch (_) { failed = true; }
    }
    return {pending:failed};
  }
  if (queued) {
    task.attempts = 1;
    task.lastAttemptAt = new Date().toISOString();
    try { await env.ASESMEN_KV.put(taskKey, JSON.stringify(task)); } catch (_) {}
  }
  console.error("drawing_photo_cleanup_deferred", {queued});
  return {pending:true};
}

export async function dispatchDrawingPhotoCleanup(env) {
  if (!env?.ASESMEN_KV || !env?.DRAWING_PHOTOS ||
      typeof env.ASESMEN_KV.list !== "function" ||
      typeof env.DRAWING_PHOTOS.delete !== "function") return {processed:0, failed:0};
  // A malformed or non-advancing KV cursor must not trap the scheduled
  // Worker in an unbounded pagination loop. Deduplicate task keys because a
  // faulty page may be repeated; leave unscanned tasks in KV for the next Cron.
  const taskKeys = new Set();
  const seenCursors = new Set();
  let cursor;
  let failed = 0;
  let pageCount = 0;
  while (true) {
    let page;
    try {
      page = await env.ASESMEN_KV.list({
        prefix:DRAWING_CLEANUP_PREFIX, limit:1000, ...(cursor ? {cursor} : {})
      });
    } catch (_) {
      failed += 1;
      console.error("drawing_photo_cleanup_scan_failed", {pageCount});
      return {processed:0, failed};
    }
    if (!page || !Array.isArray(page.keys)) {
      failed += 1;
      console.error("drawing_photo_cleanup_page_invalid", {pageCount});
      return {processed:0, failed};
    }
    for (const item of page.keys) {
      if (!item || typeof item.name !== "string" || !item.name.startsWith(DRAWING_CLEANUP_PREFIX)) {
        failed += 1;
        console.error("drawing_photo_cleanup_key_invalid", {pageCount});
        return {processed:0, failed};
      }
      taskKeys.add(item.name);
    }
    if (page.list_complete === true) break;
    const nextCursor = page.cursor;
    if (typeof nextCursor !== "string" || !nextCursor || seenCursors.has(nextCursor) || pageCount >= 9999) {
      failed += 1;
      console.error("drawing_photo_cleanup_pagination_incomplete", {pageCount});
      break;
    }
    seenCursors.add(nextCursor);
    cursor = nextCursor;
    pageCount += 1;
  }

  let processed = 0;
  for (const taskKey of taskKeys) {
    let task = null;
    try { task = JSON.parse(await env.ASESMEN_KV.get(taskKey) || "null"); } catch (_) {}
    if (!isSafeDrawingCleanupTask(task) ||
        taskKey !== DRAWING_CLEANUP_PREFIX + task.clientId + ":" + task.sessionId) {
      failed += 1;
      console.error("drawing_photo_cleanup_task_invalid");
      continue;
    }
    let taskFailed = false;
    for (const key of task.keys) {
      try { await env.DRAWING_PHOTOS.delete(key); }
      catch (_) { taskFailed = true; }
    }
    if (taskFailed) {
      task.attempts = Math.min(1000000, Number(task.attempts || 0) + 1);
      task.lastAttemptAt = new Date().toISOString();
      task.updatedAt = task.lastAttemptAt;
      try { await env.ASESMEN_KV.put(taskKey, JSON.stringify(task)); } catch (_) {}
      failed += 1;
      continue;
    }
    try {
      await env.ASESMEN_KV.delete(taskKey);
      processed += 1;
    } catch (_) { failed += 1; }
  }
  return {processed, failed};
}

function opaqueToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function cleanText(value, max = 2000) {
  return String(value == null ? "" : value).normalize("NFKC").trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").slice(0, max);
}
function normalizeWhatsApp(value) {
  let digits = String(value || "").replace(/\D/g, "");
  if (digits.startsWith("0")) digits = "62" + digits.slice(1);
  else if (digits.startsWith("8")) digits = "62" + digits;
  return digits.slice(0, 15);
}
function isValidPhotoPayload(file, bytes) {
  if (!file || !bytes || bytes.byteLength < 4) return false;
  const view = new Uint8Array(bytes);
  if (file.type === "image/jpeg") {
    // Require both JPEG start-of-image and end-of-image markers; a MIME label
    // plus a three-byte prefix is not sufficient to accept a truncated upload.
    return view.byteLength >= 4 &&
      view[0] === 0xff && view[1] === 0xd8 &&
      view[view.byteLength - 2] === 0xff && view[view.byteLength - 1] === 0xd9;
  }
  if (file.type === "image/webp") {
    if (view.byteLength < 20 ||
        String.fromCharCode(...view.slice(0,4)) !== "RIFF" ||
        String.fromCharCode(...view.slice(8,12)) !== "WEBP") return false;
    const data = new DataView(bytes);
    if (data.getUint32(4, true) !== view.byteLength - 8) return false;
    // Walk RIFF chunks, checking declared sizes and padding. This rejects a
    // header-only/truncated payload while allowing additional WebP metadata chunks.
    let offset = 12;
    let chunks = 0;
    while (offset + 8 <= view.byteLength) {
      const chunkSize = data.getUint32(offset + 4, true);
      if (chunkSize < 1) return false;
      const next = offset + 8 + chunkSize + (chunkSize % 2);
      if (next > view.byteLength) return false;
      offset = next;
      chunks += 1;
    }
    return chunks > 0 && offset === view.byteLength;
  }
  return false;
}
function drawingCheckpointCanonical(record) {
  return JSON.stringify({
    domain:"asesmen-klinis-app:drawing-ai-checkpoint",
    version:1,
    clientId:String(record.clientId||""),
    sessionId:String(record.sessionId||""),
    issuedBy:String(record.issuedBy||""),
    issuedByRole:String(record.issuedByRole||""),
    linkTokenHash:String(record.linkTokenHash||""),
    status:String(record.status||""),
    consentAccepted:record.consent?.accepted===true,
    consentVersion:String(record.consent?.version||""),
    consentAcceptedAt:String(record.consent?.acceptedAt||""),
    aiConsentAccepted:record.aiConsent?.accepted===true,
    aiConsentVersion:String(record.aiConsent?.version||""),
    aiConsentAcceptedAt:String(record.aiConsent?.acceptedAt||""),
    aiConsentProviders:Array.isArray(record.aiConsent?.providers)?record.aiConsent.providers:[],
    photos:record.photos||{},
    answers:record.answers||{}
  });
}
function drawingHmacSecret(env) {
  return String(env.CLINICAL_AUDIT_HMAC_KEY_V1||env.CLINICAL_AUDIT_HMAC_KEY||"");
}
async function signDrawingCheckpoint(env,record) {
  const secret=drawingHmacSecret(env);
  if(new TextEncoder().encode(secret).byteLength<32) throw new Error("DRAWING_CHECKPOINT_HMAC_KEY_UNAVAILABLE");
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const mac=new Uint8Array(await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(drawingCheckpointCanonical(record))));
  let binary="";for(const byte of mac)binary+=String.fromCharCode(byte);
  return {keyId:String(env.CLINICAL_AUDIT_HMAC_KEY_ID||"clinical-ai-audit-v1"),mac:btoa(binary).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"")};
}
async function verifyDrawingCheckpoint(env,record) {
  const signature=record?.aiCheckpointHmac;
  const secret=drawingHmacSecret(env);
  if(new TextEncoder().encode(secret).byteLength<32||!signature||typeof signature.mac!=="string") return false;
  try {
    const encoded=signature.mac.replace(/-/g,"+").replace(/_/g,"/");
    const binary=atob(encoded+"=".repeat((4-encoded.length%4)%4));
    const mac=Uint8Array.from(binary,ch=>ch.charCodeAt(0));
    const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["verify"]);
    return await crypto.subtle.verify("HMAC",key,mac,new TextEncoder().encode(drawingCheckpointCanonical(record)));
  } catch (_) { return false; }
}

function responseHeaders(extra = {}) {
  return Object.assign({
    "Cache-Control": "no-store, no-cache, must-revalidate, private, max-age=0",
    "Pragma": "no-cache",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Cross-Origin-Resource-Policy": "same-origin"
  }, extra);
}
function isClinicalReviewer(actor) {
  return Boolean(actor && (actor.role === "psychologist" || actor.role === "psychiatrist"));
}
// Keputusan pemilik: akun Owner (Peer Counselor) boleh membaca dan meninjau hasil, tetapi hanya untuk
// kiriman yang persetujuannya menyebut konselor. Kiriman dengan persetujuan lama tetap khusus psikolog/psikiater.
const DRAWING_CONSENT_VERSION = "drawing-consent-2026-12-v3";
function isResultViewer(actor) {
  return isClinicalReviewer(actor) || Boolean(actor && actor.role === "counselor");
}
function canSeeRecord(actor, record) {
  return isClinicalReviewer(actor) || record?.consent?.version === DRAWING_CONSENT_VERSION;
}
function hasDangerSignal(answers) {
  const text = ANSWER_FIELDS.map(key => String(answers[key] || "")).join(" ").toLowerCase();
  return /bunuh diri|mengakhiri hidup|ingin mati|ingin mengakhiri hidup|menyakiti diri|melukai diri|tidak ingin hidup|rencana bunuh diri|disakiti secara seksual|kekerasan seksual|sedang mengalami kekerasan|tidak aman di rumah/.test(text);
}

export function createDrawingSessionApi(deps) {
  const { jsonResponse, readJson, authenticateCounselor, validClientId, sha256Hex, notifyCounselorOfEvent, appendClinicalAudit, callClientAccessLock } = deps;

  async function readLink(token, env) {
    if (!/^[A-Za-z0-9_-]{40,80}$/.test(token || "")) return null;
    const hash = await sha256Hex(token);
    let link = null;
    try { link = JSON.parse(await env.ASESMEN_KV.get(LINK_PREFIX + hash) || "null"); } catch (_) {}
    if (!link || !validClientId(link.clientId) || !Number.isFinite(Number(link.expiresAt)) || Date.now() > Number(link.expiresAt)) return null;
    return { ...link, tokenHash: hash };
  }

  async function listClientDrawingRecords(env, clientId) {
    const prefix = RESULT_PREFIX + clientId + ":";
    const keys = [];
    const seenCursors = new Set();
    let cursor;
    do {
      const page = await env.ASESMEN_KV.list({prefix, limit:100, ...(cursor ? {cursor} : {})});
      if (!page || !Array.isArray(page.keys)) throw new Error("DRAWING_RECORD_LIST_INVALID");
      for (const item of page.keys) {
        if (!item || typeof item.name !== "string" || !item.name.startsWith(prefix)) {
          throw new Error("DRAWING_RECORD_KEY_INVALID");
        }
        keys.push(item.name);
      }
      if (page.list_complete === true) cursor = undefined;
      else {
        const nextCursor = page.cursor;
        if (typeof nextCursor !== "string" || !nextCursor || seenCursors.has(nextCursor)) {
          throw new Error("DRAWING_RECORD_LIST_CURSOR_INVALID");
        }
        seenCursors.add(nextCursor);
        cursor = nextCursor;
      }
    } while (cursor);

    const records = [];
    for (const key of keys) {
      const raw = await env.ASESMEN_KV.get(key);
      if (raw === null || raw === undefined) throw new Error("DRAWING_RECORD_MISSING");
      let record;
      try { record = JSON.parse(raw); }
      catch (_) { throw new Error("DRAWING_RECORD_UNREADABLE"); }
      if (!record || typeof record !== "object" || Array.isArray(record) || record.clientId !== clientId) {
        throw new Error("DRAWING_RECORD_INVALID");
      }
      // Submission audit commits are idempotent and may be reconciled on the
      // next authorized read if the original response was interrupted.
      const pending = record.auditCommitPending;
      // Older records did not store a kind. Classify them by their stable,
      // server-generated operation ID; never treat a review marker as a
      // submission event when projecting records for a read.
      const pendingKind = pending?.kind || (
        typeof pending?.operationId === "string" && pending.operationId.startsWith("htp-submit:")
          ? "submission"
          : typeof pending?.operationId === "string" && (pending.operationId.startsWith("htp-review:") || typeof pending.action === "string")
            ? "review"
            : null
      );
      if (pendingKind === "submission" && pending?.operationId && appendClinicalAudit) {
        // Do not rewrite the submission record from a read path: a concurrent
        // clinical review may have changed the same KV value since it was read.
        // Store the audit acknowledgement separately and keep the append
        // idempotent so a failed acknowledgement write can be retried safely.
        const ackKey = "drawing-audit-ack:" + clientId + ":" + record.sessionId + ":" + pending.operationId;
        try {
          const acknowledged = await env.ASESMEN_KV.get(ackKey);
          if (!acknowledged) {
            await appendClinicalAudit(
              env, clientId, { user: "client" }, "submit_drawing_session_committed",
              [record.sessionId, record.dangerFlag ? "urgent" : "normal", record.aiConsent?.accepted ? "drawing-ai-consent-2026-12-v9" : "manual-only"],
              pending.operationId + ":committed"
            );
            await env.ASESMEN_KV.put(ackKey, JSON.stringify({
              operationId: pending.operationId,
              committedAt: new Date().toISOString()
            }));
          }
          // This deletion affects only the response projection. The durable
          // record is cleared later by the serialized review transaction.
          delete record.auditCommitPending;
        } catch (_) {
          // Keep the marker in this projection; a later authorized read can retry.
        }
      }
      // AI analysis is stored separately from the clinical review record so
      // a late background analysis write can never overwrite SOAP/approval.
      try {
        const analysisEntry = JSON.parse(await env.ASESMEN_KV.get("drawing-analysis:" + clientId + ":" + record.sessionId) || "null");
        if (analysisEntry && analysisEntry.clientId === clientId && analysisEntry.sessionId === record.sessionId && analysisEntry.analysis) {
          record.analysis = analysisEntry.analysis;
        }
      } catch (_) {}
      records.push(record);
    }
    return records;
  }
  async function handle(request, url, env, ctx) {
    if (!url.pathname.startsWith("/api/drawing/")) return null;
    if (!env.ASESMEN_KV) return jsonResponse({ok:false,message:"Penyimpanan asesmen belum tersedia."},503);

    if (url.pathname === "/api/drawing/permissions" && request.method === "GET") {
      const actor = await authenticateCounselor(request,env);
      if (!actor) return jsonResponse({ok:false,message:"Sesi profesional tidak valid atau kedaluwarsa."},401);
      return jsonResponse({
        ok:true,
        canIssueLink:actor.role === "counselor",
        canViewSummary:actor.role === "counselor",
        canReview:isResultViewer(actor),
        aiProcessingAvailable:isDrawingAiProcessingAvailable(env)
      });
    }

    if (url.pathname === "/api/drawing/link" && request.method === "POST") {
      const actor = await authenticateCounselor(request, env);
      if (!actor) return jsonResponse({ok:false,message:"Sesi profesional tidak valid atau kedaluwarsa."},401);
      if (actor.role !== "counselor") return jsonResponse({ok:false,message:"Penerbitan tautan Sesi Menggambar hanya dapat dilakukan akun Konselor."},403);
      const parsed = await readJson(request, 8192);
      if (parsed.error) return jsonResponse({ok:false,message:parsed.error},400);
      const clientId = String((parsed.body || {}).clientId || "").trim();
      if (!validClientId(clientId)) return jsonResponse({ok:false,message:"Pilih ID Klien yang valid terlebih dahulu."},400);
      let client = null;
      try { client = JSON.parse(await env.ASESMEN_KV.get("client:" + clientId) || "null"); } catch (_) {}
      if (!client) return jsonResponse({ok:false,message:"Identitas klien tidak ditemukan di server."},404);
      // Nama baru tersimpan setelah klien mengisi kuesioner. Sebelum itu pakai ID Klien agar Sesi Menggambar tidak terblokir.
      const clientName = cleanText(client.clientName || "",160) || clientId;
      let profile = {};
      try {
        const key = actor.role === "counselor" ? "counselor:profile" : "counselor:profile:" + await sha256Hex(String(actor.user || ""));
        profile = JSON.parse(await env.ASESMEN_KV.get(key) || "{}");
      } catch (_) {}
      const counselorWhatsApp = normalizeWhatsApp(profile.whatsapp || "");
      if (counselorWhatsApp.length < 8) return jsonResponse({ok:false,message:"Tambahkan nomor WhatsApp konselor pada Edit Profil sebelum menerbitkan tautan Sesi Menggambar."},422);
      const token = opaqueToken();
      const tokenHash = await sha256Hex(token);
      const expiresAt = Date.now() + LINK_TTL_SECONDS * 1000;
      const link = {
        schemaVersion:1, clientId, clientName,
        issuedBy:String(actor.user || "").slice(0,120), issuedByRole:"counselor", issuedByName:cleanText(actor.name || profile.name || "Konselor",120),
        counselorWhatsApp,
        createdAt:new Date().toISOString(), expiresAt, status:"issued"
      };
      try {
        await env.ASESMEN_KV.put(LINK_PREFIX + tokenHash, JSON.stringify(link), {expirationTtl:LINK_TTL_SECONDS});
      } catch (_) {
        return jsonResponse({ok:false,message:"Tautan Sesi Menggambar belum berhasil diterbitkan."},503);
      }
      try { if (appendClinicalAudit) await appendClinicalAudit(env,clientId,actor,"issue_drawing_session_link",["7_days"]); } catch (_) {}
      return jsonResponse({
        ok:true, clientId, clientName:link.clientName, token,
        url:new URL("/sesi-menggambar.html?token=" + encodeURIComponent(token),url.origin).toString(),
        expiresAt:new Date(expiresAt).toISOString(), expiresInDays:7,
        counselorWhatsApp:link.counselorWhatsApp
      },201);
    }

    if (url.pathname === "/api/drawing/session" && request.method === "GET") {
      const link = await readLink(String(url.searchParams.get("token") || ""),env);
      if (!link) return jsonResponse({ok:false,message:"Tautan tidak valid atau telah kedaluwarsa. Hubungi konselor untuk tautan baru."},401);
      return jsonResponse({
        ok:true, clientId:link.clientId, clientName:link.clientName,
        expiresAt:new Date(link.expiresAt).toISOString(),
        counselorName:link.issuedByName,
        counselorWhatsApp:link.counselorWhatsApp,
        alreadySubmitted:link.status === "submitted",
        aiProcessingAvailable:isDrawingAiProcessingAvailable(env)
      });
    }

    if (url.pathname === "/api/drawing/session" && request.method === "POST") {
      const token = request.headers.get("X-Drawing-Token") || "";
      const link = await readLink(token,env);
      if (!link) return jsonResponse({ok:false,message:"Tautan tidak valid atau telah kedaluwarsa."},401);
      if (link.status === "submitted") return jsonResponse({ok:false,message:"Sesi Menggambar dengan tautan ini sudah dikirim. Hubungi konselor jika perlu pengiriman ulang."},409);
      if (!env.DRAWING_PHOTOS || typeof env.DRAWING_PHOTOS.put !== "function") {
        return jsonResponse({ok:false,message:"Penyimpanan foto privat belum terhubung. Pengiriman belum dapat dilakukan."},503);
      }
      let form;
      try { form = await request.formData(); } catch (_) { return jsonResponse({ok:false,message:"Format pengiriman foto tidak valid."},400); }
      let answers = {};
      try { answers = JSON.parse(String(form.get("answers") || "{}")); } catch (_) { return jsonResponse({ok:false,message:"Jawaban tidak dapat dibaca. Periksa kembali isian Anda."},400); }
      if (!answers || typeof answers !== "object" || Array.isArray(answers)) return jsonResponse({ok:false,message:"Format jawaban tidak valid."},400);
      if (form.get("consent") !== "true" || form.get("consentVersion") !== DRAWING_CONSENT_VERSION) {
        return jsonResponse({ok:false,message:"Persetujuan pemrosesan dan peninjauan konselor wajib diberikan."},422);
      }
      const aiConsent = form.get("aiConsent") === "true";
      // HTP consent v8 covers handwriting transcription plus exploratory, non-diagnostic HTP and graphology hypotheses.
      if (aiConsent && form.get("aiConsentVersion") !== "drawing-ai-consent-2026-12-v9") {
        return jsonResponse({ok:false,message:"Versi persetujuan pemrosesan otomatis tidak valid."},422);
      }
      if (aiConsent && !isDrawingAiProcessingAvailable(env)) {
        return jsonResponse({ok:false,message:"Pemrosesan otomatis belum tersedia. Hapus persetujuan opsional untuk mengirim sesi melalui peninjauan manual."},503);
      }
      for (const key of ANSWER_FIELDS) {
        if (answers[key] !== undefined && typeof answers[key] !== "string") return jsonResponse({ok:false,message:"Format jawaban tidak valid."},422);
        const max = key === "anythingElse" ? 4000 : 2500;
        if (String(answers[key] || "").length > max) return jsonResponse({ok:false,message:"Salah satu jawaban melebihi batas karakter yang diizinkan."},413);
      }
      for (const key of ANSWER_FIELDS) {
        if (typeof answers[key] !== "string" || !answers[key].trim()) return jsonResponse({ok:false,message:"Mohon lengkapi seluruh pertanyaan wajib sebelum mengirim."},422);
      }
      const photoFiles = {};
      for (const kind of PHOTO_KINDS) {
        const file = form.get("photo_" + kind);
        if (!(file instanceof File) || !["image/webp","image/jpeg"].includes(file.type) || file.size < 1 || file.size > MAX_PHOTO_BYTES) {
          return jsonResponse({ok:false,message:"Paket gambar HTP tidak valid atau melebihi batas 5 MB setelah kompresi."},422);
        }
        const bytes = await file.arrayBuffer();
        if (!isValidPhotoPayload(file, bytes)) return jsonResponse({ok:false,message:"Isi berkas paket gambar HTP tidak sesuai format gambar yang diizinkan."},422);
        photoFiles[kind] = {file,bytes};
      }
      if (typeof callClientAccessLock !== "function") return jsonResponse({ok:false,message:"Pengamanan pengiriman belum tersedia. Silakan coba kembali."},503);
      const sessionId = opaqueToken().slice(0,24);
      let claim;
      try { claim = await callClientAccessLock(link.clientId,env,{type:"drawing_submit_claim",sessionId,now:Date.now()}); }
      catch (_) { return jsonResponse({ok:false,message:"Pengamanan pengiriman sedang tidak tersedia. Silakan coba kembali."},503); }
      if (!claim || !claim.ok) return jsonResponse({ok:false,message:claim && claim.reason === "completed" ? "Sesi Menggambar dengan tautan ini sudah dikirim." : "Pengiriman dengan tautan ini sedang diproses. Tunggu sebentar dan periksa kembali statusnya."},409);
      const objectKeys = {};
      const uploaded = [];
      try {
        for (const kind of PHOTO_KINDS) {
          const {file,bytes} = photoFiles[kind];
          const key = "drawing/" + link.clientId + "/" + sessionId + "/" + kind + (file.type === "image/webp" ? ".webp" : ".jpg");
          // Track the deterministic key before the remote write: a storage
          // request may commit remotely even if its acknowledgement is lost.
          uploaded.push(key);
          await env.DRAWING_PHOTOS.put(key,bytes,{
            httpMetadata:{contentType:file.type,cacheControl:"private, no-store"},
            customMetadata:{clientId:link.clientId,sessionId,kind}
          });
          objectKeys[kind] = key;
        }
        const dangerFlag = hasDangerSignal(answers);
        const now = new Date().toISOString();
        const record = {
          schemaVersion:1, sessionId, clientId:link.clientId, clientName:link.clientName,
          linkTokenHash:link.tokenHash,
          issuedBy:link.issuedBy, issuedByRole:link.issuedByRole || "counselor", issuedByName:link.issuedByName,
          createdAt:now, updatedAt:now, status:"pending_review",
          consent:{accepted:true,version:DRAWING_CONSENT_VERSION,acceptedAt:now},
          aiConsent:{accepted:aiConsent,version:aiConsent?"drawing-ai-consent-2026-12-v9":null,providers:aiConsent?["Cloudflare Workers AI / Qwen (multimodal HTP draft)","xAI Grok (text-only cross-check)"]:[],acceptedAt:aiConsent?now:null},
          analysis:aiConsent?{status:"queued",primaryProvider:"cloudflare",providers:{cloudflare:{status:"queued"},grok:{status:"queued"}}}:{status:"manual_only",providers:{}},
          answers:Object.fromEntries(ANSWER_FIELDS.map(key=>[key,cleanText(answers[key],key==="anythingElse"?4000:2500)])),
          photos:objectKeys, dangerFlag, dangerFlagReviewed:false,
          soapDraft:null, review:null, approval:null
        };
        if (aiConsent) record.aiCheckpointHmac = await signDrawingCheckpoint(env,record);
        const submissionAuditOperationId = "htp-submit:" + sessionId;
        record.auditCommitPending = { kind: "submission", operationId: submissionAuditOperationId, attemptedAt: now };
        if (typeof appendClinicalAudit !== "function") throw new Error("DRAWING_SUBMISSION_AUDIT_UNAVAILABLE");
        await appendClinicalAudit(
          env, link.clientId, { user: "client" }, "submit_drawing_session_attempted",
          [sessionId, dangerFlag ? "urgent" : "normal", aiConsent ? "drawing-ai-consent-2026-12-v9" : "manual-only"],
          submissionAuditOperationId + ":attempted"
        );
        link.status = "submitted";
        link.submittedAt = now;
        link.sessionId = sessionId;
        const submittedLinkRecord={
          schemaVersion:1,clientId:link.clientId,clientName:link.clientName,issuedBy:link.issuedBy,
          issuedByName:link.issuedByName,counselorWhatsApp:link.counselorWhatsApp,
          createdAt:link.createdAt,expiresAt:link.expiresAt,status:"submitted",submittedAt:now,sessionId
        };
        const linkTtlSeconds=Math.max(60,Math.ceil((link.expiresAt-Date.now())/1000));
        const submissionPersisted=await callClientAccessLock(link.clientId,env,{
          type:"drawing_submission_record_persist",mode:"initial",clientId:link.clientId,sessionId,now:Date.now(),
          recordKey:RESULT_PREFIX+link.clientId+":"+sessionId,record,
          linkKey:LINK_PREFIX+link.tokenHash,expectedLinkKey:LINK_PREFIX+link.tokenHash,
          linkRecord:submittedLinkRecord,linkTtlSeconds
        });
        if(!submissionPersisted||submissionPersisted.ok!==true)throw new Error("DRAWING_SUBMISSION_RECORD_FENCED");
        let submissionAuditPending = false;
        try {
          await appendClinicalAudit(
            env, link.clientId, { user: "client" }, "submit_drawing_session_committed",
            [sessionId, dangerFlag ? "urgent" : "normal", aiConsent ? "drawing-ai-consent-2026-12-v9" : "manual-only"],
            submissionAuditOperationId + ":committed"
          );
          delete record.auditCommitPending;
          const auditCommitPersisted=await callClientAccessLock(link.clientId,env,{
            type:"drawing_submission_record_persist",mode:"audit_commit",clientId:link.clientId,sessionId,now:Date.now(),
            recordKey:RESULT_PREFIX+link.clientId+":"+sessionId,record
          });
          if(!auditCommitPersisted||auditCommitPersisted.ok!==true)throw new Error("DRAWING_SUBMISSION_AUDIT_COMMIT_FENCED");
        } catch (_) {
          // The submission and one-use link are already durable. Preserve the
          // pending marker and return success with an explicit audit-pending flag.
          submissionAuditPending = true;
        }
        const submissionComplete = await callClientAccessLock(link.clientId,env,{type:"drawing_submit_complete",sessionId,now:Date.now()});
        if (!submissionComplete || submissionComplete.ok !== true) throw new Error("DRAWING_SUBMISSION_FENCE_REJECTED");
        if (aiConsent && ctx && typeof ctx.waitUntil === "function") {
          const analysisTask = (async () => {
            const recordKey = RESULT_PREFIX + link.clientId + ":" + sessionId;
            let analysis;
            try {
              const persisted = JSON.parse(await env.ASESMEN_KV.get(recordKey) || "null");
              const linked = persisted?.linkTokenHash
                ? JSON.parse(await env.ASESMEN_KV.get(LINK_PREFIX + persisted.linkTokenHash) || "null")
                : null;
              const checkpointValid = Boolean(
                persisted && persisted.clientId === link.clientId && persisted.sessionId === sessionId &&
                persisted.status === "pending_review" && persisted.aiConsent?.accepted === true &&
                persisted.consent?.accepted === true && persisted.photos?.htp &&
                linked && linked.status === "submitted" && linked.sessionId === sessionId &&
                linked.clientId === link.clientId
              );
              const hmacValid = checkpointValid && await verifyDrawingCheckpoint(env,persisted);
              const clinicalScopeProviders = String(env.CLINICAL_AI_CLINICAL_SCOPE_APPROVED_PROVIDERS || "").split(",").map(value=>value.trim().toLowerCase()).filter(Boolean);
              const mediaScopeProviders = String(env.CLINICAL_AI_MEDIA_SCOPE_APPROVED_PROVIDERS || "").split(",").map(value=>value.trim().toLowerCase()).filter(Boolean);
              const providerApprovalMap = {
                cloudflare:{
                  providerValidated:env.AI_CLINICAL_CLOUDFLARE_APPROVED === "true" && env.AI_CLINICAL_CLOUDFLARE_MODEL_VALIDATED === "true" && env.AI_CLINICAL_CLOUDFLARE_LICENSE_APPROVED === "true" && env.AI_CLINICAL_QWEN_LICENSE_APPROVED === "true" && Boolean(env.AI&&typeof env.AI.run==="function"),
                  clinicalScopeAllowed:clinicalScopeProviders.includes("qwen"),
                  sensitiveMediaScopeAllowed:mediaScopeProviders.includes("qwen")
                },
                grok:{
                  providerValidated:env.AI_CLINICAL_GROK_APPROVED === "true" && env.AI_CLINICAL_GROK_MODEL_VALIDATED === "true" && Boolean(String(env.XAI_API_KEY||"").trim()),
                  clinicalScopeAllowed:clinicalScopeProviders.includes("grok"),
                  sensitiveMediaScopeAllowed:mediaScopeProviders.includes("grok")
                }
              };
              const requestCtx = {
                clinicalRoleVerified:persisted?.issuedByRole === "counselor" && Boolean(persisted?.issuedBy),
                consentVerified:persisted?.consent?.accepted === true &&
                  persisted?.aiConsent?.accepted === true &&
                  persisted?.aiConsent?.version === "drawing-ai-consent-2026-12-v9",
                piiSanitizedBackend:true,
                hmacValid,
                checkpointValid,
                isClinicalData:true,
                containsSensitiveMedia:true,
                providerApprovalMap
              };
              analysis = await runDrawingAiParallel({env,record:persisted || record,requestCtx});
            } catch (_) {
              analysis = {status:"failed",providers:{
                cloudflare:{status:"failed",error:"Pemrosesan belum berhasil."},
                grok:{status:"failed",error:"Pemrosesan belum berhasil."}
              },updatedAt:new Date().toISOString()};
            }
            // Keep asynchronous provider output in its own projection key.
            // A review can commit at any moment; writing the whole KV record here
            // would otherwise race with SOAP, safety review, or approval updates.
            const analysisKey = "drawing-analysis:" + link.clientId + ":" + sessionId;
            const analysisEntry = {
              schemaVersion:1, clientId:link.clientId, sessionId,
              analysis, updatedAt:new Date().toISOString()
            };
            await env.ASESMEN_KV.put(analysisKey,JSON.stringify(analysisEntry));
            // Client deletion removes the drawing invitation before it removes
            // the isolated analysis projection. Re-check the invitation after
            // the asynchronous write: if deletion won the race, remove the
            // just-written projection so a late AI task cannot resurrect data.
            let currentLink = null;
            try {
              currentLink = JSON.parse(await env.ASESMEN_KV.get(LINK_PREFIX + link.tokenHash) || "null");
            } catch (_) {}
            const invitationStillActive = Boolean(
              currentLink && currentLink.clientId === link.clientId &&
              currentLink.sessionId === sessionId && currentLink.status === "submitted"
            );
            if (!invitationStillActive) {
              await env.ASESMEN_KV.delete(analysisKey);
              return;
            }
            try {
              if (appendClinicalAudit) await appendClinicalAudit(env,link.clientId,{user:"system:drawing-ai"},"drawing_ai_parallel_analysis",[sessionId,analysis.status]);
            } catch (_) {}
          })();
          ctx.waitUntil(analysisTask.catch(()=>{}));
        }
        if (ctx && typeof ctx.waitUntil === "function" && notifyCounselorOfEvent) {
          try {
            const notification = notifyCounselorOfEvent(env,{
              clientId:link.clientId,clientName:link.clientName,
              eventType:dangerFlag?"drawing_session_urgent_signal":"drawing_session_submitted",
              severity:dangerFlag?"urgent":"normal",
              title:dangerFlag?"Sinyal keselamatan dari Sesi Menggambar":"Kiriman Sesi Menggambar baru",
              body:dangerFlag
                ? "Terdapat jawaban yang memerlukan pemeriksaan keselamatan segera pada Sesi Menggambar klien " + (link.clientName || link.clientId) + "."
                : "Foto dan jawaban Sesi Menggambar klien " + (link.clientName || link.clientId) + " menunggu peninjauan Anda.",
              sessionKey:"Sesi Menggambar"
            });
            ctx.waitUntil(Promise.resolve(notification).catch(()=>{}));
          } catch (_) {}
        }
        return jsonResponse({ok:true,sessionId,status:"pending_review",dangerFlag,auditPending:submissionAuditPending,notice:"Jawaban tidak dipantau secara real-time. Jika Anda dalam bahaya atau membutuhkan bantuan segera, hubungi konselor atau layanan darurat setempat."},201);
      } catch (error) {
        // Persist cleanup intent before deletion; Cron retries any R2 failures.
        await queueAndCleanupDrawingPhotos(env, link.clientId, sessionId, uploaded);
        try { await env.ASESMEN_KV.delete(RESULT_PREFIX + link.clientId + ":" + sessionId); } catch (_) {}
        // If deletion fenced this submission after its invitation projection was
        // written, remove only that exact session projection as well.
        try {
          const linkKey = LINK_PREFIX + link.tokenHash;
          const currentLink = JSON.parse(await env.ASESMEN_KV.get(linkKey) || "null");
          if (currentLink && currentLink.clientId === link.clientId && currentLink.sessionId === sessionId) {
            await env.ASESMEN_KV.delete(linkKey);
          }
        } catch (_) {}
        try { await callClientAccessLock(link.clientId,env,{type:"drawing_submit_release",sessionId,now:Date.now()}); } catch (_) {}
        return jsonResponse({ok:false,message:"Foto atau jawaban belum berhasil disimpan. Silakan coba kembali."},503);
      }
    }

    if (url.pathname === "/api/drawing/summary" && request.method === "GET") {
      const actor = await authenticateCounselor(request,env);
      if (!actor || actor.role !== "counselor") return jsonResponse({ok:false,message:"Ringkasan pendampingan hanya tersedia untuk akun Peer Counselor."},403);
      const clientId = String(url.searchParams.get("clientId") || "").trim();
      if (!validClientId(clientId)) return jsonResponse({ok:false,message:"ID Klien tidak valid."},400);
      let records;
      try { records = await listClientDrawingRecords(env,clientId); }
      catch (_) { return jsonResponse({ok:false,message:"Daftar rekam sesi menggambar belum dapat dimuat lengkap dari penyimpanan."},503); }
      const summaries = [];
      for (const record of records) {
        if (record.status !== "approved" || record.approval?.approved !== true) continue;
        const soap = record.soapDraft || {};
        summaries.push({
          sessionId:record.sessionId, clientName:record.clientName,
          createdAt:record.createdAt, approvedAt:record.approval.approvedAt,
          reviewerName:record.review?.reviewerName || "",
          summary:{subjective:soap.subjective || "", objective:soap.objective || "", assessment:soap.assessment || "", plan:soap.plan || ""}
        });
      }
      summaries.sort((a,b)=>Date.parse(b.approvedAt||0)-Date.parse(a.approvedAt||0));
      return jsonResponse({ok:true,clientId,summaries});
    }

    if (url.pathname === "/api/drawing/results" && request.method === "GET") {
      const actor = await authenticateCounselor(request,env);
      if (!isResultViewer(actor)) return jsonResponse({ok:false,message:"Login konselor diperlukan untuk membuka hasil Sesi Menggambar."},403);
      const clientId = String(url.searchParams.get("clientId") || "").trim();
      if (!validClientId(clientId)) return jsonResponse({ok:false,message:"ID Klien tidak valid."},400);
      let records;
      try { records = await listClientDrawingRecords(env,clientId); }
      catch (_) { return jsonResponse({ok:false,message:"Hasil sesi menggambar belum dapat dimuat lengkap dari penyimpanan."},503); }
      records.sort((a,b)=>Date.parse(b.createdAt||0)-Date.parse(a.createdAt||0));
      return jsonResponse({ok:true,clientId,submissions:records.filter(record=>canSeeRecord(actor,record)).map(record=>({
        sessionId:record.sessionId,clientId:record.clientId,clientName:record.clientName,
        createdAt:record.createdAt,status:record.status,dangerFlag:record.dangerFlag,
        dangerFlagReviewed:record.dangerFlagReviewed,dangerReview:record.dangerReview||null,answers:record.answers,
        aiConsent:record.aiConsent||{accepted:false},analysis:record.analysis||{status:"manual_only",providers:{}},
        photoKinds:Object.keys(record.photos||{}),
        soapDraft:record.soapDraft,review:record.review,approval:record.approval
      }))});
    }

    if (url.pathname === "/api/drawing/photo" && request.method === "GET") {
      const actor = await authenticateCounselor(request,env);
      if (!isResultViewer(actor)) return jsonResponse({ok:false,message:"Login konselor diperlukan untuk membuka foto."},403);
      const clientId = String(url.searchParams.get("clientId") || "").trim();
      const sessionId = String(url.searchParams.get("sessionId") || "").trim();
      const kind = String(url.searchParams.get("kind") || "");
      if (!validClientId(clientId) || !/^[A-Za-z0-9_-]{16,40}$/.test(sessionId) || !["htp","house","tree","person"].includes(kind)) return jsonResponse({ok:false,message:"Parameter foto tidak valid."},400);
      let record = null;
      try { record = JSON.parse(await env.ASESMEN_KV.get(RESULT_PREFIX+clientId+":"+sessionId)||"null"); } catch (_) {}
      if (!record || record.clientId !== clientId || !canSeeRecord(actor,record) || !record.photos || !record.photos[kind]) return jsonResponse({ok:false,message:"Foto tidak ditemukan."},404);
      const object = await env.DRAWING_PHOTOS.get(record.photos[kind]);
      if (!object) return jsonResponse({ok:false,message:"Berkas foto tidak ditemukan di penyimpanan privat."},404);
      const headers = responseHeaders({"Content-Type":object.httpMetadata?.contentType||"application/octet-stream","Content-Length":String(object.size||0),"Content-Disposition":"inline","X-Frame-Options":"DENY"});
      return new Response(object.body,{status:200,headers});
    }

    if (url.pathname === "/api/drawing/review" && request.method === "POST") {
      const actor = await authenticateCounselor(request,env);
      if (!isResultViewer(actor)) return jsonResponse({ok:false,message:"Login konselor diperlukan untuk meninjau hasil."},403);
      const parsed = await readJson(request,20000);
      if (parsed.error) return jsonResponse({ok:false,message:parsed.error},400);
      const body = parsed.body || {};
      const clientId = String(body.clientId||"").trim(), sessionId=String(body.sessionId||"").trim();
      if (!validClientId(clientId) || !/^[A-Za-z0-9_-]{16,40}$/.test(sessionId)) return jsonResponse({ok:false,message:"Identitas sesi tidak valid."},400);
      const action=String(body.action||"save");
      if (!["save","approve","flag_reviewed"].includes(action)) return jsonResponse({ok:false,message:"Tindakan peninjauan tidak valid."},400);
      if (typeof callClientAccessLock !== "function") return jsonResponse({ok:false,message:"Penguncian peninjauan belum tersedia. Tidak ada perubahan yang disimpan."},503);
      const lockName=clientId;
      const reviewer=String(actor.user||"").slice(0,120);
      let claim;
      try { claim=await callClientAccessLock(lockName,env,{type:"drawing_review_claim",sessionId,reviewer,now:Date.now()}); }
      catch (_) { return jsonResponse({ok:false,message:"Penguncian peninjauan sedang tidak tersedia. Tidak ada perubahan yang disimpan."},503); }
      if (!claim || !claim.ok || !Number.isSafeInteger(Number(claim.fencingToken))) return jsonResponse({ok:false,message:"Sesi sedang ditinjau oleh permintaan lain atau token penguncian tidak valid. Muat ulang sebelum mencoba kembali."},409);
      const renewReviewLease=async()=>{
        try {
          const renewed=await callClientAccessLock(lockName,env,{type:"drawing_review_renew",sessionId,reviewer,fencingToken:claim.fencingToken,now:Date.now()});
          return Boolean(renewed&&renewed.ok&&Number(renewed.fencingToken)===Number(claim.fencingToken));
        } catch (_) { return false; }
      };
      const isClientDeleted=async()=>{
        try {
          const state=await callClientAccessLock(lockName,env,{type:"drawing_client_deleted_check"});
          return Boolean(state&&state.ok&&state.deleted===true);
        } catch (_) { return false; }
      };
      try {
        const key=RESULT_PREFIX+clientId+":"+sessionId;
        let record=null;
        try { record=JSON.parse(await env.ASESMEN_KV.get(key)||"null"); } catch (_) {}
        if (!record || record.clientId!==clientId || !canSeeRecord(actor,record)) return jsonResponse({ok:false,message:"Hasil asesmen tidak ditemukan."},404);
        if (typeof appendClinicalAudit !== "function") return jsonResponse({ok:false,message:"Pencatatan audit tidak tersedia. Tidak ada perubahan yang disimpan."},503);
        // Submission and review commits share the stored record but are distinct
        // audit operations. Resolve the correct operation before changing state.
        // New records persist a kind; the operation-ID check preserves legacy records.
        if (record.auditCommitPending && typeof record.auditCommitPending.operationId === "string") {
          const pending = record.auditCommitPending;
          const pendingKind = pending.kind || (
            pending.operationId.startsWith("htp-submit:")
              ? "submission"
              : pending.operationId.startsWith("htp-review:") || typeof pending.action === "string"
                ? "review"
                : null
          );
          if (pendingKind === "submission") {
            try {
              await appendClinicalAudit(
                env, clientId, { user: "client" }, "submit_drawing_session_committed",
                [sessionId, record.dangerFlag ? "urgent" : "normal", record.aiConsent?.accepted ? "drawing-ai-consent-2026-12-v9" : "manual-only"],
                pending.operationId + ":committed"
              );
              if (!await renewReviewLease()) return jsonResponse({ok:false,code:"HTP_REVIEW_LEASE_STALE",message:"Lease peninjauan kedaluwarsa atau telah digantikan. Audit pengiriman akan direkonsiliasi pada percobaan berikutnya."},503);
              delete record.auditCommitPending;
              await env.ASESMEN_KV.put(key,JSON.stringify(record));
              if (!await renewReviewLease()) {
                if (await isClientDeleted()) {
                  await env.ASESMEN_KV.delete(key);
                  return jsonResponse({ok:false,code:"HTP_REVIEW_CLIENT_DELETED",message:"Klien sedang dihapus. Proyeksi review dibersihkan dan tidak dilanjutkan."},409);
                }
                return jsonResponse({ok:false,code:"HTP_REVIEW_LEASE_STALE",message:"Lease peninjauan berubah setelah penyimpanan. Muat ulang dan rekonsiliasi sebelum melanjutkan."},503);
              }
              // Continue with the requested review; resolving submission audit is
              // not itself a review and must not consume the review action.
            } catch (_) {
              return jsonResponse({ok:false,code:"HTP_SUBMISSION_AUDIT_PENDING",message:"Pengiriman sudah tersimpan, tetapi konfirmasi audit pengiriman masih tertunda. Muat ulang dan ulangi peninjauan."},503);
            }
          } else if (pendingKind === "review") {
            const pendingReviewer = pending.reviewer && typeof pending.reviewer === "object"
              ? {
                  user:String(pending.reviewer.user || "").slice(0,120),
                  role:String(pending.reviewer.role || "").slice(0,40),
                  name:cleanText(pending.reviewer.name || "",120)
                }
              : null;
            const auditActor = pendingReviewer?.user ? pendingReviewer : actor;
            try {
              await appendClinicalAudit(env,clientId,auditActor,"review_committed",[sessionId,pending.action,pending.operationId],pending.operationId+":committed");
              if (!await renewReviewLease()) return jsonResponse({ok:false,code:"HTP_REVIEW_LEASE_STALE",message:"Lease peninjauan kedaluwarsa atau telah digantikan. Status audit akan direkonsiliasi pada percobaan berikutnya."},503);
              delete record.auditCommitPending;
              await env.ASESMEN_KV.put(key,JSON.stringify(record));
              if (!await renewReviewLease()) {
                if (await isClientDeleted()) {
                  await env.ASESMEN_KV.delete(key);
                  return jsonResponse({ok:false,code:"HTP_REVIEW_CLIENT_DELETED",message:"Klien sedang dihapus. Proyeksi review dibersihkan dan tidak dilanjutkan."},409);
                }
                return jsonResponse({ok:false,code:"HTP_REVIEW_LEASE_STALE",message:"Lease peninjauan berubah setelah penyimpanan. Muat ulang dan rekonsiliasi sebelum melanjutkan."},503);
              }
            } catch (_) {
              return jsonResponse({ok:false,code:"HTP_REVIEW_AUDIT_PENDING",message:"Perubahan review sudah tersimpan, tetapi konfirmasi audit masih tertunda. Muat ulang dan ulangi permintaan untuk menyelesaikan rekonsiliasi."},503);
            }
            return jsonResponse({ok:true,reconciled:true,status:record.status,record:{
              sessionId:record.sessionId,status:record.status,soapDraft:record.soapDraft,
              review:record.review,approval:record.approval,dangerFlagReviewed:record.dangerFlagReviewed
            }});
          } else {
            return jsonResponse({ok:false,code:"HTP_AUDIT_PENDING_UNKNOWN",message:"Jenis operasi audit tertunda tidak dikenali. Tidak ada perubahan review yang dilakukan; diperlukan rekonsiliasi audit."},503);
          }
        }
        if (record.status === "approved" || record.approval?.approved === true) return jsonResponse({ok:false,message:"Hasil yang sudah disahkan tidak dapat diubah. Buat proses koreksi/revisi terpisah agar riwayat pengesahan tetap utuh."},409);
        let operationVersion=0;
        if (action==="flag_reviewed") {
          const safetyReview=body.safetyReview&&typeof body.safetyReview==="object"&&!Array.isArray(body.safetyReview)?body.safetyReview:{};
          const disposition=String(safetyReview.disposition||"");
          const note=cleanText(safetyReview.note,2000);
          const allowedDispositions=["no_immediate_concern","follow_up_required","urgent_support","unable_to_assess"];
          if(!record.dangerFlag) return jsonResponse({ok:false,message:"Sesi ini tidak memiliki sinyal keselamatan yang perlu ditandai."},422);
          if(!allowedDispositions.includes(disposition)||note.length<20) return jsonResponse({ok:false,message:"Pilih hasil penilaian keselamatan dan tulis catatan profesional minimal 20 karakter sebelum menandai telah ditinjau."},422);
          operationVersion=Number(record.dangerReview?.version||0)+1;
          record.dangerFlagReviewed=true;
          record.dangerReview={
            reviewedBy:String(actor.user||"").slice(0,120),reviewerName:cleanText(actor.name||"",120),
            reviewedAt:new Date().toISOString(),disposition,note,version:operationVersion
          };
        } else {
          const soap=body.soapDraft||{};
          const normalized={
            subjective:cleanText(soap.subjective,5000),objective:cleanText(soap.objective,5000),
            assessment:cleanText(soap.assessment,5000),plan:cleanText(soap.plan,5000)
          };
          if (action==="approve" && record.dangerFlag && (
            record.dangerFlagReviewed !== true ||
            !["no_immediate_concern","follow_up_required","urgent_support","unable_to_assess"].includes(record.dangerReview?.disposition) ||
            String(record.dangerReview?.note||"").trim().length<20
          )) return jsonResponse({ok:false,message:"Selesaikan penilaian keselamatan dengan disposisi dan catatan profesional sebelum mengesahkan hasil."},422);
          if (action==="approve" && Object.values(normalized).some(value=>!value)) return jsonResponse({ok:false,message:"Lengkapi seluruh bagian SOAP sebelum mengesahkan."},422);
          operationVersion=Number(record.review?.version||0)+1;
          record.soapDraft=normalized;
          record.review={reviewerRole:String(actor.role||""),reviewedBy:String(actor.user||"").slice(0,120),reviewerName:cleanText(actor.name||"",120),reviewedAt:new Date().toISOString(),version:operationVersion};
          record.status=action==="approve"?"approved":"reviewed";
          if (action==="approve") record.approval={approved:true,approvedBy:String(actor.user||"").slice(0,120),approvedAt:new Date().toISOString()};
        }
        const operationId="htp-review:"+sessionId+":"+action+":"+operationVersion;
        record.updatedAt=new Date().toISOString();
        record.auditCommitPending={
          kind:"review",operationId,action,version:operationVersion,
          reviewer:{user:reviewer,role:String(actor.role||"").slice(0,40),name:cleanText(actor.name||"",120)},
          attemptedAt:record.updatedAt
        };
        // A durable attempt is not a success event. Persist the state with a pending
        // marker, then append a distinct committed event and clear the marker.
        try { await appendClinicalAudit(env,clientId,actor,"review_attempted",[sessionId,action,operationId],operationId+":attempted"); }
        catch (_) { return jsonResponse({ok:false,message:"Riwayat audit tidak dapat menyimpan percobaan review. Tidak ada perubahan yang disimpan."},503); }
        if (!await renewReviewLease()) return jsonResponse({ok:false,code:"HTP_REVIEW_LEASE_STALE",message:"Lease peninjauan kedaluwarsa atau telah digantikan sebelum penyimpanan. Tidak ada perubahan review yang disimpan."},503);
        try {
          await env.ASESMEN_KV.put(key,JSON.stringify(record));
          if (!await renewReviewLease()) {
            if (await isClientDeleted()) {
              await env.ASESMEN_KV.delete(key);
              return jsonResponse({ok:false,code:"HTP_REVIEW_CLIENT_DELETED",message:"Klien sedang dihapus. Proyeksi review dibersihkan dan tidak dilanjutkan."},409);
            }
            return jsonResponse({ok:false,code:"HTP_REVIEW_LEASE_STALE",message:"Lease peninjauan berubah setelah penyimpanan. Muat ulang dan rekonsiliasi sebelum melanjutkan."},503);
          }
        } catch (_) { return jsonResponse({ok:false,code:"HTP_REVIEW_PERSIST_FAILED",message:"Perubahan review belum tersimpan. Percobaan audit tercatat; ulangi tindakan yang sama untuk mencoba kembali dengan aman."},503); }
        try {
          await appendClinicalAudit(env,clientId,actor,"review_committed",[sessionId,action,operationId],operationId+":committed");
          if (!await renewReviewLease()) return jsonResponse({ok:false,code:"HTP_REVIEW_LEASE_STALE",message:"Hasil review sudah tersimpan, tetapi lease berubah sebelum penutupan audit. Rekonsiliasi akan dilanjutkan pada percobaan berikutnya."},503);
          delete record.auditCommitPending;
          await env.ASESMEN_KV.put(key,JSON.stringify(record));
          if (!await renewReviewLease()) {
            if (await isClientDeleted()) {
              await env.ASESMEN_KV.delete(key);
              return jsonResponse({ok:false,code:"HTP_REVIEW_CLIENT_DELETED",message:"Klien sedang dihapus. Proyeksi review dibersihkan dan tidak dilanjutkan."},409);
            }
            return jsonResponse({ok:false,code:"HTP_REVIEW_LEASE_STALE",message:"Lease peninjauan berubah setelah penyimpanan. Muat ulang dan rekonsiliasi sebelum melanjutkan."},503);
          }
        } catch (_) {
          return jsonResponse({ok:false,code:"HTP_REVIEW_AUDIT_PENDING",message:"Perubahan review sudah tersimpan, tetapi konfirmasi audit masih tertunda. Muat ulang dan ulangi permintaan untuk menyelesaikan rekonsiliasi."},503);
        }
        return jsonResponse({ok:true,status:record.status,record:{
          sessionId:record.sessionId,status:record.status,soapDraft:record.soapDraft,
          review:record.review,approval:record.approval,dangerFlagReviewed:record.dangerFlagReviewed
        }});
      } finally {
        try { await callClientAccessLock(lockName,env,{type:"drawing_review_release",sessionId,reviewer,fencingToken:claim.fencingToken,now:Date.now()}); } catch (_) {}
      }
    }

    if (url.pathname === "/api/drawing/integrated" && request.method === "GET") {
      const actor=await authenticateCounselor(request,env);
      if (!isResultViewer(actor)) return jsonResponse({ok:false,message:"Login konselor diperlukan untuk membuka hasil terintegrasi."},403);
      const clientId=String(url.searchParams.get("clientId")||"").trim();
      if (!validClientId(clientId)) return jsonResponse({ok:false,message:"ID Klien tidak valid."},400);
      let records;
      try { records=await listClientDrawingRecords(env,clientId); }
      catch (_) { return jsonResponse({ok:false,message:"Hasil terintegrasi sesi menggambar belum dapat dimuat lengkap dari penyimpanan."},503); }
      const approved=[];
      for (const record of records) {
        if (record.status==="approved"&&record.approval?.approved===true&&canSeeRecord(actor,record)) {
          approved.push({sessionId:record.sessionId,clientId,clientName:record.clientName,createdAt:record.createdAt,approvedAt:record.approval.approvedAt,soap:record.soapDraft,review:record.review});
        }
      }
      approved.sort((a,b)=>Date.parse(b.approvedAt||0)-Date.parse(a.approvedAt||0));
      return jsonResponse({ok:true,clientId,assessments:approved});
    }

    return jsonResponse({ok:false,message:"Metode atau endpoint Sesi Menggambar tidak didukung."},405);
  }

  return { handle };
}

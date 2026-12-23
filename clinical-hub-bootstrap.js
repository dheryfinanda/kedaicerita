// clinical-hub-bootstrap.js
// Clinical autosave orchestration, encrypted offline retry queue, and selective packet printing.
// Build revision: 2026-12-06-whodas-clinical-packet
(function (global) {
  "use strict";
  var QUEUE_PREFIX = "asesmen_clinical_queue_v2_";
  var CLIENT_QUEUE_PREFIX = "asesmen_client_queue_v2_";
  var CLIENT_SESSION_KEYS = Object.freeze(Array.from({ length: 25 }, function (_, index) { return "sesi" + (index + 1); }));
  var KEY_PREFIX = "asesmen_clinical_key_v2_";
  var timer = null, clientTimer = null, active = null, clientContext = null;
  var latestPayload = null, inFlight = false, clientInFlight = false, clientFlushRequested = false, storageChain = Promise.resolve();
  var clientFlushPromise = Promise.resolve(true);
  var clientFallbackChain = Promise.resolve(true);
  var clientActiveController = null;

  function el(id) { return document.getElementById(id); }
  function badge(text, tone) {
    var node = el("clinical-sync-badge");
    if (!node) return;
    node.textContent = text;
    node.style.background = tone === "ok" ? "#DCFCE7" : tone === "warn" ? "#FEF3C7" : "#E0E7FF";
    node.style.color = tone === "ok" ? "#166534" : tone === "warn" ? "#92400E" : "#1E3A8A";
    node.setAttribute("role", "status");
    node.setAttribute("aria-live", "polite");
  }
  function notifyClientDraftStatus(level, message, target) {
    try {
      global.dispatchEvent(new global.CustomEvent("clinical:client-draft-status", {
        detail: {
          level: level,
          message: message,
          clientId: target && target.clientId || "",
          sessionKey: target && target.sessionKey || ""
        }
      }));
    } catch (_) {}
  }
  function bytesToB64(bytes) {
    var binary = ""; new Uint8Array(bytes).forEach(function (b) { binary += String.fromCharCode(b); });
    return btoa(binary);
  }
  function b64ToBytes(value) {
    var binary = atob(value), out = new Uint8Array(binary.length);
    for (var i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
    return out;
  }
  function getKey(clientId) {
    if (!global.crypto || !global.crypto.subtle || !global.indexedDB) return Promise.reject(new Error("Penyimpanan terenkripsi tidak tersedia."));
    return new Promise(function (resolve, reject) {
      var request = global.indexedDB.open("asesmen-clinical-secure", 1);
      request.onupgradeneeded = function () {
        if (!request.result.objectStoreNames.contains("keys")) request.result.createObjectStore("keys");
      };
      request.onerror = function () { reject(request.error || new Error("Gagal membuka penyimpanan kunci.")); };
      request.onsuccess = function () {
        var db = request.result, tx = db.transaction("keys", "readwrite"), store = tx.objectStore("keys");
        var get = store.get(clientId);
        get.onsuccess = function () {
          if (get.result) { resolve(get.result); db.close(); return; }
          global.crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]).then(function (key) {
            var put = db.transaction("keys", "readwrite").objectStore("keys").put(key, clientId);
            put.onsuccess = function () { resolve(key); db.close(); };
            put.onerror = function () { reject(put.error || new Error("Gagal menyimpan kunci enkripsi.")); db.close(); };
          }).catch(function (error) { reject(error); db.close(); });
        };
        get.onerror = function () { reject(get.error || new Error("Gagal membaca kunci enkripsi.")); db.close(); };
      };
    });
  }
  function isClientSessionKey(sessionKey) { return CLIENT_SESSION_KEYS.indexOf(String(sessionKey || "")) !== -1; }
  function queueKey(clientId, kind, sessionKey) {
    var base = (kind === "client" ? CLIENT_QUEUE_PREFIX : QUEUE_PREFIX) + clientId;
    return kind === "client" && isClientSessionKey(sessionKey) ? base + "_" + sessionKey : base;
  }
  function encryptionKeyId(clientId, kind, sessionKey) {
    var base = (kind === "client" ? "client:" : "clinical:") + clientId;
    return kind === "client" && isClientSessionKey(sessionKey) ? base + ":" + sessionKey : base;
  }
  function storeEncrypted(clientId, payload, kind, sessionKey) {
    if (kind === "client" && (!isClientSessionKey(sessionKey) || payload.sessionKey !== sessionKey)) {
      return Promise.reject(new Error("Draf klien wajib terikat pada sesi yang sama."));
    }
    return getKey(encryptionKeyId(clientId, kind, sessionKey)).then(function (key) {
      var iv = global.crypto.getRandomValues(new Uint8Array(12));
      var revision = bytesToB64(iv);
      return global.crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, key, new TextEncoder().encode(JSON.stringify(payload))).then(function (cipher) {
        localStorage.setItem(queueKey(clientId, kind, sessionKey), JSON.stringify({ v: 2, iv: revision, data: bytesToB64(cipher), updatedAt: new Date().toISOString() }));
        return revision;
      });
    });
  }
  function clearQueueIfCurrent(clientId, kind, revision, sessionKey) {
    if (!revision) return;
    try {
      var raw = localStorage.getItem(queueKey(clientId, kind, sessionKey));
      var current = raw ? JSON.parse(raw) : null;
      if (current && current.iv === revision) clearQueue(clientId, kind, sessionKey);
    } catch (_) {}
  }
  function currentQueueRevision(clientId, kind, sessionKey) {
    try {
      var raw = localStorage.getItem(queueKey(clientId, kind, sessionKey));
      var current = raw ? JSON.parse(raw) : null;
      return current && current.iv || null;
    } catch (_) { return null; }
  }
  function readEncrypted(clientId, kind, sessionKey) {
    var raw = localStorage.getItem(queueKey(clientId, kind, sessionKey));
    if (!raw) return Promise.resolve(null);
    var packet = JSON.parse(raw);
    if (!packet || packet.v !== 2 || !packet.iv || !packet.data) throw new Error("Format antrean lokal tidak dikenal.");
    return getKey(encryptionKeyId(clientId, kind, sessionKey)).then(function (key) {
      return global.crypto.subtle.decrypt({ name: "AES-GCM", iv: b64ToBytes(packet.iv) }, key, b64ToBytes(packet.data));
    }).then(function (plain) { return JSON.parse(new TextDecoder().decode(plain)); });
  }
  function clearQueue(clientId, kind, sessionKey) {
    try { localStorage.removeItem(queueKey(clientId, kind, sessionKey)); } catch (_) {}
  }
  function clearClientSubmissionQueue(clientId, sessionKey) {
    if (!clientId) return;
    var sessionsToClear = isClientSessionKey(sessionKey) ? [sessionKey] : CLIENT_SESSION_KEYS;
    if (!isClientSessionKey(sessionKey)) clearQueue(clientId, "client");
    sessionsToClear.forEach(function (key) { clearQueue(clientId, "client", key); });
    try {
      var request = global.indexedDB.open("asesmen-clinical-secure", 1);
      request.onsuccess = function () {
        var db = request.result;
        if (db.objectStoreNames.contains("keys")) {
          var tx = db.transaction("keys", "readwrite"), store = tx.objectStore("keys");
          if (!isClientSessionKey(sessionKey)) store.delete(encryptionKeyId(clientId, "client"));
          sessionsToClear.forEach(function (key) { store.delete(encryptionKeyId(clientId, "client", key)); });
          tx.oncomplete = function () { db.close(); };
        } else db.close();
      };
    } catch (_) {}
  }
  function clearDeviceDraft(clientId) {
    if (!clientId) return;
    clearQueue(clientId); clearClientSubmissionQueue(clientId);
    try {
      var request = global.indexedDB.open("asesmen-clinical-secure", 1);
      request.onsuccess = function () {
        var db = request.result;
        if (db.objectStoreNames.contains("keys")) {
          var tx = db.transaction("keys", "readwrite"), store = tx.objectStore("keys");
          store.delete(encryptionKeyId(clientId));
          store.delete(encryptionKeyId(clientId, "client"));
          CLIENT_SESSION_KEYS.forEach(function (sessionKey) { store.delete(encryptionKeyId(clientId, "client", sessionKey)); });
          tx.oncomplete = function () { db.close(); };
        } else db.close();
      };
    } catch (_) {}
    if (active && active.clientId === clientId) active = null;
    if (clientContext && clientContext.clientId === clientId) { clientContext = null; clearTimeout(clientTimer); }
    badge("Draf lokal klien telah dibersihkan", "info");
  }
  function syncClientSubmission(context) {
    var target = context || clientContext;
    if (!target || !target.clientId || !target.shareToken || !target.deviceId || !isClientSessionKey(target.sessionKey) || !target.submission ||
        (target.submission.sessionKey && target.submission.sessionKey !== target.sessionKey))
      return Promise.resolve(false);
    var controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    var timeout = controller ? setTimeout(function () { controller.abort(); }, 20000) : null;
    if (controller) clientActiveController = controller;
    return fetch("/api/client-session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Client-Share-Token": target.shareToken,
        "X-Client-Device-ID": target.deviceId,
        ...(target.questionnaireCode ? {"X-Questionnaire-Code": target.questionnaireCode} : {})
      },
      body: JSON.stringify({
        clientId: target.clientId, clientName: target.clientName || "",
        sessionKey: target.sessionKey, completed: false, submission: target.submission,
        timingByInstrument: target.timingByInstrument || {},
        // The Worker requires signed, session-scoped consent evidence for every
        // questionnaire draft. Reuse the encrypted queued evidence until the
        // server confirms it; the Worker stores only its signature hash.
        consentLog: target.consentLog || undefined
      }),
      signal: controller ? controller.signal : undefined
    }).then(function (response) {
      return response.json().catch(function () { return {}; }).then(function (data) {
        if (!response.ok || !data.ok) {
          var reason = data && data.message ? data.message : "Draf jawaban belum diterima server.";
          throw new Error(reason + " (HTTP " + response.status + ")");
        }
        notifyClientDraftStatus("success", "Draf jawaban tersimpan di server.", target);
        return true;
      });
    }).finally(function () {
      if (timeout) clearTimeout(timeout);
      if (controller && clientActiveController === controller) clientActiveController = null;
    });
  }
  function flushClientQueue(context) {
    var target = context || clientContext;
    if (!target || !target.clientId || !isClientSessionKey(target.sessionKey) || !global.navigator.onLine) return Promise.resolve(false);
    if (clientInFlight) {
      clientFlushRequested = true;
      return clientFlushPromise.then(function () {
        return flushClientQueue(context || clientContext);
      });
    }
    clientInFlight = true;
    var sessionKey = target.sessionKey;
    var queuedRevision = currentQueueRevision(target.clientId, "client", sessionKey);
    var run = Promise.resolve().then(function () { return readEncrypted(target.clientId, "client", sessionKey); }).then(function (queued) {
      if (!queued) return true;
      if (queued.sessionKey !== sessionKey || (queued.submission && queued.submission.sessionKey && queued.submission.sessionKey !== sessionKey)) {
        notifyClientDraftStatus("warning", "Draf lokal tidak dikirim karena identitas sesinya tidak cocok. Draf tetap dipertahankan untuk pemeriksaan.", target);
        return false;
      }
      target = Object.assign({}, target, queued);
      return syncClientSubmission(target).then(function (ok) {
        if (ok) clearQueueIfCurrent(target.clientId, "client", queuedRevision, sessionKey);
        return ok;
      });
    }).catch(function (error) {
      var reason = String(error && error.message || "koneksi gagal").slice(0, 240);
      notifyClientDraftStatus("warning", "Sinkronisasi draf belum berhasil: " + reason +
        ". Jawaban lokal terenkripsi tetap dipertahankan. Jangan tutup halaman sebelum penyimpanan server dikonfirmasi.", target);
      return false;
    }).then(function (ok) {
      clientInFlight = false;
      if (clientFlushRequested) {
        clientFlushRequested = false;
        return flushClientQueue(clientContext).then(function (nextOk) { return nextOk; });
      }
      return ok;
    });
    clientFlushPromise = run;
    return run;
  }
  async function flushClientQueueAndWait(context) {
    // The final submission carries the authoritative full answer snapshot.
    // Abort best-effort network drafts so the final request is not queued behind
    // their retry window. A Worker session lease prevents a late draft overwrite.
    if (clientTimer) { clearTimeout(clientTimer); clientTimer = null; }
    clientFlushRequested = false;
    if (clientActiveController) {
      try { clientActiveController.abort(); } catch (_) {}
    }

    var target = context || clientContext;
    if (!target || !target.clientId || !target.shareToken || !target.deviceId ||
        !isClientSessionKey(target.sessionKey) || !target.submission) return false;

    // Persist the exact final snapshot locally before attempting the network save.
    // This remains encrypted and scoped to the same client/session as the link.
    var finalLocalSnapshot = {
      clientName: target.clientName || "",
      sessionKey: target.sessionKey,
      submission: target.submission,
      timingByInstrument: target.timingByInstrument || {},
      consentLog: target.consentLog || null
    };
    storageChain = storageChain.catch(function () { return undefined; }).then(function () {
      return storeEncrypted(target.clientId, finalLocalSnapshot, "client", target.sessionKey);
    }).catch(function (error) {
      notifyClientDraftStatus("error",
        "Snapshot akhir belum berhasil diamankan secara terenkripsi di perangkat: " +
        String(error && error.message || "penyimpanan lokal tidak tersedia") +
        ". Pengiriman ke server tetap akan dicoba.", target);
      return false;
    });

    // Give IndexedDB time to persist the encrypted final snapshot, but keep
    // this local wait independent from the server acknowledgement timeout.
    // A local-storage failure must not prevent an online final submission:
    // the complete in-memory snapshot is still sent to the Worker.
    var localSnapshotPersisted = false;
    await new Promise(function (resolve) {
      var settled = false;
      var timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        resolve(false);
      }, 10000);
      storageChain.then(function (result) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        localSnapshotPersisted = result !== false;
        resolve(true);
      }, function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(true);
      });
    });
    if (!localSnapshotPersisted) {
      notifyClientDraftStatus("warning",
        "Snapshot lokal terenkripsi belum terkonfirmasi. Pengiriman lengkap ke server tetap dilanjutkan; jangan tutup halaman sampai server mengonfirmasi.", target);
    }
    return Boolean(global.navigator.onLine);
  }
  function queueClientSubmission(context) {
    if (!context || !context.clientId || !context.shareToken || !context.deviceId || !isClientSessionKey(context.sessionKey) || !context.submission ||
        (context.submission.sessionKey && context.submission.sessionKey !== context.sessionKey)) return;
    var target = Object.assign({}, context);
    var revisionPromise = storageChain = storageChain.catch(function () { return undefined; }).then(function () {
      return storeEncrypted(target.clientId, {
        clientName: target.clientName || "", sessionKey: target.sessionKey,
        submission: target.submission, timingByInstrument: target.timingByInstrument || {},
        // Persist consent evidence in the same encrypted snapshot so an offline
        // reload can resume synchronization without losing session authorization.
        consentLog: target.consentLog || null
      }, "client", target.sessionKey);
    });
    revisionPromise.then(function () {
      clientFallbackChain = Promise.resolve(true);
      clearTimeout(clientTimer);
      clientContext = target;
      notifyClientDraftStatus("warning", "Draf tersimpan terenkripsi di perangkat; menunggu sinkronisasi server.", target);
      clientTimer = setTimeout(function () { flushClientQueue(target); }, 600);
    }).catch(function () {
      // Never fall back to plaintext local storage for clinical questionnaire data.
      if (global.navigator.onLine) {
        notifyClientDraftStatus("warning", "Penyimpanan lokal terenkripsi tidak tersedia. Mencoba menyimpan draf langsung ke server…", target);
        clientFallbackChain = clientFallbackChain.catch(function () { return false; })
          .then(function () { return syncClientSubmission(target); })
          .then(function () { return true; })
          .catch(function (error) {
            notifyClientDraftStatus("error", "Draf belum terkonfirmasi tersimpan di server: " +
              String(error && error.message || "koneksi gagal") + ". Periksa koneksi sebelum meninggalkan halaman.", target);
            return false;
          });
      } else {
        notifyClientDraftStatus("error", "Penyimpanan offline terenkripsi tidak tersedia di browser ini. Draf belum tersimpan; pulihkan koneksi dan tunggu konfirmasi server sebelum meninggalkan halaman.", target);
      }
    });
  }
  function activateClient(context) {
    if (!context || !context.clientId || !context.shareToken || !context.deviceId || !isClientSessionKey(context.sessionKey)) return;
    clientContext = context;
    function recoverMatchingQueue(queued) {
      if (!queued || queued.sessionKey !== context.sessionKey ||
          (queued.submission && queued.submission.sessionKey && queued.submission.sessionKey !== context.sessionKey)) return false;
      if (typeof context.onRecover === "function") context.onRecover(queued.submission, queued.timingByInstrument || {});
      clientContext = Object.assign({}, context, queued);
      flushClientQueue(clientContext);
      return true;
    }
    readEncrypted(context.clientId, "client", context.sessionKey).then(function (queued) {
      if (queued) { recoverMatchingQueue(queued); return; }
      // Migrate a pre-session-scoped encrypted queue only when its own session
      // matches this link. A mismatched legacy queue is left untouched.
      return readEncrypted(context.clientId, "client").then(function (legacyQueue) {
        if (!legacyQueue || legacyQueue.sessionKey !== context.sessionKey ||
            (legacyQueue.submission && legacyQueue.submission.sessionKey && legacyQueue.submission.sessionKey !== context.sessionKey)) return;
        return storeEncrypted(context.clientId, legacyQueue, "client", context.sessionKey).then(function () {
          clearQueue(context.clientId, "client");
          recoverMatchingQueue(legacyQueue);
        });
      });
    }).catch(function () {});
  }
  function snapshot() {
    var api = global.ClinicalApaExtension;
    var review = api && typeof api.readReviewFromUI === "function" ? api.readReviewFromUI() : null;
    var soap = {};
    ["subjective", "objective", "assessment", "plan"].forEach(function (field) {
      var node = el("soap-" + field); soap[field] = node ? node.value : "";
    });
    return { clinicalReview: review, soapNote: soap, updatedAt: new Date().toISOString() };
  }
  function sync(payload, context) {
    var target = context || active;
    if (!target || !target.clientId || !target.token) return Promise.resolve(false);
    return fetch("/api/client-retention", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": "Bearer " + target.token },
      body: JSON.stringify({
        clientId: target.clientId, action: "save_clinical_packet",
        clinicalReview: payload.clinicalReview, soapNote: payload.soapNote
      })
    }).then(function (response) {
      return response.json().catch(function () { return {}; }).then(function (data) {
        if (!response.ok || !data.ok) throw new Error(data.message || "Sinkronisasi ditolak server.");
        return data.updatedAt || true;
      });
    });
  }
  function flush() {
    if (!active || !active.clientId || !global.navigator.onLine || inFlight) return;
    var target = { clientId: active.clientId, token: active.token };
    inFlight = true;
    var queuedRevision = currentQueueRevision(target.clientId);
    readEncrypted(target.clientId).then(function (queued) {
      if (!queued) return false;
      if (active && active.clientId === target.clientId) badge("Menyinkronkan draf terenkripsi…", "info");
      return sync(queued, target).then(function (ok) {
        if (ok) {
          clearQueueIfCurrent(target.clientId, undefined, queuedRevision);
          if (active && active.clientId === target.clientId) {
            if (typeof ok === "string") active.updatedAt = ok;
            badge("Tersimpan di Cloud", "ok");
          }
        }
        return ok;
      });
    }).catch(function () {
      if (active && active.clientId === target.clientId) badge("Menunggu sinyal — draf terenkripsi lokal", "warn");
    }).finally(function () { inFlight = false; if (active && active.clientId !== target.clientId) flush(); });
  }
  function schedule() {
    if (!active || !active.clientId) return;
    var target = { clientId: active.clientId, token: active.token };
    var payload = snapshot();
    latestPayload = payload;
    var revisionPromise = storageChain = storageChain.catch(function () { return undefined; }).then(function () { return storeEncrypted(target.clientId, payload); });
    revisionPromise.then(function (revision) {
      if (active && active.clientId === target.clientId) badge("Tersimpan Lokal — menunggu sinkronisasi", "warn");
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (!global.navigator.onLine) return;
        sync(payload, target).then(function (ok) {
          if (ok) {
            clearQueueIfCurrent(target.clientId, undefined, revision);
            if (active && active.clientId === target.clientId) {
              if (typeof ok === "string") active.updatedAt = ok;
              badge("Tersimpan di Cloud", "ok");
            }
          }
        }).catch(function () {
          if (active && active.clientId === target.clientId) badge("Menunggu sinyal — draf terenkripsi lokal", "warn");
        });
      }, 600);
    }).catch(function () {
      if (active && active.clientId === target.clientId) badge("Penyimpanan lokal aman tidak tersedia", "warn");
    });
  }
  function bindFields() {
    var ids = [
      "risk-suicidal-ideation", "risk-intent-plan", "risk-protective-factor", "clinician-safety-plan",
      "ref-spkj-somatic", "ref-spkj-psychotic-dissoc", "ref-spkj-pharmacotherapy", "clinician-spkj-notes",
      "cc-predisposing", "cc-precipitating", "cc-maintaining", "cc-protective",
      "soap-subjective", "soap-objective", "soap-assessment", "soap-plan"
    ];
    ids.forEach(function (id) {
      var node = el(id); if (!node || node.dataset.clinicalAutosaveBound === "true") return;
      node.dataset.clinicalAutosaveBound = "true";
      node.addEventListener(node.type === "checkbox" ? "change" : "input", schedule, { passive: true });
    });
  }
  function esc(value) {
    return String(value == null ? "" : value).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function footer() {
    var revision = active && active.updatedAt ? new Date(active.updatedAt) : null;
    var stamp = revision && !isNaN(revision.getTime()) ? revision.toLocaleString("id-ID") : "Belum tercatat";
    var exportedAt = new Date().toLocaleString("id-ID");
    var anonymized = active && active.anonymizedAt ? "Ya (" + new Date(active.anonymizedAt).toLocaleDateString("id-ID") + ")" : "Tidak / belum tercatat";
    return '<footer style="margin-top:22px;padding-top:8px;border-top:1px solid #94A3B8;font:9pt Arial;color:#475569">Pembaruan terakhir: ' +
      esc(stamp) + ' • Diekspor: ' + esc(exportedAt) + ' • Pemeriksa: ' + esc(active && active.examiner || "Konselor") +
      ' • Status anonimisasi: ' + esc(anonymized) + '</footer>';
  }
  function printHtml(title, body) {
    var win = global.open("", "_blank", "width=900,height=1000");
    if (!win) { badge("Izinkan pop-up untuk mencetak dokumen", "warn"); return; }
    win.document.open();
    win.document.write('<!doctype html><html lang="id"><head><meta charset="utf-8"><title>' + esc(title) +
      '</title><style>@page{size:A4;margin:14mm}body{font:10pt/1.5 Arial,sans-serif;color:#0f172a;margin:0}h1,h2,h3{color:#18384a}pre{white-space:pre-wrap}table{width:100%;border-collapse:collapse}td,th{border:1px solid #cbd5e1;padding:5px;text-align:left}</style></head><body>' +
      body + footer() + '<script>window.onload=function(){setTimeout(function(){window.print();},250)};<\/script></body></html>');
    win.document.close();
  }
  function installPacketActions() {
    var header = el("report-client-title");
    var host = header && header.closest(".glass-panel");
    if (!host || el("btn-clinical-packet")) return;
    var actions = host.querySelector(".flex.flex-wrap.gap-2") || host;
    var button = document.createElement("button");
    button.id = "btn-clinical-packet"; button.type = "button";
    button.className = "glass-pill-btn px-3.5 py-2 rounded-xl text-xs font-semibold";
    button.textContent = "Paket Cetak Klinis";
    button.addEventListener("click", function () {
      var choice = global.prompt("Pilih paket: 1 = Laporan Asesmen APA lengkap, 2 = Ringkasan Rujukan Sp.KJ, 3 = Catatan SOAP");
      if (!choice) return;
      var review = global.ClinicalApaExtension ? global.ClinicalApaExtension.readReviewFromUI() : {};
      var soap = snapshot().soapNote;
      if (choice === "2" && global.ClinicalGovernanceSuite) {
        var referral = global.ClinicalGovernanceSuite.buildSpkjReferralLetterHtml({
          meta: { clientId: active && active.clientId, clientName: active && active.clientName, ageGender: active && active.ageGender },
          scores: active && active.scores || {}, clinicalReview: review, validity: active && active.validity || {}
        });
        printHtml("Ringkasan Rujukan Dokter Sp.KJ", referral); return;
      }
      if (choice === "3") {
        var affirmativeSoapText = global.LgbtqAffirmativeModule
          ? global.LgbtqAffirmativeModule.buildLgbtqApaSummaryText(global.LgbtqAffirmativeModule.readLgbtqDataFromUI()) : "";
        var affirmativeSoapHtml = affirmativeSoapText
          ? '<h2>Konteks Konseling Afirmatif (rahasia; laporan diri)</h2><pre>' + esc(affirmativeSoapText) + '</pre><p><em>Integrasikan secara selektif ke formulasi dan rencana SOAP setelah verifikasi; informasi ini bukan diagnosis atau penilaian risiko.</em></p>' : "";
        var soapHtml = '<h1>Catatan Kemajuan SOAP</h1><h3>S — Subjective</h3><p>' + esc(soap.subjective) +
          '</p><h3>O — Objective</h3><p>' + esc(soap.objective) + '</p><h3>A — Assessment</h3><p>' +
          esc(soap.assessment) + '</p><h3>P — Plan</h3><p>' + esc(soap.plan) + '</p>' + affirmativeSoapHtml;
        printHtml("Catatan Kemajuan SOAP", soapHtml); return;
      }
      if (choice !== "1") return;
      function textSection(id, fallback) {
        var node = el(id);
        var value = node ? (node.innerText || node.textContent || "").trim() : "";
        return value ? esc(value).replace(/\n/g, "<br>") : esc(fallback || "Belum tersedia.");
      }
      var reportText = textSection("dashboard-summary-view", "Draf analisis klinis belum tersedia.");
      var alertsText = textSection("clinical-alerts", "Tidak ada alert otomatis yang ditampilkan; lakukan evaluasi klinis langsung.");
      var validityText = textSection("response-validity-box", "Evaluasi validitas respons belum tersedia.");
      var trendsText = textSection("longitudinal-trend-box", "Tren lintas sesi belum tersedia.");
      var reviewHtml = '<h2>Safety Plan &amp; Evaluasi Risiko</h2><pre>' + esc(JSON.stringify(review, null, 2)) +
        '</pre><h2>Case Conceptualization</h2><pre>' + esc([review.predisposing, review.precipitating, review.maintaining, review.protectiveCrossVal].filter(Boolean).join("\n")) +
        '</pre><h2>Alert Klinis &amp; Indikator Rujukan</h2><div>' + alertsText +
        '</div><h2>Validitas Respons</h2><div>' + validityText +
        '</div><h2>Tren Lintas Sesi</h2><div>' + trendsText +
        '</div><h2>Ringkasan Asesmen &amp; Analisis</h2><div>' + reportText + '</div>';
      printHtml("Laporan Asesmen APA Lengkap", '<h1>Laporan Asesmen Klinis</h1>' + reviewHtml);
    });
    actions.appendChild(button);
  }
  function activate(context) {
    if (!context || !context.clientId || !context.token) return;
    active = context;
    bindFields(); installPacketActions();
    badge("Siap Sinkronisasi", "info");
    readEncrypted(active.clientId).then(function (queued) {
      if (queued) {
        latestPayload = queued;
        if (global.ClinicalApaExtension && queued.clinicalReview) global.ClinicalApaExtension.applyReviewToUI(queued.clinicalReview);
        Object.keys(queued.soapNote || {}).forEach(function (field) {
          var node = el("soap-" + field); if (node) node.value = queued.soapNote[field];
        });
        badge("Draf lokal dipulihkan — menunggu sinkronisasi", "warn");
        flush();
      }
    }).catch(function () { badge("Antrean lokal tidak dapat dibuka pada sesi ini", "warn"); });
  }
  global.addEventListener("online", function () { flush(); flushClientQueue(); });
  global.addEventListener("offline", function () { if (active) badge("Offline — draf terenkripsi tersimpan lokal", "warn"); });
  global.addEventListener("clinical:client-selected", function (event) { activate(event.detail || {}); });
  global.addEventListener("clinical:client-deleted", function (event) { clearDeviceDraft(event.detail && event.detail.clientId); });
  global.ClinicalHubBootstrap = {
    activate: activate, activateClient: activateClient, queueClientSubmission: queueClientSubmission,
    flushClientQueueAndWait: flushClientQueueAndWait,
    clearClientSubmissionQueue: clearClientSubmissionQueue,
    scheduleSave: schedule, flushSyncQueue: flush, flushClientQueue: flushClientQueue,
    setSyncBadge: badge, printHtml: printHtml
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bindFields, { once: true });
  else bindFields();
})(window);

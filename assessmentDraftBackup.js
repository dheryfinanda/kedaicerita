/* Session-scoped backup for counselor assessment drafts.
 * Clinical text is deliberately NOT written to localStorage.
 * This is best-effort recovery for the current tab/session, not durable storage.
 */
(function (root) {
  "use strict";
  var PREFIX = "asesmen_clinical_draft_session_v1:";
  var MAX_BYTES = 180000;

  function keyFor(clientId, sessionKey) {
    var client = String(clientId || "").trim();
    var session = String(sessionKey || "").trim();
    if (!client || !/^[A-Za-z0-9_-]{1,128}$/.test(client) ||
        !/^sesi[1-4]$/.test(session) && session !== "documentation") return "";
    return PREFIX + encodeURIComponent(client) + ":" + session;
  }

  function storageFor(storage) {
    if (storage) return storage;
    try { return root.sessionStorage; } catch (_) { return null; }
  }

  function read(clientId, sessionKey, storage) {
    var key = keyFor(clientId, sessionKey), target = storageFor(storage);
    if (!key || !target) return null;
    try {
      var raw = target.getItem(key);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return parsed && parsed.version === 1 ? parsed : null;
    } catch (_) { return null; }
  }

  function save(clientId, sessionKey, draft, storage) {
    var key = keyFor(clientId, sessionKey), target = storageFor(storage);
    if (!key || !target || !draft || typeof draft.content !== "string") return null;
    var previous = read(clientId, sessionKey, target);
    var current = { content: draft.content, sections: draft.sections || {}, provider: draft.provider || "", model: draft.model || "none", createdAt: draft.createdAt || "" };
    var snapshot = previous && previous.currentDraft &&
      previous.currentDraft.content !== current.content
      ? previous.currentDraft
      : (previous && previous.previousSnapshot || null);
    var payload = {
      version: 1,
      clientId: String(clientId),
      sessionKey: String(sessionKey),
      updatedAt: new Date().toISOString(),
      currentDraft: current,
      previousSnapshot: snapshot
    };
    try {
      var serialized = JSON.stringify(payload);
      if (serialized.length > MAX_BYTES) return null;
      target.setItem(key, serialized);
      return payload;
    } catch (_) { return null; }
  }

  function clear(clientId, sessionKey, storage) {
    var key = keyFor(clientId, sessionKey), target = storageFor(storage);
    if (!key || !target) return false;
    try { target.removeItem(key); return true; } catch (_) { return false; }
  }

  function clearIfMatches(clientId, sessionKey, expectedContent, storage) {
    if (typeof expectedContent !== "string") return false;
    var payload = read(clientId, sessionKey, storage);
    if (!payload || !payload.currentDraft || payload.currentDraft.content !== expectedContent) return false;
    return clear(clientId, sessionKey, storage);
  }

  function restorePrevious(clientId, sessionKey, storage) {
    var key = keyFor(clientId, sessionKey), target = storageFor(storage);
    var payload = read(clientId, sessionKey, target);
    if (!key || !target || !payload || !payload.previousSnapshot) return null;
    var current = payload.currentDraft;
    payload.currentDraft = payload.previousSnapshot;
    payload.previousSnapshot = current || null;
    payload.updatedAt = new Date().toISOString();
    try { target.setItem(key, JSON.stringify(payload)); return payload.currentDraft; }
    catch (_) { return null; }
  }

  var api = { read: read, save: save, clear: clear, clearIfMatches: clearIfMatches, restorePrevious: restorePrevious, keyFor: keyFor };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.AssessmentDraftBackup = api;
})(typeof window !== "undefined" ? window : globalThis);

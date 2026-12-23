"use strict";

// Isolated HMAC primitives for the future clinical-audit integrity rollout.
// Deliberately not wired into Worker routes or Durable Object writes.
const AUDIT_INTEGRITY_VERSION = 1;
const AUDIT_DOMAIN = "asesmen-klinis-app:clinical-audit";
const GENESIS_MAC = "GENESIS";

function bytesFromKey(key) {
  let bytes;
  if (key instanceof Uint8Array) bytes = key;
  else if (typeof key === "string" && key.length) bytes = new TextEncoder().encode(key);
  else throw new TypeError("AUDIT_HMAC_KEY_INVALID");
  // Require at least 256 bits of key material before importing any signing key.
  if (bytes.byteLength < 32) throw new TypeError("AUDIT_HMAC_KEY_TOO_SHORT");
  return bytes;
}

function readStrictDataObject(value, allowedKeys, errorCode) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new TypeError(errorCode);
  }
  const prototype = Object.getPrototypeOf(value);
  if (prototype !== Object.prototype && prototype !== null) {
    throw new TypeError(errorCode);
  }
  const ownKeys = Reflect.ownKeys(value);
  if (ownKeys.length !== allowedKeys.length ||
      ownKeys.some((key) => typeof key !== "string" || !allowedKeys.includes(key))) {
    throw new TypeError(errorCode);
  }
  const result = Object.create(null);
  for (const key of allowedKeys) {
    const descriptor = Object.getOwnPropertyDescriptor(value, key);
    if (!descriptor || !Object.prototype.hasOwnProperty.call(descriptor, "value")) {
      throw new TypeError(errorCode);
    }
    result[key] = descriptor.value;
  }
  return result;
}

function classifyUnsignedOrPartialEnvelope(envelope) {
  const hasSignedMarker = ["mac", "keyId", "previousMac"].some((key) =>
    Object.prototype.hasOwnProperty.call(envelope, key)
  );
  return hasSignedMarker ? "tampered" : "legacy_unverified";
}

function normalizeEvent(event) {
  const data = readStrictDataObject(
    event, ["at", "actor", "action", "fields"], "AUDIT_EVENT_INVALID"
  );
  if (typeof data.at !== "string" || !data.at.trim() || data.at.length > 64 ||
      typeof data.actor !== "string" || !data.actor.trim() || data.actor.length > 120 ||
      typeof data.action !== "string" || !data.action.trim() || data.action.length > 160 ||
      !Array.isArray(data.fields) || Object.getPrototypeOf(data.fields) !== Array.prototype ||
      data.fields.length > 30 || Reflect.ownKeys(data.fields).length !== data.fields.length + 1) {
    throw new TypeError("AUDIT_EVENT_INVALID");
  }
  const normalizedFields = [];
  for (let index = 0; index < data.fields.length; index += 1) {
    const descriptor = Object.getOwnPropertyDescriptor(data.fields, String(index));
    if (!descriptor || !Object.prototype.hasOwnProperty.call(descriptor, "value") ||
        typeof descriptor.value !== "string" || descriptor.value.length > 500) {
      throw new TypeError("AUDIT_EVENT_INVALID");
    }
    normalizedFields.push(descriptor.value);
  }
  return {
    at: data.at,
    actor: data.actor,
    action: data.action,
    fields: normalizedFields.sort()
  };
}

function canonicalAuditPayload({ clientId, sequence, keyId, previousMac, event }) {
  if (typeof clientId !== "string" || !clientId.trim()) throw new TypeError("AUDIT_CLIENT_ID_INVALID");
  if (!Number.isSafeInteger(sequence) || sequence < 1) throw new TypeError("AUDIT_SEQUENCE_INVALID");
  if (typeof keyId !== "string" || !keyId.trim()) throw new TypeError("AUDIT_KEY_ID_INVALID");
  if (typeof previousMac !== "string" || !isValidAuditMac(previousMac) ||
      ((sequence === 1) !== (previousMac === GENESIS_MAC))) {
    throw new TypeError("AUDIT_PREVIOUS_MAC_INVALID");
  }
  return JSON.stringify([AUDIT_DOMAIN, AUDIT_INTEGRITY_VERSION, clientId, sequence, keyId, previousMac, normalizeEvent(event)]);
}

function toBase64Url(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(value) {
  if (typeof value !== "string" || value.length !== 43 || !/^[A-Za-z0-9_-]+$/.test(value)) {
    throw new TypeError("AUDIT_MAC_ENCODING_INVALID");
  }
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/") + "=";
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
  if (bytes.length !== 32) throw new TypeError("AUDIT_MAC_LENGTH_INVALID");
  if (toBase64Url(bytes) !== value) throw new TypeError("AUDIT_MAC_ENCODING_INVALID");
  return bytes;
}

function isValidAuditMac(value) {
  if (value === GENESIS_MAC) return true;
  try {
    fromBase64Url(value);
    return true;
  } catch {
    return false;
  }
}

function validateImportedHmacKey(key) {
  const algorithm = key && key.algorithm;
  const hashName = typeof algorithm?.hash === "string" ? algorithm.hash : algorithm?.hash?.name;
  const usages = key && key.usages;
  if (!key || key.type !== "secret" || algorithm?.name !== "HMAC" ||
      hashName !== "SHA-256" || !Number.isSafeInteger(algorithm.length) ||
      algorithm.length < 256 || key.extractable !== false ||
      !usages || typeof usages.includes !== "function" ||
      !usages.includes("sign") || !usages.includes("verify")) {
    throw new TypeError("AUDIT_HMAC_KEY_INVALID");
  }
  return key;
}

async function importHmacKey(key, cryptoProvider) {
  if (key && typeof key === "object" &&
      ("type" in key || "algorithm" in key || "usages" in key)) {
    return validateImportedHmacKey(key);
  }
  return cryptoProvider.subtle.importKey(
    "raw", bytesFromKey(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]
  );
}

async function createClinicalAuditEnvelope({ clientId, sequence, keyId, previousMac = GENESIS_MAC, event, key }, cryptoProvider = globalThis.crypto) {
  if (!cryptoProvider?.subtle) throw new Error("AUDIT_CRYPTO_UNAVAILABLE");
  const payload = canonicalAuditPayload({ clientId, sequence, keyId, previousMac, event });
  const cryptoKey = await importHmacKey(key, cryptoProvider);
  const signature = await cryptoProvider.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(payload));
  return { integrityVersion: AUDIT_INTEGRITY_VERSION, sequence, keyId, previousMac, event: normalizeEvent(event), mac: toBase64Url(new Uint8Array(signature)) };
}

async function verifyClinicalAuditEnvelope({ clientId, envelope, keys }, cryptoProvider = globalThis.crypto) {
  if (!cryptoProvider?.subtle) return { status: "verification_unavailable" };
  if (!envelope || typeof envelope !== "object" || Array.isArray(envelope)) {
    return { status: "tampered", sequence: null };
  }
  if (!Object.prototype.hasOwnProperty.call(envelope, "integrityVersion")) {
    return { status: classifyUnsignedOrPartialEnvelope(envelope), sequence: null };
  }
  let data;
  try {
    data = readStrictDataObject(
      envelope,
      ["integrityVersion", "sequence", "keyId", "previousMac", "event", "mac"],
      "AUDIT_ENVELOPE_INVALID"
    );
    if (data.integrityVersion !== AUDIT_INTEGRITY_VERSION) {
      throw new TypeError("AUDIT_ENVELOPE_INVALID");
    }
    const payload = canonicalAuditPayload({
      clientId, sequence: data.sequence, keyId: data.keyId,
      previousMac: data.previousMac, event: data.event
    });
    const macBytes = fromBase64Url(data.mac);
    const keyDescriptor = keys && typeof keys === "object"
      ? Object.getOwnPropertyDescriptor(keys, data.keyId)
      : null;
    if (!keyDescriptor) {
      return { status: "unverifiable_key", sequence: data.sequence, keyId: data.keyId };
    }
    if (!Object.prototype.hasOwnProperty.call(keyDescriptor, "value")) {
      throw new TypeError("AUDIT_HMAC_KEY_INVALID");
    }
    const cryptoKey = await importHmacKey(keyDescriptor.value, cryptoProvider);
    const valid = await cryptoProvider.subtle.verify(
      "HMAC", cryptoKey, macBytes, new TextEncoder().encode(payload)
    );
    return {
      status: valid ? "verified" : "tampered",
      sequence: data.sequence,
      keyId: data.keyId,
      previousMac: data.previousMac,
      mac: data.mac
    };
  } catch {
    return {
      status: "tampered",
      sequence: data?.sequence ?? null,
      keyId: data?.keyId ?? null
    };
  }
}

// A chain is called complete only when the caller supplies a trusted boundary:
// the first sequence, its independently known predecessor MAC, and the last
// expected sequence. This supports checkpointed pages without claiming that a
// page fragment is the entire history.
async function verifyClinicalAuditChain({
  clientId, envelopes, keys, expectedFirstSequence, expectedPreviousMac, expectedLastSequence
}, cryptoProvider = globalThis.crypto) {
  if (!cryptoProvider?.subtle) return { status: "verification_unavailable", checked: 0, complete: false };
  if (!Array.isArray(envelopes) || envelopes.length === 0 ||
      !Number.isSafeInteger(expectedFirstSequence) || expectedFirstSequence < 1 ||
      !Number.isSafeInteger(expectedLastSequence) || expectedLastSequence < expectedFirstSequence ||
      typeof expectedPreviousMac !== "string" || !isValidAuditMac(expectedPreviousMac) ||
      ((expectedFirstSequence === 1) !== (expectedPreviousMac === GENESIS_MAC))) {
    return { status: "verification_unavailable", checked: 0, complete: false };
  }
  const expectedCount = expectedLastSequence - expectedFirstSequence + 1;
  if (envelopes.length > expectedCount) {
    return { status: "tampered", checked: 0, complete: false };
  }
  let previousMac = expectedPreviousMac;
  let expectedSequence = expectedFirstSequence;
  let checked = 0;
  for (const envelope of envelopes) {
    if (!envelope || typeof envelope !== "object" || Array.isArray(envelope)) {
      return { status: "tampered", checked, complete: false, sequence: null };
    }
    const result = await verifyClinicalAuditEnvelope({ clientId, envelope, keys }, cryptoProvider);
    if (result.status !== "verified") return { ...result, checked, complete: false };
    if (result.sequence !== expectedSequence || result.previousMac !== previousMac) {
      return { status: "tampered", checked, complete: false, sequence: result.sequence };
    }
    previousMac = result.mac;
    expectedSequence += 1;
    checked += 1;
  }
  if (envelopes.length < expectedCount) {
    return { status: "verification_unavailable", checked, complete: false };
  }
  return {
    status: "verified", checked, complete: true,
    firstSequence: expectedFirstSequence, lastSequence: expectedLastSequence
  };
}


/**
 * Verify a complete history assembled from API pages returned newest-first.
 * Pages must be in fetch order (latest page first); no partial page set can
 * be reported complete. The caller must supply an independently trusted
 * predecessor MAC and the expected sequence range.
 */
async function verifyClinicalAuditHistoryPages({
  clientId, pages, keys, expectedFirstSequence, expectedPreviousMac, expectedLastSequence
}, cryptoProvider = globalThis.crypto) {
  if (!Array.isArray(pages) || pages.length === 0 ||
      !Number.isSafeInteger(expectedFirstSequence) || expectedFirstSequence < 1 ||
      !Number.isSafeInteger(expectedLastSequence) || expectedLastSequence < expectedFirstSequence ||
      typeof expectedPreviousMac !== "string" || !isValidAuditMac(expectedPreviousMac) ||
      ((expectedFirstSequence === 1) !== (expectedPreviousMac === GENESIS_MAC))) {
    return { status: "verification_unavailable", checked: 0, complete: false };
  }
  const expectedCount = expectedLastSequence - expectedFirstSequence + 1;
  const collected = [];
  let expectedNextLast = expectedLastSequence;
  let declaredTotal = null;
  for (let index = 0; index < pages.length; index += 1) {
    const page = pages[index];
    const entries = page?.entries;
    const pagination = page?.pagination;
    if (page?.ok !== true || !Array.isArray(entries) || !pagination ||
        !Number.isSafeInteger(pagination.totalEntries) || pagination.totalEntries < 0 ||
        typeof pagination.hasMore !== "boolean") {
      return { status: "verification_unavailable", checked: 0, complete: false };
    }
    if (declaredTotal === null) declaredTotal = pagination.totalEntries;
    if (pagination.totalEntries !== declaredTotal ||
        declaredTotal !== expectedLastSequence) {
      return { status: "tampered", checked: 0, complete: false };
    }
    if (entries.length === 0 || entries.length > 100) {
      return { status: "tampered", checked: 0, complete: false };
    }
    let expected = expectedNextLast;
    for (const entry of entries) {
      if (!entry || entry.sequence !== expected) {
        return { status: "tampered", checked: 0, complete: false, sequence: entry?.sequence ?? null };
      }
      collected.push(entry);
      expected -= 1;
    }
    const oldest = entries[entries.length - 1].sequence;
    const newest = entries[0].sequence;
    // Cross-check the API's declared page boundaries against the actual
    // records; cursor continuity alone must not hide inconsistent metadata.
    if (pagination.firstSequence !== oldest || pagination.lastSequence !== newest) {
      return { status: "tampered", checked: 0, complete: false };
    }
    const shouldHaveMore = oldest > expectedFirstSequence;
    if (pagination.hasMore !== shouldHaveMore ||
        (shouldHaveMore && pagination.nextCursor !== oldest) ||
        (!shouldHaveMore && pagination.nextCursor !== null)) {
      return { status: "tampered", checked: 0, complete: false };
    }
    if (shouldHaveMore && index === pages.length - 1) {
      return { status: "verification_unavailable", checked: 0, complete: false };
    }
    if (!shouldHaveMore && index !== pages.length - 1) {
      return { status: "tampered", checked: 0, complete: false };
    }
    expectedNextLast = oldest - 1;
  }
  if (collected.length !== expectedCount || expectedNextLast !== expectedFirstSequence - 1) {
    return { status: "verification_unavailable", checked: 0, complete: false };
  }
  return verifyClinicalAuditChain({
    clientId, envelopes: collected.reverse(), keys,
    expectedFirstSequence, expectedPreviousMac, expectedLastSequence
  }, cryptoProvider);
}


function canonicalizeLegacyAuditValue(value) {
  if (value === null || typeof value === "string" || typeof value === "boolean") return value;
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (Array.isArray(value)) return value.map(canonicalizeLegacyAuditValue);
  if (value && typeof value === "object") {
    const result = Object.create(null);
    for (const key of Object.keys(value).sort()) {
      result[key] = canonicalizeLegacyAuditValue(value[key]);
    }
    return result;
  }
  throw new TypeError("AUDIT_LEGACY_SNAPSHOT_VALUE_INVALID");
}

// Deterministic fingerprint for an independently retained legacy export.
// This is NOT an HMAC, signature, or proof of historical authenticity.
function canonicalLegacyAuditSnapshot({ clientId, entries, expectedFirstSequence = 1, expectedLastSequence }) {
  if (typeof clientId !== "string" || !clientId.trim()) throw new TypeError("AUDIT_CLIENT_ID_INVALID");
  if (!Array.isArray(entries) || entries.length === 0) throw new TypeError("AUDIT_LEGACY_SNAPSHOT_EMPTY");
  if (!Number.isSafeInteger(expectedFirstSequence) || expectedFirstSequence < 1 ||
      !Number.isSafeInteger(expectedLastSequence) || expectedLastSequence < expectedFirstSequence) {
    throw new TypeError("AUDIT_LEGACY_SNAPSHOT_BOUNDARY_INVALID");
  }
  const expectedCount = expectedLastSequence - expectedFirstSequence + 1;
  if (entries.length !== expectedCount) throw new TypeError("AUDIT_LEGACY_SNAPSHOT_INCOMPLETE");
  const normalized = entries.map((entry, index) => {
    const sequence = expectedFirstSequence + index;
    if (!entry || typeof entry !== "object" || Array.isArray(entry) || entry.sequence !== sequence) {
      throw new TypeError("AUDIT_LEGACY_SNAPSHOT_SEQUENCE_INVALID");
    }
    if (entry.integrityVersion !== undefined || entry.mac !== undefined) {
      throw new TypeError("AUDIT_LEGACY_SNAPSHOT_CONTAINS_SIGNED_EVENT");
    }
    // A checkpoint must fingerprint a valid stored audit event, not silently
    // coerce malformed fields into the same digest as a different record.
    if (typeof entry.at !== "string" || typeof entry.actor !== "string" ||
        typeof entry.action !== "string" || !Array.isArray(entry.fields) ||
        Object.getPrototypeOf(entry.fields) !== Array.prototype ||
        Reflect.ownKeys(entry.fields).length !== entry.fields.length + 1 ||
        Array.from(entry.fields).some((field) => typeof field !== "string")) {
      throw new TypeError("AUDIT_LEGACY_SNAPSHOT_EVENT_INVALID");
    }
    // Legacy snapshots include arbitrary JSON metadata; only sort the already
    // validated field names and preserve every other property in the digest.
    const normalizedEvent = { fields: entry.fields.slice().sort() };
    const canonicalEntry = Object.create(null);
    for (const key of Object.keys(entry).sort()) {
      if (key === "sequence") canonicalEntry.sequence = sequence;
      else if (key === "fields") canonicalEntry.fields = normalizedEvent.fields;
      else canonicalEntry[key] = canonicalizeLegacyAuditValue(entry[key]);
    }
    return canonicalEntry;
  });
  return JSON.stringify(["asesmen-klinis-app:clinical-audit:legacy-snapshot", 1, clientId, expectedFirstSequence, expectedLastSequence, normalized]);
}

async function createClinicalAuditLegacyCheckpoint({ clientId, entries, expectedFirstSequence = 1, expectedLastSequence }, cryptoProvider = globalThis.crypto) {
  if (!cryptoProvider?.subtle) throw new Error("AUDIT_CRYPTO_UNAVAILABLE");
  const canonical = canonicalLegacyAuditSnapshot({ clientId, entries, expectedFirstSequence, expectedLastSequence });
  const digest = await cryptoProvider.subtle.digest("SHA-256", new TextEncoder().encode(canonical));
  return {
    checkpointVersion: 1,
    algorithm: "SHA-256",
    scope: "legacy-clinical-audit-snapshot",
    integrityStatus: "legacy_unverified",
    clientId,
    firstSequence: expectedFirstSequence,
    lastSequence: expectedLastSequence,
    totalEntries: entries.length,
    digest: toBase64Url(new Uint8Array(digest))
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    AUDIT_INTEGRITY_VERSION, AUDIT_DOMAIN, GENESIS_MAC, canonicalAuditPayload, canonicalLegacyAuditSnapshot, createClinicalAuditLegacyCheckpoint,
    createClinicalAuditEnvelope, verifyClinicalAuditEnvelope, verifyClinicalAuditChain, verifyClinicalAuditHistoryPages
  };
}

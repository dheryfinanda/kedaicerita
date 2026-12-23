"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { webcrypto } = require("node:crypto");
const {
  canonicalAuditPayload, createClinicalAuditEnvelope, verifyClinicalAuditEnvelope,
  verifyClinicalAuditChain, verifyClinicalAuditHistoryPages, GENESIS_MAC
} = require("../clinical-audit-hmac.js");

const keyV1 = new Uint8Array(32).fill(7);
const keyV2 = new Uint8Array(32).fill(9);
const keys = { "test-key-v1": keyV1, "test-key-v2": keyV2 };
const clientId = "CLI-TEST-HMAC";
const event = { at: "2026-12-10T00:00:00.000Z", actor: "synthetic-reviewer", action: "synthetic-save", fields: ["score", "status"] };

test("canonical audit payload is stable across object key order and field order", () => {
  const a = canonicalAuditPayload({ clientId, sequence: 1, keyId: "test-key-v1", previousMac: GENESIS_MAC, event });
  const b = canonicalAuditPayload({ event: { fields: ["status", "score"], action: "synthetic-save", actor: "synthetic-reviewer", at: event.at }, previousMac: GENESIS_MAC, keyId: "test-key-v1", sequence: 1, clientId });
  assert.equal(a, b);
});

test("HMAC key material must contain at least 256 bits", async () => {
  await assert.rejects(
    createClinicalAuditEnvelope({ clientId, sequence: 1, keyId: "test-short", event, key: new Uint8Array(31) }, webcrypto),
    { name: "TypeError", message: "AUDIT_HMAC_KEY_TOO_SHORT" }
  );
  await assert.rejects(
    createClinicalAuditEnvelope({ clientId, sequence: 1, keyId: "test-short", event, key: "short" }, webcrypto),
    { name: "TypeError", message: "AUDIT_HMAC_KEY_TOO_SHORT" }
  );
});

test("imported CryptoKeys must be non-extractable HMAC-SHA-256 keys with both usages", async () => {
  const raw = new Uint8Array(32).fill(4);
  const shortKey = await webcrypto.subtle.importKey(
    "raw", new Uint8Array(16).fill(4), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]
  );
  const wrongHash = await webcrypto.subtle.importKey(
    "raw", raw, { name: "HMAC", hash: "SHA-1" }, false, ["sign", "verify"]
  );
  const signOnly = await webcrypto.subtle.importKey(
    "raw", raw, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const extractable = await webcrypto.subtle.importKey(
    "raw", raw, { name: "HMAC", hash: "SHA-256" }, true, ["sign", "verify"]
  );
  for (const invalidKey of [shortKey, wrongHash, signOnly, extractable]) {
    await assert.rejects(
      createClinicalAuditEnvelope({ clientId, sequence: 1, keyId: "invalid-key", event, key: invalidKey }, webcrypto),
      { name: "TypeError", message: "AUDIT_HMAC_KEY_INVALID" }
    );
  }
});

test("HMAC envelope verifies and identifies its key version", async () => {
  const envelope = await createClinicalAuditEnvelope({ clientId, sequence: 1, keyId: "test-key-v1", event, key: keyV1 }, webcrypto);
  assert.equal((await verifyClinicalAuditEnvelope({ clientId, envelope, keys }, webcrypto)).status, "verified");
  assert.equal((await verifyClinicalAuditEnvelope({ clientId, envelope, keys: {} }, webcrypto)).status, "unverifiable_key");
  const prototypeKeyEnvelope = await createClinicalAuditEnvelope({
    clientId, sequence: 1, keyId: "__proto__", event, key: keyV1
  }, webcrypto);
  assert.equal((await verifyClinicalAuditEnvelope({ clientId, envelope: prototypeKeyEnvelope, keys: {} }, webcrypto)).status, "unverifiable_key");
});

test("the genesis marker is valid only at the first sequence", async () => {
  const first = await createClinicalAuditEnvelope({
    clientId, sequence: 1, keyId: "test-key-v1", event, key: keyV1
  }, webcrypto);
  await assert.rejects(
    createClinicalAuditEnvelope({
      clientId, sequence: 2, keyId: "test-key-v1", previousMac: GENESIS_MAC, event, key: keyV1
    }, webcrypto),
    { name: "TypeError", message: "AUDIT_PREVIOUS_MAC_INVALID" }
  );
  await assert.rejects(
    createClinicalAuditEnvelope({
      clientId, sequence: 1, keyId: "test-key-v1", previousMac: first.mac, event, key: keyV1
    }, webcrypto),
    { name: "TypeError", message: "AUDIT_PREVIOUS_MAC_INVALID" }
  );
  const second = await createClinicalAuditEnvelope({
    clientId, sequence: 2, keyId: "test-key-v1", previousMac: first.mac, event, key: keyV1
  }, webcrypto);
  assert.equal((await verifyClinicalAuditChain({
    clientId, envelopes: [second], keys, expectedFirstSequence: 2,
    expectedPreviousMac: first.mac, expectedLastSequence: 2
  }, webcrypto)).status, "verified");
  assert.equal((await verifyClinicalAuditChain({
    clientId, envelopes: [second], keys, expectedFirstSequence: 2,
    expectedPreviousMac: GENESIS_MAC, expectedLastSequence: 2
  }, webcrypto)).status, "verification_unavailable");
  assert.equal((await verifyClinicalAuditEnvelope({
    clientId, envelope: { ...second, previousMac: GENESIS_MAC }, keys
  }, webcrypto)).status, "tampered");
});

test("HMAC input rejects accessor properties without invoking them", async () => {
  let eventGetterCalled = false;
  const accessorEvent = {
    actor: "synthetic-reviewer",
    action: "synthetic-save",
    fields: []
  };
  Object.defineProperty(accessorEvent, "at", {
    enumerable: true,
    get() {
      eventGetterCalled = true;
      return event.at;
    }
  });
  await assert.rejects(
    createClinicalAuditEnvelope({
      clientId, sequence: 1, keyId: "test-key-v1", event: accessorEvent, key: keyV1
    }, webcrypto),
    { name: "TypeError", message: "AUDIT_EVENT_INVALID" }
  );
  assert.equal(eventGetterCalled, false);

  const valid = await createClinicalAuditEnvelope({
    clientId, sequence: 1, keyId: "test-key-v1", event, key: keyV1
  }, webcrypto);
  let envelopeGetterCalled = false;
  const accessorEnvelope = { ...valid };
  Object.defineProperty(accessorEnvelope, "mac", {
    enumerable: true,
    get() {
      envelopeGetterCalled = true;
      return valid.mac;
    }
  });
  assert.equal((await verifyClinicalAuditEnvelope({
    clientId, envelope: accessorEnvelope, keys
  }, webcrypto)).status, "tampered");
  assert.equal(envelopeGetterCalled, false);
});

test("signed events reject missing, coerced, oversized, and unbound metadata", async () => {
  const malformedEvents = [
    { at: event.at, actor: "synthetic-reviewer", action: "synthetic-save", fields: null },
    { at: event.at, actor: "synthetic-reviewer", action: "synthetic-save", fields: [{}] },
    { at: event.at, actor: 7, action: "synthetic-save", fields: [] },
    { at: event.at, actor: "synthetic-reviewer", action: "", fields: [] },
    { at: event.at, actor: "synthetic-reviewer", action: "synthetic-save", fields: [], metadata: { revision: 1 } },
    { at: event.at, actor: "synthetic-reviewer", action: "synthetic-save", fields: Array(31).fill("field") },
    { at: event.at, actor: "synthetic-reviewer", action: "synthetic-save", fields: new Array(1) }
  ];
  for (const malformed of malformedEvents) {
    await assert.rejects(
      createClinicalAuditEnvelope({ clientId, sequence: 1, keyId: "test-key-v1", event: malformed, key: keyV1 }, webcrypto),
      { name: "TypeError", message: "AUDIT_EVENT_INVALID" }
    );
  }
  const envelope = await createClinicalAuditEnvelope({ clientId, sequence: 1, keyId: "test-key-v1", event, key: keyV1 }, webcrypto);
  assert.equal((await verifyClinicalAuditEnvelope({
    clientId, envelope: { ...envelope, event: { ...envelope.event, metadata: { revision: 1 } } }, keys
  }, webcrypto)).status, "tampered");
  assert.equal((await verifyClinicalAuditEnvelope({
    clientId, envelope: { ...envelope, unboundMetadata: "not authenticated" }, keys
  }, webcrypto)).status, "tampered");
});

test("base64url MAC decoding rejects non-canonical encodings", async () => {
  const envelope = await createClinicalAuditEnvelope({ clientId, sequence: 1, keyId: "test-key-v1", event, key: keyV1 }, webcrypto);
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  const lastIndex = alphabet.indexOf(envelope.mac.at(-1));
  const nonCanonicalLast = alphabet[(lastIndex & 48) | ((lastIndex & 15) ^ 1)];
  const nonCanonicalMac = envelope.mac.slice(0, -1) + nonCanonicalLast;
  assert.notEqual(nonCanonicalMac, envelope.mac);
  assert.equal((await verifyClinicalAuditEnvelope({
    clientId, envelope: { ...envelope, mac: nonCanonicalMac }, keys
  }, webcrypto)).status, "tampered");
  for (const invalidMac of [envelope.mac + "=", envelope.mac.slice(0, -1), "abc"]) {
    assert.equal((await verifyClinicalAuditEnvelope({
      clientId, envelope: { ...envelope, mac: invalidMac }, keys
    }, webcrypto)).status, "tampered");
  }
});

test("event, sequence, client partition, predecessor, and MAC tampering are rejected", async () => {
  const envelope = await createClinicalAuditEnvelope({ clientId, sequence: 1, keyId: "test-key-v1", event, key: keyV1 }, webcrypto);
  const variants = [
    { ...envelope, event: { ...envelope.event, action: "altered" } },
    { ...envelope, sequence: 2 },
    { ...envelope, previousMac: "altered-predecessor" },
    { ...envelope, mac: envelope.mac.slice(0, -1) + (envelope.mac.endsWith("A") ? "B" : "A") },
    { ...envelope, mac: "abc" },
    { ...envelope, integrityVersion: 99 }
  ];
  for (const changed of variants) assert.equal((await verifyClinicalAuditEnvelope({ clientId, envelope: changed, keys }, webcrypto)).status, "tampered");
  assert.equal((await verifyClinicalAuditEnvelope({ clientId: "CLI-OTHER", envelope, keys }, webcrypto)).status, "tampered");
  assert.equal((await verifyClinicalAuditEnvelope({ clientId, envelope: { at: event.at }, keys }, webcrypto)).status, "legacy_unverified");
  assert.equal((await verifyClinicalAuditEnvelope({
    clientId, envelope: { sequence: 1, at: event.at, keyId: "test-key-v1", previousMac: GENESIS_MAC, mac: envelope.mac }, keys
  }, webcrypto)).status, "tampered");
});

test("complete signed chain verifies across key rotation", async () => {
  const first = await createClinicalAuditEnvelope({ clientId, sequence: 1, keyId: "test-key-v1", event, key: keyV1 }, webcrypto);
  const second = await createClinicalAuditEnvelope({ clientId, sequence: 2, keyId: "test-key-v2", previousMac: first.mac, event: { ...event, action: "synthetic-review" }, key: keyV2 }, webcrypto);
  const result = await verifyClinicalAuditChain({
    clientId, envelopes: [first, second], keys,
    expectedFirstSequence: 1, expectedPreviousMac: GENESIS_MAC, expectedLastSequence: 2
  }, webcrypto);
  assert.deepEqual(result, { status: "verified", checked: 2, complete: true, firstSequence: 1, lastSequence: 2 });
});

test("checkpointed page requires trusted predecessor and explicit complete range", async () => {
  const predecessor = await createClinicalAuditEnvelope({
    clientId, sequence: 1, keyId: "test-key-v1", event, key: keyV1
  }, webcrypto);
  const first = await createClinicalAuditEnvelope({
    clientId, sequence: 2, keyId: "test-key-v1", previousMac: predecessor.mac, event, key: keyV1
  }, webcrypto);
  const result = await verifyClinicalAuditChain({
    clientId, envelopes: [first], keys, expectedFirstSequence: 2,
    expectedPreviousMac: predecessor.mac, expectedLastSequence: 2
  }, webcrypto);
  assert.equal(result.status, "verified");
  assert.equal((await verifyClinicalAuditChain({ clientId, envelopes: [first], keys, expectedFirstSequence: 2, expectedPreviousMac: GENESIS_MAC, expectedLastSequence: 2 }, webcrypto)).status, "verification_unavailable");
  assert.equal((await verifyClinicalAuditChain({ clientId, envelopes: [predecessor], keys, expectedFirstSequence: 1, expectedPreviousMac: first.mac, expectedLastSequence: 1 }, webcrypto)).status, "verification_unavailable");
  assert.equal((await verifyClinicalAuditChain({ clientId, envelopes: [first], keys, expectedFirstSequence: 2, expectedPreviousMac: "not-a-mac", expectedLastSequence: 2 }, webcrypto)).status, "verification_unavailable");
});


test("multi-page newest-first API history verifies only when every page and boundary is present", async () => {
  const envelopes = [];
  let previousMac = GENESIS_MAC;
  for (let sequence = 1; sequence <= 205; sequence += 1) {
    const envelope = await createClinicalAuditEnvelope({
      clientId, sequence, keyId: sequence < 150 ? "test-key-v1" : "test-key-v2",
      previousMac, event: { ...event, action: "synthetic-" + sequence },
      key: sequence < 150 ? keyV1 : keyV2
    }, webcrypto);
    envelopes.push(envelope);
    previousMac = envelope.mac;
  }
  const toPage = (items, hasMore) => ({
    ok: true,
    entries: items.map(item => ({ ...item })),
    pagination: {
      firstSequence: items[items.length - 1].sequence,
      lastSequence: items[0].sequence,
      totalEntries: 205,
      hasMore,
      nextCursor: hasMore ? items[items.length - 1].sequence : null
    }
  });
  const pages = [
    toPage(envelopes.slice(125, 205).reverse(), true),
    toPage(envelopes.slice(45, 125).reverse(), true),
    toPage(envelopes.slice(0, 45).reverse(), false)
  ];
  const result = await verifyClinicalAuditHistoryPages({
    clientId, pages, keys, expectedFirstSequence: 1,
    expectedPreviousMac: GENESIS_MAC, expectedLastSequence: 205
  }, webcrypto);
  assert.deepEqual(result, {
    status: "verified", checked: 205, complete: true,
    firstSequence: 1, lastSequence: 205
  });
  assert.equal((await verifyClinicalAuditHistoryPages({
    clientId, pages: pages.slice(0, 2), keys,
    expectedFirstSequence: 1, expectedPreviousMac: GENESIS_MAC,
    expectedLastSequence: 205
  }, webcrypto)).status, "verification_unavailable");
});

test("paged history rejects duplicated, missing, reordered, or inconsistent API pages", async () => {
  const first = await createClinicalAuditEnvelope({ clientId, sequence: 1, keyId: "test-key-v1", event, key: keyV1 }, webcrypto);
  const second = await createClinicalAuditEnvelope({ clientId, sequence: 2, keyId: "test-key-v1", previousMac: first.mac, event, key: keyV1 }, webcrypto);
  const page = (entries, hasMore, nextCursor) => ({
    ok: true, entries,
    pagination: {
      firstSequence: entries[entries.length - 1]?.sequence ?? null,
      lastSequence: entries[0]?.sequence ?? null,
      totalEntries: 2, hasMore, nextCursor
    }
  });
  const valid = [page([{ ...second }, { ...first }], false, null)];
  assert.equal((await verifyClinicalAuditHistoryPages({
    clientId, pages: valid, keys, expectedFirstSequence: 1,
    expectedPreviousMac: GENESIS_MAC, expectedLastSequence: 2
  }, webcrypto)).status, "verified");
  const validPage = page([{ ...second }, { ...first }], false, null);
  const broken = [
    [page([{ ...second }, { ...first }], true, 1)],
    [page([{ ...second }, { ...first }, { ...first }], false, null)],
    [page([{ ...first }, { ...second }], false, null)],
    [page([{ ...second }, { ...first }], false, 1)],
    [page([{ ...second }], false, null)],
    [{ ...validPage, pagination: { ...validPage.pagination, firstSequence: 2 } }],
    [{ ...validPage, pagination: { ...validPage.pagination, lastSequence: 1 } }]
  ];
  for (const pages of broken) {
    const result = await verifyClinicalAuditHistoryPages({
      clientId, pages, keys, expectedFirstSequence: 1,
      expectedPreviousMac: GENESIS_MAC, expectedLastSequence: 2
    }, webcrypto);
    assert.notEqual(result.status, "verified");
  }
});

test("gaps, truncated/empty pages, unknown keys, and legacy records never pass as verified", async () => {
  const first = await createClinicalAuditEnvelope({ clientId, sequence: 1, keyId: "test-key-v1", event, key: keyV1 }, webcrypto);
  const gap = await createClinicalAuditEnvelope({ clientId, sequence: 3, keyId: "test-key-v1", previousMac: first.mac, event, key: keyV1 }, webcrypto);
  const boundary = { expectedFirstSequence: 1, expectedPreviousMac: GENESIS_MAC, expectedLastSequence: 3 };
  assert.equal((await verifyClinicalAuditChain({ clientId, envelopes: [first, gap], keys, ...boundary }, webcrypto)).status, "tampered");
  assert.equal((await verifyClinicalAuditChain({ clientId, envelopes: [], keys, ...boundary }, webcrypto)).status, "verification_unavailable");
  assert.equal((await verifyClinicalAuditChain({ clientId, envelopes: [first], keys, ...boundary }, webcrypto)).status, "verification_unavailable");
  assert.equal((await verifyClinicalAuditChain({ clientId, envelopes: [first], keys: {}, ...boundary, expectedLastSequence: 1 }, webcrypto)).status, "unverifiable_key");
  assert.equal((await verifyClinicalAuditChain({ clientId, envelopes: [{ at: event.at }], keys, ...boundary, expectedLastSequence: 1 }, webcrypto)).status, "legacy_unverified");
  assert.equal((await verifyClinicalAuditChain({
    clientId,
    envelopes: [{ sequence: 1, keyId: "test-key-v1", previousMac: GENESIS_MAC, mac: first.mac }],
    keys,
    expectedFirstSequence: 1,
    expectedPreviousMac: GENESIS_MAC,
    expectedLastSequence: 1
  }, webcrypto)).status, "tampered");
});


test("legacy checkpoint digest is deterministic, complete, and explicitly unverified", async () => {
  const { createClinicalAuditLegacyCheckpoint } = require("../clinical-audit-hmac.js");
  const entries = [
    { sequence: 1, at: event.at, actor: "synthetic-reviewer", action: "legacy-one", fields: ["b", "a"] },
    { sequence: 2, at: event.at, actor: "synthetic-reviewer", action: "legacy-two", fields: ["score"] }
  ];
  const first = await createClinicalAuditLegacyCheckpoint({ clientId, entries, expectedFirstSequence: 1, expectedLastSequence: 2 }, webcrypto);
  const reordered = await createClinicalAuditLegacyCheckpoint({ clientId, entries: entries.map(item => ({ ...item, fields: item.fields.slice().reverse() })), expectedFirstSequence: 1, expectedLastSequence: 2 }, webcrypto);
  assert.equal(first.digest, reordered.digest);
  assert.equal(first.algorithm, "SHA-256");
  assert.equal(first.integrityStatus, "legacy_unverified");
  assert.equal(first.totalEntries, 2);
  assert.notEqual(first.digest, (await createClinicalAuditLegacyCheckpoint({ clientId: "CLI-OTHER", entries, expectedFirstSequence: 1, expectedLastSequence: 2 }, webcrypto)).digest);
  const withExtraMetadata = entries.map((entry, index) => index
    ? entry
    : { ...entry, metadata: { source: "legacy-import", revision: 1 } });
  const changedMetadata = withExtraMetadata.map((entry, index) => index
    ? entry
    : { ...entry, metadata: { source: "legacy-import", revision: 2 } });
  const reorderedMetadataKeys = withExtraMetadata.map((entry, index) => index
    ? entry
    : { ...entry, metadata: { revision: 1, source: "legacy-import" } });
  const metadataDigest = await createClinicalAuditLegacyCheckpoint({ clientId, entries: withExtraMetadata, expectedFirstSequence: 1, expectedLastSequence: 2 }, webcrypto);
  const alteredMetadataDigest = await createClinicalAuditLegacyCheckpoint({ clientId, entries: changedMetadata, expectedFirstSequence: 1, expectedLastSequence: 2 }, webcrypto);
  const stableMetadataDigest = await createClinicalAuditLegacyCheckpoint({ clientId, entries: reorderedMetadataKeys, expectedFirstSequence: 1, expectedLastSequence: 2 }, webcrypto);
  assert.notEqual(metadataDigest.digest, alteredMetadataDigest.digest);
  assert.equal(metadataDigest.digest, stableMetadataDigest.digest);
  const protoKeyEntry = JSON.parse('{"sequence":1,"at":"2026-12-10T00:00:00.000Z","actor":"synthetic-reviewer","action":"legacy-one","fields":["a"],"__proto__":{"marker":"original"}}');
  const changedProtoKeyEntry = JSON.parse('{"sequence":1,"at":"2026-12-10T00:00:00.000Z","actor":"synthetic-reviewer","action":"legacy-one","fields":["a"],"__proto__":{"marker":"changed"}}');
  const nestedProtoKeyEntry = JSON.parse('{"sequence":1,"at":"2026-12-10T00:00:00.000Z","actor":"synthetic-reviewer","action":"legacy-one","fields":["a"],"metadata":{"__proto__":{"marker":"original"}}}');
  const protoDigest = await createClinicalAuditLegacyCheckpoint({ clientId, entries: [protoKeyEntry], expectedFirstSequence: 1, expectedLastSequence: 1 }, webcrypto);
  const changedProtoDigest = await createClinicalAuditLegacyCheckpoint({ clientId, entries: [changedProtoKeyEntry], expectedFirstSequence: 1, expectedLastSequence: 1 }, webcrypto);
  const nestedProtoDigest = await createClinicalAuditLegacyCheckpoint({ clientId, entries: [nestedProtoKeyEntry], expectedFirstSequence: 1, expectedLastSequence: 1 }, webcrypto);
  assert.notEqual(protoDigest.digest, changedProtoDigest.digest);
  assert.notEqual(protoDigest.digest, nestedProtoDigest.digest);
  assert.equal(Object.prototype.marker, undefined);
  await assert.rejects(createClinicalAuditLegacyCheckpoint({ clientId, entries: [entries[0]], expectedFirstSequence: 1, expectedLastSequence: 2 }, webcrypto), /AUDIT_LEGACY_SNAPSHOT_INCOMPLETE/);
  await assert.rejects(createClinicalAuditLegacyCheckpoint({ clientId, entries: [entries[1], entries[0]], expectedFirstSequence: 1, expectedLastSequence: 2 }, webcrypto), /AUDIT_LEGACY_SNAPSHOT_SEQUENCE_INVALID/);
  await assert.rejects(createClinicalAuditLegacyCheckpoint({ clientId, entries: [{ ...entries[0], integrityVersion: 1 }], expectedFirstSequence: 1, expectedLastSequence: 1 }, webcrypto), /AUDIT_LEGACY_SNAPSHOT_CONTAINS_SIGNED_EVENT/);
  for (const malformed of [
    { ...entries[0], fields: null },
    { ...entries[0], fields: [null] },
    { ...entries[0], fields: [42] },
    { ...entries[0], fields: new Array(1) },
    { ...entries[0], actor: 7 },
    { ...entries[0], action: null },
    { ...entries[0], at: {} }
  ]) {
    await assert.rejects(
      createClinicalAuditLegacyCheckpoint({ clientId, entries: [malformed], expectedFirstSequence: 1, expectedLastSequence: 1 }, webcrypto),
      /AUDIT_LEGACY_SNAPSHOT_EVENT_INVALID/
    );
  }
  const coercionCollision = [
    { sequence: 1, at: event.at, actor: "synthetic-reviewer", action: "legacy-one", fields: ["[object Object]"] }
  ];
  const malformedCollision = [
    { sequence: 1, at: event.at, actor: "synthetic-reviewer", action: "legacy-one", fields: [{}] }
  ];
  await assert.rejects(
    createClinicalAuditLegacyCheckpoint({ clientId, entries: malformedCollision, expectedFirstSequence: 1, expectedLastSequence: 1 }, webcrypto),
    /AUDIT_LEGACY_SNAPSHOT_EVENT_INVALID/
  );
  const validCollisionDigest = await createClinicalAuditLegacyCheckpoint({
    clientId, entries: coercionCollision, expectedFirstSequence: 1, expectedLastSequence: 1
  }, webcrypto);
  assert.ok(validCollisionDigest.digest);
});

"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { webcrypto } = require("node:crypto");
const { buildCheckpointFromExport, validateLegacyAuditExport } = require("../scripts/clinical-audit-checkpoint.js");

const sample = {
  clientId: "CLI-SYNTHETIC-CHECKPOINT",
  firstSequence: 4,
  lastSequence: 5,
  entries: [
    { sequence: 4, at: "2026-12-10T00:00:00.000Z", actor: "synthetic-reviewer", action: "synthetic-read", fields: ["status"] },
    { sequence: 5, at: "2026-12-10T00:01:00.000Z", actor: "synthetic-reviewer", action: "synthetic-update", fields: ["score"] }
  ]
};

test("offline checkpoint CLI validates and fingerprints a complete ascending export", async () => {
  const manifest = await buildCheckpointFromExport(sample, webcrypto);
  assert.equal(manifest.clientId, sample.clientId);
  assert.equal(manifest.firstSequence, 4);
  assert.equal(manifest.lastSequence, 5);
  assert.equal(manifest.totalEntries, 2);
  assert.equal(manifest.algorithm, "SHA-256");
  assert.equal(manifest.integrityStatus, "legacy_unverified");
  assert.match(manifest.digest, /^[A-Za-z0-9_-]{43}$/);
});

test("offline checkpoint CLI rejects partial, reordered, duplicate, and signed exports", async () => {
  assert.throws(() => validateLegacyAuditExport({ ...sample, entries: sample.entries.slice(1) }), /AUDIT_EXPORT_INCOMPLETE/);
  assert.throws(() => validateLegacyAuditExport({ ...sample, entries: sample.entries.slice().reverse() }), /AUDIT_EXPORT_SEQUENCE_INVALID/);
  assert.throws(() => validateLegacyAuditExport({ ...sample, entries: [sample.entries[0], sample.entries[0]] }), /AUDIT_EXPORT_SEQUENCE_INVALID/);
  await assert.rejects(buildCheckpointFromExport({
    ...sample, entries: sample.entries.map((entry, index) => index ? entry : { ...entry, mac: "not-a-legacy-record" })
  }, webcrypto), /AUDIT_LEGACY_SNAPSHOT_CONTAINS_SIGNED_EVENT/);
});

test("offline checkpoint digest is bound to the client partition and event content", async () => {
  const baseline = await buildCheckpointFromExport(sample, webcrypto);
  const otherClient = await buildCheckpointFromExport({ ...sample, clientId: "CLI-OTHER-SYNTHETIC" }, webcrypto);
  const changedEvent = await buildCheckpointFromExport({
    ...sample, entries: sample.entries.map((entry, index) => index ? entry : { ...entry, action: "synthetic-altered" })
  }, webcrypto);
  assert.notEqual(baseline.digest, otherClient.digest);
  assert.notEqual(baseline.digest, changedEvent.digest);
});

"use strict";

// Offline-only checkpoint builder. It never calls the network, reads secrets,
// changes the Worker, or writes to the audit store.
const fs = require("node:fs");
const { webcrypto } = require("node:crypto");
const { createClinicalAuditLegacyCheckpoint } = require("../clinical-audit-hmac.js");

function validateLegacyAuditExport(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new TypeError("AUDIT_EXPORT_INVALID");
  }
  if (typeof input.clientId !== "string" || !input.clientId.trim()) {
    throw new TypeError("AUDIT_EXPORT_CLIENT_INVALID");
  }
  if (!Number.isSafeInteger(input.firstSequence) || input.firstSequence < 1 ||
      !Number.isSafeInteger(input.lastSequence) || input.lastSequence < input.firstSequence) {
    throw new TypeError("AUDIT_EXPORT_BOUNDARY_INVALID");
  }
  if (!Array.isArray(input.entries) || input.entries.length === 0) {
    throw new TypeError("AUDIT_EXPORT_ENTRIES_INVALID");
  }
  const expectedCount = input.lastSequence - input.firstSequence + 1;
  if (input.entries.length !== expectedCount) throw new TypeError("AUDIT_EXPORT_INCOMPLETE");
  for (let index = 0; index < input.entries.length; index += 1) {
    const entry = input.entries[index];
    if (!entry || typeof entry !== "object" || Array.isArray(entry) ||
        entry.sequence !== input.firstSequence + index) {
      throw new TypeError("AUDIT_EXPORT_SEQUENCE_INVALID");
    }
  }
  return input;
}

async function buildCheckpointFromExport(input, cryptoProvider = webcrypto) {
  const data = validateLegacyAuditExport(input);
  return createClinicalAuditLegacyCheckpoint({
    clientId: data.clientId,
    entries: data.entries,
    expectedFirstSequence: data.firstSequence,
    expectedLastSequence: data.lastSequence
  }, cryptoProvider);
}

async function main(argv) {
  if (argv.length !== 1 || argv[0] === "--help" || argv[0] === "-h") {
    process.stderr.write("Usage: node scripts/clinical-audit-checkpoint.js <complete-export.json>\n");
    process.stderr.write("Input: { clientId, firstSequence, lastSequence, entries:[...ascending...] }\n");
    process.stderr.write("Offline only. Output is a legacy_unverified SHA-256 fingerprint, not proof of authenticity.\n");
    process.exitCode = argv.length === 1 ? 0 : 2;
    return;
  }
  try {
    const raw = fs.readFileSync(argv[0], "utf8");
    const input = JSON.parse(raw);
    const manifest = await buildCheckpointFromExport(input);
    process.stdout.write(JSON.stringify(manifest, null, 2) + "\n");
  } catch (error) {
    // Do not echo input, event content, client metadata, or file contents.
    const code = error && typeof error.message === "string" && /^[A-Z0-9_]+$/.test(error.message)
      ? error.message : "AUDIT_CHECKPOINT_FAILED";
    process.stderr.write(code + "\n");
    process.exitCode = 1;
  }
}

if (require.main === module) main(process.argv.slice(2));

module.exports = { validateLegacyAuditExport, buildCheckpointFromExport };

# Clinical Audit Integrity — HMAC Design and Operations Runbook

Status: **DESIGN ONLY — HMAC signing is not enabled**

Last reviewed: 10 December 2026

## 1. Current guarantees and limitations

The clinical audit log is stored in a Durable Object using transactional sequence allocation. The API authenticates counselor access and fails closed when the audit store is unavailable or its sequence metadata is malformed.

These controls provide concurrency consistency and resistance to accidental overwrite. They do **not** prove that an event was not modified by an actor who can rewrite Durable Object storage. Existing events are unsigned and must never be represented as cryptographically verified.

## 2. Intended signed event envelope

A future signed event should include, at minimum:

- `integrityVersion`: integer version of the envelope and canonicalization rules.
- `sequence`: monotonically increasing per-client event sequence.
- `keyId`: non-secret identifier for the HMAC key version.
- `previousMac`: MAC of the immediately preceding signed event, or a fixed genesis marker for the first signed event.
- `event`: the existing minimal audit metadata (timestamp, actor, action, field names).
- `mac`: HMAC-SHA-256 over a domain-separated canonical representation of all preceding fields.

The canonical representation must be deterministic, versioned, and tested against fixed test vectors. It must not depend on incidental JavaScript object property order. Domain separation must bind the signature to this application, the clinical-audit purpose, the client partition identifier, and the envelope version. Do not include client names, answers, report text, prompts, or other clinical content in audit events.

## 3. Secret requirements

- Use a dedicated Cloudflare Worker Secret, not `TOKEN_SECRET`, provider API keys, or any credential used for authentication.
- Secret material must be generated outside Git and entered only through Cloudflare's secret-management interface or an approved secret deployment workflow.
- Never place secret values in `wrangler.toml`, `[vars]`, source files, test fixtures, GitHub issues, CI output, logs, or chat.
- Use a non-secret `keyId` to identify a key version. Keep verification keys available for the full retention period of events signed with them.
- Rotation must support a bounded overlap: one active signing key and one or more verification-only prior keys. New events use only the active key.
- If the active key is missing, signing mode must fail closed and must not silently append unsigned events while claiming integrity protection is enabled.
- A missing historical verification key must produce an explicit `unverifiable_key` result, never a successful verification.

Suggested secret naming convention (names only; values are never committed): `CLINICAL_AUDIT_HMAC_KEY_V1`, followed by versioned successors. The implementation must define a safe way to expose multiple verification keys to the Worker without logging or returning their values.

## 4. Legacy history and migration

- All events written before HMAC activation are `legacy_unverified`.
- Do not backfill legacy events with a newly generated MAC and describe them as historically authenticated. Such a MAC would only attest to the data as observed during migration, not to its authenticity before migration.
- Establish a signed-chain genesis boundary at activation. The first signed event records the activation boundary and references a separately stored, reviewed checkpoint of the last legacy sequence and a digest of the legacy snapshot.
- The checkpoint itself must be retained outside the mutable event store in an independently controlled location before activation.
- Migration must be rehearsed on a copy of synthetic data, then on a verified backup. No destructive rewrite or in-place replacement of legacy events is permitted.

## 5. Verification behavior

Verification must cover the complete signed chain, not only the latest 100 entries shown in the UI.

Required outcomes:
- `verified`: every event in the requested signed range has a valid MAC, expected sequence, and correct predecessor link.
- `legacy_unverified`: event predates the signed-chain activation boundary.
- `tampered`: MAC mismatch, altered event, broken predecessor link, duplicate sequence, or unexpected gap.
- `unverifiable_key`: the required key version is unavailable.
- `verification_unavailable`: storage or verifier could not complete the check.

A partial page must not be labeled as a fully verified history. Verification should use bounded pagination internally and expose an explicit coverage range and completion flag. A mismatch must not be repaired automatically; preserve evidence and fail closed.

## 6. Key rotation and incident response

1. Generate a new key version and configure it as active without removing old verification keys.
2. Verify the new key using a synthetic test vector before enabling signing.
3. Record the activation time, key ID, operator, change reference, and expected sequence boundary in a non-secret change record.
4. Confirm new events verify under the new key and older events remain verifiable under their original key.
5. Retain prior verification keys until all events signed with them have reached approved retention expiry and any legal hold is cleared.
6. If a key is suspected compromised, stop signing with it, preserve the event store and deployment evidence, activate a new key only after incident review, and mark the affected interval for investigation. Do not rewrite prior MACs.

## 7. Required tests before implementation can be enabled

- Stable canonicalization and HMAC test vectors.
- Valid single-event and multi-event chain verification.
- Altered event, altered sequence, altered client partition, altered predecessor, and altered MAC rejection.
- Missing key and unknown key ID fail-closed behavior.
- Rotation with old verification keys and new signing key.
- Legacy-to-signed boundary behavior without claiming legacy verification.
- Full-chain verification over multiple pages, including empty, truncated, and interrupted reads.
- Concurrent appends preserve unique sequence and chain order.
- Storage outage or malformed metadata never returns a successful or empty verification result.
- No key material or clinical content appears in logs, traces, errors, or API responses.

All automated tests must use synthetic data and local/mock cryptographic keys. CI must not receive production HMAC secrets.

## 8. Activation gate

HMAC implementation and activation are separate changes. Activation is blocked until:

- A dedicated production secret has been configured and its presence verified without exposing its value.
- Key rotation, backup, recovery, and incident procedures have an accountable operator.
- The legacy checkpoint and independent backup have been reviewed.
- Full-chain verification and all negative tests pass.
- UI/API clearly distinguish signed, legacy-unverified, and unverifiable ranges.
- A controlled production rollout and rollback plan are approved.

Until every gate is satisfied, the application must continue to describe audit history as transactionally stored, not cryptographically tamper-evident.


## 9. Legacy snapshot digest preparation (non-activation)

The isolated helper `createClinicalAuditLegacyCheckpoint()` creates a deterministic SHA-256 digest manifest from a complete, ascending legacy export. It requires an explicit contiguous sequence range and rejects empty, truncated, reordered, gapped, or already-signed inputs. The manifest labels its scope and always reports `legacy_unverified`.

This digest is an integrity fingerprint of the snapshot observed at export time only. It is **not** an HMAC, digital signature, proof that the historical records were authentic, or a trusted checkpoint by itself. Anyone able to replace both the export and digest can recompute it. Never use this manifest alone to enable signing or to label legacy history verified.

Operator procedure before any activation proposal:

1. Authenticate as an authorized counselor/operator and export every API page for one client partition, preserving the API-provided sequence values. Do not include client names, questionnaire answers, report text, or other clinical content in the export beyond the existing minimal audit event fields.
2. Confirm pagination is complete: first sequence, last sequence, total count, each exclusive cursor, and contiguous sequence coverage must agree. Stop if any page fails, sequence is missing, or storage returns an error.
3. Run the checkpoint helper against the full ascending export with explicit first and last sequence. Retain the original export and manifest in an independently controlled, access-restricted backup location. Do not store either only in the same Durable Object/KV account being fingerprinted.
4. Have a second authorized operator review the export boundaries and independently recompute the digest. Record reviewer, timestamp, change reference, and backup location in the external change record. Keep the manifest marked `legacy_unverified`.
5. Do not write the digest back into the live audit store, delete/migrate legacy events, or activate signing as part of this preparation step. Production integration requires a separate reviewed change, explicit rollout approval, and recovery test.

Automated tests use synthetic events only. The helper is intentionally isolated and is not called by Worker routes or Durable Object writes.

## 10. Current application disclosure before HMAC activation

Until the HMAC rollout is separately implemented and approved, `GET /api/clinical-audit` explicitly returns `integrity.status: "legacy_unverified"`, `signingEnabled: false`, and `verificationComplete: false`. The counselor interface displays that cryptographic verification is not active, including when the audit history is empty. This is a disclosure of the current guarantee, not a verification result. A failed audit read must display that integrity status could not be checked; it must never fall back to a verified or empty-success state.

## 11. Offline checkpoint utility

The repository includes `scripts/clinical-audit-checkpoint.js` for the operator's offline fingerprinting step. It reads a local JSON export and writes only the manifest to standard output. It performs no network requests, does not read Worker secrets, and does not write to KV or Durable Object storage.

Expected input shape (synthetic example only):

```json
{
  "clientId": "CLI-SYNTHETIC-001",
  "firstSequence": 1,
  "lastSequence": 2,
  "entries": [
    { "sequence": 1, "at": "2026-12-10T00:00:00.000Z", "actor": "synthetic-reviewer", "action": "synthetic-read", "fields": ["status"] },
    { "sequence": 2, "at": "2026-12-10T00:01:00.000Z", "actor": "synthetic-reviewer", "action": "synthetic-update", "fields": ["score"] }
  ]
}
```

Run locally with Node.js 22:

```sh
umask 077
node scripts/clinical-audit-checkpoint.js /secure/path/audit-export.json > /secure/path/audit-checkpoint-manifest.json
```

The utility rejects missing boundaries, partial exports, non-ascending or duplicate sequences, and signed records. Its output remains `legacy_unverified`. The operator must still retain the original export and manifest in an independently controlled backup and obtain second-operator review. The CLI does not perform the export, authenticate to the production API, establish trust in the source, or activate HMAC. Treat the input export as sensitive audit metadata and keep it outside Git, CI artifacts, tickets, and chat.


## 12. Resumable migration of legacy KV audit histories

Legacy audit arrays in KV are stored newest-first and may contain more than one 100-event page. The Worker migrates them oldest-first into Durable Object storage in batches of at most 100 events. The Durable Object records a migration cursor transactionally and blocks audit reads/appends while a migration is incomplete. Exact retries are idempotent, including a retry after the final commit response is lost; mismatched retries fail closed.

The source KV value is deleted only after every batch has been acknowledged. If any batch fails, the source remains available and subsequent authorized audit access or append resumes from the committed offset. Automated tests use synthetic histories larger than two batches and assert preserved order, complete counts, retry safety, and retention of the KV source after an interrupted migration.



## 13. Mandatory fallback when no second operator is available

**A missing second operator is a hard activation blocker, not an exception to be waived by the sole operator.** If the deployment currently has only one available authorized operator, do not self-approve the legacy checkpoint, do not mark the checkpoint trusted, and do not enable HMAC signing or verification claims in production.

Use this bounded fallback:

1. Keep the current API/UI disclosure unchanged: `legacy_unverified`, `signingEnabled: false`, and `verificationComplete: false`. Do not create a production checkpoint and then treat it as independently reviewed.
2. Seek an independent reviewer outside the immediate application operator role. Acceptable candidates may include an organization security/privacy officer, an appointed internal auditor, or a contracted qualified auditor, provided they have authorized access, are organizationally independent of the export/preparation, and can retain an auditable review record. A second account controlled by the same person is not independent.
3. If no reviewer can be appointed, record an operational risk acceptance through the organization's established governance process. Risk acceptance is **not** a substitute for independent checkpoint review and does not authorize HMAC activation. The audit trail remains unsigned and legacy-unverified.
4. Preserve the export and digest only in an approved encrypted, access-restricted backup location. Keep the original export and manifest together with a non-secret inventory record. Do not place them in Git, CI artifacts, tickets, chat, or the same mutable audit store. Apply the organization's retention and deletion rules.
5. For key custody, have the organization designate a recovery custodian distinct from the day-to-day deploy operator. If no distinct custodian exists, keep the current key configuration unchanged; do not rotate, delete, overwrite, or claim recoverability. A secret's presence in Cloudflare is not evidence of backup or successful recovery.
6. Revisit activation only when an independent reviewer and recovery custodian are formally assigned, the backup is verified, the checkpoint is independently recomputed and approved, and the separate implementation/rollout gates in section 8 pass.

Minimum non-secret evidence to record in the organization's change-management system: blocker date, responsible owner, reviewer/custodian assignment status, approved backup location identifier (not its contents), risk owner, next review date, and explicit statement that production HMAC activation remains disabled. Do not record secret values, client identifiers, audit events, or checkpoint exports in that record.

### Prohibited workarounds

- The sole operator cannot sign their own review or describe a self-check as a two-person control.
- A synthetic-data test, CI success, Cloudflare secret metadata, or this runbook is not evidence that production history has been independently checkpointed.
- Do not use an AI assistant, service account, second login, or automated job as the independent human reviewer.
- Do not disable the UI warning, alter the API integrity status, or silently treat legacy records as signed.
- Do not reduce or bypass access controls to obtain an export.

This fallback intentionally leaves the cryptographic integrity feature inactive until the governance prerequisite exists. Maintaining an honest `legacy_unverified` status is safer than manufacturing assurance.



## 14. Isolated HMAC helper status — not production activation

The repository now contains `clinical-audit-hmac.js`, an isolated cryptographic helper with synthetic-only regression tests. It remains deliberately **disconnected** from Worker routes, Durable Object audit appends, and the counselor UI. Its presence does not change the production disclosure or the status of any existing audit event.

The helper's current technical checks include:

- HMAC-SHA-256 envelopes with an explicit integrity version, application/audit domain, client partition, sequence, key ID, predecessor MAC, and the four-field audit event (`at`, `actor`, `action`, and `fields`).
- Strict rejection of missing, coerced, sparse, oversized, or unexpected event/envelope fields so the MAC cannot silently omit extra metadata.
- Raw key input of at least 32 bytes, or a non-extractable `CryptoKey` configured for HMAC/SHA-256 with at least 256 bits and both sign/verify usages.
- Canonical unpadded base64url encoding for 32-byte MACs.
- Exact sequence and predecessor-link checks. The `GENESIS` marker is valid only for sequence 1; a later signed range must be anchored to its independently trusted predecessor MAC (for example, the reviewed legacy checkpoint boundary). A missing page or truncated chain returns `verification_unavailable`; a present but inconsistent sequence/link or invalid MAC is not reported as verified.
- Explicit expected first/last sequence and independently trusted predecessor MAC for a complete chain check. Unknown key IDs remain `unverifiable_key`.

These checks validate only the integrity of the minimal audit metadata envelope supplied to the helper. They do not authenticate old unsigned history, establish the provenance of an export, provision or recover production secrets, verify the live Durable Object store, or prove that all production events were read. The legacy SHA-256 snapshot fingerprint remains `legacy_unverified`; it is not a signature or proof of historical authenticity.

Automated tests use synthetic client IDs, synthetic event metadata, and local mock keys only. CI does not receive production HMAC secrets. The helper's passing tests are software evidence for the isolated module, not evidence of production activation or an independent production checkpoint.

### Separation from clinical decisions

Audit-integrity verification is not a clinical assessment. It must never generate a diagnosis, change deterministic instrument scores or safety flags, approve an intervention, finalize a report, or replace a clinician's review. Clinical interpretation and approval of the final report remain decisions of the authorized human examiner. The technical helper may only provide integrity metadata to an authorized workflow after a separately reviewed production integration.

### Production boundary remains unchanged

Until every gate in sections 8 and 13 is satisfied and a separate production integration/rollout is reviewed and approved:

- Do not import this helper into Worker or Durable Object production paths.
- Keep API/UI values at `legacy_unverified`, `signingEnabled: false`, and `verificationComplete: false`.
- Do not create signatures retroactively for legacy entries or describe a checkpoint digest as HMAC verification.
- Do not infer production key strength, recovery, or custody from the existence of a Cloudflare secret binding.
- Do not treat passing unit tests or successful CI as a substitute for an independent human reviewer, distinct recovery custodian, independently controlled backup, and approved rollout/rollback plan.

A later production integration must be a distinct change with its own design review, negative tests, backup/recovery rehearsal, API/UI state coverage, operational approval, and rollback plan. It must preserve the human clinical review and final-approval boundary above.

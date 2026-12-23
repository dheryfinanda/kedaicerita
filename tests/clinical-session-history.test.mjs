import test from "node:test";
import assert from "node:assert/strict";
import { buildClinicalSessionRevision } from "../clinical-session-history.js";

test("first clinical session save creates revision 1 with professional attribution", () => {
  const saved = buildClinicalSessionRevision(null, {
    label: "Sesi 1", date: "2026-12-16",
    interviewHistory: "Riwayat wawancara awal",
    interventionHistory: "Orientasi dan dukungan",
    clinicalDraft: { soap: { S: "Keluhan awal", O: "Observasi awal", A: "Asesmen awal", P: "Rencana awal" } }
  }, { user: "peer01", role: "counselor", profession: "Peer Counselor" }, 1, "2026-12-16T06:00:00.000Z");
  assert.equal(saved.revision, 1);
  assert.deepEqual(saved.revisionHistory, []);
  assert.equal(saved.createdBy, "peer01");
  assert.equal(saved.updatedByRole, "counselor");
  assert.equal(saved.updatedByProfession, "Peer Counselor");
  assert.equal(saved.clinicalDraft.soap.S, "Keluhan awal");
});

test("editing a session preserves the complete prior note snapshot and new author identity", () => {
  const first = buildClinicalSessionRevision(null, {
    label: "Sesi 1", date: "2026-12-16",
    interviewHistory: "Riwayat awal",
    interventionHistory: "Intervensi awal",
    instruments: { PHQ9: { total: 8 } },
    clinicalDraft: { soap: { S: "S awal", O: "O awal", A: "A awal", P: "P awal" } }
  }, { user: "peer01", role: "counselor", profession: "Peer Counselor" }, 1, "2026-12-16T06:00:00.000Z");

  const second = buildClinicalSessionRevision(first, {
    interviewHistory: "Riwayat diperbarui",
    clinicalDraft: { soap: { S: "S revisi", O: "O revisi", A: "A revisi", P: "P revisi" } }
  }, { user: "psych01", role: "psychologist", profession: "Psikolog Klinis" }, 1, "2026-12-16T07:00:00.000Z");

  assert.equal(second.revision, 2);
  assert.equal(second.updatedBy, "psych01");
  assert.equal(second.updatedByRole, "psychologist");
  assert.equal(second.updatedByProfession, "Psikolog Klinis");
  assert.equal(second.interviewHistory, "Riwayat diperbarui");
  assert.equal(second.revisionHistory.length, 1);
  assert.equal(second.revisionHistory[0].revision, 1);
  assert.equal(second.revisionHistory[0].savedBy, "peer01");
  assert.equal(second.revisionHistory[0].savedByRole, "counselor");
  assert.equal(second.revisionHistory[0].savedByProfession, "Peer Counselor");
  assert.equal(second.revisionHistory[0].snapshot.interviewHistory, "Riwayat awal");
  assert.equal(second.revisionHistory[0].snapshot.interventionHistory, "Intervensi awal");
  assert.equal(second.revisionHistory[0].snapshot.instruments.PHQ9.total, 8);
  assert.deepEqual(second.revisionHistory[0].snapshot.clinicalDraft.soap, {
    S: "S awal", O: "O awal", A: "A awal", P: "P awal"
  });
  assert.equal(second.createdBy, "peer01");
  assert.equal(second.createdAt, "2026-12-16T06:00:00.000Z");
});

test("revision snapshots are immutable and history is bounded to the latest 100 versions", () => {
  let current = buildClinicalSessionRevision(null, {
    clinicalDraft: { soap: { S: "v1" } }
  }, { user: "peer01", role: "counselor" }, 1, "2026-12-16T00:00:00.000Z");
  for (let n = 2; n <= 105; n++) {
    current = buildClinicalSessionRevision(current, {
      clinicalDraft: { soap: { S: "v" + n } }
    }, { user: "psych01", role: "psychologist", profession: "Psikolog Klinis" }, 1,
    "2026-12-16T00:" + String(n).padStart(2, "0") + ":00.000Z");
  }
  assert.equal(current.revision, 105);
  assert.equal(current.revisionHistory.length, 100);
  assert.equal(current.revisionHistory[0].revision, 5);
  assert.equal(current.revisionHistory.at(-1).revision, 104);
  assert.equal(current.revisionHistory[0].snapshot.clinicalDraft.soap.S, "v5");
  assert.equal(current.clinicalDraft.soap.S, "v105");
});

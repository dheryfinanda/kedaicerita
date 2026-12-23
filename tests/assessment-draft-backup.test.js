const test = require("node:test");
const assert = require("node:assert/strict");
const backup = require("../assessmentDraftBackup.js");

function memoryStorage() {
  const values = new Map();
  return {
    getItem(key) { return values.has(key) ? values.get(key) : null; },
    setItem(key, value) { values.set(key, String(value)); },
    removeItem(key) { values.delete(key); }
  };
}

test("backs up a draft and snapshots the previous version before replacement", () => {
  const storage = memoryStorage();
  backup.save("CLI-TEST-001", "sesi3", { content: "Draf pertama", sections: { a: "lama" } }, storage);
  const saved = backup.save("CLI-TEST-001", "sesi3", { content: "Draf kedua", sections: { a: "baru" } }, storage);
  assert.equal(saved.currentDraft.content, "Draf kedua");
  assert.equal(saved.previousSnapshot.content, "Draf pertama");
});

test("restores the previous snapshot and retains the replaced draft as the next snapshot", () => {
  const storage = memoryStorage();
  backup.save("CLI-TEST-002", "sesi2", { content: "Sebelum" }, storage);
  backup.save("CLI-TEST-002", "sesi2", { content: "Sesudah" }, storage);
  const restored = backup.restorePrevious("CLI-TEST-002", "sesi2", storage);
  assert.equal(restored.content, "Sebelum");
  assert.equal(backup.read("CLI-TEST-002", "sesi2", storage).previousSnapshot.content, "Sesudah");
});

test("isolates clients and sessions and rejects invalid identifiers", () => {
  const storage = memoryStorage();
  backup.save("CLI-TEST-003", "sesi1", { content: "Sesi satu" }, storage);
  assert.equal(backup.read("CLI-TEST-004", "sesi1", storage), null);
  assert.equal(backup.read("CLI-TEST-003", "sesi2", storage), null);
  assert.equal(backup.keyFor("../bad", "sesi1"), "");
});

test("does not write when payload exceeds the bounded session backup size", () => {
  const storage = memoryStorage();
  const result = backup.save("CLI-TEST-005", "sesi1", { content: "x".repeat(180001) }, storage);
  assert.equal(result, null);
  assert.equal(backup.read("CLI-TEST-005", "sesi1", storage), null);
});

test("clears a saved backup only when it still matches the server-persisted content", () => {
  const storage = memoryStorage();
  const expected = JSON.stringify({ interview: "Versi yang dikirim" });
  backup.save("CLI-TEST-006", "documentation", { content: expected }, storage);
  assert.equal(backup.clearIfMatches("CLI-TEST-006", "documentation", expected, storage), true);
  assert.equal(backup.read("CLI-TEST-006", "documentation", storage), null);
});

test("preserves a newer local edit when an older save response arrives", () => {
  const storage = memoryStorage();
  const sent = JSON.stringify({ interview: "Teks awal" });
  const newer = JSON.stringify({ interview: "Teks diperbarui setelah klik simpan" });
  backup.save("CLI-TEST-007", "documentation", { content: sent }, storage);
  backup.save("CLI-TEST-007", "documentation", { content: newer }, storage);
  assert.equal(backup.clearIfMatches("CLI-TEST-007", "documentation", sent, storage), false);
  assert.equal(backup.read("CLI-TEST-007", "documentation", storage).currentDraft.content, newer);
});

test("conditional clear rejects malformed identifiers and missing or non-string snapshots", () => {
  const storage = memoryStorage();
  assert.equal(backup.clearIfMatches("../bad", "documentation", "x", storage), false);
  assert.equal(backup.clearIfMatches("CLI-TEST-008", "documentation", null, storage), false);
  assert.equal(backup.clearIfMatches("CLI-TEST-008", "documentation", "x", storage), false);
});

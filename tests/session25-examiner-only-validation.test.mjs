import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const workerSource = fs.readFileSync("worker.js", "utf8");
const validatorStart = workerSource.indexOf("function validateSessionSubmission(");
const validatorEnd = workerSource.indexOf("\nfunction ", validatorStart + 1);
assert.ok(validatorStart >= 0 && validatorEnd > validatorStart, "session validator must exist");
const validatorSource = workerSource.slice(validatorStart, validatorEnd);

function createSession25Answers() {
  const ceca = Array.from({ length: 68 }, (_, index) => {
    if (index < 2) return 1;
    if ([3, 5, 39, 44, 52, 60, 40, 45].includes(index)) return 0;
    if (index >= 6 && index < 38) return 1;
    return 0;
  });
  return {
    "ACE-IQ-ID-29": Array(29).fill(0),
    "MACE-52-WORKING-ID": Array.from({ length: 52 }, () => [0]),
    "CECAQ-ID-WORKING": ceca,
    "TAT-ADMIN-20": Array(20).fill(null),
    "SSCT-SACKS-60-ID": Array(60).fill(""),
    "SCT-EKSPLORASI-08": Array(8).fill(""),
    "NARASI-TEMATIK-04": Array(4).fill("")
  };
}

function validate(submission, requireComplete = true) {
  const sandbox = {
    schemaHasDual: schema => schema.type === "dual"
  };
  vm.runInNewContext(
    validatorSource + "\nglobalThis.validate = validateSessionSubmission;",
    sandbox
  );
  return sandbox.validate("sesi25", submission, requireComplete);
}

test("Sesi 25 accepts null TAT placeholders because TAT is examiner-administered", () => {
  const result = validate({ sessionKey: "sesi25", answers: createSession25Answers() });
  assert.equal(result.ok, true, result.message);
});

test("Sesi 25 does not require a client TAT array", () => {
  const answers = createSession25Answers();
  delete answers["TAT-ADMIN-20"];
  const result = validate({ sessionKey: "sesi25", answers });
  assert.equal(result.ok, true, result.message);
});

test("Sesi 25 rejects client-entered TAT data so examiner records stay separate", () => {
  const answers = createSession25Answers();
  answers["TAT-ADMIN-20"][0] = "client-entered text";
  const result = validate({ sessionKey: "sesi25", answers });
  assert.equal(result.ok, false);
  assert.match(result.message, /hanya boleh diisi oleh pemeriksa/);
});

test("Sesi 25 still requires a valid response state for all MACE-52 items", () => {
  const answers = createSession25Answers();
  answers["MACE-52-WORKING-ID"][10] = [];
  const result = validate({ sessionKey: "sesi25", answers });
  assert.equal(result.ok, false);
  assert.match(result.message, /Kronologi usia/);
});

test("Sesi 25 still requires all client narrative arrays to be present", () => {
  const answers = createSession25Answers();
  delete answers["SSCT-SACKS-60-ID"];
  const result = validate({ sessionKey: "sesi25", answers });
  assert.equal(result.ok, false);
  assert.match(result.message, /SSCT-SACKS-60-ID/);
});

test("draft recovery restores saved SSCT responses instead of replacing them with empty defaults", () => {
  const appSource = fs.readFileSync("app-v20261210.js", "utf8");
  const start = appSource.indexOf("function restoreSession25DraftAnswers(");
  const end = appSource.indexOf("\nfunction ", start + 1);
  assert.ok(start >= 0 && end > start, "Sesi 25 draft restore helper must exist");
  const helperSource = appSource.slice(start, end);
  const sandbox = {
    INSTRUMENTS: {
      "SSCT-SACKS-60-ID": { items: Array.from({ length: 60 }, () => ""), maxLength: 2000 }
    },
    state: { answers: {} }
  };
  vm.runInNewContext(helperSource + "\nglobalThis.restore = restoreSession25DraftAnswers;", sandbox);
  const saved = Array.from({ length: 60 }, (_, index) => "Respons sintetis " + (index + 1));
  sandbox.restore({ "SSCT-SACKS-60-ID": saved });
  assert.deepEqual(Array.from(sandbox.state.answers["SSCT-SACKS-60-ID"]), saved);
});

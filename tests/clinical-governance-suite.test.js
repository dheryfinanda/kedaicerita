const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync("clinical-governance-suite.js", "utf8");
const sandbox = { window: {} };
vm.runInNewContext(source, sandbox);
const governance = sandbox.window.ClinicalGovernanceSuite;

test("longitudinal score trends use operational wording, not statistical significance claims", () => {
  const baseline = {
    "PHQ-9": { total: 18 },
    "GAD-7": { total: 8 },
    "WHO-5": { total: 30 },
    "DERS-16": { total: 15 }
  };
  const latest = {
    "PHQ-9": { total: 12 },
    "GAD-7": { total: 14 },
    "WHO-5": { total: 40 },
    "DERS-16": { total: 12 }
  };
  const rows = governance.compareLongitudinalScores(baseline, latest);
  const byId = Object.fromEntries(rows.map(row => [row.id, row]));
  assert.equal(byId["PHQ-9"].status, "Mengarah membaik (ambang operasional)");
  assert.equal(byId["GAD-7"].status, "Mengarah memburuk (ambang operasional)");
  assert.equal(byId["WHO-5"].status, "Mengarah membaik (ambang operasional)");
  assert.equal(byId["DERS-16"].status, "Di bawah ambang operasional");
  assert.ok(rows.every(row => !/signifikan|stabil/i.test(row.status)));
});

test("longitudinal report explains that operational thresholds are not RCI or clinical significance", () => {
  const rows = governance.compareLongitudinalScores({ "PHQ-9": { total: 15 } }, { "PHQ-9": { total: 8 } });
  const html = governance.renderLongitudinalHtml(rows);
  assert.match(html, /penanda operasional/);
  assert.match(html, /bukan bukti perubahan klinis bermakna/);
  assert.match(html, /bukan signifikansi statistik/);
  assert.match(html, /Reliable Change Index \(RCI\)/);
  assert.doesNotMatch(html, /Membaik Signifikan/);
});


test("SOAP refreshes its automatic assessment summary without deleting counselor objective notes", () => {
  const first = governance.generateSoapDraft({
    scores: { "PHQ-9": { display: "12/27", level: "sedang" } },
    validity: { status: "Valid" },
    existingSoap: { objective: "Observasi konselor: kooperatif." }
  });
  assert.match(first.objective, /Observasi konselor: kooperatif/);
  assert.match(first.objective, /PHQ-9: 12\/27/);
  const second = governance.generateSoapDraft({
    scores: { "PHQ-9": { display: "4/27", level: "minimal" } },
    validity: { status: "Valid dengan catatan" },
    existingSoap: { objective: first.objective }
  });
  assert.match(second.objective, /Observasi konselor: kooperatif/);
  assert.match(second.objective, /PHQ-9: 4\/27/);
  assert.match(second.objective, /Valid dengan catatan/);
  assert.doesNotMatch(second.objective, /PHQ-9: 12\/27/);
  assert.equal((second.objective.match(/Ringkasan hasil asesmen \(otomatis\):/g) || []).length, 1);
});


test("SOAP replaces legacy generated score lines while preserving counselor notes", () => {
  const result = governance.generateSoapDraft({
    scores: { "PHQ-9": { display: "3/27", level: "minimal" } },
    validity: { status: "Valid" },
    existingSoap: { objective: "Observasi: tenang.\nSkor skrining: PHQ-9: 18/27 (sedang).\nValiditas respons: Valid.\nKontak mata baik." }
  });
  assert.match(result.objective, /Observasi: tenang/);
  assert.match(result.objective, /Kontak mata baik/);
  assert.match(result.objective, /PHQ-9: 3\/27/);
  assert.doesNotMatch(result.objective, /PHQ-9: 18\/27/);
  assert.doesNotMatch(result.objective, /Skor skrining:/);
});

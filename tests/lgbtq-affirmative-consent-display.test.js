const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync("lgbtq-affirmative-questionnaire.js", "utf8");
const sandbox = { window: {}, document: { getElementById: () => null } };
vm.runInNewContext(source, sandbox);
const api = sandbox.window.LgbtqAffirmativeQuestionnaire;

test("empty affirmative responses retain the full possible score denominator", () => {
  const score = api.scoreAffirmativeQuestionnaire(api.getDefaultResponse());
  assert.equal(score.identityStigma.score, 0);
  assert.equal(score.identityStigma.answered, 0);
  assert.equal(score.identityStigma.max, 12);
  assert.equal(score.healthStigma.score, 0);
  assert.equal(score.healthStigma.answered, 0);
  assert.equal(score.healthStigma.max, 9);
});

test("partial affirmative responses use fixed possible maxima, not answered-item maxima", () => {
  const score = api.scoreAffirmativeQuestionnaire({
    identityStigmaScores: [2, null, null, null],
    healthStigmaScores: [1, null, null]
  });
  assert.equal(score.identityStigma.score, 2);
  assert.equal(score.identityStigma.answered, 1);
  assert.equal(score.identityStigma.max, 12);
  assert.equal(score.healthStigma.score, 1);
  assert.equal(score.healthStigma.answered, 1);
  assert.equal(score.healthStigma.max, 9);
});

test("missing module-specific consent is reported as unverified, not as a generic error", () => {
  const html = api.renderClinicianLgbtqSummaryHtml({ enabled: true });
  assert.match(html, /Catatan persetujuan khusus LGBTQ\+ dan HIV Awareness belum ditemukan/);
  assert.match(html, /Status persetujuan belum dapat dipastikan/);
  assert.doesNotMatch(html, /Persetujuan\/tanda tangan elektronik belum tersedia/);
});

test("accepted consent without signature evidence is distinguished from missing consent", () => {
  const html = api.renderClinicianLgbtqSummaryHtml({
    enabled: true,
    clientConsent: { accepted: true, clientName: "Klien", acceptedAt: "2026-12-12T00:00:00.000Z" }
  });
  assert.match(html, /Persetujuan klien tercatat, tetapi bukti tanda tangan elektronik tidak tersedia/);
});

test("valid consent and signature evidence are displayed as recorded", () => {
  const html = api.renderClinicianLgbtqSummaryHtml({
    enabled: true,
    clientConsent: {
      accepted: true,
      clientName: "Klien",
      acceptedAt: "2026-12-12T00:00:00.000Z",
      signatureMethod: "touchscreen-or-pointer",
      signatureDataUrl: "data:image/png;base64,AAAA"
    }
  });
  assert.match(html, /Persetujuan dan bukti tanda tangan klien tercatat/);
});

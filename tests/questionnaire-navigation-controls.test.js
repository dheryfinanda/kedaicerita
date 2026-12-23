const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const html = fs.readFileSync("index.html", "utf8");
const appSource = fs.readFileSync("app.js", "utf8");
const deployedApp = fs.readFileSync("app-v20261210.js", "utf8");
const clinicalClient = fs.readFileSync("clinical-assessment-client.js", "utf8");
const hivPage = fs.readFileSync("hiv-assessment.html", "utf8");
const hivClient = fs.readFileSync("hiv-psychosocial-client.js", "utf8");
const questionnaireCss = fs.readFileSync("questionnaire-ui.css", "utf8");
const serviceWorker = fs.readFileSync("sw-v11.js", "utf8");
const uxStandard = fs.readFileSync("docs/QUESTIONNAIRE-UI-STANDARD.md", "utf8");

test("all current and future main sessions use forward-only questionnaire navigation", () => {
  assert.match(appSource, /const SESSION_KEYS = Object\.freeze\(Object\.keys\(SESSION_CONFIG\)\)/);
  assert.doesNotMatch(html, /id="btn-prev-question"/);
  assert.doesNotMatch(appSource, /btn-prev-question/);
  assert.doesNotMatch(deployedApp, /btn-prev-question/);
  assert.doesNotMatch(clinicalClient, /Sebelumnya/);
  assert.match(clinicalClient, /navigation\.append\(next\)/);
  assert.match(uxStandard, /hanya navigasi Berikutnya/);
});

test("K1 and K2 omit previous and save-exit controls and show submit only on the last item", () => {
  assert.doesNotMatch(hivPage, /id="back-btn"|id="save-exit-btn"|Sebelumnya|Simpan sementara & keluar/);
  assert.doesNotMatch(hivClient, /back-btn|save-exit-btn|function previous\(|function saveAndExit\(/);
  assert.match(hivClient, /\$\("next-btn"\)\.hidden=step===total-1/);
  assert.match(hivClient, /\$\("finish-btn"\)\.hidden=step!==total-1/);
  assert.match(hivClient, /await saveDraft\(false,nextStep\)/);
  assert.match(questionnaireCss, /\[hidden\]\s*\{\s*display:\s*none\s*!important;\s*\}/);
});

test("questionnaire PWA cache is rotated and precaches the corrected client assets", () => {
  assert.match(serviceWorker, /asesmen-klinis-shell-v81-hasil-terpadu-v1-/);
  assert.match(serviceWorker, /app-v20261210\.js\?v=20261222-hasil-terpadu-v1/);
  assert.match(serviceWorker, /hiv-psychosocial-client\.js\?v=20261221-k1-q09-na-v1/);
  assert.match(serviceWorker, /questionnaire-ui\.css\?v=20261213-responsive-v1/);
  assert.match(serviceWorker, /questionnaire-ui\.js\?v=20261213-responsive-v1/);
});

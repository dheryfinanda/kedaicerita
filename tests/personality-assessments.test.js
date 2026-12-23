const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const bankSource = fs.readFileSync("personality-assessments.js", "utf8");
const sandbox = { window: {} };
vm.runInNewContext(bankSource, sandbox);
const catalog = sandbox.window.PERSONALITY_ASSESSMENTS;
const score = sandbox.window.scorePersonalityAssessment;
const worker = fs.readFileSync("worker.js", "utf8");
const app = fs.readFileSync("app.js", "utf8");
const appBundle = fs.readFileSync("app-v20261210.js", "utf8");
const html = fs.readFileSync("personality-assessment.html", "utf8");
const pageClient = fs.readFileSync("personality-assessment-client.js", "utf8");
const index = fs.readFileSync("index.html", "utf8");
const sw = fs.readFileSync("sw-v11.js", "utf8");
const workflow = fs.readFileSync("psych-tools-workflow.js", "utf8");
const mbtiPage = fs.readFileSync("personality.html", "utf8");
const mbtiClient = fs.readFileSync("personality-client.js", "utf8");

const modules = ["big5", "hexaco", "via", "attachment", "love-language", "disc"];

test("Menu 6 exposes six separate original exploratory assessment banks with the agreed item counts", () => {
  assert.deepEqual(Object.keys(catalog).sort(), modules.slice().sort());
  const expected = { big5: 30, hexaco: 36, via: 24, attachment: 24, "love-language": 25, disc: 24 };
  for (const [id, count] of Object.entries(expected)) {
    assert.equal(catalog[id].items.length, count, id + " item count");
    assert.ok(catalog[id].dimensions.length > 0, id + " dimensions");
    assert.ok(catalog[id].items.every(item => catalog[id].dimensions.some(d => d.id === item.dimension)), id + " item-to-dimension mapping");
    assert.ok(catalog[id].items.every(item => item.text.trim().length > 10), id + " original item wording");
    const normalized = catalog[id].items.map(item => item.text.normalize("NFKC").trim().toLocaleLowerCase("id-ID"));
    assert.equal(new Set(normalized).size, normalized.length, id + " must not repeat item wording");
  }
});

test("all Menu 6 exploratory modules calculate deterministic descriptive scores without clinical cutoffs", () => {
  for (const [id, instrument] of Object.entries(catalog)) {
    const result = score(id, Array(instrument.items.length).fill(3));
    assert.equal(result.totalAnswered, instrument.items.length);
    assert.equal(result.scores.length, instrument.dimensions.length);
    assert.ok(result.scores.every(item => item.scorePercent === 50 && item.mean === 3));
    assert.equal(result.calculationMethod, "mean_of_dimension_items_with_reverse_keyed_items");
    assert.match(result.interpretationNote, /Tidak memiliki norma populasi/);
    assert.match(instrument.interpretationNote, /Bank butir orisinal/);
  }
  assert.throws(() => score("big5", Array(29).fill(3)));
  assert.throws(() => score("hexaco", Array(36).fill(6)));
});

test("the generic respondent page binds a signed invitation to the requested module and consent", () => {
  assert.match(html, /id="personality-form"/);
  assert.match(html, /id="signature-pad"/);
  assert.match(html, /id="consent"/);
  assert.match(html, /personality-assessments\.js\?v=menu6-assessments-v1/);
  assert.match(html, /personality-assessment-client\.js\?v=menu6-assessments-v2/);
  assert.match(pageClient, /data\.module!==moduleId/);
  assert.match(pageClient, /data\.type!==moduleId/);
  assert.match(pageClient, /personality-reflection-consent-v1/);
  assert.match(pageClient, /api\/personality-submission/);
  assert.match(pageClient, /signatureDataUrl:canvas\.toDataURL\("image\/png"\)/);
  assert.match(pageClient, /signed=false/);
  const pointerDown = pageClient.match(/canvas\.addEventListener\("pointerdown",function\(event\)\{([\s\S]*?)\}\);/);
  const pointerMove = pageClient.match(/canvas\.addEventListener\("pointermove",function\(event\)\{([\s\S]*?)\}\);/);
  assert.ok(pointerDown && pointerMove, "signature pointer handlers must exist");
  assert.doesNotMatch(pointerDown[1], /signed\s*=\s*true/);
  assert.match(pointerMove[1], /signed\s*=\s*true/);
});

test("Worker issues, resolves, stores, and retrieves each standalone Menu 6 module separately", () => {
  for (const moduleId of modules.map(id => "personality-" + id)) {
    assert.ok(worker.includes('"' + moduleId + '"'), moduleId + " Worker allow-list");
  }
  assert.match(worker, /PERSONALITY_MODULE_IDS\.includes\(type\)/);
  assert.match(worker, /PERSONALITY_MODULE_IDS\.includes\(link\.module\)/);
  assert.match(worker, /handleSaveExploratoryPersonalitySubmission/);
  assert.match(worker, /instrumentId === "all"/);
  assert.ok(worker.includes('const key="personality-submission:"+clientId+":"+instrumentId'));
  assert.match(worker, /signatureMethod !== "touchscreen-or-pointer"/);
  assert.match(worker, /personality-reflection-consent-v1/);
});

test("app and production bundle issue the correct independent module URLs and remain synchronized", () => {
  assert.equal(app, appBundle);
  for (const moduleId of modules.map(id => "personality-" + id)) {
    assert.ok(app.includes('"' + moduleId + '"'), moduleId + " app allow-list");
  }
  assert.match(app, /personality-assessment\.html/);
  assert.match(app, /url\.searchParams\.set\("instrument", type\.slice\("personality-"\.length\)\)/);
  assert.match(index, /app-v20261210\.js\?v=20261222-hasil-terpadu-v1/);
  assert.ok(index.includes("/psych-tools-workflow-htp-v3.js"));
});

test("counselor Menu 6 activates every supported module and retrieves results by module ID", () => {
  for (const id of modules) {
    const card = workflow.split("\n").find(line => line.includes('id:"' + id + '",module:"personality-' + id + '"'));
    assert.ok(card, id + " counselor card is present");
    assert.match(card, /active:true/);
    assert.match(workflow, /const issueId = item\.id === "mbti40" \? "psych-tools-mbti40-issue" : "psych-tools-" \+ item\.id \+ "-issue";/);
    assert.ok(workflow.includes('instrumentId="+encodeURIComponent(item.id)'));
  }
  assert.match(workflow, /Hasil terbaru/);
  assert.match(workflow, /Kode sementara · /);
  assert.match(workflow, /klarifikasi butir/);
  assert.match(workflow, /tidak dinormakan/);
  assert.match(workflow, /tidak memiliki cut-off klinis/);
});

test("PWA shell precaches all standalone Menu 6 assets under the active v65 cache namespace", () => {
  assert.match(sw, /asesmen-klinis-shell-v81-hasil-terpadu-v1-/);
  assert.ok(sw.includes("/personality-assessment.html"));
  assert.ok(sw.includes("/personality-assessments.js?v=menu6-assessments-v1"));
  assert.ok(sw.includes("/personality-assessment-client.js?v=menu6-assessments-v2"));
  assert.ok(sw.includes("/personality.html"));
  assert.ok(sw.includes("/personality-client.js?v=menu6-mbti40-v4"));
  assert.ok(mbtiPage.includes("mbti-instrument.js?v=menu6-mbti40-v4"));
  assert.ok(mbtiPage.includes("personality-client.js?v=menu6-mbti40-v4"));
  assert.match(mbtiClient, /signatureDrawn/);
  assert.match(mbtiClient, /result\.requiresCounselorReview\?"Kode sementara · ":"Kode · "/);
});


test("MBTI client presentation and signature ink use only the approved white, purple, and blue palette", () => {
  const colors = [...new Set([...mbtiPage.matchAll(/#[0-9a-fA-F]{3,8}\b/g)].map(match => match[0].toUpperCase()))].sort();
  assert.deepEqual(colors, ["#445EB3", "#53275F", "#FFFFFF"]);
  assert.match(mbtiClient, /signatureContext\.strokeStyle="#53275F"/);
});

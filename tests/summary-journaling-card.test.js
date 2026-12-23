const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

test("Jurnaling Klien is a dedicated dashboard workspace, separate from Ringkasan and Alat Tes Psikologi", () => {
  const dashboard = fs.readFileSync("dashboard-ui.js", "utf8");
  const recovery = fs.readFileSync("dashboard-recovery.js", "utf8");
  assert.match(dashboard, /id:"overview",label:"Ringkasan"[\s\S]*?nodes:\[summary\]/);
  assert.match(dashboard, /id:"client-journaling",label:"Jurnaling Klien"[\s\S]*?nodes:\[journalPanel\]/);
  assert.match(dashboard, /id:"psych-tests",label:"Alat Tes Psikologi"[\s\S]*?nodes:\[sessionTools\]/);
  assert.match(recovery, /id:"overview", label:"Ringkasan"[\s\S]*?nodes:\[summary\]/);
  assert.match(recovery, /id:"client-journaling", label:"Jurnaling Klien"[\s\S]*?nodes:\[journal\]/);
  assert.match(recovery, /id:"psych-tests", label:"Alat Tes Psikologi"[\s\S]*?nodes:\[sessionTools\]/);
  assert.doesNotMatch(dashboard, /data-psych-tools-tab="journal"/);
  assert.doesNotMatch(recovery, /data-psych-tools-tab="journal"/);
});

test("Ringkasan Jurnaling Klien searches clients and displays at most five journal clients", () => {
  const card = fs.readFileSync("summary-journaling-card.js", "utf8");
  const html = fs.readFileSync("index.html", "utf8");
  assert.match(html, /summary-journaling-card-v20261210\.js/);
  assert.match(card, /MAX_CLIENTS = 5/);
  assert.match(card, /Cari Klien/);
  assert.match(card, /summary-journal-search/);
  assert.match(card, /slice\(0, MAX_CLIENTS\)/);
  assert.match(card, /fetch\("\/api\/clients"/);
  assert.match(card, /journalEntries/);
});

test("Selecting a client opens the existing authenticated daily-journaling examiner report", () => {
  const card = fs.readFileSync("summary-journaling-card.js", "utf8");
  const journal = fs.readFileSync("client-journaling.js", "utf8");
  assert.match(card, /ClientJournaling\.selectExaminerClient\(client\.clientId\)/);
  assert.match(card, /client-journaling-panel/);
  assert.match(journal, /\/api\/journal\/30days\?clientId=/);
  assert.match(journal, /private_examiner_observation/);
  assert.match(journal, /emotion_intensity_scores/);
  assert.match(journal, /client_reply_note/);
});

 
test("Ringkasan Jurnaling Klien ignores late responses after counselor session expiry",()=>{
 const card=fs.readFileSync("summary-journaling-card.js","utf8");
 assert.match(card,/let loadRequestId = 0/);
 assert.match(card,/const requestId = \+\+loadRequestId/);
 assert.match(card,/requestId !== loadRequestId \|\| String\(context\(\)\.counselorToken \|\| ""\) !== requestToken/);
 assert.match(card,/asesmen:counselor-session-expired/);
 assert.match(card,/loadRequestId\+\+/);
});

 
test("a late journal-open response cannot reveal private entries after counselor session expiry",()=>{
 const card=fs.readFileSync("summary-journaling-card.js","utf8");
 assert.match(card,/let openJournalRequestId = 0/);
 assert.match(card,/const requestId = \+\+openJournalRequestId/);
 assert.match(card,/requestId !== openJournalRequestId \|\| String\(context\(\)\.counselorToken \|\| ""\) !== requestToken \|\| selected === false/);
 assert.match(card,/openJournalRequestId\+\+/);
 assert.match(card,/if \(panel\) panel\.hidden = true/);
});

 
test("Ringkasan journal card asset cache is synchronized with the current release",()=>{
 const html=fs.readFileSync("index.html","utf8");
 const sw=fs.readFileSync("sw-v10.js","utf8");
 assert.ok(html.includes("summary-journaling-card-v20261210.js"));
 assert.ok(sw.includes("/summary-journaling-card-v20261210.js"));
});

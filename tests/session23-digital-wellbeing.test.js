const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const app=fs.readFileSync("app-v20261210.js","utf8");
const worker=fs.readFileSync("worker.js","utf8");
const html=fs.readFileSync("index.html","utf8");
const sw=fs.readFileSync("sw-v11.js","utf8");
const source=fs.readFileSync("session23-digital-wellbeing-instruments.js","utf8");
const sandbox={window:{}};
vm.runInNewContext(
 fs.readFileSync("instruments.js","utf8")+
 fs.readFileSync("communication-instruments.js","utf8")+
 fs.readFileSync("cognitive-instruments.js","utf8")+
 fs.readFileSync("session16-personality-instruments.js","utf8")+
 fs.readFileSync("session17-soft-skills-instruments.js","utf8")+
 fs.readFileSync("session18-self-protection-instruments.js","utf8")+
 fs.readFileSync("session19-sleep-recovery-instruments.js","utf8")+
 fs.readFileSync("session20-grief-adaptation-instruments.js","utf8")+
 fs.readFileSync("session21-academic-occupational-instruments.js","utf8")+
 fs.readFileSync("session22-meaning-values-purpose-instruments.js","utf8")+
 source+fs.readFileSync("session24-social-welfare-instruments.js","utf8")+"\nglobalThis.__catalog=INSTRUMENTS;globalThis.__meta=window.PsychologySession23Catalog;",
 sandbox
);

test("KSD-24 registers 24 original items across four six-item domains",()=>{
 const x=sandbox.__catalog["KSD-24"];
 assert.ok(x);
 assert.equal(x.items.length,24);
 assert.equal(x.scale.length,5);
 assert.equal(x.dimensions.length,4);
 assert.equal(sandbox.__meta.itemCount,24);
 assert.equal(sandbox.__meta.dimensionCount,4);
 assert.equal(x.standardized,false);
 assert.equal(x.diagnosticUse,false);
 assert.equal(x.exploratory,true);
 assert.match(x.clientInstruction,/30 hari terakhir/);
 assert.match(x.clientInstruction,/18 tahun ke atas/);
 assert.match(x.clientInstruction,/bukan alat diagnosis/);
});

test("KSD-24 scoring is descriptive and domain boundaries are stable",()=>{
 const x=sandbox.__catalog["KSD-24"];
 const r=x.score(Array(24).fill(2));
 assert.equal(r.total,48);
 assert.equal(r.totalRange,"0–96");
 assert.equal(r.domains.length,4);
 assert.ok(r.domains.every(d=>d.total===12&&d.range==="0–24"&&d.itemCount===6));
 assert.equal(r.severity,"descriptive");
 assert.match(r.level,/tidak ada norma/);
 assert.match(r.interpretationNote,/belum tervalidasi/);
 assert.equal(x.score(Array(23).fill(2)).scoringStatus,"incomplete");
 assert.equal(x.score(Array(24).fill(5)).scoringStatus,"incomplete");
 assert.equal(x.score(Array(24).fill(0)).total,0);
 assert.equal(x.score(Array(24).fill(4)).total,96);
});

test("Sesi 23 is registered in client routing, Worker validation, and questionnaire-link allowlist",()=>{
 const start=app.indexOf("const SESSION_CONFIG = {");
 const end=app.indexOf("\n};",start);
 const box={};
 vm.runInNewContext(app.slice(start,end+3)+"\nglobalThis.config=SESSION_CONFIG;",box);
 assert.equal(Object.keys(box.config).length,25);
 assert.deepEqual(Array.from(box.config.sesi23.instruments),["KSD-24"]);
 assert.ok(worker.includes('sesi23: { "KSD-24": { length:24, min:0, max:4 } }'));
 assert.ok(worker.includes('"sesi22","sesi23","sesi24","sesi25"])'));
 assert.ok(worker.includes('sessionKey === "sesi23"'));
 assert.ok(worker.includes('arr("KSD-24",24,0,4)'));
 assert.ok(worker.includes("const sessionKeys = QUESTIONNAIRE_SESSION_KEYS"));
 assert.ok(worker.includes('QUESTIONNAIRE_SESSION_KEYS.includes(link.sessionKey)'));
});

test("Sesi 23 server scoring matches client scoring and rejects cross-session or incomplete data",()=>{
 const start=worker.indexOf("function calculateServerClinicalScores(");
 const end=worker.indexOf("\nfunction mergeDeterministicClinicalDraftWithCounselorEdits",start);
 const box={};
 vm.runInNewContext(worker.slice(start,end)+"\nglobalThis.calculate=calculateServerClinicalScores;",box);
 const answers=Array.from({length:24},(_,i)=>i%5);
 const client=sandbox.__catalog["KSD-24"].score(answers);
 const server=box.calculate("sesi23",{"KSD-24":answers})["KSD-24"];
 assert.ok(server);
 assert.equal(server.totalDescriptive,client.total);
 assert.deepEqual(Array.from(server.domains,d=>[d.name,d.total,d.mean]),Array.from(client.domains,d=>[d.name,d.total,d.mean]));
 assert.deepEqual(Object.keys(box.calculate("sesi22",{"KSD-24":answers})),[]);
 assert.deepEqual(Object.keys(box.calculate("sesi23",{"KSD-24":Array(23).fill(2)})),[]);
});

test("Sesi 23 submission validation rejects wrong IDs, missing items, and out-of-range values",()=>{
 const start=worker.indexOf("function validateSessionSubmission(");
 const end=worker.indexOf("\nasync function readClientGeminiConsent",start);
 assert.ok(start>=0&&end>start);
 const box={};
 vm.runInNewContext(worker.slice(start,end)+"\nglobalThis.validate=validateSessionSubmission;",box);
 const complete={answers:{"KSD-24":Array(24).fill(2)}};
 assert.equal(box.validate("sesi23",complete,true).ok,true);
 assert.equal(box.validate("sesi23",{answers:{"KSD-24":Array(23).fill(2)}},true).ok,false);
 assert.equal(box.validate("sesi23",{answers:{"PMNT-24":Array(24).fill(2)}},true).ok,false);
 assert.equal(box.validate("sesi23",{answers:{"KSD-24":[...Array(23).fill(2),5]}},true).ok,false);
 assert.equal(box.validate("sesi22",complete,true).ok,false);
});

test("Sesi 23 is included in the HTML and service-worker shell with a fresh cache namespace",()=>{
 assert.match(html,/session23-digital-wellbeing-instruments\.js\?v=20261213-sesi23-v1/);
 assert.match(html,/app-v20261210\.js\?v=20261222-hasil-terpadu-v1/);
 assert.match(sw,/session23-digital-wellbeing-instruments\.js\?v=20261213-sesi23-v1/);
 assert.match(sw,/asesmen-klinis-shell-v81-hasil-terpadu-v1-/);
});

test("Sesi 23 client queue contains exactly 24 KSD-24 items and does not leak into other sessions",()=>{
 const start=app.indexOf("const SESSION_CONFIG = {");
 const end=app.indexOf("\n};",start);
 const box={};
 vm.runInNewContext(app.slice(start,end+3)+"\nglobalThis.config=SESSION_CONFIG;globalThis.keys=Object.keys(SESSION_CONFIG);",box);
 const qStart=app.indexOf("function buildQuestionQueue(sessionKey) {");
 const qEnd=app.indexOf("\nfunction renderCurrentQuestion()",qStart);
 const queue={SESSION_CONFIG:box.config,SESSION_KEYS:Array.from(box.keys),INSTRUMENTS:sandbox.__catalog,state:{meta:{activeSessionKey:"sesi23"},queueSessionKey:"",selectedIds:[],timingByInstrument:{},answers:{},bullyingContextAnswers:[],queue:[],currentIndex:0}};
 vm.runInNewContext(app.slice(qStart,qEnd),queue);
 queue.buildQuestionQueue("sesi23");
 assert.equal(queue.state.queue.length,24);
 assert.deepEqual(Array.from(queue.state.selectedIds),["KSD-24"]);
 assert.deepEqual(Array.from(queue.state.queue,q=>q.questionText),Array.from(sandbox.__catalog["KSD-24"].items));
 assert.ok(queue.state.queue.every(q=>q.sessionKey==="sesi23"&&q.instrumentId==="KSD-24"));
 assert.throws(()=>queue.buildQuestionQueue("sesi22"),/tidak cocok dengan tautan aktif/);
});

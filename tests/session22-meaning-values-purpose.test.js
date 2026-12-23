const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const app=fs.readFileSync("app-v20261210.js","utf8");
const worker=fs.readFileSync("worker.js","utf8");
const html=fs.readFileSync("index.html","utf8");
const sw=fs.readFileSync("sw-v11.js","utf8");
// Session 22 regression fixtures are exercised alongside the complete 1–24 catalogue.
const source=fs.readFileSync("session22-meaning-values-purpose-instruments.js","utf8");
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
 source+fs.readFileSync("session23-digital-wellbeing-instruments.js","utf8")+fs.readFileSync("session24-social-welfare-instruments.js","utf8")+"\nglobalThis.__catalog=INSTRUMENTS;globalThis.__meta=window.PsychologySession22Catalog;",
 sandbox
);

test("PMNT-24 registers 24 original items across four six-item domains",()=>{
 const x=sandbox.__catalog["PMNT-24"];
 assert.ok(x);
 assert.equal(x.items.length,24);
 assert.equal(x.scale.length,5);
 assert.equal(x.dimensions.length,4);
 assert.equal(sandbox.__meta.itemCount,24);
 assert.equal(sandbox.__meta.dimensionCount,4);
 assert.equal(x.standardized,false);
 assert.equal(x.diagnosticUse,false);
 assert.equal(x.exploratory,true);
 assert.ok(x.clientInstruction.includes("30 hari terakhir"));
 assert.ok(x.clientInstruction.includes("18 tahun ke atas"));
});

test("PMNT-24 scoring is descriptive and domain boundaries are stable",()=>{
 const x=sandbox.__catalog["PMNT-24"];
 const r=x.score(Array(24).fill(2));
 assert.equal(r.total,48);
 assert.equal(r.totalRange,"0–96");
 assert.equal(r.domains.length,4);
 assert.ok(r.domains.every(d=>d.total===12&&d.range==="0–24"&&d.itemCount===6));
 assert.equal(r.severity,"descriptive");
 assert.ok(r.level.includes("tidak ada norma"));
 assert.ok(r.interpretationNote.includes("belum tervalidasi"));
 assert.equal(x.score(Array(23).fill(2)).scoringStatus,"incomplete");
 assert.equal(x.score(Array(24).fill(5)).scoringStatus,"incomplete");
 assert.equal(x.score(Array(24).fill(0)).total,0);
 assert.equal(x.score(Array(24).fill(4)).total,96);
});

test("Sesi 22 is registered as its own client and Worker session",()=>{
 const configStart=app.indexOf("const SESSION_CONFIG = {");
 const configEnd=app.indexOf("\n};",configStart);
 const box={};
 vm.runInNewContext(app.slice(configStart,configEnd+3)+"\nglobalThis.config=SESSION_CONFIG;",box);
 assert.equal(Object.keys(box.config).length,25);
 assert.deepEqual(Array.from(box.config.sesi22.instruments),["PMNT-24"]);
 assert.ok(worker.includes('sesi22: { "PMNT-24": { length:24, min:0, max:4 } }'));
 assert.ok(worker.includes('"sesi22","sesi23","sesi24","sesi25"])'));
 assert.ok(worker.includes('sessionKey === "sesi22"'));
 assert.ok(worker.includes('arr("PMNT-24",24,0,4)'));
});

test("Sesi 22 is not accepted under a different session or with incomplete server answers",()=>{
 const start=worker.indexOf("function calculateServerClinicalScores(");
 const end=worker.indexOf("\nfunction mergeDeterministicClinicalDraftWithCounselorEdits",start);
 const box={};
 vm.runInNewContext(worker.slice(start,end)+"\nglobalThis.calculate=calculateServerClinicalScores;",box);
 const answers=Array.from({length:24},(_,i)=>i%5);
 const server=box.calculate("sesi22",{"PMNT-24":answers})["PMNT-24"];
 assert.ok(server);
 assert.equal(server.totalDescriptive,sandbox.__catalog["PMNT-24"].score(answers).total);
 assert.deepEqual(Object.keys(box.calculate("sesi21",{"PMNT-24":answers})),[]);
 assert.deepEqual(Object.keys(box.calculate("sesi22",{"PMNT-24":Array(23).fill(2)})),[]);
});

test("Sesi 22 assets and PWA cache use the new version",()=>{
 assert.ok(html.includes('session22-meaning-values-purpose-instruments.js?v=20261213-sesi22-v1'));
 assert.ok(html.includes('app-v20261210.js?v=20261222-hasil-terpadu-v1'));
 assert.ok(sw.includes('session22-meaning-values-purpose-instruments.js?v=20261213-sesi22-v1'));
 assert.ok(sw.includes('asesmen-klinis-shell-v81-hasil-terpadu-v1-'));
});

test("Sesi 22 client queue includes exactly 24 PMNT-24 items",()=>{
 const start=app.indexOf("const SESSION_CONFIG = {");
 const end=app.indexOf("\n};",start);
 const box={};
 vm.runInNewContext(app.slice(start,end+3)+"\nglobalThis.config=SESSION_CONFIG;globalThis.keys=Object.keys(SESSION_CONFIG);",box);
 const config=box.config,keys=Array.from(box.keys);
 const qStart=app.indexOf("function buildQuestionQueue(sessionKey) {");
 const qEnd=app.indexOf("\nfunction renderCurrentQuestion()",qStart);
 const queue={SESSION_CONFIG:config,SESSION_KEYS:keys,INSTRUMENTS:sandbox.__catalog,state:{meta:{activeSessionKey:"sesi22"},queueSessionKey:"",selectedIds:[],timingByInstrument:{},answers:{},bullyingContextAnswers:[],queue:[],currentIndex:0}};
 vm.runInNewContext(app.slice(qStart,qEnd),queue);
 queue.buildQuestionQueue("sesi22");
 assert.equal(queue.state.queue.length,24);
 assert.deepEqual(Array.from(queue.state.selectedIds),["PMNT-24"]);
 assert.deepEqual(Array.from(queue.state.queue,q=>q.questionText),Array.from(sandbox.__catalog["PMNT-24"].items));
 assert.ok(queue.state.queue.every(q=>q.sessionKey==="sesi22"&&q.instrumentId==="PMNT-24"));
 assert.throws(()=>queue.buildQuestionQueue("sesi21"),/tidak cocok dengan tautan aktif/);
});

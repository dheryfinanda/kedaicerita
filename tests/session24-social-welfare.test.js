const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const app=fs.readFileSync("app-v20261210.js","utf8");
const worker=fs.readFileSync("worker.js","utf8");
const html=fs.readFileSync("index.html","utf8");
const sw=fs.readFileSync("sw-v11.js","utf8");
const source=fs.readFileSync("session24-social-welfare-instruments.js","utf8");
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
 fs.readFileSync("session23-digital-wellbeing-instruments.js","utf8")+
 source+"\nglobalThis.__catalog=INSTRUMENTS;globalThis.__meta=window.SocialWelfareSession24Catalog;",
 sandbox
);

test("KSM-24 registers 24 original items across six four-item domains",()=>{
 const x=sandbox.__catalog["KSM-24"];
 assert.ok(x);
 assert.equal(x.items.length,24);
 assert.equal(x.scale.length,5);
 assert.equal(x.dimensions.length,6);
 assert.equal(sandbox.__meta.itemCount,24);
 assert.equal(sandbox.__meta.dimensionCount,6);
 assert.equal(x.standardized,false);
 assert.equal(x.diagnosticUse,false);
 assert.equal(x.exploratory,true);
 assert.match(x.clientInstruction,/30 hari terakhir/);
 assert.match(x.clientInstruction,/bukan dasar tunggal/);
});

test("KSM-24 scoring is descriptive with six domain profiles and no cut-offs",()=>{
 const x=sandbox.__catalog["KSM-24"];
 const r=x.score(Array(24).fill(3));
 assert.equal(r.total,72);
 assert.equal(r.totalRange,"24–120");
 assert.equal(r.domains.length,6);
 assert.ok(r.domains.every(d=>d.total===12&&d.range==="4–20"&&d.itemCount===4));
 assert.equal(r.severity,"descriptive");
 assert.match(r.level,/tidak ada norma/);
 assert.match(r.interpretationNote,/bukan dasar tunggal/);
 assert.equal(x.score(Array(23).fill(3)).scoringStatus,"incomplete");
 assert.equal(x.score(Array(24).fill(0)).scoringStatus,"incomplete");
 assert.equal(x.score(Array(24).fill(6)).scoringStatus,"incomplete");
 assert.equal(x.score(Array(24).fill(1)).total,24);
 assert.equal(x.score(Array(24).fill(5)).total,120);
});

test("Sesi 24 is registered in client routing and Worker allowlists",()=>{
 const start=app.indexOf("const SESSION_CONFIG = {");
 const end=app.indexOf("\n};",start);
 const box={};
 vm.runInNewContext(app.slice(start,end+3)+"\nglobalThis.config=SESSION_CONFIG;",box);
 assert.equal(Object.keys(box.config).length,25);
 assert.deepEqual(Array.from(box.config.sesi24.instruments),["KSM-24"]);
 assert.ok(worker.includes('sesi24: { "KSM-24": { length:24, min:1, max:5 } }'));
 assert.ok(worker.includes('"sesi22","sesi23","sesi24","sesi25"])'));
 assert.ok(worker.includes('sessionKey === "sesi24"'));
 assert.ok(worker.includes('arr("KSM-24",24,1,5)'));
});

test("Worker scoring recomputes KSM-24 domain profiles from stored answers",()=>{
 const start=worker.indexOf("function calculateServerClinicalScores(");
 const end=worker.indexOf("\nfunction mergeDeterministicClinicalDraftWithCounselorEdits",start);
 const box={};
 vm.runInNewContext(worker.slice(start,end)+"\nglobalThis.calculate=calculateServerClinicalScores;",box);
 const answers=Array.from({length:24},(_,i)=>(i%5)+1);
 const client=sandbox.__catalog["KSM-24"].score(answers);
 const server=box.calculate("sesi24",{"KSM-24":answers})["KSM-24"];
 assert.ok(server);
 assert.equal(server.totalDescriptive,client.total);
 assert.equal(server.domains.length,6);
 assert.deepEqual(Array.from(server.domains,d=>[d.name,d.total,d.mean]),Array.from(client.domains,d=>[d.name,d.total,d.mean]));
 assert.deepEqual(Object.keys(box.calculate("sesi23",{"KSM-24":answers})),[]);
 assert.deepEqual(Object.keys(box.calculate("sesi24",{"KSM-24":Array(23).fill(2)})),[]);
});

test("Worker submission validation rejects wrong IDs, incomplete data and out-of-range values",()=>{
 const start=worker.indexOf("function validateSessionSubmission(");
 const end=worker.indexOf("\nasync function readClientGeminiConsent",start);
 const box={};
 vm.runInNewContext(worker.slice(start,end)+"\nglobalThis.validate=validateSessionSubmission;",box);
 assert.equal(box.validate("sesi24",{answers:{"KSM-24":Array(24).fill(3)}},true).ok,true);
 assert.equal(box.validate("sesi24",{answers:{"KSM-24":Array(23).fill(3)}},true).ok,false);
 assert.equal(box.validate("sesi24",{answers:{"PMNT-24":Array(24).fill(3)}},true).ok,false);
 assert.equal(box.validate("sesi24",{answers:{"KSM-24":[...Array(23).fill(3),6]}},true).ok,false);
});

test("Sesi 24 assets and PWA shell use the new version namespace",()=>{
 assert.match(html,/session24-social-welfare-instruments\.js\?v=20261213-sesi24-v1/);
 assert.match(html,/app-v20261210\.js\?v=20261222-hasil-terpadu-v1/);
 assert.match(sw,/session24-social-welfare-instruments\.js\?v=20261213-sesi24-v1/);
 assert.match(sw,/asesmen-klinis-shell-v81-hasil-terpadu-v1-/);
});

test("Sesi 24 question queue contains exactly 24 KSM-24 items and stays isolated",()=>{
 const start=app.indexOf("const SESSION_CONFIG = {");
 const end=app.indexOf("\n};",start);
 const box={};
 vm.runInNewContext(app.slice(start,end+3)+"\nglobalThis.config=SESSION_CONFIG;globalThis.keys=Object.keys(SESSION_CONFIG);",box);
 const qStart=app.indexOf("function buildQuestionQueue(sessionKey) {");
 const qEnd=app.indexOf("\nfunction renderCurrentQuestion()",qStart);
 const queue={SESSION_CONFIG:box.config,SESSION_KEYS:Array.from(box.keys),INSTRUMENTS:sandbox.__catalog,state:{meta:{activeSessionKey:"sesi24"},queueSessionKey:"",selectedIds:[],timingByInstrument:{},answers:{},bullyingContextAnswers:[],queue:[],currentIndex:0}};
 vm.runInNewContext(app.slice(qStart,qEnd),queue);
 queue.buildQuestionQueue("sesi24");
 assert.equal(queue.state.queue.length,24);
 assert.deepEqual(Array.from(queue.state.selectedIds),["KSM-24"]);
 assert.deepEqual(Array.from(queue.state.queue,q=>q.questionText),Array.from(sandbox.__catalog["KSM-24"].items));
 assert.ok(queue.state.queue.every(q=>q.sessionKey==="sesi24"&&q.instrumentId==="KSM-24"));
 assert.throws(()=>queue.buildQuestionQueue("sesi23"),/tidak cocok dengan tautan aktif/);
});

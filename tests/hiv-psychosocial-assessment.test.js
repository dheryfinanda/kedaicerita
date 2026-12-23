const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const coreSource = fs.readFileSync("hiv-psychosocial-core.js", "utf8");
const sandbox = { window: {} };
vm.runInNewContext(coreSource, sandbox);
const core = sandbox.window.HivPsychosocial;

function completeK1(overrides = {}) {
  return Object.assign({
    q01: "positif",
    q02: "lebih_3_tahun",
    q03: ["lsl"],
    q04: "rutin",
    q05: "0",
    q06: ["tidak_ada"],
    q07: "tersupresi",
    q08: "tidak_aktif",
    q09: "tidak_berlaku",
    q10: "tidak_relevan",
    q11: "tidak",
    q12: 4,
    q13: 4,
    q14: 4,
    q15: 4,
    q16: 4,
    q17: 1,
    q18: ["menerima"],
    q19: { q19a: 0, q19b: 0, q19c: 0, q19d: 0, q19e: 0 },
    q20: "menerima",
    q21: ["keluarga"]
  }, overrides);
}

test("K1 contains 21 questionnaire pages and treats q19a-e as one grouped item", () => {
  assert.equal(core.QUESTIONS.K1.length, 21);
  assert.equal(core.QUESTIONS.K1[17].id, "q18");
  assert.equal(core.QUESTIONS.K1[18].id, "q19");
  assert.deepEqual(Array.from(core.QUESTIONS.K1[18].rows, row => row[0]), ["q19a","q19b","q19c","q19d","q19e"]);
  assert.equal(core.QUESTIONS.K1[20].id, "q21");
});

test("K2 contains 24 statements divided into four six-item dimensions", () => {
  assert.equal(core.QUESTIONS.K2.length, 24);
  assert.equal(
    core.QUESTIONS.K2.filter(item => item.reverse).map(item => item.no).join(","),
    "2,4,6,8,10,12,14,16,18,20,22,24"
  );
  assert.deepEqual(
    core.QUESTIONS.K2.filter(item => item.section === "Pengetahuan Dasar HIV").length,
    6
  );
  assert.deepEqual(
    core.QUESTIONS.K2.filter(item => item.section === "Literasi Pengobatan ARV").length,
    6
  );
  assert.deepEqual(
    core.QUESTIONS.K2.filter(item => item.section === "Stigma Sosial terhadap ODHIV").length,
    6
  );
  assert.deepEqual(
    core.QUESTIONS.K2.filter(item => item.section === "Sikap terhadap Komunitas LGBTQ+").length,
    6
  );
});

test("K1 applies q17 reverse scoring, ARV mapping, sexual protection and q19 distress scoring", () => {
  const score = core.score("K1", completeK1());
  assert.equal(score.answeredCount, 21);
  assert.equal(score.complete, true);
  assert.equal(score.dimensions[0].score, 9);
  assert.equal(score.dimensions[1].score, 3);
  assert.equal(score.dimensions[2].score, 24);
  assert.equal(score.dimensions[3].score, 0);
  assert.equal(score.total.score, 18);
  assert.equal(score.flags.length, 0);
});

test("K1 marks condom frequency not applicable when q08 says there was no sexual activity", () => {
  const notActive=core.score("K1",completeK1({q08:"tidak_aktif",q09:"tidak_berlaku"}));
  assert.equal(notActive.dimensions[1].score,3);
  assert.equal(notActive.complete,true);
  const activeButNotApplicable=core.score("K1",completeK1({q08:"aktif_satu",q09:"tidak_berlaku"}));
  assert.equal(activeButNotApplicable.dimensions[1].score,null);
  assert.equal(activeButNotApplicable.complete,false);
  const client=fs.readFileSync("hiv-psychosocial-client.js","utf8");
  assert.match(client,/if\(value==="tidak_aktif"\)answers\.q09="tidak_berlaku"/);
  assert.match(client,/answers\.q08==="tidak_aktif"\?value==="tidak_berlaku":value!=="tidak_berlaku"/);
});

test("K1 q19e positive response sets a safety flag even when the q19 group is incomplete", () => {
  const answers = completeK1({ q19: { q19e: 2 } });
  const score = core.score("K1", answers);
  assert.equal(score.dimensions[3].score, null);
  assert.equal(score.total.score, null);
  assert.equal(score.answeredCount, 20);
  assert.equal(score.complete, false);
  assert.equal(score.safetyStatus, "perlu_tinjauan_langsung");
  assert.equal(score.flags[0].id, "suicide_risk_protocol");
  assert.equal(score.flags[0].severity, "CRITICAL");
  const report = core.buildSections("K1", answers, "CLI-TEST", score);
  assert.match(report.validitasProtokol, /20\/21/);
  assert.match(report.rencanaTindakLanjut, /PRIORITAS KESELAMATAN/);
  assert.match(report.rencanaTindakLanjut, /bukan diagnosis/);
});

test("K1 raises ARV and untreated STI flags from their respective responses", () => {
  const score = core.score("K1", completeK1({
    q04: "putus_obat",
    q11: "belum_diperiksa",
    q19: { q19a: 0, q19b: 0, q19c: 0, q19d: 0, q19e: 0 }
  }));
  assert.equal(
    score.flags.map(flag => flag.id).join(","),
    "arv_pdp_referral,sti_medical_consult"
  );
});

test("K2 reverses every even-numbered item and applies the 24-96 total bands", () => {
  const favorableAnswers = {};
  for (let n = 1; n <= 24; n++) favorableAnswers["k2_" + String(n).padStart(2,"0")] = n % 2 ? 4 : 1;
  const favorable = core.score("K2", favorableAnswers);
  assert.equal(favorable.answeredCount, 24);
  assert.equal(favorable.complete, true);
  assert.deepEqual(Array.from(favorable.dimensions, d => d.score), [24,24,24,24]);
  assert.equal(favorable.total.score, 96);
  assert.match(favorable.total.category, /tinggi/i);

  const rawAgree = {};
  for (let n = 1; n <= 24; n++) rawAgree["k2_" + String(n).padStart(2,"0")] = 4;
  const reversed = core.score("K2", rawAgree);
  assert.deepEqual(Array.from(reversed.dimensions, d => d.score), [15,15,15,15]);
  assert.equal(reversed.total.score, 60);
  assert.equal(reversed.total.category, "Sedang");
});

test("incomplete K1 and K2 domains stay unscored instead of treating missing answers as negative", () => {
  const k1 = core.score("K1", { q19: { q19e: 0 } });
  assert.equal(k1.answeredCount, 0);
  assert.equal(k1.complete, false);
  assert.equal(k1.dimensions[2].score, null);
  assert.equal(k1.dimensions[3].score, null);
  assert.equal(k1.total.score, null);
  assert.equal(k1.safetyStatus, "tidak_ada_pemicu_dari_item_ini");

  const k2 = core.score("K2", { k2_01: 4, k2_02: 1 });
  assert.equal(k2.answeredCount, 2);
  assert.equal(k2.dimensions[0].score, null);
  assert.equal(k2.total.score, null);
});

test("both instruments build the seven independently editable report sections including SOAP", () => {
  const required = [
    "hasilSkoring",
    "interpretasiNorma",
    "validitasProtokol",
    "validitasSilang",
    "formulasiKasus",
    "rencanaTindakLanjut",
    "observasiSOAP"
  ];
  for (const instrument of ["K1","K2"]) {
    const report = core.buildSections(instrument, {}, "CLI-TEST");
    assert.deepEqual(Object.keys(report), required);
    assert.ok(required.every(key => typeof report[key] === "string" && report[key].length > 0));
  }
});


test("K1 report generates response-linked intervention guidance and an honest SOAP draft", () => {
  const answers = completeK1({
    q04: "putus_obat",
    q11: "belum_diperiksa",
    q12: 4, q13: 4, q14: 4, q15: 4, q16: 4, q17: 1,
    q19: { q19a: 3, q19b: 2, q19c: 2, q19d: 2, q19e: 1 },
    q20: "sulit_menerima",
    q21: ["tidak_ada"]
  });
  const scoring = core.score("K1", answers);
  const report = core.buildSections("K1", answers, "CLI-TEST", scoring);
  assert.match(report.hasilSkoring, /Skor total/);
  assert.match(report.rencanaTindakLanjut, /PRIORITAS KESELAMATAN/);
  assert.match(report.rencanaTindakLanjut, /layanan PDP/);
  assert.match(report.rencanaTindakLanjut, /konsultasi medis/);
  assert.match(report.rencanaTindakLanjut, /sumber dukungan yang aman/);
  assert.match(report.observasiSOAP, /S — SUBJEKTIF/);
  assert.match(report.observasiSOAP, /O — OBJEKTIF/);
  assert.match(report.observasiSOAP, /Belum tersedia dari kuesioner mandiri/);
  assert.match(report.observasiSOAP, /A — ASESMEN/);
  assert.match(report.observasiSOAP, /P — RENCANA/);
});

test("K2 report gives dimension-specific psychoeducation without calling it a clinical diagnosis", () => {
  const answers = {};
  for (let n = 1; n <= 24; n++) {
    const favorable = n <= 6 ? (n % 2 ? 1 : 4) : (n % 2 ? 4 : 1);
    answers["k2_" + String(n).padStart(2, "0")] = favorable;
  }
  const report = core.buildSections("K2", answers, "CLI-TEST");
  assert.match(report.rencanaTindakLanjut, /Pengetahuan Dasar HIV/);
  assert.match(report.rencanaTindakLanjut, /edukasi dasar/);
  assert.match(report.observasiSOAP, /A — ANALISIS DESKRIPTIF/);
  assert.match(report.observasiSOAP, /bukan karakteristik tetap, diagnosis/);
  assert.match(report.observasiSOAP, /O — OBJEKTIF/);
});

test("HIV tools mount inside the retained four-card workflow and consent copy is explicit", () => {
  const workflow=fs.readFileSync("psych-tools-workflow.js","utf8");
  const dashboard=fs.readFileSync("hiv-psychosocial-dashboard.js","utf8");
  const client=fs.readFileSync("hiv-psychosocial-client.js","utf8");
  const worker=fs.readFileSync("hiv-psychosocial-worker.js","utf8");
  assert.match(workflow,/id = "psych-tools-hiv-tools"/);
  assert.match(workflow,/psych-tools:mounted/);
  assert.match(dashboard,/querySelector\("#psych-tools-hiv-tools"\)/);
  assert.match(dashboard,/addEventListener\("psych-tools:mounted"/);
  assert.doesNotMatch(dashboard,/querySelector\("#psych-tools-questionnaire"\)/);
  assert.match(client,/Jawaban tidak anonim/);
  assert.match(client,/belum tervalidasi/);
  assert.match(client,/Lengkapi setiap butir sebelum mengirim/);
  assert.match(worker,/hiv-psychosocial-consent-2026-12-v2/);
});

test("HIV questionnaire finish guard sends respondents to the first unanswered item", () => {
  const client=fs.readFileSync("hiv-psychosocial-client.js","utf8");
  assert.match(client,/const isComplete = definition\.questions\.every/);
  assert.match(client,/const firstMissing=definition\.questions\.findIndex/);
  assert.match(client,/step=Math\.max\(0,firstMissing\)/);
  assert.match(client,/Lewati butir/);
});

test("K1 and K2 respondent page restores consent and questionnaire UI with safety-specific consent", () => {
  const page=fs.readFileSync("hiv-assessment.html","utf8");
  const worker=fs.readFileSync("worker.js","utf8");
  const client=fs.readFileSync("hiv-psychosocial-client.js","utf8");
  assert.ok(page.includes('id="consent-panel"'));
  assert.ok(page.includes('id="quiz-panel"'));
  assert.ok(page.includes("hiv-psychosocial-client.js?v=20261221-k1-q09-na-v1"));
  assert.ok(worker.includes('instrument !== "K1" && instrument !== "K2"'));
  assert.ok(!worker.includes("K1 tetap menunggu protokol tindak lanjut manusia"));
  assert.ok(worker.includes("hivPsychosocialApi.createLink"));
  assert.ok(client.includes("K1_CONSENT_VERSION"));
  assert.ok(client.includes("Respons ini memerlukan tindak lanjut langsung"));
});

test("K1 and K2 intake routes are restored independently while clinical intake stays gated", () => {
  const worker=fs.readFileSync("worker.js","utf8");
  const moduleSource=fs.readFileSync("hiv-psychosocial-worker.js","utf8");
  const dashboard=fs.readFileSync("hiv-psychosocial-dashboard.js","utf8");
  assert.ok(worker.includes("hivIntakeRoute"));
  assert.ok(worker.includes('instrument !== "K1" && instrument !== "K2"'));
  assert.ok(worker.includes("hivPsychosocialApi.createLink"));
  assert.ok(worker.includes("hivPsychosocialApi.claim"));
  assert.ok(worker.includes("hivPsychosocialApi.get"));
  assert.ok(worker.includes("hivPsychosocialApi.save"));
  assert.ok(worker.includes("hivPsychosocialApi.results"));
  assert.ok(worker.includes("hivPsychosocialApi.review"));
  assert.ok(dashboard.includes("/api/hiv-psychosocial/link"));
  assert.ok(dashboard.includes("Buat tautan K1"));
  assert.ok(dashboard.includes("Buat tautan K2"));
  assert.ok(dashboard.includes("hiv-k1-human-coverage"));
  assert.ok(dashboard.includes("safetyProtocolAccepted=true"));
  assert.ok(dashboard.includes("hiv-psychosocial-results-ui"));
  assert.ok(moduleSource.includes("deleteClientRecords"));
  assert.ok(moduleSource.includes("function recordKey(inv)"));
});

test("K1 and K2 use secure shareable links and K2 generates a local client-specific QR code", () => {
  const index=fs.readFileSync("index.html","utf8");
  const dashboard=fs.readFileSync("hiv-psychosocial-dashboard.js","utf8");
  const serviceWorker=fs.readFileSync("sw-v11.js","utf8");
  assert.ok(index.includes("qrcodejs.js?v=20261211-k2-qr-v1"));
  assert.ok(dashboard.includes("Buat tautan K1"));
  assert.ok(dashboard.includes("Buat tautan K2"));
  assert.ok(dashboard.includes('link.searchParams.set("instrument",instrument)'));
  assert.ok(dashboard.includes('safetyProtocolVersion="k1-human-follow-up-2026-12-v1"'));
  assert.ok(dashboard.includes("navigator.clipboard.writeText"));
  assert.ok(dashboard.includes("new window.QRCode"));
  assert.ok(!dashboard.includes("createK2QrDialog"));
  assert.ok(serviceWorker.includes("qrcodejs.js?v=20261211-k2-qr-v1"));
  assert.ok(serviceWorker.includes("hiv-psychosocial-client.js?v=20261221-k1-q09-na-v1"));
});

test("historical HIV results and Jurnaling Klien remain available alongside K2 intake", () => {
  const html = fs.readFileSync("index.html", "utf8");
  const dashboardUi = fs.readFileSync("dashboard-ui.js", "utf8");
  const dashboard = fs.readFileSync("hiv-psychosocial-dashboard.js", "utf8");
  const journal = fs.readFileSync("client-journaling.js", "utf8");
  const serviceWorker = fs.readFileSync("sw.js", "utf8");
  const report = fs.readFileSync("integrated-assessment-report.js", "utf8");
  assert.match(html,/hiv-psychosocial-dashboard\.js/);
  assert.doesNotMatch(dashboardUi,/Hasil Asesmen Klinis &amp; Psikososial HIV/);
  assert.doesNotMatch(dashboardUi,/id = "hiv-psychosocial-results"/);
  assert.match(report,/Apakah Anda ingin menyertakan arsip asesmen HIV\/psikososial/);
  assert.match(report,/x\.status==="completed"&&x\.scoringResult&&x\.consent\?\.accepted===true/);
  assert.match(dashboard,/hiv-psychosocial-results-ui/);
  assert.match(dashboard,/SESI AKTIF/);
  assert.match(journal,/window\.ClientJournaling=/);
  assert.match(serviceWorker,/hiv-assessment\.html/);
});

test("K2 draft resume position is synchronized between client currentStep and server currentQuestionIndex", () => {
  const worker=fs.readFileSync("hiv-psychosocial-worker.js","utf8");
  const client=fs.readFileSync("hiv-psychosocial-client.js","utf8");
  assert.match(worker,/requestedQuestionIndex=body\.currentQuestionIndex===undefined\?body\.currentStep:body\.currentQuestionIndex/);
  assert.match(worker,/currentStep:Number\.isInteger\(record\.currentQuestionIndex\)\?record\.currentQuestionIndex:0/);
  assert.match(client,/currentStep:Number\.isInteger\(stepToPersist\)\?stepToPersist:step/);
  assert.match(client,/data\.draft\.currentStep/);
});

test("K1 server endpoint refuses completion until all five grouped q19 answers exist", async () => {
  const codeK1="A".repeat(48), tokenK1="T".repeat(48), deviceId="c".repeat(64);
  const digestK1="a".repeat(64), deviceHash="c".repeat(64);
  const storage=new Map();
  storage.set("client:CLI-TEST-001",JSON.stringify({clientId:"CLI-TEST-001"}));
  storage.set("hiv-psychosocial-link:"+digestK1,JSON.stringify({
    clientId:"CLI-TEST-001",instrument:"K1",assessmentId:"ASSESS-K1-001",
    expiresAt:Date.now()+60000,accessTokenHash:digestK1,
    safetyProtocolVersion:"k1-human-follow-up-2026-12-v1",
    safetyCoverageConfirmedAt:new Date().toISOString(),
    safetyCoverageConfirmedBy:"counselor-test"
  }));
  const workerContext={};
  const workerSource=fs.readFileSync("hiv-psychosocial-worker.js","utf8").replace(/^export\s+/gm,"");
  vm.runInNewContext(workerSource+"\nglobalThis.createHivPsychosocialApi=createHivPsychosocialApi;",workerContext);
  const api=workerContext.createHivPsychosocialApi({
    jsonResponse:(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json"}}),
    readJson:async request=>({body:await request.json()}),
    validClientId:value=>/^CLI-[A-Za-z0-9-]+$/.test(value),
    sha256Hex:async value=>value===codeK1||value===tokenK1?digestK1:deviceHash,
    authenticateCounselor:async()=>null,
    clinicalAssessmentOpaqueToken:async()=>"opaque",
    callClientAccessLock:async(name,env,action)=>{
      if(action&&action.type==="client_record_hiv_assessment_record_save"){
        const current=JSON.parse(storage.get(action.key)||"null");
        const actual=current&&current.updatedAt?String(current.updatedAt):null;
        const expected=action.expectedUpdatedAt===null?null:String(action.expectedUpdatedAt);
        if(actual!==expected)return {ok:false,reason:"record_conflict"};
        storage.set(action.key,JSON.stringify(action.record));
      }
      return {ok:true};
    },
    appendClinicalAudit:async()=>true,
    defaultClientRecord:()=>({})
  });
  const env={ASESMEN_KV:{
    get:async key=>storage.get(key)||null,
    put:async(key,value)=>storage.set(key,value),
    delete:async key=>storage.delete(key),
    list:async()=>({keys:[],list_complete:true})
  }};
  const send=async(answers,completed)=>{
    const request=new Request("https://example.test/api/hiv-psychosocial/submit",{
      method:"POST",
      headers:{"Content-Type":"application/json","X-HIV-Assessment-Token":tokenK1,"X-Client-Device-ID":deviceId},
      body:JSON.stringify({clientId:"CLI-TEST-001",code:codeK1,instrument:"K1",completed,
        consent:{accepted:true,version:"hiv-psychosocial-consent-2026-12-k1-v3"},answers})
    });
    return api.save(request,env);
  };

  const activeNotApplicable=await send(completeK1({q08:"aktif_satu",q09:"tidak_berlaku"}),false);
  assert.equal(activeNotApplicable.status,400);
  assert.match((await activeNotApplicable.json()).message,/hanya sah jika q08/);

  const inactiveWithFrequency=await send(completeK1({q08:"tidak_aktif",q09:"selalu"}),false);
  assert.equal(inactiveWithFrequency.status,400);
  assert.match((await inactiveWithFrequency.json()).message,/q09 harus bernilai tidak berlaku/);

  const partial=completeK1({q19:{q19e:1}});
  const draftResponse=await send(partial,false);
  assert.equal(draftResponse.status,200);
  const draftBody=await draftResponse.json();
  assert.equal(draftBody.status,"draft");
  assert.equal(draftBody.answeredCount,20);
  assert.equal(draftBody.safetyPriority,true);
  const key="hiv-psychosocial:CLI-TEST-001:K1:ASSESS-K1-001";
  const draftRecord=JSON.parse(storage.get(key));
  assert.equal(draftRecord.scoringResult.complete,false);
  assert.equal(draftRecord.scoringResult.dimensions[3].score,null);

  const blocked=await send(partial,true);
  assert.equal(blocked.status,422);
  assert.equal((await blocked.json()).code,"ASSESSMENT_INCOMPLETE");
  assert.equal(JSON.parse(storage.get(key)).status,"draft");

  const complete=await send(completeK1({q19:{q19a:0,q19b:0,q19c:0,q19d:0,q19e:1}}),true);
  assert.equal(complete.status,200);
  const completedBody=await complete.json();
  assert.equal(completedBody.status,"completed");
  assert.equal(JSON.parse(storage.get(key)).scoringResult.complete,true);

  const readRequest=new Request("https://example.test/api/hiv-psychosocial?clientId=CLI-TEST-001&instrument=K1&code="+codeK1,{
    headers:{"X-HIV-Assessment-Token":tokenK1,"X-Client-Device-ID":deviceId}
  });
  const read=await api.get(readRequest,new URL(readRequest.url),env);
  assert.equal(read.status,200);
  const restored=await read.json();
  assert.equal(restored.status,"completed","K1 server read must confirm the completed record after persistence");
  assert.equal(restored.safetyPriority,true);
});

test("K2 server endpoint refuses a partial set of answers marked as completed", async () => {
  const code="B".repeat(48), token="U".repeat(48), deviceId="d".repeat(64);
  const digest="b".repeat(64), deviceHash="d".repeat(64);
  const storage=new Map();
  storage.set("client:CLI-TEST-002",JSON.stringify({clientId:"CLI-TEST-002"}));
  storage.set("hiv-psychosocial-link:"+digest,JSON.stringify({
    clientId:"CLI-TEST-002",instrument:"K2",assessmentId:"ASSESS-K2-001",
    expiresAt:Date.now()+60000,accessTokenHash:digest
  }));
  const workerContext={};
  const workerSource=fs.readFileSync("hiv-psychosocial-worker.js","utf8").replace(/^export\s+/gm,"");
  vm.runInNewContext(workerSource+"\nglobalThis.createHivPsychosocialApi=createHivPsychosocialApi;",workerContext);
  const api=workerContext.createHivPsychosocialApi({
    jsonResponse:(body,status=200)=>new Response(JSON.stringify(body),{status,headers:{"Content-Type":"application/json"}}),
    readJson:async request=>({body:await request.json()}),
    validClientId:value=>/^CLI-[A-Za-z0-9-]+$/.test(value),
    sha256Hex:async value=>value===code||value===token?digest:deviceHash,
    authenticateCounselor:async()=>null,
    clinicalAssessmentOpaqueToken:async()=>"opaque",
    callClientAccessLock:async(name,env,action)=>{
      if(action&&action.type==="client_record_hiv_assessment_record_save"){
        const current=JSON.parse(storage.get(action.key)||"null");
        const actual=current&&current.updatedAt?String(current.updatedAt):null;
        const expected=action.expectedUpdatedAt===null?null:String(action.expectedUpdatedAt);
        if(actual!==expected)return {ok:false,reason:"record_conflict"};
        storage.set(action.key,JSON.stringify(action.record));
      }
      return {ok:true};
    },
    appendClinicalAudit:async()=>true,
    defaultClientRecord:()=>({})
  });
  const env={ASESMEN_KV:{
    get:async key=>storage.get(key)||null,
    put:async(key,value)=>storage.set(key,value),
    delete:async key=>storage.delete(key),
    list:async()=>({keys:[],list_complete:true})
  }};
  const request=new Request("https://example.test/api/hiv-psychosocial/submit",{
    method:"POST",
    headers:{"Content-Type":"application/json","X-HIV-Assessment-Token":token,"X-Client-Device-ID":deviceId},
    body:JSON.stringify({clientId:"CLI-TEST-002",code,instrument:"K2",completed:true,
      consent:{accepted:true,version:"hiv-psychosocial-consent-2026-12-v2"},
      answers:{k2_01:1,k2_02:4}})
  });
  const response=await api.save(request,env);
  assert.equal(response.status,422);
  assert.equal((await response.json()).code,"ASSESSMENT_INCOMPLETE");
  const key="hiv-psychosocial:CLI-TEST-002:K2:ASSESS-K2-001";
  assert.equal(storage.has(key),false,"an incomplete submission must never be persisted as completed");

  const completeAnswers=Object.fromEntries(Array.from({length:24},(_,index)=>[
    "k2_"+String(index+1).padStart(2,"0"),2
  ]));
  const completedRequest=new Request("https://example.test/api/hiv-psychosocial/submit",{
    method:"POST",
    headers:{"Content-Type":"application/json","X-HIV-Assessment-Token":token,"X-Client-Device-ID":deviceId},
    body:JSON.stringify({clientId:"CLI-TEST-002",code,instrument:"K2",completed:true,
      consent:{accepted:true,version:"hiv-psychosocial-consent-2026-12-v2"},answers:completeAnswers})
  });
  const saved=await api.save(completedRequest,env);
  assert.equal(saved.status,200);
  const savedBody=await saved.json();
  assert.equal(savedBody.ok,true);
  assert.equal(savedBody.status,"completed");
  assert.equal(savedBody.answeredCount,24);
  const stored=JSON.parse(storage.get(key));
  assert.equal(stored.status,"completed");
  assert.equal(stored.scoringResult.complete,true);
  assert.equal(Object.keys(stored.answers).length,24);

  const readRequest=new Request("https://example.test/api/hiv-psychosocial?clientId=CLI-TEST-002&instrument=K2&code="+code,{
    headers:{"X-HIV-Assessment-Token":token,"X-Client-Device-ID":deviceId}
  });
  const read=await api.get(readRequest,new URL(readRequest.url),env);
  assert.equal(read.status,200);
  const restored=await read.json();
  assert.equal(restored.status,"completed","the server read must confirm the completed record after persistence");
});


test("K1/K2 draft and final saves are serialized and navigation awaits server acknowledgement", () => {
  const client=fs.readFileSync("hiv-psychosocial-client.js","utf8");
  assert.match(client,/let saveChain = Promise\.resolve\(\)/);
  assert.match(client,/const operation=saveChain\.catch\(\(\)=>undefined\)\.then\(async\(\)=>/);
  assert.match(client,/saveChain=operation;\s*return operation;/);
  assert.doesNotMatch(client,/if\(saving\)return null/);
  assert.match(client,/await saveDraft\(false,nextStep\);step=nextStep;renderCurrentQuestion\(\)/);
  assert.match(client,/pendingSaves===0/);
});

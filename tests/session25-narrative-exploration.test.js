const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm");
const app=fs.readFileSync("app-v20261210.js","utf8"),worker=fs.readFileSync("worker.js","utf8"),html=fs.readFileSync("index.html","utf8"),sw=fs.readFileSync("sw-v11.js","utf8"),hub=fs.readFileSync("clinical-hub-bootstrap.js","utf8"),reportPdf=fs.readFileSync("integrated-assessment-report-v20261210.js","utf8");
const sandbox={window:{}};
vm.runInNewContext(["instruments.js","communication-instruments.js","cognitive-instruments.js","session16-personality-instruments.js","session17-soft-skills-instruments.js","session18-self-protection-instruments.js","session19-sleep-recovery-instruments.js","session20-grief-adaptation-instruments.js","session21-academic-occupational-instruments.js","session22-meaning-values-purpose-instruments.js","session23-digital-wellbeing-instruments.js","session24-social-welfare-instruments.js","session25-trauma-instruments.js","session25-clinical-instruments.js","session25-narrative-exploration.js"].map(p=>fs.readFileSync(p,"utf8")).join("\n")+"\nglobalThis.catalog=INSTRUMENTS;globalThis.meta=window.Session25NarrativeCatalog;globalThis.clinical=window.Session25ClinicalCatalog;globalThis.trauma=window.Session25TraumaCatalog;",sandbox);
test("ACE-IQ and MACE-52 working instruments register with per-item scales and age chronology",()=>{
 assert.equal(sandbox.trauma.sessionKey,"sesi25");assert.equal(sandbox.trauma.aceItemCount,29);assert.equal(sandbox.trauma.maceItemCount,52);assert.equal(sandbox.trauma.maceTranslationVerifiedAgainstS2,false);
 assert.equal(sandbox.catalog["ACE-IQ-ID-29"].items.length,29);assert.equal(sandbox.catalog["ACE-IQ-ID-29"].itemScales.length,29);assert.equal(sandbox.catalog["MACE-52-WORKING-ID"].items.length,52);
 const api=sandbox.window.InstrumentScoring,ace=Array(29).fill(0),mace=Array.from({length:52},()=>[0]);
 assert.equal(api.validateAnswers("ACE-IQ-ID-29",ace).ok,true);assert.equal(api.validateAnswers("MACE-52-WORKING-ID",mace).ok,true);
 mace[0]=[1,18];assert.equal(api.validateAnswers("MACE-52-WORKING-ID",mace).ok,true);mace[0]=[0];assert.equal(api.validateAnswers("MACE-52-WORKING-ID",mace).ok,true);mace[0]=[-1];assert.equal(api.validateAnswers("MACE-52-WORKING-ID",mace).ok,true);mace[0]=[0,1];assert.equal(api.validateAnswers("MACE-52-WORKING-ID",mace).ok,false);mace[0]=[];assert.equal(api.validateAnswers("MACE-52-WORKING-ID",mace).ok,false);mace[0]=[1,1];assert.equal(api.validateAnswers("MACE-52-WORKING-ID",mace).ok,false);
});
test("Sesi 25 registers original narrative forms without numeric scoring",()=>{assert.equal(sandbox.meta.sessionKey,"sesi25");assert.equal(sandbox.meta.ageMinimum,18);assert.equal(sandbox.meta.itemCount,12);assert.equal(sandbox.meta.standardized,false);assert.equal(sandbox.meta.numericScoring,false);assert.equal(sandbox.catalog["SCT-EKSPLORASI-08"].items.length,8);assert.equal(sandbox.catalog["NARASI-TEMATIK-04"].items.length,4);});
test("free-text validation accepts voluntary skips and rejects invalid or oversized answers",()=>{const api=sandbox.window.InstrumentScoring,id="SCT-EKSPLORASI-08",valid=["Refleksi",...Array(7).fill("")];assert.equal(api.validateAnswers(id,valid).ok,true);assert.equal(api.validateAnswers(id,Array(8).fill("x".repeat(2001))).ok,false);assert.equal(api.validateAnswers(id,[1,2,3,4,5,6,7,8]).ok,false);const scored=api.scoreInstrument(id,valid).score;assert.equal(scored.numericScoreAvailable,false);assert.equal(scored.skippedCount,7);});
test("Sesi 25 is registered in the app queue as 92 free-text items",()=>{const start=app.indexOf("const SESSION_CONFIG = {"),end=app.indexOf("\n};",start),box={};vm.runInNewContext(app.slice(start,end+3)+"\nglobalThis.config=SESSION_CONFIG;globalThis.keys=Object.keys(SESSION_CONFIG);",box);assert.equal(box.keys.length,25);assert.deepEqual(Array.from(box.config.sesi25.instruments),["ACE-IQ-ID-29","MACE-52-WORKING-ID","CECAQ-ID-WORKING","TAT-ADMIN-20","SSCT-SACKS-60-ID","SCT-EKSPLORASI-08","NARASI-TEMATIK-04"]);const qs=app.indexOf("function buildQuestionQueue(sessionKey) {"),qe=app.indexOf("\nfunction renderCurrentQuestion()",qs),q={SESSION_CONFIG:box.config,SESSION_KEYS:Array.from(box.keys),INSTRUMENTS:sandbox.catalog,state:{meta:{activeSessionKey:"sesi25"},queueSessionKey:"",selectedIds:[],timingByInstrument:{},answers:{},bullyingContextAnswers:[],queue:[],currentIndex:0}};vm.runInNewContext(app.slice(qs,qe),q);q.buildQuestionQueue("sesi25");assert.equal(q.state.queue.length,221);assert.equal(q.state.queue.filter(x=>x.kind==="standard").length,97);assert.equal(q.state.queue.filter(x=>x.kind==="age-chronology").length,52);assert.equal(q.state.queue.filter(x=>x.kind==="free-text").length,72);assert.equal(q.state.queue.some(x=>x.instrumentId==="TAT-ADMIN-20"),false);assert.equal(q.state.answers["TAT-ADMIN-20"].length,20);});
test("Worker requires an explicit MACE chronology response before final submission",()=>{const start=worker.indexOf("function validateSessionSubmission("),end=worker.indexOf("\nasync function readClientGeminiConsent",start),box={};vm.runInNewContext(worker.slice(start,end)+"\nglobalThis.validate=validateSessionSubmission;",box);const answers={"ACE-IQ-ID-29":Array(29).fill(0),"MACE-52-WORKING-ID":Array.from({length:52},()=>[0]),"CECAQ-ID-WORKING":Array(68).fill(1),"TAT-ADMIN-20":Array(20).fill(""),"SSCT-SACKS-60-ID":Array(60).fill(""),"SCT-EKSPLORASI-08":Array(8).fill(""),"NARASI-TEMATIK-04":Array(4).fill("cerita singkat")};const initial=box.validate("sesi25",{sessionKey:"sesi25",answers},true);assert.equal(initial.ok,true,initial.message);const blankMace=Object.assign({},answers,{"MACE-52-WORKING-ID":Array.from({length:52},(_,i)=>i===0?[]:[0])});assert.equal(box.validate("sesi25",{sessionKey:"sesi25",answers:blankMace},true).ok,false);assert.equal(box.validate("sesi25",{sessionKey:"sesi25",answers:Object.assign({},answers,{"SCT-EKSPLORASI-08":Array(7).fill("")})},true).ok,false);assert.equal(box.validate("sesi25",{sessionKey:"sesi25",answers:Object.assign({},answers,{"SCT-EKSPLORASI-08":Array(8).fill("x".repeat(2001))})},true).ok,false);assert.equal(box.validate("sesi24",{sessionKey:"sesi25",answers},true).ok,false);
 const invalidAge=Object.assign({},answers,{"MACE-52-WORKING-ID":Array.from({length:52},(_,i)=>i===0?[19]:[0])});assert.equal(box.validate("sesi25",{sessionKey:"sesi25",answers:invalidAge},true).ok,false);});
test("Worker scoring stores qualitative metadata without numeric totals",()=>{const start=worker.indexOf("function calculateServerClinicalScores("),end=worker.indexOf("\nfunction mergeDeterministicClinicalDraftWithCounselorEdits",start),box={};vm.runInNewContext(worker.slice(start,end)+"\nglobalThis.calculate=calculateServerClinicalScores;",box);const r=box.calculate("sesi25",{"SCT-EKSPLORASI-08":["Refleksi",...Array(7).fill("")],"NARASI-TEMATIK-04":Array(4).fill("Cerita")});assert.equal(r["SCT-EKSPLORASI-08"].answeredCount,1);assert.equal(r["SCT-EKSPLORASI-08"].skippedCount,7);assert.equal(r["SCT-EKSPLORASI-08"].numericScoreAvailable,false);assert.equal(r["SCT-EKSPLORASI-08"].total,undefined);
 const full=box.calculate("sesi25",{"ACE-IQ-ID-29":Array(29).fill(0),"MACE-52-WORKING-ID":Array.from({length:52},(_,i)=>i===0?[7,8]:[])});assert.equal(full["ACE-IQ-ID-29"].numericScoreAvailable,false);assert.equal(full["MACE-52-WORKING-ID"].markedItemCount,1);assert.equal(full["MACE-52-WORKING-ID"].numericScoreAvailable,false);});
test("Sesi 25 is in worker access, draft queue and PWA shell",()=>{assert.match(worker,/QUESTIONNAIRE_SESSION_KEYS[\s\S]*?"sesi25"/);assert.match(hub,/Array\.from\(\{ length: 25 \}/);assert.match(html,/session25-trauma-instruments\.js\?v=20261215-sesi25-explicit-skip-v2/);assert.match(sw,/session25-trauma-instruments\.js\?v=20261215-sesi25-explicit-skip-v2/);assert.match(html,/session25-narrative-exploration\.js\?v=20261214-sesi25-v2/);assert.match(sw,/asesmen-klinis-shell-v81-hasil-terpadu-v1-/);});

test("Sesi 25 draft recovery preserves defaults and sanitizes partial or malformed instrument arrays",()=>{
 const start=app.indexOf("function restoreSession25DraftAnswers("),end=app.indexOf("\nfunction resolveQuestionQueueResumeIndex",start);
 assert.ok(start>=0&&end>start,"Sesi 25 draft recovery normalizer must exist");
 const box={INSTRUMENTS:sandbox.catalog,state:{answers:{
  "ACE-IQ-ID-29":Array(29).fill(null),
  "MACE-52-WORKING-ID":Array.from({length:52},()=>[0]),
  "SCT-EKSPLORASI-08":Array(8).fill(null),
  "NARASI-TEMATIK-04":Array(4).fill(null)
 }}};
 vm.runInNewContext(app.slice(start,end)+"\nrestoreSession25DraftAnswers(saved);",Object.assign(box,{saved:{
  "ACE-IQ-ID-29":[4,99,...Array(27).fill(-1)],
  "MACE-52-WORKING-ID":[[8,3,3,19],[-1,8],[0,7],...Array(49).fill([])],
  "SCT-EKSPLORASI-08":["valid",42,...Array(6).fill("")]
 }}));
 assert.equal(box.state.answers["ACE-IQ-ID-29"][0],4);
 assert.equal(box.state.answers["ACE-IQ-ID-29"][1],null);
 assert.equal(box.state.answers["ACE-IQ-ID-29"][2],-1);
 assert.deepEqual(Array.from(box.state.answers["MACE-52-WORKING-ID"][0]),[3,8]);
 assert.deepEqual(Array.from(box.state.answers["MACE-52-WORKING-ID"][1]),[-1]);
 assert.deepEqual(Array.from(box.state.answers["MACE-52-WORKING-ID"][2]),[0]);
 assert.deepEqual(Array.from(box.state.answers["MACE-52-WORKING-ID"][3]),[]);
 assert.equal(box.state.answers["SCT-EKSPLORASI-08"][0],"valid");
 assert.equal(box.state.answers["SCT-EKSPLORASI-08"][1],"");
 assert.equal(box.state.answers["NARASI-TEMATIK-04"].length,4);
});
test("Sesi 25 recovery normalizer is used only for its own questionnaire session",()=>{
 const start=app.indexOf('if (recoveryContext.sessionKey === "sesi25")');
 const end=app.indexOf("state.bullyingContextAnswers",start);
 const recovery=app.slice(start,end);
 assert.match(recovery,/restoreSession25DraftAnswers\(submission\.answers\)/);
 assert.match(recovery,/state\.answers = submission\.answers[\s\S]*?: state\.answers/);
});

test("MACE-52 distinguishes voluntary nonresponse from an unmarked chronology",()=>{
 const ceca=sandbox.catalog["CECAQ-ID-WORKING"];assert.equal(ceca.items.length,68);const ssct=sandbox.catalog["SSCT-SACKS-60-ID"];assert.equal(ssct.items[8],"9. Waktu saya masih kecil");assert.equal(ssct.items[25],"26. Mengenai kehidupan perkawinan, perasaan saya adalah");assert.equal(ssct.items[42],"43. Saya suka bekerja dengan orang-orang yang");assert.equal(ssct.items[59],"60. Perbuatan paling buruk yang pernah saya lakukan adalah");assert.equal(ceca.itemScales.length,68);assert.equal(sandbox.catalog["TAT-ADMIN-20"].items.length,20);assert.equal(sandbox.catalog["SSCT-SACKS-60-ID"].items.length,60);assert.equal(sandbox.catalog["SSCT-SACKS-60-ID"].areas.length,15);assert.equal(sandbox.clinical.ssctItemCount,60);assert.equal(sandbox.clinical.ssctAreaCount,15);assert.equal(sandbox.catalog["TAT-ADMIN-20"].type,"free-text");
 const mace=sandbox.catalog["MACE-52-WORKING-ID"];
 assert.equal(mace.scale[0].value,-1);
 assert.equal(mace.scale[0].label,"Tidak ingin menjawab");
 assert.equal(mace.scale[1].value,0);
 assert.equal(mace.scale[1].label,"Tidak pernah / tidak ada usia yang sesuai");
 assert.equal(mace.scale.length,20);
 assert.equal(sandbox.trauma.maceTranslationVerifiedAgainstS2,false);
});
test("Worker accepts explicit MACE nonresponse only as a standalone sentinel",()=>{
 const start=worker.indexOf("function validateSessionSubmission("),end=worker.indexOf("\nasync function readClientGeminiConsent",start),box={};
 vm.runInNewContext(worker.slice(start,end)+"\nglobalThis.validate=validateSessionSubmission;",box);
 const answers={"ACE-IQ-ID-29":Array(29).fill(0),"MACE-52-WORKING-ID":Array.from({length:52},()=>[0]),"CECAQ-ID-WORKING":Array(68).fill(1),"TAT-ADMIN-20":Array(20).fill(""),"SSCT-SACKS-60-ID":Array(60).fill(""),"SCT-EKSPLORASI-08":Array(8).fill(""),"NARASI-TEMATIK-04":Array(4).fill("")};
 answers["MACE-52-WORKING-ID"][0]=[-1];
 assert.equal(box.validate("sesi25",{sessionKey:"sesi25",answers},true).ok,true);
 answers["MACE-52-WORKING-ID"][0]=[-1,4];
 assert.equal(box.validate("sesi25",{sessionKey:"sesi25",answers},true).ok,false);
 answers["MACE-52-WORKING-ID"][0]=[];
 assert.equal(box.validate("sesi25",{sessionKey:"sesi25",answers},true).ok,false);
 answers["MACE-52-WORKING-ID"][0]=[0];
 assert.equal(box.validate("sesi25",{sessionKey:"sesi25",answers},true).ok,true);
});
test("Integrated report renders ACE-IQ response labels and MACE chronology without conflating blanks",()=>{
 const start=reportPdf.indexOf("function session25TraumaDetailSections(record)"),end=reportPdf.indexOf("\n  function newAssessmentRows",start);
 assert.ok(start>=0&&end>start);
 const esc=value=>String(value==null?"":value).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
 const box={INSTRUMENTS:{
  "ACE-IQ-ID-29":{title:"ACE-IQ",items:["Butir ACE 1","Butir ACE 2","Butir ACE 3"],itemScales:[[{value:0,label:"Tidak pernah"}],[{value:-1,label:"Tidak ingin menjawab"}],[{value:1,label:"Ya"}]],scale:[]},
  "MACE-52-WORKING-ID":{title:"MACE-52",items:["Butir MACE 1","Butir MACE 2","Butir MACE 3"]}
 },esc,panel:(title,body)=>'<section><h2>'+esc(title)+'</h2>'+body+'</section>'};
 vm.runInNewContext(reportPdf.slice(start,end)+"\nglobalThis.html=session25TraumaDetailSections(record);",Object.assign(box,{record:{questionnaires:{sesi25:{completed:true,answers:{
  "ACE-IQ-ID-29":[0,-1,1],
  "MACE-52-WORKING-ID":[[3,7],[-1],[0]]
 }}}}}));
 assert.match(box.html,/Tidak pernah/);
 assert.match(box.html,/Tidak ingin menjawab/);
 assert.match(box.html,/Tidak pernah \/ tidak ada usia yang sesuai/);
 assert.match(box.html,/Usia 3, 7/);
 assert.match(box.html,/Tidak pernah \/ tidak ada usia yang sesuai/);
 assert.match(box.html,/Tidak pernah \/ tidak ada usia yang sesuai/);
 assert.match(box.html,/merupakan tambahan aplikasi/);
 assert.match(reportPdf,/Rincian Jawaban ACE-IQ, CECA.Q, dan MACE-52/);
});
test("Legacy score summary still accepts MACE explicit nonresponse markers",()=>{
 assert.match(reportPdf,/x\.length>0&&x\.every/);
});
test("Sesi 25 PDF report prints saved SCT and narrative prompts and client answers safely",()=>{
 const start=reportPdf.indexOf("function session25NarrativeSections(record)"),end=reportPdf.indexOf("\n  function newAssessmentRows",start);
 assert.ok(start>=0&&end>start,"Sesi 25 narrative report mapper must exist");
 const box={INSTRUMENTS:{
  "SSCT-SACKS-60-ID":{type:"free-text",title:"SSCT 60 butir",items:Array(60).fill("Butir SSCT"),score:()=>({display:"SSCT: 1 dari 60"})},
  "SCT-EKSPLORASI-08":{type:"free-text",title:"SCT eksploratif",items:["Prompt masa kecil","Prompt relasi"],score:()=>({display:"Jawaban naratif: 1 dari 2"})},
  "NARASI-TEMATIK-04":{type:"free-text",title:"Narasi tematik",items:["Skenario dukungan"],score:()=>({display:"Jawaban naratif: 1 dari 1"})}
 },esc:value=>String(value==null?"":value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':'&quot;',"'" :"&#39;"}[ch])),para:(value,empty)=>'<p>'+String(value||empty).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\"/g,'&quot;').replace(/'/g,'&#39;')+'</p>',panel:(title,body)=>'<section><h2>'+title+'</h2>'+body+'</section>'};
 vm.runInNewContext(reportPdf.slice(start,end)+"\nglobalThis.html=session25NarrativeSections(record);",Object.assign(box,{record:{questionnaires:{sesi25:{completed:true,answers:{
  "SSCT-SACKS-60-ID":Array.from({length:60},(_,i)=>i===0?"Jawaban SSCT <script>alert(1)</script>":""),
  "SCT-EKSPLORASI-08":["Jawaban klien <script>alert(1)</script>",""],
  "NARASI-TEMATIK-04":["Saya membutuhkan dukungan."]
 }}}}}));
 assert.match(box.html,/Butir SSCT/);
 assert.match(box.html,/Jawaban SSCT &lt;script&gt;alert\(1\)&lt;\/script&gt;/);
 assert.match(box.html,/Prompt masa kecil/);
 assert.match(box.html,/Jawaban klien &lt;script&gt;alert\(1\)&lt;\/script&gt;/);
 assert.match(box.html,/Dilewati \/ tidak ada jawaban/);
 assert.match(box.html,/Saya membutuhkan dukungan/);
 assert.match(box.html,/rating 0\/1\/2\/X wajib ditetapkan pemeriksa/);
});
test("Sesi 25 PDF narrative section is omitted for incomplete or unsubmitted drafts",()=>{
 const start=reportPdf.indexOf("function session25NarrativeSections(record)"),end=reportPdf.indexOf("\n  function newAssessmentRows",start);
 const box={INSTRUMENTS:{},esc:String,para:String,panel:(title,body)=>body};
 vm.runInNewContext(reportPdf.slice(start,end)+"\nglobalThis.empty=session25NarrativeSections({questionnaires:{sesi25:{completed:false,answers:{}}}});",box);
 assert.equal(box.empty,"");
});

test("integrated PDF includes saved free-text results from Sesi 25",()=>{
 const start=reportPdf.indexOf("function legacyInstrumentRows(record)"),end=reportPdf.indexOf("\n  function newAssessmentRows",start);
 assert.ok(start>=0&&end>start,"PDF legacy instrument mapper must exist");
 const box={SESSION_CONFIG:{sesi25:{instruments:["SCT-EKSPLORASI-08"]}},INSTRUMENTS:{"SCT-EKSPLORASI-08":{type:"free-text",items:Array(8).fill("item"),maxLength:2000,shortName:"SCT eksploratif",score:answers=>({display:"Jawaban naratif: 2 dari 8 butir diisi; 6 dilewati",level:"Analisis kualitatif"})}},esc:value=>String(value),fmtDate:()=> "14 Desember 2026"};
 vm.runInNewContext(reportPdf.slice(start,end)+"\nglobalThis.rows=legacyInstrumentRows({questionnaires:{sesi25:{completed:true,answers:{\"SCT-EKSPLORASI-08\":[\"jawaban 1\",\"jawaban 2\",\"\",\"\",\"\",\"\",\"\",\"\"]},savedAt:\"2026-12-14\"}}});",box);
 assert.equal(box.rows.length,1);
 assert.match(box.rows[0][2],/2 dari 8/);
 assert.match(box.rows[0][1],/SESI25/);
});

test("SSCT maps all 60 stems to exactly one of 15 four-item attitude areas",()=>{
 const instrument=sandbox.catalog["SSCT-SACKS-60-ID"];
 assert.equal(instrument.items.length,60);
 assert.equal(instrument.areas.length,15);
 assert.ok(instrument.areas.every(area=>Array.isArray(area.items)&&area.items.length===4));
 const mapped=instrument.areas.flatMap(area=>area.items).slice().sort((a,b)=>a-b);
 assert.deepEqual(Array.from(mapped),Array.from({length:60},(_,i)=>i+1));
});
test("CECA.Q browser and Worker summaries stay aligned for subscales and abuse review flags",()=>{
 const answers=Array(68).fill(3);
 answers[0]=1;answers[1]=1;
 answers[38]=1;answers[41]=1;
 answers[49]=1;answers[57]=1;
 const client=sandbox.catalog["CECAQ-ID-WORKING"].score(answers);
 const start=worker.indexOf("function calculateServerClinicalScores(");
 const end=worker.indexOf("\nfunction mergeDeterministicClinicalDraftWithCounselorEdits",start);
 assert.ok(start>=0&&end>start);
 const box={};
 vm.runInNewContext(worker.slice(start,end)+"\nglobalThis.calculate=calculateServerClinicalScores;",box);
 const server=box.calculate("sesi25",{"CECAQ-ID-WORKING":answers})["CECAQ-ID-WORKING"];
 assert.deepEqual(JSON.parse(JSON.stringify(client.subscales)),JSON.parse(JSON.stringify(server.subscales)));
 assert.equal(client.subscales.figurIbu.antipathy,24);
 assert.equal(client.subscales.figurIbu.neglect,24);
 assert.equal(server.screeningFlags.physicalAbuseReview,true);
 assert.equal(server.screeningFlags.sexualExperienceReview,true);
 assert.equal(server.severityIndicators.physicalMother,1);
 assert.equal(server.severityIndicators.sexualFirst,1);
});
test("TAT administration catalog preserves all 20 coded slots and the special blank-card instruction",()=>{
 const tat=sandbox.catalog["TAT-ADMIN-20"];
 assert.equal(tat.items.length,20);
 assert.equal(sandbox.clinical.tatCardSlots,20);
 assert.equal(sandbox.clinical.tatCards.length,20);
 assert.equal(sandbox.clinical.tatImageCardsIncluded,false);
 assert.ok(sandbox.clinical.tatCards.every(card=>String(card.code).trim()&&String(card.description).trim()));
 assert.match(tat.items[15],/instruksi khusus kartu kosong/i);
});

test("TAT is examiner-only and excluded from client self-completion queue",()=>{const tat=sandbox.catalog["TAT-ADMIN-20"];assert.equal(tat.administrationMode,"examiner-only");const configBox={};const configStart=app.indexOf("const SESSION_CONFIG = {"),configEnd=app.indexOf("\n};",configStart);vm.runInNewContext(app.slice(configStart,configEnd+3)+"\nglobalThis.config=SESSION_CONFIG;globalThis.keys=Object.keys(SESSION_CONFIG);",configBox);const box={SESSION_CONFIG:configBox.config,SESSION_KEYS:configBox.keys,INSTRUMENTS:sandbox.catalog,state:{meta:{activeSessionKey:"sesi25"},timingByInstrument:{},answers:{},bullyingContextAnswers:[]}};const start=app.indexOf("function buildQuestionQueue(sessionKey) {"),end=app.indexOf("\nfunction renderCurrentQuestion()",start);vm.runInNewContext(app.slice(start,end)+"\nglobalThis.build=buildQuestionQueue;",box);box.build("sesi25");assert.equal(box.state.queue.some(x=>x.instrumentId==="TAT-ADMIN-20"),false);assert.equal(box.state.answers["TAT-ADMIN-20"].length,20);});

test("CECA.Q 68-item mapping, response scales, reverse-keyed subscales, and screening remain descriptive",()=>{
 const c=sandbox.catalog["CECAQ-ID-WORKING"],api=sandbox.window.InstrumentScoring;
 assert.equal(c.items.length,68);assert.equal(c.itemScales.length,68);
 assert.equal(c.items[0].startsWith("1A."),true);assert.equal(c.items[15].startsWith("Figur ibu:"),true);assert.equal(c.items[31].startsWith("Figur ayah:"),true);
 assert.equal(c.itemScales[0].some(x=>x.value===1),true);assert.equal(c.itemScales[6].some(x=>x.value===-2),true);
 const answers=c.itemScales.map(scale=>scale[0].value);
 assert.equal(api.validateAnswers("CECAQ-ID-WORKING",answers).ok,true);
 const invalid=answers.slice();invalid[0]=99;assert.equal(api.validateAnswers("CECAQ-ID-WORKING",invalid).ok,false);
 answers[0]=1;answers[1]=1;
 [11,7,8,13,14,16,20].forEach(i=>{if(i<answers.length)answers[i]=5;});
 answers[11]=5;answers[38]=1;answers[41]=1;answers[49]=1;answers[57]=1;
 const score=c.score(answers);
 assert.equal(score.numericScoreAvailable,false);assert.equal(score.subscales.figurIbu.antipathy,8);assert.equal(score.subscales.figurIbu.neglect,8);
 assert.equal(score.screeningFlags.kekerasanFisik,"Perlu ditelaah");assert.equal(score.screeningFlags.pengalamanSeksual,"Perlu ditelaah");
 assert.equal(score.thresholdReview.antipatiIbu,false);
});
test("CECA.Q, ACE-IQ, and MACE-52 retain all item responses in the PDF mapper",()=>{
 const start=reportPdf.indexOf("function session25TraumaDetailSections(record)"),end=reportPdf.indexOf("\n  function newAssessmentRows",start);
 const box={INSTRUMENTS:{
  "ACE-IQ-ID-29":{title:"ACE-IQ",items:["ACE item"],itemScales:[[{value:1,label:"Ya"}]],scale:[]},
  "CECAQ-ID-WORKING":{title:"CECA.Q",items:["CECA item 1","CECA item 2"],itemScales:[[{value:1,label:"Ya"}],[{value:-1,label:"Tidak ingin menjawab"}]],scale:[]},
  "MACE-52-WORKING-ID":{title:"MACE-52",items:["MACE item"]}
 },esc:value=>String(value==null?"":value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch])),panel:(title,body)=>"<section>"+title+body+"</section>"};
 vm.runInNewContext(reportPdf.slice(start,end)+"\nglobalThis.html=session25TraumaDetailSections(record);",Object.assign(box,{record:{questionnaires:{sesi25:{completed:true,answers:{"ACE-IQ-ID-29":[1],"CECAQ-ID-WORKING":[1,-1],"MACE-52-WORKING-ID":[[4]]}}}}}));
 assert.match(box.html,/CECA item 1/);assert.match(box.html,/CECA item 2/);assert.match(box.html,/Tidak ingin menjawab/);assert.match(box.html,/MACE item/);assert.match(box.html,/ACE item/);
});

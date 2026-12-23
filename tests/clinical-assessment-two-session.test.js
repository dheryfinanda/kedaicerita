const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const schemaSource = fs.readFileSync("clinical-assessment-schema.js","utf8");
const scoringSource = fs.readFileSync("clinical-assessment-scoring.js","utf8");
const worker = fs.readFileSync("worker.js","utf8");
const client = fs.readFileSync("clinical-assessment-client.js","utf8");
const app = fs.readFileSync("app.js","utf8");
const indexHtml = fs.readFileSync("index.html","utf8");
const hub = fs.readFileSync("lgbtq-hiv-awareness-hub.js","utf8");
const clientHtml = fs.readFileSync("assessment.html","utf8");
const dashboard = fs.readFileSync("clinical-assessment-dashboard.js","utf8");
const dashboardUi = fs.readFileSync("dashboard-ui.js","utf8");
const recoveryUi = fs.readFileSync("dashboard-recovery.js","utf8");
const sw = fs.readFileSync("sw-v11.js","utf8");

function loadAssessmentLogic() {
  const context = {};
  const schemaCode = schemaSource.replace(/^export\s+/gm,"") +
    "\nglobalThis.QUESTIONNAIRE_SCHEMA = QUESTIONNAIRE_SCHEMA;" +
    "\nglobalThis.getClinicalAssessmentRequiredItemIds = getClinicalAssessmentRequiredItemIds;" +
    "\nglobalThis.getClinicalAssessmentSessionsForAge = getClinicalAssessmentSessionsForAge;";
  vm.runInNewContext(schemaCode,context);
  const scoringCode = scoringSource
    .replace(/^import .*;\s*/gm,"")
    .replace(/\bexport\s+function\s+/g,"function ") +
    "\nglobalThis.scoreClinicalAssessment = scoreClinicalAssessment;";
  vm.runInNewContext(scoringCode,context);
  context.__exposeScoring = "globalThis.scoreSessionsAndDraftFormulation = scoreSessionsAndDraftFormulation;";
  vm.runInNewContext(context.__exposeScoring,context);
  return context;
}

test("age-gated clinical assessment schema returns the documented sessions", () => {
  const logic = loadAssessmentLogic();
  const underageIds = logic.getClinicalAssessmentRequiredItemIds(17);
  const adultIds = logic.getClinicalAssessmentRequiredItemIds(18);
  assert.equal(logic.getClinicalAssessmentSessionsForAge(17).length,0);
  assert.equal(logic.getClinicalAssessmentRequiredItemIds(17).length,0);
  assert.equal(logic.getClinicalAssessmentSessionsForAge(18).length,2);
  assert.equal(underageIds.length,0);
  assert.equal(adultIds.length,67);
  assert.equal(logic.getClinicalAssessmentSessionsForAge(50).length,2);
  assert.equal(logic.getClinicalAssessmentSessionsForAge(51).length,0);
});

test("deterministic scoring applies reverse scoring and critical safety follow-up", () => {
  const logic = loadAssessmentLogic();
  const allIds = logic.getClinicalAssessmentRequiredItemIds(28);
  const answers = Object.fromEntries(allIds.map(id => [id,0]));
  answers.PA_02 = 0; // Reverse item: 0 becomes an effective score of 3.
  answers.PA_04 = 3; // Neutralize the second reverse-scored parenting item.
  answers.PA_06 = 3; // Neutralize the third reverse-scored parenting item.
  answers.SI_02 = 1; // Any non-zero response to a critical item is flagged for follow-up.
  const result = logic.scoreClinicalAssessment(answers,{clientName:"Klien Uji",clientAge:28,safeModeActive:false});
  assert.equal(result.sessions.length,2);
  const parenting = result.sessions[0].domains.find(domain => domain.domainId === "pola_asuh_orangtua");
  assert.equal(parenting.rawSum,3);
  assert.ok(result.alerts.some(alert => alert.domainId === "risiko_keamanan_diri" && alert.severity === "kritis"));
  assert.equal(result.safetyPriority,true);
  assert.equal(logic.getClinicalAssessmentSessionsForAge(18)[0].session_title,"Sesi 1: Masa Kecil (Riwayat Usia 5–18 Tahun)");
});

test("unapproved two-session intake is blocked while historical result review remains", () => {
  assert.match(worker,/pausedQuestionnaireApi/);
  assert.match(worker,/archivedQuestionnaireRead/);
  assert.match(worker,/Alur asesmen klinis dua sesi masih menunggu verifikasi kesiapan operasional dan keselamatan/);
  assert.match(worker,/status:410/);
  assert.match(worker,/handleListClinicalAssessments/);
  assert.match(worker,/handleSaveClinicalAssessmentReview/);
  assert.match(worker,/Jurnaling Klien tetap tersedia/);
});

test("persisted clinical assessment invitations revalidate session allowlist and token hash", async () => {
  const start = worker.indexOf("async function readClinicalAssessmentInvitation(");
  assert.ok(start >= 0, "invitation reader exists");
  const next = worker.indexOf("\nasync function ", start + 1);
  assert.ok(next > start, "invitation reader boundary exists");
  const fn = worker.slice(start, next);
  async function read(record) {
    const context = {
      validClientId: value => /^[A-Za-z0-9_-]{1,100}$/.test(value),
      sha256Hex: async value => "test-hash-" + value,
      clinicalAssessmentInvitationKey: hash => "invitation:" + hash
    };
    vm.runInNewContext(fn + "\nglobalThis.readInvitation = readClinicalAssessmentInvitation;", context);
    const env = { ASESMEN_KV: { get: async key => key === "invitation:test-hash-" + "c".repeat(40) ? JSON.stringify(record) : null } };
    return context.readInvitation("c".repeat(40), "CLIENT_001", env);
  }

  const base = {
    clientId:"CLIENT_001", assessmentId:"ASSESSMENT_01",
    accessTokenHash:"a".repeat(64), expiresAt:Date.now()+60000
  };
  for (const sessionKey of ["both","sesi1","sesi2"]) {
    const accepted = await read({...base,sessionKey});
    assert.ok(accepted, "supported session should be accepted: " + sessionKey);
    assert.equal(accepted.sessionKey,sessionKey);
  }
  const legacy = await read({...base});
  assert.ok(legacy, "legacy invitation without a session key should retain the both-session default");
  assert.equal(legacy.sessionKey,"both");

  for (const sessionKey of ["sesi3","sesi4","sesi5","sesi6","sesi7","sesi8","sesi9","sesi10","sesi11","unknown",0,false,[]]) {
    assert.equal(await read({...base,sessionKey}),null,"unsupported persisted session must fail closed: " + String(sessionKey));
  }
  assert.equal(await read({...base,accessTokenHash:"not-a-hash"}),null);
});

test("two-session client entry page is replaced by a non-interactive pause notice", () => {
  assert.match(clientHtml,/PENGISIAN DINONAKTIFKAN/);
  assert.match(clientHtml,/dijeda sampai persetujuan/);
  assert.doesNotMatch(clientHtml,/clinical-assessment-client\.js/);
  assert.doesNotMatch(clientHtml,/id="participant-name"|id="privacy-consent"|id="consent-signature-pad"/);
  assert.match(worker,/clinical-assessment-client\.js/);
  assert.match(worker,/status:410/);
  assert.match(sw,/asesmen-klinis-shell-v81-hasil-terpadu-v1-/);
  assert.doesNotMatch(sw,/clinical-assessment-client\.js/);
});

test("legacy clinical assessment links stay fail-closed while Sesi 1–4 respondent links are routed", () => {
  assert.match(app,/function showQuestionnairesDisabled\(\)/);
  assert.match(app,/SESSION_KEYS\.indexOf\(signedLink\.sessionKey\) !== -1/);
  assert.match(app,/showView\("portal"\)/);
  assert.match(app,/launchParams\.has\("module"\) \|\| launchParams\.has\("session"\)/);
  assert.match(indexHtml,/id="questionnaires-disabled-notice"/);
  assert.match(indexHtml,/retired-questionnaire-controls/);
});

test("counselor dashboard pauses new link issuance and retains historical result review", () => {
  assert.doesNotMatch(dashboard,/\/api\/clinical-assessment\/link/);
  assert.doesNotMatch(dashboard,/Buat & Salin Tautan Sesi/);
  assert.match(dashboard,/STATUS PENGISIAN/);
  assert.match(dashboard,/Arsip hasil lama tetap dapat ditinjau/);
  assert.match(dashboard,/clinical-assessment\/results/);
  assert.match(dashboard,/clinical-assessment\/review/);
  assert.match(dashboard,/Simpan & Tandai Ditinjau/);
  assert.match(indexHtml,/clinical-assessment-dashboard\.js/);
  assert.match(sw,/\/assessment\.html/);
});

test("each independent session link resolves only its own questionnaire items", () => {
  const logic = loadAssessmentLogic();
  const s1 = logic.getClinicalAssessmentSessionsForAge(28,"sesi1");
  const s2 = logic.getClinicalAssessmentSessionsForAge(28,"sesi2");
  const ids1 = logic.getClinicalAssessmentRequiredItemIds(28,"sesi1");
  const ids2 = logic.getClinicalAssessmentRequiredItemIds(28,"sesi2");
  assert.equal(s1.length,1);
  assert.equal(s2.length,1);
  assert.equal(s1[0].session_key,"sesi1");
  assert.equal(s2[0].session_key,"sesi2");
  assert.ok(ids1.length > 0);
  assert.ok(ids2.length > 0);
  assert.equal(new Set([...ids1,...ids2]).size,ids1.length+ids2.length);
  assert.equal(logic.getClinicalAssessmentRequiredItemIds(28,"invalid").length,0);
});

test("independent scoring returns only the requested session and its own domains", () => {
  const logic = loadAssessmentLogic();
  const answers = Object.fromEntries(logic.getClinicalAssessmentRequiredItemIds(28).map(id => [id,1]));
  const first = logic.scoreClinicalAssessment(answers,{clientName:"Klien Uji",clientAge:28,sessionKey:"sesi1"});
  const second = logic.scoreClinicalAssessment(answers,{clientName:"Klien Uji",clientAge:28,sessionKey:"sesi2"});
  assert.equal(first.sessions.length,1);
  assert.equal(second.sessions.length,1);
  assert.equal(first.sessions[0].sessionKey,"sesi1");
  assert.equal(second.sessions[0].sessionKey,"sesi2");
  assert.notEqual(first.sessions[0].sessionId,second.sessions[0].sessionId);
});

test("dashboard does not issue two-session links while dormant scoring schema is retained for future review", () => {
  assert.doesNotMatch(dashboard,/issueLink\(/);
  assert.doesNotMatch(dashboard,/btn-issue-clinical-assessment/);
  assert.match(dashboard,/clinical-assessment-results/);
  assert.match(client,/getClinicalAssessmentSessionsForAge\(age,state\.sessionKey\)/);
  assert.match(worker,/getClinicalAssessmentRequiredItemIds\(clientAge,sessionKey\)/);
  assert.match(worker,/pausedQuestionnaireApi/);
  assert.match(clientHtml,/PENGISIAN DINONAKTIFKAN/);
});

test("final question submits the completed session through the form explicitly",()=>{
  assert.match(client,/next\.type = "button"/);
  assert.match(client,/if \(current === total\) \{/);
  assert.match(client,/form\.requestSubmit\(\)/);
  assert.match(client,/form\.dispatchEvent\(new Event\("submit", \{ bubbles:true, cancelable:true \}\)\)/);
  assert.match(client,/const missing=itemIds\.filter\(id=>!Number\.isInteger\(state\.answers\[id\]\)\)/);
  assert.match(client,/currentPayload\(true\)/);
  assert.match(worker,/getClinicalAssessmentRequiredItemIds\(clientAge,sessionKey\)/);
});
test("session 2 full answer payload is isolated to adult-session items",()=>{
  const logic=loadAssessmentLogic();
  const ids=logic.getClinicalAssessmentRequiredItemIds(28,"sesi2");
  const answers=Object.fromEntries(ids.map(id=>[id,2]));
  assert.ok(ids.length>0);
  assert.equal(Object.keys(answers).length,ids.length);
  assert.ok(ids.every(id=>/^(TR_|ST_|KC_|KP_|HR_|PK_|SH_|SI_|BP_|PTSD_|PSY_|ASPD_)/.test(id)));
  assert.equal(logic.getClinicalAssessmentRequiredItemIds(28,"sesi1").some(id=>ids.includes(id)),false);
});


test("Sesi 2 reconciles a stale identity lock only when journal and completed Sesi 1 agree",()=>{
  const normalizer=worker.match(/function normalizeClientIdentityName\(value\) \{[\s\S]*?\n\}/);
  const corroborator=worker.match(/function getCorroboratedClinicalAssessmentIdentityName\(journalName, session1Name\) \{[\s\S]*?\n\}/);
  assert.ok(normalizer,"worker exposes the identity normalizer");
  assert.ok(corroborator,"worker exposes the two-source identity corroborator");
  const context={};
  vm.runInNewContext(normalizer[0]+"\n"+corroborator[0]+"\nglobalThis.normalizeClientIdentityName=normalizeClientIdentityName;globalThis.getCorroboratedClinicalAssessmentIdentityName=getCorroboratedClinicalAssessmentIdentityName;",context);
  assert.equal(context.normalizeClientIdentityName("Dheryy\u200B  Ifnanda"),"dheryy ifnanda");
  assert.equal(context.normalizeClientIdentityName("DHERYY\u00A0IFNANDA"),"dheryy ifnanda");
  assert.equal(context.getCorroboratedClinicalAssessmentIdentityName("Dheryy Ifnanda","DHERYY  IFNANDA"),"Dheryy Ifnanda");
  assert.equal(context.getCorroboratedClinicalAssessmentIdentityName("Dheryy Ifnanda","Nama Lain"),"");
  assert.match(worker,/journal30:" \+ clientId/);
  assert.match(worker,/candidate\.status !== "completed" \|\| candidate\.sessionKey !== "sesi1"/);
  assert.match(worker,/sessionKey === "sesi2"/);
  assert.match(worker,/reconcile_client_identity_from_journal_and_sesi1/);
  assert.match(worker,/identityName,identityLocked/);
  assert.match(client,/lockedIdentityName=String\(data\.identityName\|\|""\)/);
  assert.match(client,/participant-name"\)\.readOnly=Boolean/);
  assert.match(client,/consentMatchesIdentity/);
});


test("custom non-zero scale applies correct reverse scoring and normalized minimum/maximum percentages", () => {
  const logic = loadAssessmentLogic();
  const schema = {
    scale:{min:1,max:5},
    sessions:[{
      session_id:"sesi_1_custom",session_key:"sesi1",age_range:{min:18,max:50},
      domains:[{domain_id:"pola_asuh_orangtua",label:"Domain reverse",items:[
        {id:"reverse",text:"Butir reverse",reverse:true},
        {id:"plain",text:"Butir langsung"}
      ]}]
    }]
  };
  const minimum = logic.scoreSessionsAndDraftFormulation(schema,{reverse:5,plain:1},{clientAge:30});
  const minDomain = minimum.sessions[0].domains[0];
  assert.equal(minDomain.scoreEligible,true);
  assert.equal(minDomain.rawSum,2);
  assert.equal(minDomain.percentage,0);
  assert.equal(minDomain.level,"Rendah");

  const maximum = logic.scoreSessionsAndDraftFormulation(schema,{reverse:1,plain:5},{clientAge:30});
  const maxDomain = maximum.sessions[0].domains[0];
  assert.equal(maxDomain.rawSum,10);
  assert.equal(maxDomain.percentage,100);
  assert.equal(maxDomain.level,"Tinggi");
});

test("incomplete and out-of-range domain answers are not scored or interpreted", () => {
  const logic = loadAssessmentLogic();
  const schema = {
    scale:{min:1,max:5},
    sessions:[{
      session_id:"sesi_1_custom",session_key:"sesi1",age_range:{min:18,max:50},
      domains:[{domain_id:"pola_asuh_orangtua",label:"Domain contoh",items:[
        {id:"one",text:"Satu"},{id:"two",text:"Dua"}
      ]}]
    }]
  };
  const incomplete = logic.scoreSessionsAndDraftFormulation(schema,{one:5},{clientAge:30});
  const partial = incomplete.sessions[0].domains[0];
  assert.equal(partial.scoreEligible,false);
  assert.equal(partial.rawSum,null);
  assert.equal(partial.percentage,null);
  assert.equal(partial.level,"Belum lengkap");
  assert.equal(partial.missingCount,1);
  assert.equal(incomplete.sessions[0].percentage,null);
  assert.match(incomplete.draftFormulation.summaryNarrative,/belum dapat diinterpretasikan/);

  const invalid = logic.scoreSessionsAndDraftFormulation(schema,{one:6,two:2},{clientAge:30});
  const invalidDomain = invalid.sessions[0].domains[0];
  assert.equal(invalidDomain.scoreEligible,false);
  assert.equal(invalidDomain.percentage,null);
  assert.equal(invalidDomain.invalidCount,1);
  assert.deepEqual(Array.from(invalidDomain.invalidItemIds),["one"]);
});

test("a positive critical safety response still raises a direct follow-up while its domain is incomplete", () => {
  const logic = loadAssessmentLogic();
  const schema = {
    scale:{min:0,max:3},
    sessions:[{
      session_id:"sesi_2_custom",session_key:"sesi2",age_range:{min:18,max:50},
      domains:[{domain_id:"risiko_keamanan_diri",label:"Keselamatan",items:[
        {id:"SI_02",text:"Butir keselamatan",critical:true},
        {id:"SI_03",text:"Butir keselamatan kedua",critical:true}
      ]}]
    }]
  };
  const result = logic.scoreSessionsAndDraftFormulation(schema,{SI_02:1},{clientAge:30});
  const domain = result.sessions[0].domains[0];
  assert.equal(domain.scoreEligible,false);
  assert.equal(domain.percentage,null);
  assert.equal(result.safetyPriority,true);
  assert.ok(result.alerts.some(alert=>alert.domainId==="risiko_keamanan_diri"&&alert.severity==="kritis"));
});

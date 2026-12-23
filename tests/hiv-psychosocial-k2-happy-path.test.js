const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function createHarness() {
  const source = fs.readFileSync("hiv-psychosocial-worker.js", "utf8").replace(/^export\s+/gm, "");
  const context = {};
  vm.runInNewContext(source + "\nglobalThis.createHivPsychosocialApi = createHivPsychosocialApi;", context);

  const code = "B".repeat(48);
  const accessToken = "C".repeat(48);
  const firstDevice = "a".repeat(64);
  const secondDevice = "b".repeat(64);
  const tokenQueue = ["A".repeat(48), code, accessToken];
  const storage = new Map();
  const locks = new Map();
  const notificationEvents = [];
  const digest = async value => {
    if (value === code) return "1".repeat(64);
    if (value === accessToken) return "2".repeat(64);
    if (value === firstDevice) return "3".repeat(64);
    if (value === secondDevice) return "4".repeat(64);
    return "5".repeat(64);
  };

  const api = context.createHivPsychosocialApi({
    jsonResponse: (body, status = 200) => new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" }
    }),
    readJson: async request => {
      try { return { body: await request.json() }; }
      catch (_) { return { error: "JSON tidak valid." }; }
    },
    validClientId: value => /^CLI-[A-Za-z0-9_-]{1,100}$/.test(value),
    sha256Hex: digest,
    authenticateCounselor: async request =>
      request.headers.get("Authorization") === "Bearer counselor-test"
        ? { user: "counselor-test" }
        : null,
    clinicalAssessmentOpaqueToken: () => tokenQueue.shift() || "Z".repeat(48),
    callClientAccessLock: async (name, env, action) => {
      const current = locks.get(name) || {};
      if (action.type === "client_record_hiv_assessment_link_add") {
        const currentRecord = JSON.parse(storage.get("client:" + name) || "null") ||
          { clientId: name, hivPsychosocialAssessmentIds: [] };
        const ids = Array.isArray(currentRecord.hivPsychosocialAssessmentIds)
          ? currentRecord.hivPsychosocialAssessmentIds : [];
        const existing = ids.find(item => item && item.assessmentId === action.assessmentId);
        if (existing && existing.instrument !== action.instrument) return {ok:false,reason:"assessment_id_conflict"};
        if (!existing) {
          ids.push({assessmentId:action.assessmentId,instrument:action.instrument,createdAt:new Date(action.now).toISOString()});
          currentRecord.hivPsychosocialAssessmentIds = ids.slice(-40);
          currentRecord.updatedAt = new Date(action.now).toISOString();
          storage.set("client:" + name, JSON.stringify(currentRecord));
        }
        return {ok:true,record:currentRecord,idempotent:Boolean(existing)};
      }
      if (action.type === "client_record_hiv_assessment_link_add") {
        const key="client:"+name;
        const record=JSON.parse(storage.get(key)||"null")||{clientId:name,hivPsychosocialAssessmentIds:[]};
        const ids=Array.isArray(record.hivPsychosocialAssessmentIds)?record.hivPsychosocialAssessmentIds:[];
        const existing=ids.find(item=>item&&item.assessmentId===action.assessmentId);
        if(existing&&existing.instrument!==action.instrument)return {ok:false,reason:"assessment_id_conflict"};
        if(!existing){ids.push({assessmentId:action.assessmentId,instrument:action.instrument,createdAt:new Date(action.now).toISOString()});record.hivPsychosocialAssessmentIds=ids.slice(-40);storage.set(key,JSON.stringify(record));}
        return {ok:true,record,idempotent:Boolean(existing)};
      }
      if (action.type === "client_record_hiv_assessment_record_save") {
        const client=JSON.parse(storage.get("client:"+name)||"null");
        if(!client)return {ok:false,reason:"client_not_found"};
        const current=JSON.parse(storage.get(action.key)||"null");
        const actual=current&&current.updatedAt?String(current.updatedAt):null;
        const expected=action.expectedUpdatedAt===null?null:String(action.expectedUpdatedAt);
        if(actual!==expected)return {ok:false,reason:"record_conflict"};
        if(current&&current.status==="completed"&&action.record.status!=="completed")return {ok:false,reason:"already_completed"};
        storage.set(action.key,JSON.stringify(action.record));
        return {ok:true,record:action.record};
      }
      if (action.type === "issue") {
        locks.set(name, { tokenHash: action.tokenHash, deviceHash: null });
        return { ok: true };
      }
      if (action.type === "claim") {
        if (current.tokenHash !== action.tokenHash) return { ok: false };
        if (current.deviceHash && current.deviceHash !== action.deviceHash) {
          return { ok: false, reason: "claimed" };
        }
        current.deviceHash = action.deviceHash;
        locks.set(name, current);
        return { ok: true, resumed: Boolean(current.deviceHash) };
      }
      if (action.type === "authorize") {
        return {
          ok: current.tokenHash === action.tokenHash &&
            current.deviceHash === action.deviceHash
        };
      }
      if (action.type === "revoke") {
        locks.delete(name);
        return { ok: true };
      }
      return { ok: false };
    },
    appendClinicalAudit: async () => true,
    notifyCounselorOfEvent: async (_env, details) => { notificationEvents.push(details); },
    defaultClientRecord: clientId => ({ clientId, hivPsychosocialAssessmentIds: [] })
  });

  const env = {
    CLIENT_ACCESS_LOCKS: {},
    ASESMEN_KV: {
      get: async key => storage.get(key) || null,
      put: async (key, value) => storage.set(key, value),
      delete: async key => storage.delete(key),
      list: async ({ prefix }) => ({
        keys: [...storage.keys()].filter(name => name.startsWith(prefix)).map(name => ({ name })),
        list_complete: true
      })
    }
  };

  return { api, env, code, accessToken, firstDevice, secondDevice, storage, notificationEvents };
}

function request(url, { method = "GET", headers = {}, body } = {}) {
  return new Request(url, {
    method,
    headers: { ...(body ? { "Content-Type": "application/json" } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined
  });
}

test("K2 supports a complete counselor-to-respondent intake, draft resume, device lock and final submission", async () => {
  const h = createHarness();
  const clientId = "CLI-K2-HAPPY-001";

  const issued = await h.api.createLink(request("https://app.test/api/hiv-psychosocial/link", {
    method: "POST",
    headers: { Authorization: "Bearer counselor-test" },
    body: { clientId, instrument: "K2" }
  }), h.env);
  assert.equal(issued.status, 200);
  const invitation = await issued.json();
  assert.equal(invitation.ok, true);
  assert.equal(invitation.instrument, "K2");
  assert.equal(invitation.expiresInDays, 7);
  assert.equal(invitation.code, h.code);
  assert.equal(invitation.accessToken, h.accessToken);

  const headers = {
    // Simulate the respondent opening the signed link in a browser that still
    // carries the counsellor login session. Client credentials must win.
    "Authorization": "Bearer counselor-test",
    "X-HIV-Assessment-Token": h.accessToken,
    "X-Client-Device-ID": h.firstDevice
  };
  const claimed = await h.api.claim(request("https://app.test/api/hiv-psychosocial/claim", {
    method: "POST",
    headers,
    body: { clientId, instrument: "K2", code: h.code, deviceId: h.firstDevice }
  }), h.env);
  assert.equal(claimed.status, 200);
  assert.equal((await claimed.json()).claimed, true);

  const secondClaim = await h.api.claim(request("https://app.test/api/hiv-psychosocial/claim", {
    method: "POST",
    headers: { "X-HIV-Assessment-Token": h.accessToken, "X-Client-Device-ID": h.secondDevice },
    body: { clientId, instrument: "K2", code: h.code, deviceId: h.secondDevice }
  }), h.env);
  assert.equal(secondClaim.status, 409);

  const getUrl = () => "https://app.test/api/hiv-psychosocial?clientId=" +
    encodeURIComponent(clientId) + "&instrument=K2&code=" + encodeURIComponent(h.code);
  const wrongDeviceRead = await h.api.get(request(getUrl(), {
    headers: { ...headers, "X-Client-Device-ID": h.secondDevice }
  }), new URL(getUrl()), h.env);
  assert.equal(wrongDeviceRead.status, 401, "a counsellor cookie must not bypass the first-device lock");
  const initial = await h.api.get(request(getUrl(), { headers }), new URL(getUrl()), h.env);
  assert.equal(initial.status, 200);
  assert.equal((await initial.json()).status, "not_started");

  const consent = {
    accepted: true,
    version: "hiv-psychosocial-consent-2026-12-v2",
    acceptedAt: "2026-12-11T00:00:00.000Z"
  };
  const draftAnswers = { k2_01: 4, k2_02: 1, k2_03: 3 };
  const draft = await h.api.save(request("https://app.test/api/hiv-psychosocial", {
    method: "POST",
    headers,
    body: {
      clientId, instrument: "K2", code: h.code, consent,
      answers: draftAnswers, completed: false, currentQuestionIndex: 3
    }
  }), h.env);
  assert.equal(draft.status, 200);
  assert.equal((await draft.json()).status, "draft");

  const resumed = await h.api.get(request(getUrl(), { headers }), new URL(getUrl()), h.env);
  const resumedBody = await resumed.json();
  assert.equal(resumedBody.status, "draft");
  assert.equal(resumedBody.draft.currentQuestionIndex, 3);
  assert.deepEqual(resumedBody.draft.answers, draftAnswers);
  assert.equal(resumedBody.draft.consent.accepted, true);

  const answers = {};
  for (let n = 1; n <= 24; n++) answers["k2_" + String(n).padStart(2, "0")] = n % 2 ? 4 : 1;
  const submitted = await h.api.save(request("https://app.test/api/hiv-psychosocial", {
    method: "POST",
    headers,
    body: {
      clientId, instrument: "K2", code: h.code, consent,
      answers, completed: true, currentQuestionIndex: 23
    }
  }), h.env);
  assert.equal(submitted.status, 200);
  const submittedBody = await submitted.json();
  assert.equal(submittedBody.status, "completed");
  assert.equal(submittedBody.answeredCount, 24);
  assert.equal(submittedBody.totalItems, 24);

  const completed = await h.api.get(request(getUrl(), { headers }), new URL(getUrl()), h.env);
  const completedBody = await completed.json();
  assert.equal(completedBody.status, "completed");
  assert.equal(completedBody.instrument, "K2");

  const resultsUrl = "https://app.test/api/hiv-psychosocial/results?clientId=" +
    encodeURIComponent(clientId) + "&instrument=K2";
  const listed = await h.api.results(request(resultsUrl, {
    headers: { Authorization: "Bearer counselor-test" }
  }), new URL(resultsUrl), h.env);
  assert.equal(listed.status, 200);
  const listedBody = await listed.json();
  assert.equal(listedBody.count, 1);
  assert.equal(listedBody.assessments[0].assessmentId, invitation.assessmentId);
  assert.equal(listedBody.assessments[0].status, "completed");
  assert.equal(listedBody.assessments[0].reportStatus, "submitted");

  const storedRecord = JSON.parse(h.storage.get(
    "hiv-psychosocial:" + clientId + ":K2:" + invitation.assessmentId
  ));
  const reviewPayload = {
    clientId, instrument: "K2", assessmentId: invitation.assessmentId,
    examinerName: "Pemeriksa Uji",
    reviewNotes: "Tinjauan sintetis untuk menguji alur laporan.",
    sections: storedRecord.sections,
    checkedSafetyIds: []
  };
  async function transition(action) {
    return h.api.review(request("https://app.test/api/hiv-psychosocial/review", {
      method: "POST",
      headers: { Authorization: "Bearer counselor-test" },
      body: { ...reviewPayload, action }
    }), h.env);
  }
  const queued = await transition("queue_review");
  assert.equal(queued.status, 200);
  assert.equal((await queued.json()).reportStatus, "pending_review");
  const started = await transition("start_review");
  assert.equal(started.status, 200);
  assert.equal((await started.json()).reportStatus, "in_review");
  const approved = await transition("approve");
  assert.equal(approved.status, 200);
  const approvedBody = await approved.json();
  assert.equal(approvedBody.reportStatus, "approved");
  assert.ok(approvedBody.finalizedAt);

  const afterReview = await h.api.results(request(resultsUrl, {
    headers: { Authorization: "Bearer counselor-test" }
  }), new URL(resultsUrl), h.env);
  const afterReviewBody = await afterReview.json();
  assert.equal(afterReviewBody.assessments[0].reportStatus, "approved");
  assert.equal(afterReviewBody.assessments[0].review.examinerName, "Pemeriksa Uji");
  assert.equal(h.storage.has("hiv-psychosocial:" + clientId + ":K2:" + invitation.assessmentId), true);
});


test("K1 requires human-coverage acknowledgement and completes a protected 24-hour intake with q19e alert", async () => {
  const h = createHarness();
  const clientId = "CLI-K1-SAFETY-001";
  const base = "https://app.test/api/hiv-psychosocial/link";
  const denied = await h.api.createLink(request(base, {
    method: "POST",
    headers: { Authorization: "Bearer counselor-test" },
    body: { clientId, instrument: "K1" }
  }), h.env);
  assert.equal(denied.status, 422);
  assert.equal((await denied.json()).code, "K1_SAFETY_PROTOCOL_REQUIRED");

  const issued = await h.api.createLink(request(base, {
    method: "POST",
    headers: { Authorization: "Bearer counselor-test" },
    body: {
      clientId, instrument: "K1",
      safetyProtocolAccepted: true,
      safetyProtocolVersion: "k1-human-follow-up-2026-12-v1"
    }
  }), h.env);
  assert.equal(issued.status, 200);
  const invitation = await issued.json();
  assert.equal(invitation.instrument, "K1");
  assert.equal(invitation.expiresInHours, 24);
  assert.equal(invitation.expiresInDays, undefined);

  const headers = {
    "X-HIV-Assessment-Token": h.accessToken,
    "X-Client-Device-ID": h.firstDevice
  };
  const claimed = await h.api.claim(request("https://app.test/api/hiv-psychosocial/claim", {
    method: "POST", headers,
    body: { clientId, instrument: "K1", code: h.code, deviceId: h.firstDevice }
  }), h.env);
  assert.equal(claimed.status, 200);
  assert.equal((await claimed.json()).claimed, true);

  const getUrl = () => "https://app.test/api/hiv-psychosocial?clientId=" +
    encodeURIComponent(clientId) + "&instrument=K1&code=" + encodeURIComponent(h.code);
  const initial = await h.api.get(request(getUrl(), { headers }), new URL(getUrl()), h.env);
  assert.equal(initial.status, 200);
  assert.equal((await initial.json()).status, "not_started");

  const consent = {
    accepted: true,
    version: "hiv-psychosocial-consent-2026-12-k1-v3",
    acceptedAt: "2026-12-11T00:00:00.000Z"
  };
  const safetyDraft = await h.api.save(request("https://app.test/api/hiv-psychosocial", {
    method: "POST", headers,
    body: {
      clientId, instrument: "K1", code: h.code, consent,
      answers: { q19: { q19e: 1 } },
      completed: false, currentQuestionIndex: 18
    }
  }), h.env);
  assert.equal(safetyDraft.status, 200);
  assert.equal((await safetyDraft.json()).safetyPriority, true);
  assert.equal(h.notificationEvents.length, 1);
  assert.equal(h.notificationEvents[0].severity, "urgent");
  assert.equal(h.notificationEvents[0].eventType, "hiv_k1_safety_review_required");
  assert.doesNotMatch(h.notificationEvents[0].title + " " + h.notificationEvents[0].body, /HIV|q19e|bunuh diri|mengakhiri hidup/i);

  const answers = {
    q01: "positif", q02: "lebih_3_tahun", q03: ["lsl"],
    q04: "rutin", q05: "0", q06: ["tidak_ada"],
    q07: "tersupresi", q08: "tidak_aktif", q09: "tidak_berlaku",
    q10: "tidak_relevan", q11: "tidak",
    q12: 4, q13: 4, q14: 4, q15: 4, q16: 4, q17: 1,
    q18: ["menerima"],
    q19: { q19a: 0, q19b: 0, q19c: 0, q19d: 0, q19e: 2 },
    q20: "menerima", q21: ["keluarga"]
  };
  const submitted = await h.api.save(request("https://app.test/api/hiv-psychosocial", {
    method: "POST", headers,
    body: {
      clientId, instrument: "K1", code: h.code, consent,
      answers, completed: true, currentQuestionIndex: 20
    }
  }), h.env);
  assert.equal(submitted.status, 200);
  const result = await submitted.json();
  assert.equal(result.status, "completed");
  assert.equal(result.answeredCount, 21);
  assert.equal(result.totalItems, 21);
  assert.equal(result.safetyPriority, true);

  const stored = JSON.parse(h.storage.get("hiv-psychosocial:" + clientId + ":K1:" + invitation.assessmentId));
  assert.equal(stored.status, "completed");
  assert.equal(stored.safetyProtocolVersion, "k1-human-follow-up-2026-12-v1");
  assert.ok(stored.safetyCoverageConfirmedAt);
  assert.ok(stored.safetyAlertedAt);
  assert.equal(stored.scoringResult.flags[0].id, "suicide_risk_protocol");
  assert.equal(h.notificationEvents.length, 1);

  const completed = await h.api.get(request(getUrl(), { headers }), new URL(getUrl()), h.env);
  assert.equal((await completed.json()).status, "completed");

  const resultsUrl = "https://app.test/api/hiv-psychosocial/results?clientId=" +
    encodeURIComponent(clientId) + "&instrument=K1";
  const listed = await h.api.results(request(resultsUrl, {
    headers: { Authorization: "Bearer counselor-test" }
  }), new URL(resultsUrl), h.env);
  assert.equal(listed.status, 200);
  const listedBody = await listed.json();
  assert.equal(listedBody.count, 1);
  assert.equal(listedBody.assessments[0].assessmentId, invitation.assessmentId);
  assert.equal(listedBody.assessments[0].scoringResult.safetyStatus, "perlu_tinjauan_langsung");
  assert.equal(listedBody.assessments[0].safetyProtocolVersion, "k1-human-follow-up-2026-12-v1");
});

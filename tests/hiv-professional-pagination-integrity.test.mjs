import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const hivSource = fs.readFileSync("hiv-psychosocial-worker.js", "utf8").replace("export function createHivPsychosocialApi", "function createHivPsychosocialApi");
const accountsSource = fs.readFileSync("professional-accounts-worker.js", "utf8")
  .replaceAll("export async function", "async function")
  .replaceAll("export function", "function");

function createHivHarness(list, values, overrides = {}) {
  const sandbox = {
    Date, JSON, String, Array, Object, Set, Map, Number, Math, Promise,
    validClientId: value => /^[A-Za-z0-9_-]{1,100}$/.test(String(value || "")),
    authenticateCounselor: async () => ({ user: "synthetic-counselor", role: "counselor" }),
    jsonResponse: (body, status = 200) => ({ body, status }),
    callClientAccessLock: async () => ({ ok: true, revoked: true }),
    appendClinicalAudit: async () => {},
    defaultClientRecord: clientId => ({ clientId }),
    readJson: async () => ({ body: {} }),
    sha256Hex: async value => "a".repeat(64),
    clinicalAssessmentOpaqueToken: () => "synthetic-token",
    ...overrides
  };
  vm.runInNewContext(hivSource + "\nglobalThis.create = createHivPsychosocialApi;", sandbox);
  const api = sandbox.create({
    jsonResponse: sandbox.jsonResponse,
    readJson: sandbox.readJson,
    validClientId: sandbox.validClientId,
    sha256Hex: sandbox.sha256Hex,
    authenticateCounselor: sandbox.authenticateCounselor,
    clinicalAssessmentOpaqueToken: sandbox.clinicalAssessmentOpaqueToken,
    callClientAccessLock: sandbox.callClientAccessLock,
    appendClinicalAudit: sandbox.appendClinicalAudit,
    defaultClientRecord: sandbox.defaultClientRecord,
    notifyCounselorOfEvent: async () => {}
  });
  return { api, env: { ASESMEN_KV: { list, get: async key => values.has(key) ? values.get(key) : null, delete: async key => values.delete(key) } } };
}

function createAccountsHarness(list, values) {
  const sandbox = {
    Date, JSON, String, Array, Object, Set, Map, Number, Math, Promise,
    jsonResponse: (body, status = 200) => ({ body, status }),
    readJson: async () => ({ body: {} }),
    authenticateCounselor: async () => ({ user: "synthetic-owner", role: "counselor" }),
    sha256Hex: async value => "a".repeat(64)
  };
  vm.runInNewContext(accountsSource + "\nglobalThis.create = createProfessionalAccountsApi;", sandbox);
  const api = sandbox.create({
    jsonResponse: sandbox.jsonResponse,
    readJson: sandbox.readJson,
    authenticateCounselor: sandbox.authenticateCounselor,
    sha256Hex: sandbox.sha256Hex
  });
  return {
    handle: request => api.handle(request, new URL("https://internal.test/api/admin/professionals"), {
      ASESMEN_KV: { list, get: async key => values.has(key) ? values.get(key) : null }
    })
  };
}

test("HIV/psychosocial results read every page before returning a complete list", async () => {
  const values = new Map();
  const keys = [];
  for (let i = 0; i < 1001; i++) {
    const key = "hiv-psychosocial:CLI-HIV-PAGE:K1:" + String(i).padStart(4, "0");
    keys.push({ name: key });
    values.set(key, JSON.stringify({
      clientId: "CLI-HIV-PAGE",
      instrument: "K1",
      assessmentId: "assessment-" + i,
      updatedAt: new Date(Date.UTC(2026, 0, 1, 0, i)).toISOString()
    }));
  }
  values.set("client:CLI-HIV-PAGE", JSON.stringify({ clientName: "Klien Sintetis" }));
  const list = async ({ cursor }) => cursor
    ? { keys: keys.slice(1000), list_complete: true }
    : { keys: keys.slice(0, 1000), list_complete: false, cursor: "page-2" };
  const { api, env } = createHivHarness(list, values);
  const result = await api.results({}, new URL("https://internal.test/api/hiv-psychosocial/results?clientId=CLI-HIV-PAGE"), env);
  assert.equal(result.status, 200);
  assert.equal(result.body.count, 1001);
});

test("HIV/psychosocial results fail closed on stalled cursors and unreadable records", async () => {
  const values = new Map([["client:CLI-HIV-PAGE", JSON.stringify({ clientName: "Klien Sintetis" })]]);
  let calls = 0;
  const stalled = async () => {
    calls++;
    return { keys: [], list_complete: false, cursor: "stuck" };
  };
  const h1 = createHivHarness(stalled, values);
  const stalledResult = await h1.api.results({}, new URL("https://internal.test/api/hiv-psychosocial/results?clientId=CLI-HIV-PAGE"), h1.env);
  assert.equal(calls, 2);
  assert.equal(stalledResult.status, 503);

  const key = "hiv-psychosocial:CLI-HIV-PAGE:K1:bad";
  values.set(key, "{invalid-json");
  const h2 = createHivHarness(async () => ({ keys: [{ name: key }], list_complete: true }), values);
  const unreadable = await h2.api.results({}, new URL("https://internal.test/api/hiv-psychosocial/results?clientId=CLI-HIV-PAGE"), h2.env);
  assert.equal(unreadable.status, 503);
});

test("HIV client cleanup stops on stalled invitation pagination and preserves the invitation", async () => {
  const key = "hiv-psychosocial-link:synthetic";
  const values = new Map([[key, JSON.stringify({
    clientId: "CLI-HIV-PAGE", instrument: "K1", assessmentId: "ASSESSMENT001"
  })]]);
  let calls = 0;
  const list = async ({ prefix }) => {
    if (prefix === "hiv-psychosocial-link:") {
      calls++;
      return { keys: [{ name: key }], list_complete: false, cursor: "stuck" };
    }
    return { keys: [], list_complete: true };
  };
  const { api, env } = createHivHarness(list, values);
  await assert.rejects(() => api.deleteClientRecords("CLI-HIV-PAGE", env));
  assert.equal(calls, 2);
  assert.equal(values.has(key), false, "the first page may be cleaned only after its access lock is revoked");
});

test("HIV client cleanup refuses to delete an invitation when access revocation fails", async () => {
  const key = "hiv-psychosocial-link:synthetic";
  const values = new Map([[key, JSON.stringify({
    clientId: "CLI-HIV-PAGE", instrument: "K1", assessmentId: "ASSESSMENT001"
  })]]);
  const list = async ({ prefix }) => prefix === "hiv-psychosocial-link:"
    ? { keys: [{ name: key }], list_complete: true }
    : { keys: [], list_complete: true };
  const { api, env } = createHivHarness(list, values, {
    callClientAccessLock: async () => ({ ok: false, revoked: false })
  });
  await assert.rejects(() => api.deleteClientRecords("CLI-HIV-PAGE", env));
  assert.equal(values.has(key), true);
});

test("professional account listing paginates beyond 1,000 accounts and sorts the full result", async () => {
  const values = new Map();
  const keys = [];
  for (let i = 0; i < 1001; i++) {
    const key = "professional-account:" + String(i).padStart(4, "0");
    keys.push({ name: key });
    values.set(key, JSON.stringify({ username: "user" + i, name: "Nama " + String(i).padStart(4, "0"), active: true }));
  }
  const list = async ({ cursor }) => cursor
    ? { keys: keys.slice(1000), list_complete: true }
    : { keys: keys.slice(0, 1000), list_complete: false, cursor: "page-2" };
  const result = await createAccountsHarness(list, values).handle({ method: "GET" });
  assert.equal(result.status, 200);
  assert.equal(result.body.accounts.length, 1001);
  assert.equal(result.body.accounts[1000].name, "Nama 1000");
});

test("professional account listing fails closed on stalled cursors and malformed records", async () => {
  const values = new Map();
  let calls = 0;
  const stalled = async () => {
    calls++;
    return { keys: [], list_complete: false, cursor: "stuck" };
  };
  const stalledResult = await createAccountsHarness(stalled, values).handle({ method: "GET" });
  assert.equal(calls, 2);
  assert.equal(stalledResult.status, 503);

  const key = "professional-account:broken";
  values.set(key, "{invalid-json");
  const unreadable = await createAccountsHarness(
    async () => ({ keys: [{ name: key }], list_complete: true }),
    values
  ).handle({ method: "GET" });
  assert.equal(unreadable.status, 503);
});

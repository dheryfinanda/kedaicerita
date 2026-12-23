import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const worker = fs.readFileSync("worker.js", "utf8");
function extract(startMarker, endMarker) {
  const start = worker.indexOf(startMarker);
  assert.notEqual(start, -1, "Missing " + startMarker);
  const end = worker.indexOf(endMarker, start);
  assert.notEqual(end, -1, "Missing " + endMarker);
  return worker.slice(start, end);
}

const clinicalListSource = extract(
  "async function handleListClinicalAssessments(request, url, env) {",
  "\nasync function handleSaveClinicalAssessmentReview"
);
const clientsListSource = extract(
  "async function handleListSubmittedClients(request, env) {",
  "\nasync function handleDeleteClient"
);

function harness(records, listKeys) {
  const values = new Map(Object.entries(records));
  const env = {
    ASESMEN_KV: {
      get: async key => values.has(key) ? values.get(key) : null,
      list: async ({ prefix }) => ({
        keys: listKeys.filter(key => key.startsWith(prefix)).map(name => ({ name })),
        list_complete: true
      })
    }
  };
  const sandbox = {
    authenticateCounselor: async () => ({ user: "synthetic-counselor" }),
    validClientId: value => /^[A-Za-z0-9_-]{1,100}$/.test(String(value || "")),
    QUESTIONNAIRE_SESSION_KEYS: ["sesi1","sesi2","sesi3","sesi4"],
    jsonResponse: (body, status = 200) => ({ body, status }),
    defaultClientRecord: clientId => ({ clientId, submissions: {}, completedSessions: [] }),
    validateSessionSubmission: () => ({ ok: true })
  };
  vm.runInNewContext(
    clinicalListSource + "\n" + clientsListSource +
    "\nglobalThis.__clinicalList = handleListClinicalAssessments;" +
    "\nglobalThis.__clientsList = handleListSubmittedClients;",
    sandbox
  );
  return { sandbox, env };
}

test("clinical assessment list fails closed on malformed stored JSON", async () => {
  const { sandbox, env } = harness(
    { "clinical-assessment:SYNTHETIC-CLIENT:one": "{broken-json" },
    ["clinical-assessment:SYNTHETIC-CLIENT:one"]
  );
  const result = await sandbox.__clinicalList(
    { headers: new Headers() },
    new URL("https://example.test/?clientId=SYNTHETIC-CLIENT"),
    env
  );
  assert.equal(result.status, 503);
  assert.equal(result.body.ok, false);
});

test("clinical assessment list fails closed when a listed record disappears", async () => {
  const { sandbox, env } = harness({}, ["clinical-assessment:SYNTHETIC-CLIENT:one"]);
  const result = await sandbox.__clinicalList(
    { headers: new Headers() },
    new URL("https://example.test/?clientId=SYNTHETIC-CLIENT"),
    env
  );
  assert.equal(result.status, 503);
  assert.equal(result.body.ok, false);
});

test("client list fails closed on malformed client JSON instead of omitting the client", async () => {
  const { sandbox, env } = harness(
    {
      "system:migration:legacy-submissions-v1": "done",
      "client:SYNTHETIC-CLIENT": "{broken-json"
    },
    ["client:SYNTHETIC-CLIENT"]
  );
  const result = await sandbox.__clientsList({ headers: new Headers() }, env);
  assert.equal(result.status, 503);
  assert.equal(result.body.ok, false);
});

test("client list fails closed when a listed client record disappears", async () => {
  const { sandbox, env } = harness(
    { "system:migration:legacy-submissions-v1": "done" },
    ["client:SYNTHETIC-CLIENT"]
  );
  const result = await sandbox.__clientsList({ headers: new Headers() }, env);
  assert.equal(result.status, 503);
  assert.equal(result.body.ok, false);
});

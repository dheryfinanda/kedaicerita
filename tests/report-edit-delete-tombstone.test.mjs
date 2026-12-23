import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const source = fs.readFileSync("worker.js", "utf8");
function extractBranch(type) {
  const marker = 'if (body.type === "' + type + '")';
  const start = source.indexOf(marker, source.indexOf("export class ClientAccessLock"));
  assert.ok(start >= 0, "missing Durable Object branch " + type);
  const next = source.indexOf('if (body.type === "', start + marker.length);
  return source.slice(start, next < 0 ? source.length : next);
}
const branches = [
  "client_summary_save", "client_summary_delete",
  "report_edit_save", "report_edit_transition", "report_edit_finalize",
  "report_edit_reopen", "report_edit_delete"
].map(extractBranch);

function makeHarness() {
  const values = new Map([
    ["client-summary", {revision:0,summary:{release_control:{release_status:"draft"}}}],
    ["report-edit", {revision:0,sections:{}}],
    ["report-meta", {status:"in_review"}]
  ]);
  const txn = {
    async get(key) { return values.get(key); },
    async put(key,value) { values.set(key,value); },
    async delete(key) { values.delete(key); }
  };
  const sandbox = {Date, Number, String, JSON, Array, Object};
  vm.runInNewContext(
    "async function dispatch(body, txn) { " + branches.join("\n") +
    " return {ok:false,reason:'unhandled'}; } globalThis.dispatch=dispatch;",
    sandbox
  );
  return {values,txn,dispatch:sandbox.dispatch};
}
const allowedKeys = [
  "scoringResult","recommendationDirection","normAndCutoffInterpretation",
  "protocolValidityEvaluation","crossValidationTriangulation",
  "caseConceptualization","clinicalIssuesAndFollowUp"
];
const sections = Object.fromEntries(allowedKeys.map(key => [key,"synthetic"]));

test("report-edit delete leaves a durable local tombstone that rejects later content writes", async () => {
  const h = makeHarness();
  const deleted = await h.dispatch({type:"report_edit_delete"},h.txn);
  assert.equal(deleted.ok,true);
  assert.equal(deleted.deleted,true);
  assert.ok(h.values.has("client:deleted"));
  assert.equal(h.values.has("report-edit"),false);
  const save = await h.dispatch({type:"report_edit_save",expectedRevision:0,sections,allowedKeys},h.txn);
  assert.deepEqual(JSON.parse(JSON.stringify(save)),{ok:false,reason:"client_deleted"});
  assert.equal(h.values.has("report-edit"),false);
});

test("summary delete leaves a durable local tombstone that rejects later summary writes", async () => {
  const h = makeHarness();
  const deleted = await h.dispatch({type:"client_summary_delete"},h.txn);
  assert.equal(deleted.ok,true);
  assert.equal(deleted.deleted,true);
  assert.ok(h.values.has("client:deleted"));
  const save = await h.dispatch({type:"client_summary_save",expectedRevision:0,summary:{title:"synthetic"}},h.txn);
  assert.deepEqual(JSON.parse(JSON.stringify(save)),{ok:false,reason:"client_deleted"});
  assert.equal(h.values.has("client-summary"),false);
});

test("all report mutation transitions are rejected after the deletion tombstone", async () => {
  const h = makeHarness();
  await h.dispatch({type:"report_edit_delete"},h.txn);
  const operations = [
    {type:"report_edit_save",expectedRevision:0,sections,allowedKeys},
    {type:"report_edit_transition",action:"approve",expectedStatus:"in_review",nextStatus:"approved",transitionedAt:"2026-12-20T00:00:00.000Z",updatedBy:"synthetic"},
    {type:"report_edit_finalize",expectedRevision:0},
    {type:"report_edit_reopen"}
  ];
  for (const operation of operations) {
    const result = await h.dispatch(operation,h.txn);
    assert.deepEqual(JSON.parse(JSON.stringify(result)),{ok:false,reason:"client_deleted"},operation.type);
  }
  assert.equal(h.values.has("report-meta"),false);
  assert.equal(h.values.has("report-edit"),false);
});

test("report and summary deletion operations persist the tombstone before clearing their local records", () => {
  assert.match(source,/if \(body\.type === "report_edit_delete"\) \{\s*await txn\.put\("client:deleted"/);
  assert.match(source,/if \(body\.type === "client_summary_delete"\) \{\s*await txn\.put\("client:deleted"/);
});

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const worker = fs.readFileSync("drawing-session-worker.js", "utf8");
const start = worker.indexOf("  async function listClientDrawingRecords(env, clientId) {");
const end = worker.indexOf("\n  async function handle(request, url, env, ctx) {", start);
assert.ok(start >= 0 && end > start, "drawing record listing helper must exist");
const helper = worker.slice(start, end);

function harness(list, values) {
  const sandbox = {
    RESULT_PREFIX: "drawing-result:",
    appendClinicalAudit: async () => {},
    Date, JSON, String, Array, Object, Set, Number
  };
  vm.runInNewContext(helper + "\nglobalThis.invoke = listClientDrawingRecords;", sandbox);
  return () => sandbox.invoke({
    ASESMEN_KV: {
      list,
      get: async key => values.has(key) ? values.get(key) : null,
      put: async (key, value) => values.set(key, value)
    }
  }, "CLI-DRAWING-PAGE");
}

test("drawing record listing reads every page before returning clinical records", async () => {
  const values = new Map();
  const keys = [];
  for (let i = 0; i < 101; i++) {
    const key = "drawing-result:CLI-DRAWING-PAGE:" + String(i).padStart(3, "0");
    keys.push({ name: key });
    values.set(key, JSON.stringify({
      clientId: "CLI-DRAWING-PAGE",
      sessionId: "drawing-session-" + i,
      status: "submitted"
    }));
  }
  const list = async ({ cursor }) => cursor
    ? { keys: keys.slice(100), list_complete: true }
    : { keys: keys.slice(0, 100), list_complete: false, cursor: "page-2" };
  const records = await harness(list, values)();
  assert.equal(records.length, 101);
  assert.equal(records[100].sessionId, "drawing-session-100");
});

test("drawing record listing rejects stalled or missing cursors instead of returning partial results", async () => {
  const values = new Map();
  let calls = 0;
  const stalled = async () => {
    calls++;
    return { keys: [], list_complete: false, cursor: "stuck" };
  };
  await assert.rejects(() => harness(stalled, values)());
  assert.equal(calls, 2);

  await assert.rejects(() => harness(
    async () => ({ keys: [], list_complete: false }),
    values
  )());
});

test("drawing record listing rejects unreadable, missing, or mismatched records", async () => {
  const key = "drawing-result:CLI-DRAWING-PAGE:bad";
  const values = new Map([[key, "{invalid-json"]]);
  const onePage = async () => ({ keys: [{ name: key }], list_complete: true });
  await assert.rejects(() => harness(onePage, values)());

  values.delete(key);
  await assert.rejects(() => harness(onePage, values)());

  values.set(key, JSON.stringify({ clientId: "CLI-OTHER", sessionId: "foreign" }));
  await assert.rejects(() => harness(onePage, values)());
});

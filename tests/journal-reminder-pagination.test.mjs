import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const worker = fs.readFileSync("worker.js", "utf8");
const start = worker.indexOf("async function dispatchJournalReminders(env) {");
const end = worker.indexOf("\nasync function notifyClientOfJournalReply", start);
assert.notEqual(start, -1, "dispatchJournalReminders must exist");
assert.notEqual(end, -1, "notifyClientOfJournalReply boundary must exist");
const source = worker.slice(start, end);

function load(list) {
  const errors = [];
  const sandbox = {
    console: { error: (...args) => errors.push(args.join(" ")) },
    validClientId: value => /^[A-Za-z0-9_-]{1,100}$/.test(String(value || "")),
    localJournalClock: () => ({ date: "2026-12-19", hour: 22, minute: 0 }),
    previousLocalDate: () => "2026-12-18",
    sendWebPush: async () => "sent",
    Date,
    Intl,
    Promise,
    Set,
    Object,
    String,
    Number,
    Math
  };
  vm.runInNewContext(source + "\nglobalThis.__run = dispatchJournalReminders;", sandbox);
  return { run: sandbox.__run, errors, env: { VAPID_PRIVATE_KEY: "synthetic-only", ASESMEN_KV: { list } } };
}

test("journal reminder scan logs and stops on repeated pagination cursor", async () => {
  let calls = 0;
  const h = load(async () => {
    calls++;
    return { keys: [], list_complete: false, cursor: "same-cursor" };
  });
  await h.run(h.env);
  assert.equal(calls, 2);
  assert.ok(h.errors.some(message => message.includes("cursor is invalid or repeated")));
});

test("journal reminder scan logs KV list failures instead of silently stopping", async () => {
  const h = load(async () => { throw new Error("synthetic KV outage"); });
  await h.run(h.env);
  assert.ok(h.errors.some(message => message.includes("KV listing failed")));
});

test("journal reminder scan logs malformed KV list responses", async () => {
  const h = load(async () => ({ keys: null, list_complete: true }));
  await h.run(h.env);
  assert.ok(h.errors.some(message => message.includes("response is invalid")));
});

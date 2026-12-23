const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const workspace = fs.readFileSync("client-records.js", "utf8");
const app = fs.readFileSync("app.js", "utf8");

test("any 401 from the authenticated clinical workspace clears the token and locks visible client data", () => {
  const start = workspace.indexOf("function expireCounselorSession(){");
  const end = workspace.indexOf("\n    const status=", start);
  assert.ok(start >= 0 && end > start, "session expiry guard exists");
  const calls = { removed: [], locked: 0, events: [] };
  const sandbox = {
    sessionStorage: { removeItem(key) { calls.removed.push(key); } },
    lock() { calls.locked += 1; },
    window: { dispatchEvent(event) { calls.events.push(event.type); } },
    CustomEvent: function (type) { this.type = type; }
  };
  vm.runInNewContext(workspace.slice(start, end) + "\nglobalThis.expireCounselorSession = expireCounselorSession;", sandbox);
  sandbox.expireCounselorSession();
  assert.deepEqual(calls.removed, ["asesmen_counselor_token"]);
  assert.equal(calls.locked, 1);
  assert.deepEqual(calls.events, ["asesmen:counselor-session-expired"]);
  assert.match(workspace, /if\(r\.status===401\)\{expireCounselorSession\(\);throw Error/);
  assert.doesNotMatch(workspace, /r\.status===401&&\/login konselor\/i/);
});

test("main dashboard responds to clinical workspace expiry by clearing auth and hiding the report panel", () => {
  assert.match(app, /addEventListener\("asesmen:counselor-session-expired"/);
  assert.match(app, /state\.counselorToken = ""/);
  assert.match(app, /state\.clinicianUnlocked = false/);
  assert.ok(app.includes('setSavedCounselorToken("");'));
  assert.match(app, /authBox\.classList\.remove\("hidden"\)/);
  assert.match(app, /reportPanel\.classList\.add\("hidden"\)/);
});

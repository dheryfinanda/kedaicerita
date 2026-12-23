const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const app = fs.readFileSync("app-v20261210.js", "utf8");
const worker = fs.readFileSync("worker.js", "utf8");
const html = fs.readFileSync("index.html", "utf8");
const sw = fs.readFileSync("sw-v11.js", "utf8");

test("client signature pad is initialized during app startup and accepts touch input", () => {
  const init = app.slice(app.indexOf("async function initApp()"), app.indexOf("async function initApp()") + 1600);
  assert.match(init, /initConsentSignaturePad\(\)/);
  const signature = app.slice(app.indexOf("function initConsentSignaturePad()"), app.indexOf("function captureCompactConsentSignature()"));
  assert.match(signature, /canvas\.style\.touchAction = "none"/);
  assert.match(signature, /pointerdown/);
  assert.match(signature, /signaturePadHasInk = true/);
  assert.match(signature, /ctx\.arc\(x, y, 1\.25/);
  assert.match(html, /id="consent-signature-pad"[^>]*touch-action:none/);
});

test("horizontal swipe maps left to previous and right to next history", () => {
  const start = app.indexOf("var touchStartPoint=null");
  const end = app.indexOf("function showView", start);
  const gesture = app.slice(start, end);
  assert.match(gesture, /var targetIndex = activeIndex \+ \(dx < 0 \? -1 : 1\)/);
  assert.match(gesture, /tabs\[targetIndex\]\.click\(\)/);
  assert.match(gesture, /if \(dx < 0\) history\.back\(\)/);
  assert.match(gesture, /else history\.forward\(\)/);
  assert.doesNotMatch(gesture, /Both horizontal directions represent Back/);
});

test("owner session survives refresh and browser restarts until manual logout or token expiry", () => {
  assert.match(app, /localStorage\.getItem\("asesmen_counselor_token"\)/);
  assert.match(app, /localStorage\.setItem\("asesmen_counselor_token", token\)/);
  assert.match(app, /localStorage\.removeItem\("asesmen_counselor_token"\)/);
  assert.match(worker, /365 \* 24 \* 60 \* 60 \* 1000/);
  assert.match(worker, /HttpOnly; Secure; SameSite=Lax/);
  assert.match(worker, /asesmen_owner_session=/);
  assert.match(worker, /token: "__cookie_session__"/);
  assert.match(worker, /async function handleSessionUpgrade\(request, env\)/);
  assert.match(worker, /\/api\/session\/upgrade/);
  assert.match(app, /fetch\("\/api\/session\/upgrade"/);
  assert.match(app, /fetch\("\/api\/logout", \{ method: "POST", cache: "no-store" \}\)/);
  assert.match(app, /if \(state\.counselorToken\) await loadCounselorProfile\(\)/);
});

test("professional session upgrade preserves authVersion so reset-password sessions remain verifiable", () => {
  const start = worker.indexOf("async function handleSessionUpgrade(request, env)");
  const end = worker.indexOf("function defaultCounselorProfile()", start);
  const upgrade = worker.slice(start, end);
  assert.match(upgrade, /authVersion:\s*actor\.authVersion/);
});

test("profile profession is validated and saved using the three requested options", () => {
  for (const profession of ["Peer Counselor", "Psikolog Klinis", "Psikiatri"]) {
    assert.ok(html.includes('value="' + profession + '"'));
    assert.ok(app.includes('"' + profession + '"'));
    assert.ok(worker.includes('"' + profession + '"'));
  }
  assert.match(worker, /const profile = \{ name, photoDataUrl, profession,/);
});

test("dashboard removes version text and places a settings control between notification and logout", () => {
  assert.doesNotMatch(html, /id="app-version-label"/);
  const top = html.slice(html.indexOf('id="counselor-top-actions"'), html.indexOf('id="mode-subtitle"'));
  assert.ok(top.indexOf('id="btn-counselor-notifications"') < top.indexOf('id="btn-counselor-settings"'));
  assert.ok(top.indexOf('id="btn-counselor-settings"') < top.indexOf('id="btn-counselor-logout"'));
  assert.match(html, /id="counselor-settings-modal"/);
});

test("service worker shell cache is versioned for the changed client assets", () => {
  assert.match(sw, /asesmen-klinis-shell-v81-hasil-terpadu-v1-/);
});

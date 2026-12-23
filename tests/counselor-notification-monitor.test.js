const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const app = fs.readFileSync("app.js", "utf8");
const html = fs.readFileSync("index.html", "utf8");
const worker = fs.readFileSync("worker.js", "utf8");

function block(startMarker, endMarker) {
  const start = app.indexOf(startMarker);
  const end = app.indexOf(endMarker, start);
  assert.ok(start >= 0 && end > start, "Missing source block: " + startMarker);
  return app.slice(start, end);
}

test("notification refresh button and accessible last-updated status are present", () => {
  assert.match(html, /id="btn-refresh-counselor-notifications"/);
  assert.match(html, /id="counselor-notification-updated"/);
  assert.match(html, /aria-live="polite"/);
  assert.match(app, /btn-refresh-counselor-notifications/);
});

test("notification fetch is uncached and ignores stale results after counselor token changes", () => {
  const loader = block("async function loadCounselorNotifications()", "\nfunction startCounselorNotificationPolling");
  assert.match(loader, /cache:\s*"no-store"/);
  assert.match(loader, /Authorization:\s*"Bearer "\s*\+\s*requestToken/);
  assert.match(loader, /requestToken !== state\.counselorToken/);
  assert.match(loader, /counselorNotificationLoadInFlight/);
  assert.match(loader, /finally\s*\{\s*counselorNotificationLoadInFlight = false/);
});

test("live background refresh runs every 12 seconds while counselor dashboard is visible", () => {
  const polling = block("function startCounselorNotificationPolling()", "\nfunction stopCounselorNotificationPolling");
  assert.match(polling, /setInterval/);
  assert.match(polling, /}, 12000\)/);
  assert.match(polling, /!document.hidden/);
  assert.match(polling, /state.counselorToken/);
  assert.doesNotMatch(polling, /panel.classList/);
});

test("closing notification popover does not stop live polling; hidden page and logout still stop it", () => {
  const stopping = block("function stopCounselorNotificationPolling()", "\nasync function enableCounselorPushNotifications");
  assert.match(stopping, /state.counselorToken && !document.hidden/);
  assert.match(app, /panel.classList.add\("hidden"\);\s*button.setAttribute\("aria-expanded", "false"\);\s*stopCounselorNotificationPolling\(\)/);
  assert.match(app, /if \(document.hidden \|\| !state.counselorToken\)/);
  const logout = block('el("btn-counselor-logout").addEventListener', '\n  el("btn-counselor-notifications")');
  assert.match(logout, /stopCounselorNotificationPolling\(\)/);
});

test("manual refresh works independently of push permission and no new timer is created per click", () => {
  assert.match(app, /refreshNotificationsButton\.addEventListener\("click", loadCounselorNotifications\)/);
  const start = block("function startCounselorNotificationPolling()", "\nfunction stopCounselorNotificationPolling");
  assert.match(start, /if \(counselorNotificationRefreshTimer !== null\) return/);
});

test("notification items can be marked read once and the server persists read IDs",()=>{
  const loader=block("async function loadCounselorNotifications()","\nfunction startCounselorNotificationPolling");
  assert.match(loader,/persistCounselorNotificationSeenIds/);
  assert.match(loader,/counselorNotificationInitialLoadComplete/);
  assert.match(loader,/data-notification-read/);
  assert.match(app,/async function markCounselorNotificationRead/);
  assert.match(app,/fetch\("\/api\/notifications\/read"/);
  assert.match(app,/localStorage\.setItem\(counselorNotificationSeenStorageKey/);
  assert.match(worker,/async function handleMarkNotificationsRead/);
  assert.match(worker,/notifications:read:/);
  assert.match(worker,/readIds\.has\(item\.id\)/);
});

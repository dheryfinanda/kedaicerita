const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const dashboard = fs.readFileSync("telehealth-dashboard.js", "utf8");
const html = fs.readFileSync("index.html", "utf8");
const shell = fs.readFileSync("sw-v11.js", "utf8");
const deploy = fs.readFileSync(".github/workflows/deploy-cloudflare.yml", "utf8");

test("Telehealth client ID is selected from the authenticated server registry", () => {
  assert.match(dashboard, /data-client-select/);
  assert.match(dashboard, /api\("\/api\/clients"\)/);
  assert.match(dashboard, /client\.clientId/);
  assert.match(dashboard, /clientSelect\.add\(new Option/);
  assert.match(dashboard, /clientSelect\.disabled=clientSelect\.options\.length<=1/);
  assert.match(dashboard, /body\.clientId=String\(body\.clientId\|\|""\)\.trim\(\)/);
  assert.match(deploy, /data-client-select/);
});

test("Telehealth session reload has a loading state and blocks duplicate requests", () => {
  assert.match(dashboard, /data-refresh-label/);
  assert.match(dashboard, /refreshInProgress/);
  assert.match(dashboard, /refreshButton\.disabled=true/);
  assert.match(dashboard, /refreshButton\.classList\.add\("is-loading"\)/);
  assert.match(dashboard, /finally\{refreshInProgress=false/);
});

test("literal backslash-n text is absent from the main application HTML", () => {
  assert.doesNotMatch(html, /\\n/);
});

test("PWA shell and main page request the same updated Telehealth assets", () => {
  assert.match(html, /telehealth-dashboard\.js\?v=7/);
  assert.match(html, /telehealth-dashboard\.css\?v=3/);
  assert.match(shell, /telehealth-dashboard\.js\?v=7/);
  assert.match(shell, /telehealth-dashboard\.css\?v=3/);
});

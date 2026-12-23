const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const css = fs.readFileSync("clinical-workspace-clean.css", "utf8");
const html = fs.readFileSync("index.html", "utf8");
const sw = fs.readFileSync("sw-v11.js", "utf8");
const workspace = fs.readFileSync("counselor-workspace-redesign.js", "utf8");
const dashboard = fs.readFileSync("dashboard-ui.js", "utf8");
const drawer = fs.readFileSync("dashboard-drawer-navigation.js", "utf8");

test("mobile drawer labels are hidden when collapsed and restored when opened", () => {
  assert.match(drawer, /label\.style\.setProperty\("display", "none", "important"\)/);
  assert.match(drawer, /label\.hidden = true/);
  assert.match(drawer, /label\.hidden = false/);
  assert.match(drawer, /label\.style\.removeProperty\("display"\)/);
  assert.match(drawer, /syncNavLabels\(nav\)/);
  assert.match(drawer, /labelObserver\.observe\(nav, \{ childList: true, subtree: true \}\)/);
  assert.match(dashboard, /button\.setAttribute\("aria-label",section\.label\)/);
  assert.match(css, /counselor-drawer-open #counselor-bottom-nav/);
  assert.match(css, /transform:translateX\(-105%\)!important/);
  assert.match(html, /clinical-workspace-clean\.css\?v=20261216-clean-shell-v1/);
  assert.match(sw, /clinical-workspace-clean\.css\?v=20261216-clean-shell-v1/);
  assert.doesNotMatch(workspace, /label\.style\.display/);
});

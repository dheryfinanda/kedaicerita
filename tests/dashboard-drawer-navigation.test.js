const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const html = fs.readFileSync("index.html", "utf8");
const drawer = fs.readFileSync("dashboard-drawer-navigation.js", "utf8");
const css = fs.readFileSync("clinical-workspace-clean.css", "utf8");
const shell = fs.readFileSync("sw-v11.js", "utf8");
const workspace = fs.readFileSync("counselor-workspace-redesign.js", "utf8");
const dashboardUI = fs.readFileSync("dashboard-ui.js", "utf8");
const stylesheets = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(match => match[1]);

test("responsive drawer navigation preserves existing dashboard workspaces", () => {
  for (const id of ["overview", "psych-tests", "documentation", "worksheets", "adult-record", "telehealth-session"]) {
    assert.ok(dashboardUI.includes('id:"' + id + '"'), "Missing workspace " + id);
  }
  assert.match(drawer, /counselor-nav-toggle/);
  assert.match(drawer, /counselor-nav-backdrop/);
  assert.match(drawer, /history\.pushState/);
  assert.match(drawer, /addEventListener\("popstate"/);
  assert.match(drawer, /event\.key === "Escape"/);
  assert.match(css, /@media \(max-width:899px\) and \(orientation:portrait\)/);
  assert.match(css, /translateX\(-105%\)/);
  assert.match(css, /counselor-drawer-open #counselor-bottom-nav/);
  assert.match(css, /margin-left:0!important/);
  assert.match(css, /@media \(min-width:600px\) and \(max-width:899px\) and \(orientation:landscape\)/);
  assert.match(drawer, /const isMobileDrawer = \(\) => window\.innerWidth < 900;/);
  assert.doesNotMatch(dashboardUI, /dashboard-section-layout-style/);
  assert.match(html, /clinical-workspace-clean\.css\?v=20261216-clean-shell-v1/);
  assert.match(html, /dashboard-drawer-navigation\.js\?v=20261216-desktop-slide-v7/);
  const cleanCssIndex = stylesheets.findIndex(href => href.startsWith("clinical-workspace-clean.css?"));
  const loginCssIndex = stylesheets.findIndex(href => href.startsWith("counselor-login-glass.css?"));
  assert.ok(cleanCssIndex > loginCssIndex, "The clean workspace stylesheet must be the final visual layer.");
  assert.match(shell, /clinical-workspace-clean\.css\?v=20261216-clean-shell-v1/);
  assert.match(shell, /dashboard-drawer-navigation\.js\?v=20261216-desktop-slide-v7/);
});

test("drawer controls are accessible and respect device safe areas", () => {
  assert.match(drawer, /aria-controls/);
  assert.match(drawer, /aria-expanded/);
  assert.match(drawer, /nav\.inert = !open/);
  assert.match(drawer, /nav\.dataset\.drawerNavigationReady = "true"/);
  assert.match(drawer, /document\.addEventListener\("click", event =>/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /env\(safe-area-inset-top\)/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
});

test("collapsed mobile menu hides labels and drawer restores readable labels", () => {
  assert.match(drawer, /label\.hidden = true/);
  assert.match(drawer, /label\.style\.setProperty\("display", "none", "important"\)/);
  assert.match(drawer, /label\.hidden = false/);
  assert.match(drawer, /label\.style\.removeProperty\("display"\)/);
  assert.doesNotMatch(workspace, /label\.style\.display/);
  assert.match(dashboardUI, /aria-label/);
});

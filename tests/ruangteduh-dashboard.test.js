const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const html = fs.readFileSync("index.html", "utf8");
const dashboard = fs.readFileSync("dashboard-ui.js", "utf8");
const drawer = fs.readFileSync("dashboard-drawer-navigation.js", "utf8");
const workspace = fs.readFileSync("counselor-workspace-redesign.js", "utf8");
const css = fs.readFileSync("ruangteduh-dashboard.css", "utf8");
const shell = fs.readFileSync("sw-v11.js", "utf8");
const assistant = fs.readFileSync("assistant-floating.js", "utf8");
const assistantUi = fs.readFileSync("ruangteduh-dashboard.js", "utf8");

test("RuangTeduh keeps seven authenticated workspace panels and adds Jurnaling Klien and Billing", () => {
  assert.ok(dashboard.includes('displayLabel:"Dashboard"'));
  assert.ok(dashboard.includes('displayLabel:"Alat Test Psikologi"'));
  assert.ok(dashboard.includes('label:"Jurnaling Klien"'));
  assert.ok(dashboard.includes('displayLabel:"Telehealth Session"'));
  assert.ok(dashboard.includes('data-section="billing"'));
  assert.ok(dashboard.includes("if(section.disabled){button.disabled=true;"));
  assert.equal((dashboard.match(/\{id:"(?:overview|psych-tests|client-journaling|documentation|worksheets|adult-record|telehealth-session)"/g) || []).length, 7);
  assert.ok(dashboard.indexOf('id:"psych-tests"') < dashboard.indexOf('id:"client-journaling"'));
  assert.ok(dashboard.indexOf('id:"client-journaling"') < dashboard.indexOf('id:"documentation"'));
  assert.ok(dashboard.includes('aria-current","page"'));
});

test("the responsive purple shell uses a 76px desktop rail and a sub-900px drawer", () => {
  for (const token of ["--rt-purple:#5B3FA0","--rt-purple-dark:#2A1F4D","--rt-purple-text:#4F4670","--rt-purple-light:#E3DDF5","--rt-background:#F6F3FB","--rt-line:#8E84B5","--rt-notification:#C2255C"]) assert.ok(css.includes(token), token);
  assert.ok(css.includes("width:76px!important"));
  assert.ok(css.includes("width:248px!important"));
  assert.ok(css.includes("padding:8px 12px!important"));
  assert.ok(css.includes("width:min(290px,88vw)!important"));
  assert.ok(css.includes("@media (min-width:900px)"));
  assert.ok(css.includes("@media (max-width:899px)"));
  assert.match(drawer, /window\.innerWidth < 900/);
  assert.ok(css.includes("prefers-reduced-motion:reduce"));
});

test("existing profile, notifications, authentication and API-backed dashboard metrics are retained", () => {
  assert.ok(workspace.includes('profile.classList.add("counselor-topbar-profile")'));
  assert.ok(html.includes('id="counselor-profile-avatar"'));
  assert.ok(html.includes('id="btn-counselor-notifications"'));
  assert.ok(html.includes('id="btn-counselor-logout"'));
  for (const id of ["overview-total-clients","overview-total-sessions","overview-completed-sessions","overview-pending-sessions"]) assert.ok(dashboard.includes('id="' + id + '"'));
});

test("AI Copilot keeps its engine while adopting the floating 60px launcher and compact panel", () => {
  assert.ok(assistant.includes('aria-controls="general-ai-assistant-panel"'));
  assert.ok(assistant.includes('panel.inert = !open'));
  assert.ok(assistant.includes('panel.setAttribute("aria-hidden", open ? "false" : "true")'));
  assert.ok(css.includes("width:60px!important"));
  assert.ok(css.includes("min-width:44px!important"));
  assert.ok(css.includes("min-height:44px!important"));
  assert.ok(css.includes("visibility:hidden!important"));
  assert.ok(css.includes("visibility:visible!important"));
  assert.ok(css.includes("3.2s ease-in-out infinite"));
  assert.ok(css.includes("transform:rotate(90deg)!important"));
  assert.ok(css.includes("width:340px!important"));
  assert.ok(css.includes("inset:auto 16px calc(96px + env(safe-area-inset-bottom)) 16px!important"));
  assert.ok(assistantUi.includes('title.textContent.trim() !== "Dashboard"'));
});

test("client result cards keep long names and identifiers inside a bounded row and style activity bars", () => {
  assert.ok(dashboard.includes('className="rt-client-result-row"'));
  assert.ok(dashboard.includes('className="rt-client-result-open"'));
  assert.ok(dashboard.includes('className="rt-client-result-delete"'));
  assert.ok(dashboard.includes('rt-activity-bar'));
  assert.ok(dashboard.includes('bar.setAttribute("aria-label"'));
  assert.ok(css.includes("grid-template-columns:minmax(0,1fr) 76px!important"));
  assert.ok(css.includes("overflow-wrap:anywhere!important"));
  assert.ok(css.includes("width:64px!important"));
  assert.ok(css.includes("linear-gradient(180deg,#FBF9FF 0%,#FFFFFF 100%)"));
});

test("dashboard styling is isolated from login and the new assets are included in the PWA shell", () => {
  assert.ok(css.includes("body.counselor-dashboard-active"));
  assert.ok(!css.includes("body.auth-login-active"));
  assert.ok(html.includes('ruangteduh-dashboard.css?v=20261216-responsive-layout-v4'));
  assert.ok(html.includes("ruangteduh-dashboard.js?v=20261216-rt-dashboard-v1"));
  assert.ok(shell.includes("/ruangteduh-dashboard.css?v=20261216-responsive-layout-v4"));
  assert.ok(shell.includes("/ruangteduh-dashboard.js?v=20261216-rt-dashboard-v1"));
});


test("Billing is an authenticated dashboard workspace with a public tokenized invoice page", () => {
  const billingUi = fs.readFileSync("billing-dashboard.js", "utf8");
  const billingWorker = fs.readFileSync("billing-worker.js", "utf8");
  const billingPublic = fs.readFileSync("billing-public.js", "utf8");
  const billingHtml = fs.readFileSync("billing.html", "utf8");
  const wrangler = fs.readFileSync("wrangler.toml", "utf8");
  assert.ok(dashboard.includes("billingPage.id=\"dashboard-section-billing\""));
  assert.ok(dashboard.includes('data-section="billing"'));
  assert.ok(billingUi.includes("/api/billing/invoices"));
  assert.ok(billingUi.includes("/api/billing/payments/manual"));
  assert.ok(billingWorker.includes("authenticateCounselor"));
  assert.ok(billingWorker.includes("/api/billing/webhook/midtrans"));
  assert.ok(billingWorker.includes("/api/billing/config"));
  assert.ok(billingWorker.includes("MIDTRANS_SIGNATURE_KEY"));
  assert.ok(billingWorker.includes("CLIENT_ACCESS_LOCKS"));
  assert.ok(!billingWorker.includes("BILLING_LEDGER"));
  assert.ok(!wrangler.includes("BILLING_LEDGER"));
  assert.ok(billingPublic.includes("/api/billing/public"));
  assert.ok(billingPublic.includes("/api/billing/config"));
  assert.ok(billingHtml.includes('name="viewport"'));
  assert.ok(wrangler.includes("name = \"CLIENT_ACCESS_LOCKS\""));
  assert.ok(!wrangler.includes("new_sqlite_classes = [\"BillingLedger\"]"));
});

test("Billing never exposes Midtrans credentials in browser assets", () => {
  const browserAssets = fs.readFileSync("billing-dashboard.js", "utf8") + fs.readFileSync("billing-public.js", "utf8") + fs.readFileSync("billing.html", "utf8");
  assert.ok(!browserAssets.includes("MIDTRANS_SERVER_KEY"));
  assert.ok(!browserAssets.includes("MIDTRANS_SIGNATURE_KEY"));
});

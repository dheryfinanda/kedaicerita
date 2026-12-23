import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");

test("Jurnaling Klien is a dedicated counselor dashboard workspace", () => {
  const dashboard = read("dashboard-ui.js");
  assert.match(dashboard, /id:"client-journaling",label:"Jurnaling Klien"[^\n]*nodes:\[journalPanel\]/);
  assert.match(dashboard, /nodes:\[summary\]/);
  assert.doesNotMatch(dashboard, /nodes:\[summary,journalPanel\]/);
  assert.match(dashboard, /document\.querySelectorAll\("#client-journaling-panel"\)/);
  assert.match(dashboard, /journalPanel\.parentElement !== journalPage\) journalPage\.appendChild\(journalPanel\)/);
  assert.doesNotMatch(dashboard, /if \(!journalPanel \|\| !journalPanel\.isConnected\)/);
  assert.doesNotMatch(dashboard, /href="\/jurnal\/" aria-label="Jurnaling Harianku"/);
});

test("Alat Tes Psikologi no longer duplicates the client journal panel", () => {
  const workflow = read("psych-tools-workflow.js");
  assert.doesNotMatch(workflow, /psych-tools-journal-card|psych-tools-share-journal|psych-tools-open-journal-review/);
  assert.match(workflow, /"5\. Kepribadian, Preferensi & Pola Relasi"/);
  assert.match(workflow, /const menuNumber = index \+ 1/);
});

test("Jurnaling Klien provides its own client-link controls", () => {
  const journal = read("client-journaling-v20261210.js");
  assert.match(journal, /id="j30-link-create" class="j30b" type="button"/);
  assert.match(journal, /el\("j30-link"\)\.hidden=false;el\("j30-link-copy"\)\.hidden=false/);
});

test("fallback dashboard keeps the same separate Jurnaling Klien workspace", () => {
  const recovery = read("dashboard-recovery.js");
  assert.match(recovery, /id:"client-journaling", label:"Jurnaling Klien"[^\n]*nodes:\[journal\]/);
  assert.match(recovery, /nodes:\[summary\]/);
  assert.doesNotMatch(recovery, /nodes:\[summary, journal\]/);
});

test("client-facing 30-day journal PWA remains intact", () => {
  const page = read("jurnal/index.html");
  const serviceWorker = read("sw-v11.js");
  assert.match(page, /<title>Jurnaling Harianku — 30 Hari<\/title>/);
  assert.match(page, /src="\/client-journaling-v20261210\.js"/);
  assert.match(serviceWorker, /2026-12-16: force the installed PWA shell to refresh cached dashboard assets/);
});

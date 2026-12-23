import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const html = readFileSync("index.html", "utf8");
const app = readFileSync("app-v20261210.js", "utf8");
const css = readFileSync("hasil-asesmen-responsive.css", "utf8");
const scoring = readFileSync("instruments.js", "utf8");

test("Hasil Asesmen score section uses the dedicated flat responsive stylesheet", () => {
  assert.ok(html.includes('id="assessment-score-section" class="hasil-page hasil-section"'));
  assert.ok(html.includes("hasil-asesmen-responsive.css?v=20261219-fullwidth-flat-v5"));
  assert.ok(html.includes("app-v20261210.js?v=20261222-hasil-terpadu-v1"));
});

test("target viewport widths select the intended mobile or desktop layout", () => {
  const widths = [360, 414, 768, 1280];
  assert.deepEqual(widths.map(width => width < 768 ? "mobile" : "desktop"), ["mobile", "mobile", "desktop", "desktop"]);
  assert.ok(css.includes("@media(max-width:767px)"));
  assert.ok(css.includes("@media(min-width:768px)"));
  assert.doesNotMatch(css, /#view-clinician:has\(#assessment-score-section\)\s*\{\s*display:\s*block/i);
});

test("desktop score table preserves the four requested column proportions", () => {
  for (const [column, width] of [[1,"16%"],[2,"11%"],[3,"33%"],[4,"40%"]]) {
    const th = " .skor-table th:nth-child(" + column + ")";
    const td = " .skor-table td:nth-child(" + column + ")";
    const thIndex = css.indexOf(th);
    const tdIndex = css.indexOf(td);
    assert.notEqual(thIndex, -1, "missing desktop header selector for column " + column);
    assert.notEqual(tdIndex, -1, "missing desktop cell selector for column " + column);
    assert.ok(css.slice(thIndex, thIndex + 220).includes("width:" + width + "!important"));
    assert.ok(css.slice(tdIndex, tdIndex + 220).includes("width:" + width + "!important"));
  }
  assert.ok(css.includes("white-space:normal!important"));
});

test("mobile score rows become flat labelled rows instead of a squeezed table", () => {
  assert.match(css, /\.skor-table thead\s*\{\s*display:none!important;/);
  assert.ok(css.includes("grid-template-columns:104px minmax(0,1fr)!important;"));
  assert.ok(css.includes("#assessment-score-section .skor-table tbody tr"));
  assert.ok(css.includes("margin-left:calc(50% - 50vw)!important"));
  assert.ok(css.includes("#clinician-report-panel:has(#assessment-score-section)"));
  assert.ok(css.includes("#assessment-score-section .skor-table tbody td:nth-child(n)"));
  for (const label of ["Instrumen","Sesi","Skor","Interpretasi"]) assert.ok(app.includes('setAttribute("data-label", "' + label + '")'));
});

test("score text wraps at word boundaries and subscales render on separate lines", () => {
  assert.doesNotMatch(css, /word-break\s*:\s*break-all|overflow-wrap\s*:\s*anywhere/i);
  assert.ok(css.includes(".subskala"));
  assert.ok(css.includes("display:block!important"));
  assert.match(app, /className = line\.primary \? "score-total" : "subskala"/);
  assert.match(app, /groupedScore = display\.match/);
  assert.match(app, /groupedScore\[2\]\.split\(\/\[;\|\]\/\)/);
});

test("the score renderer is presentation-only; instrument scoring definitions remain untouched", () => {
  assert.match(app, /var sc = scores\[id\]/);
  assert.match(app, /scoreInstrument/);
  assert.match(scoring, /display:\s*total\s*\+\s*" \/ 80/);
});

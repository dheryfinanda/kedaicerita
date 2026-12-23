const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const workflow = fs.readFileSync(".github/workflows/android-apk.yml", "utf8");

test("Android APK workflow uses maintained Node 24-compatible GitHub Actions", () => {
  assert.ok(workflow.includes("actions/checkout@v7"));
  assert.ok(workflow.includes("actions/setup-java@v6"));
  assert.ok(workflow.includes("gradle/actions/setup-gradle@v6"));
  assert.ok(workflow.includes("actions/upload-artifact@v7"));
  assert.ok(workflow.includes("pull_request:"), "Android builds must run before merging Android or workflow changes.");
  assert.equal(workflow.includes("actions/checkout@v4"), false);
  assert.equal(workflow.includes("actions/setup-java@v4"), false);
  assert.equal(workflow.includes("actions/upload-artifact@v4"), false);
  assert.equal(workflow.includes("gradle/actions/setup-gradle@v4"), false);
});

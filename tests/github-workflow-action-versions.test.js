const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const workflowDirectory = path.join(process.cwd(), ".github", "workflows");
const workflowFiles = fs.readdirSync(workflowDirectory).filter(file => /\.ya?ml$/i.test(file));
const workflows = workflowFiles.map(file => ({
  file,
  content: fs.readFileSync(path.join(workflowDirectory, file), "utf8")
}));

test("all GitHub workflows use maintained Node 24-compatible action majors", () => {
  assert.ok(workflows.length >= 5, "Expected all application workflows to be inspected.");
  const combined = workflows.map(item => item.content).join("\n");
  for (const legacy of [
    "actions/checkout@v4",
    "actions/setup-node@v4",
    "actions/setup-java@v4",
    "actions/upload-artifact@v4",
    "gradle/actions/setup-gradle@v4"
  ]) {
    assert.equal(combined.includes(legacy), false, "Legacy action remains: " + legacy);
  }
});

test("Android build and artifact upload use the maintained action majors", () => {
  const android = workflows.find(item => item.file === "android-apk.yml");
  assert.ok(android, "Android APK workflow must exist.");
  assert.ok(android.content.includes("actions/checkout@v7"));
  assert.ok(android.content.includes("actions/setup-java@v6"));
  assert.ok(android.content.includes("gradle/actions/setup-gradle@v6"));
  assert.ok(android.content.includes("actions/upload-artifact@v7"));
});


test("every validated push to main requires production deployment, including docs, tests and workflow-only commits", () => {
  const main = workflows.find(item => item.file === "main.yml");
  assert.ok(main, "Main validation and deployment workflow must exist.");
  assert.match(main.content, /outputs:\s*\n\s*deploy_required:/);
  assert.match(main.content, /Detect production deployment changes/);
  assert.match(main.content, /echo ["']deploy_required=true["'] >> ["']\$GITHUB_OUTPUT["']/);
  assert.match(main.content, /Production deployment required: true \(all validated main pushes\)/);
  assert.match(main.content, /if: github\.event_name == 'push' && github\.ref == 'refs\/heads\/main' && needs\.validate\.outputs\.deploy_required == 'true'/);
  assert.doesNotMatch(main.content, /PRODUCTION_DEPLOYMENT_APPROVED/);
  assert.doesNotMatch(main.content, /\*\.md\|docs\/\*\|tests\/\*\|android\/\*\|\.github\/\*\|\.gitignore/);
});

test("both Cloudflare deployment paths share fail-closed token verification and keep deployment credentials out of Worker code", () => {
  const main = workflows.find(item => item.file === "main.yml");
  const manual = workflows.find(item => item.file === "deploy-cloudflare.yml");
  const verifier = fs.readFileSync(path.join(process.cwd(), ".github", "scripts", "verify-cloudflare-token.sh"), "utf8");
  const wrangler = fs.readFileSync(path.join(process.cwd(), "wrangler.toml"), "utf8");
  const worker = fs.readFileSync(path.join(process.cwd(), "worker.js"), "utf8");
  assert.ok(main && manual, "Automatic and manual deployment workflows must exist.");
  assert.match(main.content, /bash \.github\/scripts\/verify-cloudflare-token\.sh/);
  assert.match(manual.content, /bash \.github\/scripts\/verify-cloudflare-token\.sh/);
  assert.match(verifier, /tokens\/verify/);
  assert.match(verifier, /Workers Editor/);
  assert.match(verifier, /CLOUDFLARE_API_TOKEN/);
  assert.doesNotMatch(wrangler, /CLOUDFLARE_API_TOKEN/);
  assert.doesNotMatch(worker, /env\.CLOUDFLARE_API_TOKEN/);
});

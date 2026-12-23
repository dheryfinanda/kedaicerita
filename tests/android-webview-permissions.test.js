const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const java = fs.readFileSync("android/app/src/main/java/id/my/asesmenklinis/MainActivity.java", "utf8");
const manifest = fs.readFileSync("android/app/src/main/AndroidManifest.xml", "utf8");

test("Android WebView grants camera and microphone only to Jitsi after Android runtime consent", () => {
  assert.ok(manifest.includes("android.permission.CAMERA"));
  assert.ok(manifest.includes("android.permission.RECORD_AUDIO"));
  assert.ok(java.includes("private boolean isAllowedMediaOrigin(Uri origin)"));
  assert.ok(java.includes('"meet.jit.si"'));
  assert.ok(java.includes("request.grant(approved.toArray(new String[0]))"));
  assert.ok(java.includes("requestPermissions(permissions.toArray(new String[0]), MEDIA_PERMISSION_REQUEST)"));
  assert.ok(java.includes("pending.deny()"));
  assert.ok(java.includes("checkSelfPermission(android.Manifest.permission.CAMERA)"));
  assert.ok(java.includes("checkSelfPermission(android.Manifest.permission.RECORD_AUDIO)"));
});

test("Android WebView retains safe browsing and trusted-origin navigation", () => {
  assert.match(java, /setSafeBrowsingEnabled\(true\)/);
  assert.match(java, /MIXED_CONTENT_NEVER_ALLOW/);
  assert.match(java, /APP_HOST\.equals\(host\) \|\| WWW_HOST\.equals\(host\)/);
  assert.match(java, /onReceivedSslError/);
});

const worker = fs.readFileSync("worker.js", "utf8");

test("all Worker responses deny camera and microphone access", () => {
  assert.match(worker, /headers\.set\("Permissions-Policy", "geolocation=\(\)"\)/);
  assert.match(worker, /"Permissions-Policy": "geolocation=\(\)"/);
  assert.doesNotMatch(worker, /Permissions-Policy[^\n]*(?:camera|microphone)/i);
});

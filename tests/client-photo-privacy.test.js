import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const appHtml = readFileSync("index.html", "utf8");
const counselorUi = readFileSync("client-records-v20261210.js", "utf8");
const worker = readFileSync("worker.js", "utf8");
const clientJournal = readFileSync("jurnal/index.html", "utf8");

test("client photo upload is mounted only in the authenticated counselor workspace", () => {
  assert.match(appHtml, /client-records-v20261210\.js/);
  assert.match(counselorUi, /cw-client-photo-input/);
  assert.match(counselorUi, /Upload Foto Klien/);
  assert.match(counselorUi, /Hanya terlihat di ruang kerja konselor/);
  assert.match(counselorUi, /addEventListener\("change",uploadPhoto\)/);
  assert.doesNotMatch(clientJournal, /cw-client-photo-input|Upload Foto Klien|clinical-photo:/);
});

test("client photo API requires counselor authentication and stores by Client ID in private KV", () => {
  assert.match(worker, /clinicalPhotoMatch[\s\S]{0,240}handleClinicalClientPhoto/);
  const start = worker.indexOf("async function handleClinicalClientPhoto");
  const end = worker.indexOf("async function handleClinicalSessionSave", start);
  assert.ok(start >= 0 && end > start, "photo handler must exist");
  const handler = worker.slice(start, end);
  assert.match(handler, /verifyClinicalUnlock\(request, env\)/);
  assert.match(handler, /validClientId\(clientId\)/);
  assert.match(handler, /callClientAccessLock/);
  assert.match(handler, /clinical_client_photo_update/);
  const doStart = worker.indexOf('if (body.type === "clinical_client_photo_update")');
  const doEnd = worker.indexOf('if (body.type === "client_record_share_update")', doStart);
  assert.ok(doStart >= 0 && doEnd > doStart, "photo mutation must be handled by ClientAccessLock");
  const operation = worker.slice(doStart, doEnd);
  assert.match(operation, /blockConcurrencyWhile/);
  assert.match(operation, /clinical-photo:/);
  assert.match(operation, /clinical-profile:/);
  assert.match(operation, /kv\.put/);
  assert.match(handler, /350000/);
  assert.doesNotMatch(handler, /https?:\/\//);
});

test("photo upload compresses images locally before sending them to the counselor API", () => {
  const start = counselorUi.indexOf("async function uploadPhoto");
  const end = counselorUi.indexOf("// The integrated results list", start);
  assert.ok(start >= 0 && end > start, "upload handler must exist");
  const handler = counselorUi.slice(start, end);
  assert.match(handler, /createElement\("canvas"\)/);
  assert.match(handler, /toDataURL\("image\/jpeg"/);
  assert.match(handler, /\/api\/clients\/.*\/photo/);
  assert.match(handler, /350000/);
});

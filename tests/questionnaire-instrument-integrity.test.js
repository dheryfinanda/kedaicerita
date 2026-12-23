const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const appSourceText = fs.readFileSync("app.js", "utf8");
const appBundle = fs.readFileSync("app-v20261210.js", "utf8");
const worker = fs.readFileSync("worker.js", "utf8");
const instrumentsSource = fs.readFileSync("instruments.js", "utf8");
const html = fs.readFileSync("index.html", "utf8");
const personalityPage = fs.readFileSync("personality.html", "utf8");
const sw = fs.readFileSync("sw-v11.js", "utf8");

function between(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, "Missing start marker: " + startMarker);
  const end = source.indexOf(endMarker, start);
  assert.notEqual(end, -1, "Missing end marker: " + endMarker);
  return source.slice(start, end);
}

const instrumentSandbox = { window: {} };
vm.runInNewContext(instrumentsSource + "\n" + fs.readFileSync("communication-instruments.js", "utf8") + "\n" + fs.readFileSync("cognitive-instruments.js", "utf8") + "\n" + fs.readFileSync("session16-personality-instruments.js", "utf8") + "\n" + fs.readFileSync("mbti-instrument.js", "utf8") + "\n" + fs.readFileSync("session17-soft-skills-instruments.js", "utf8") + "\n" + fs.readFileSync("session18-self-protection-instruments.js", "utf8") + "\n" + fs.readFileSync("session19-sleep-recovery-instruments.js", "utf8") + "\n" + fs.readFileSync("session20-grief-adaptation-instruments.js", "utf8") + "\n" + fs.readFileSync("session21-academic-occupational-instruments.js", "utf8") + "\n" + fs.readFileSync("session22-meaning-values-purpose-instruments.js", "utf8") + "\n" + fs.readFileSync("session23-digital-wellbeing-instruments.js", "utf8") + "\n" + fs.readFileSync("session24-social-welfare-instruments.js", "utf8") + "\n" + fs.readFileSync("session25-trauma-instruments.js", "utf8") + "\n" + fs.readFileSync("session25-clinical-instruments.js", "utf8") + "\n" + fs.readFileSync("session25-narrative-exploration.js", "utf8") + "\nglobalThis.__catalog = INSTRUMENTS;", instrumentSandbox);
const catalog = instrumentSandbox.__catalog;

const configSource = between(appSourceText, "const SESSION_CONFIG = {", "\n};") + "\n};";
const configSandbox = {};
vm.runInNewContext(configSource + "\nglobalThis.__config = SESSION_CONFIG;", configSandbox);
const sessionConfig = configSandbox.__config;

const validationStart = worker.indexOf("  const schemas = {", worker.indexOf("function validateSessionSubmission"));
assert.notEqual(validationStart, -1, "Worker session schema is required");
const validationEnd = worker.indexOf("\n  };", validationStart);
assert.notEqual(validationEnd, -1, "Worker session schema closing brace is required");
const schemaSource = worker.slice(validationStart, validationEnd + 5)
  .replace("const schemas =", "globalThis.__workerSchemas =");
const workerSandbox = {};
vm.runInNewContext(schemaSource, workerSandbox);
const workerSchemas = workerSandbox.__workerSchemas;

test("all 25 sessions map to their own complete instrument banks and exact Worker schemas", () => {
  const sessionKeys = Object.keys(sessionConfig);
  assert.deepEqual(sessionKeys, Array.from({ length: 25 }, (_, index) => "sesi" + (index + 1)));
  const assignedInstrumentIds = new Map();
  const promptOwners = new Map();
  let instrumentCount = 0;
  let totalPromptCount = 0;

  for (const sessionKey of sessionKeys) {
    const config = sessionConfig[sessionKey];
    assert.ok(config && Array.isArray(config.instruments) && config.instruments.length > 0, sessionKey + " needs instruments");
    const configuredIds = [...config.instruments].sort();
    const validatedIds = Object.keys(workerSchemas[sessionKey] || {}).sort();
    assert.deepEqual(configuredIds, validatedIds, sessionKey + " frontend and Worker instrument IDs must match");

    for (const instrumentId of config.instruments) {
      assert.equal(assignedInstrumentIds.has(instrumentId), false, instrumentId + " must belong to one session only");
      assignedInstrumentIds.set(instrumentId, sessionKey);
      instrumentCount += 1;

      const instrument = catalog[instrumentId];
      assert.ok(instrument, sessionKey + " is missing " + instrumentId);
      assert.ok(typeof instrument.title === "string" && instrument.title.trim(), instrumentId + " title");
      assert.ok(typeof instrument.clientInstruction === "string" && instrument.clientInstruction.trim(), instrumentId + " instructions");
      assert.ok(Array.isArray(instrument.items) && instrument.items.length > 0, instrumentId + " item bank");
      assert.ok(Array.isArray(instrument.scale) && instrument.scale.length > 1, instrumentId + " response scale");

      for (const item of instrument.items) {
        const prompt = String(item).normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase("id-ID");
        assert.ok(prompt, instrumentId + " contains a blank prompt");
        const promptKey = instrumentId + "::" + prompt;
        assert.equal(promptOwners.has(promptKey), false,
          "Repeated question found within " + sessionKey + "/" + instrumentId + ": " + prompt);
        promptOwners.set(promptKey, { sessionKey, instrumentId });
        totalPromptCount += 1;
      }
    }
  }

  assert.equal(instrumentCount, 73, "The 25-session catalogue must expose 73 distinct instruments");
  assert.equal(totalPromptCount, 1572, "All 25-session instrument prompts must be registered");
});

test("new links carry a session marker and refuse any server-issued session mismatch", () => {
  assert.match(appSourceText, /data\.type !== type/);
  assert.match(appSourceText, /data\.module !== expectedModule/);
  assert.match(appSourceText, /data\.sessionKey !== expectedSessionKey/);
  assert.match(appSourceText, /url\.searchParams\.set\("session", expectedSessionKey\)/);
  assert.match(appSourceText, /resolved\.sessionKey !== expectedSessionKey/);
  assert.match(appSourceText, /var linkedSession = state\.questionnaireCode/);
  assert.match(appSourceText, /Reassert the signed invite after any server-record hydration/);
  assert.match(appBundle, /Reassert the signed invite after any server-record hydration/);
  assert.equal(appSourceText, appBundle, "the deployed app bundle must match the canonical session-safe source");
  assert.match(appSourceText, /resolved\.type === resolved\.sessionKey/);
  assert.match(appBundle, /data\.sessionKey !== expectedSessionKey/);
  assert.match(appBundle, /url\.searchParams\.set\("session", expectedSessionKey\)/);
  assert.match(appBundle, /resolved\.sessionKey !== expectedSessionKey/);
  assert.match(worker, /link\.type === link\.sessionKey/);
  assert.match(worker, /questionnaireLink\.sessionKey !== sessionKey/);
});

test("legacy generic menu cannot route a client to the last globally allowed session", () => {
  const menuStart = appSourceText.indexOf("function renderClientQuestionnaireMenu()");
  const selectorStart = appSourceText.indexOf("async function handleSelectSession(", menuStart);
  const selectorEnd = appSourceText.indexOf("function getQuestionQueueItemKey(", selectorStart);
  const menu = appSourceText.slice(menuStart, selectorStart);
  const selector = appSourceText.slice(selectorStart, selectorEnd);
  assert.doesNotMatch(menu, /serverRecord\.allowedSession|SESSION_CONFIG\[allowedSession\]|handleSelectSession\(allowedSession\)/);
  assert.match(menu, /state\.questionnaireCode && state\.questionnaireLink/);
  assert.match(menu, /Tautan menu umum sudah tidak digunakan/);
  assert.match(selector, /!isSessionModule && !isSpecialModule/);
  assert.match(selector, /sessionKey === signedLink\.sessionKey/);
  assert.doesNotMatch(selector, /sessionKey = "sesi1"/);
  assert.match(appSourceText, /Gunakan tautan khusus per sesi yang diterbitkan konselor/);
  assert.equal(appSourceText, appBundle, "canonical app and production bundle must be byte-identical");
});

test("the respondent sees the selected session and instrument section in the question header", () => {
  assert.match(appSourceText, /var activeSessionConfig = SESSION_CONFIG\[state\.meta\.activeSessionKey\]/);
  assert.match(appSourceText, /activeSessionConfig \? activeSessionConfig\.label \+ " — " : ""/);
  assert.match(appSourceText, /\+ item\.sectionTitle/);
  assert.match(appBundle, /var activeSessionConfig = SESSION_CONFIG\[state\.meta\.activeSessionKey\]/);
  assert.match(appBundle, /activeSessionConfig \? activeSessionConfig\.label \+ " — " : ""/);
  assert.match(appBundle, /\+ item\.sectionTitle/);
});

test("production HTML and PWA shell request the refreshed integrity-checked assets", () => {
  assert.match(html, /instruments\.js\?v=20261215-sesi25-explicit-skip-v2/);
  assert.match(html, /communication-instruments\.js\?v=20261212-sesi16-v1/);
  assert.match(html, /session16-personality-instruments\.js\?v=20261212-sesi16-personality-v1/);
  assert.doesNotMatch(html, /mbti-instrument\.js/);
  assert.match(html, /session16-counselor-guide\.js\?v=20261212-sesi16-guide-v1/);
  assert.match(html, /session25-clinical-instruments\.js\?v=20261215-sesi25-ssct60-v1/);
  assert.match(html, /app-v20261210\.js\?v=20261222-hasil-terpadu-v1/);
  assert.match(html, /clinical-hub-bootstrap\.js\?v=15-sessions25-narrative/);
  assert.match(sw, /asesmen-klinis-shell-v81-hasil-terpadu-v1-/);
  assert.match(sw, /app-v20261210\.js\?v=20261222-hasil-terpadu-v1/);
  assert.match(sw, /instruments\.js\?v=20261215-sesi25-explicit-skip-v2/);
  assert.match(sw, /communication-instruments\.js\?v=20261212-sesi16-v1/);
  assert.match(sw, /session16-personality-instruments\.js\?v=20261212-sesi16-personality-v1/);
  assert.match(sw, /mbti-instrument\.js\?v=menu6-mbti40-v4/);
  assert.match(personalityPage, /personality-client\.js\?v=menu6-mbti40-v4/);
  assert.match(sw, /personality-client\.js\?v=menu6-mbti40-v4/);
  assert.match(sw, /session16-counselor-guide\.js\?v=20261212-sesi16-guide-v1/);
  assert.match(sw, /session25-clinical-instruments\.js\?v=20261215-sesi25-ssct60-v1/);
  assert.match(sw, /clinical-hub-bootstrap\.js\?v=15-sessions25-narrative/);
});

test("AI draft context accepts every stored instrument ID across all questionnaire sessions", () => {
  assert.doesNotMatch(worker, /allowedContextIdsBySession/);
  const marker = "const storedAnswerIds = new Set(Object.keys(submittedSession.answers || {}));";
  const start = worker.indexOf(marker);
  assert.notEqual(start, -1, "AI instrument context must be bound to server-stored answer IDs");
  const contextBlock = worker.slice(start, start + 1400);
  assert.match(contextBlock, /body\.instrumentContext/);
  assert.match(contextBlock, /storedAnswerIds\.has\(String\(item\.id \|\| ""\)\)/);
  assert.match(contextBlock, /const serverValues=submittedSession\.answers\[id\]/);
  assert.match(contextBlock, /response:Array\.isArray\(serverValues\)\?serverValues\[index\]:null/);
  assert.match(contextBlock, /slice\(0,100\)/);
  assert.doesNotMatch(contextBlock, /response:\s*entry\.response/);
  assert.match(contextBlock, /const storedAnswerIds = new Set\(Object\.keys\(submittedSession\.answers \|\| \{\}\)\)/);
  assert.match(contextBlock, /storedAnswerIds\.has\(String\(item\.id \|\| ""\)\)/);
  assert.match(contextBlock, /const serverValues=submittedSession\.answers\[id\]/);
});


test("Cloudflare clinical adapter accepts Workers AI chat-completion response shapes", async () => {
  const source = fs.readFileSync("multi-provider-tri-ai.js", "utf8");
  const moduleUrl = "data:text/javascript;base64," + Buffer.from(source, "utf8").toString("base64");
  const { createCloudflareAiAdapter } = await import(moduleUrl);
  const model = "@cf/qwen/qwen3.8-27b";

  const topLevel = createCloudflareAiAdapter({
    aiBinding: { run: async () => ({ choices: [{ message: { content: "synthetic top-level response" } }] }) },
    model
  });
  assert.equal(await topLevel({ prompt: "synthetic test" }), "synthetic top-level response");

  const wrapped = createCloudflareAiAdapter({
    aiBinding: { run: async () => ({ result: { choices: [{ message: { content: "synthetic wrapped response" } }] } }) },
    model
  });
  assert.equal(await wrapped({ prompt: "synthetic test" }), "synthetic wrapped response");

  const legacy = createCloudflareAiAdapter({
    aiBinding: { run: async () => ({ response: "synthetic legacy response" }) },
    model
  });
  assert.equal(await legacy({ prompt: "synthetic test" }), "synthetic legacy response");
});


test("Qwen clinical model requires explicit model-specific license approval", () => {
  assert.match(worker, /cloudflareModelLicenseApproved = !\/qwen\/i\.test\(cloudflareModel\) \|\|/);
  assert.match(worker, /env\.AI_CLINICAL_QWEN_LICENSE_APPROVED === "true"/);
  assert.match(worker, /cloudflareModelLicenseApproved,/);
  assert.match(worker, /modelLicenseApproved: cloudflareModelLicenseApproved/);
});


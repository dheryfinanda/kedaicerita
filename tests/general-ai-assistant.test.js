const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const worker = fs.readFileSync("worker.js", "utf8");
const ui = fs.readFileSync("assistant-floating.js", "utf8");
const html = fs.readFileSync("index.html", "utf8");
const app = fs.readFileSync("app.js", "utf8");
const dashboardUi = fs.readFileSync("dashboard-ui.js", "utf8");
const adapter = fs.readFileSync("assistant-provider-adapters.js", "utf8");
const wrangler = fs.readFileSync("wrangler.toml", "utf8");

test("general assistant endpoints are separate from the clinical AI endpoint", () => {
  assert.match(worker, /\/api\/assistant\/status/);
  assert.match(worker, /\/api\/assistant\/chat/);
  assert.match(worker, /handleGeneralAssistantChat/);
  assert.match(worker, /handleAiClinicalAssistant/);
  assert.doesNotMatch(wrangler, /DPA_APPROVED_PROVIDERS/);
});

test("general assistant requires counselor authentication and explicit privacy acknowledgement", () => {
  const start = worker.indexOf("async function handleGeneralAssistantChat");
  const end = worker.indexOf("\nasync function handleAiClinicalAssistant", start);
  assert.ok(start >= 0 && end > start);
  const handler = worker.slice(start, end);
  assert.match(handler, /authenticateCounselor\(request, env\)/);
  assert.match(handler, /body\.privacyAcknowledged !== true/);
  assert.match(handler, /containsPotentialClientData\(messages\)/);
  assert.match(handler, /ASSISTANT_POTENTIAL_CLIENT_DATA/);
});

test("general assistant never loads client, assessment, or report records and does not persist chat", () => {
  const start = worker.indexOf("async function handleGeneralAssistantChat");
  const end = worker.indexOf("\nasync function handleAiClinicalAssistant", start);
  const handler = worker.slice(start, end);
  assert.doesNotMatch(handler, /ASESMEN_KV\.(get|put)/);
  assert.doesNotMatch(handler, /clientId|sessionKey|clinical-report/);
  assert.match(handler, /conversationStorage: "browser_memory_only"/);
});

test("automatic mode falls back only through owner-enabled configured providers", () => {
  assert.match(worker, /getGeneralAssistantProviderOrder\(env\)/);
  assert.match(worker, /for \(const provider of available\)/);
  assert.match(worker, /fallbackUsed: failures\.length > 0/);
  assert.match(adapter, /AI_ASSISTANT_OPENAI_ENABLED/);
  assert.match(adapter, /AI_ASSISTANT_ANTHROPIC_ENABLED/);
  assert.match(adapter, /AI_ASSISTANT_GEMINI_ENABLED/);
  assert.match(adapter, /AI_ASSISTANT_CLOUDFLARE_ENABLED/);
});

test("comparison calls each enabled provider in parallel and returns partial failures", () => {
  assert.match(worker, /Promise\.all\(available\.map/);
  assert.match(worker, /successfulProviders/);
  assert.match(worker, /failedProviders/);
});

test("general assistant rate limit fails closed when Durable Objects are unavailable", () => {
  assert.match(worker, /general-assistant-rate-/);
  assert.match(worker, /ASSISTANT_RATE_LIMIT_UNAVAILABLE/);
  assert.match(worker, /maxAttempts: compareMode \? 30 : 200/);
});

test("production Copilot runs Cloudflare, Gemini and OpenRouter in failover order", () => {
  assert.match(wrangler, /AI_ASSISTANT_OPENAI_ENABLED = "true"/);
  assert.match(wrangler, /AI_ASSISTANT_GEMINI_ENABLED = "true"/);
  assert.match(wrangler, /AI_ASSISTANT_CLOUDFLARE_ENABLED = "true"/);
  assert.match(wrangler, /AI_ASSISTANT_ANTHROPIC_ENABLED = "true"/);
  assert.match(wrangler, /AI_ASSISTANT_AUTO_ORDER = "cloudflare,openrouter,openai,anthropic,groq,gemini"/);
  assert.match(wrangler, /AI_ASSISTANT_CLOUDFLARE_MODEL = "@cf\/openai\/gpt-oss-20b"/);
  assert.match(wrangler, /AI_ASSISTANT_OPENROUTER_ENABLED = "true"/);
  assert.match(adapter, /openrouter: \{/);
  assert.doesNotMatch(wrangler, /DPA_APPROVED_PROVIDERS/);
});

test("floating assistant is only visible inside an authenticated counselor dashboard", () => {
  assert.match(ui, /asesmen_counselor_token/);
  assert.match(ui, /view-clinician/);
  assert.match(ui, /clinician-auth-box/);
  assert.match(ui, /clinician-report-panel/);
  assert.match(ui, /client-entry/);
  assert.match(ui, /client-questionnaire-protected/);
  assert.match(ui, /document.body.classList.contains\("client-questionnaire-protected"\)/);
  assert.match(ui, /view-quiz/);
  assert.match(ui, /view-portal/);
  assert.match(ui, /textContent = normalizeAssistantDisplayText\(content\)/);
  assert.match(html, /assistant-floating\.js/);
  assert.match(html, /assistant-floating\.css/);
});

test("AI Copilot launcher follows authenticated dashboard state and uses the app session bridge", () => {
  const start = ui.indexOf("const canShow =");
  const end = ui.indexOf("\n  };", start) + 5;
  assert.ok(start >= 0 && end > start);
  const visibilityGate = ui.slice(start, end);
  assert.match(visibilityGate, /visible\(view\)/);
  assert.match(visibilityGate, /auth\.classList\.contains\("hidden"\)/);
  assert.match(visibilityGate, /visible\(dashboard\)/);
  assert.doesNotMatch(visibilityGate, /token\(\)/);
  assert.match(ui, /AsesmenCounselorSession/);
  assert.match(app, /window\.AsesmenCounselorSession = Object\.freeze/);
  assert.match(app, /state\.clinicianUnlocked && state\.counselorToken/);
  assert.match(ui, /document\.addEventListener\("app:viewchange", refreshVisibility\)/);
});

test("floating assistant docks relative to the clean counselor sidebar without overriding its geometry", () => {
  const css = fs.readFileSync("assistant-floating.css", "utf8");
  const cleanWorkspace = fs.readFileSync("clinical-workspace-clean.css", "utf8");
  assert.match(css, /z-index:2147483000!important/);
  assert.match(cleanWorkspace, /#counselor-bottom-nav\.dashboard-section-nav/);
  assert.match(cleanWorkspace, /z-index:1100!important/);
  assert.match(cleanWorkspace, /width:var\(--ak-shell-sidebar\)!important/);
  assert.match(ui, /getBoundingClientRect\(\)/);
  assert.match(ui, /viewportWidth - navRect\.right \+ 8/);
  assert.match(ui, /viewportHeight - navRect\.top \+ 12/);
  assert.match(ui, /setProperty\("bottom", bottom \+ "px", "important"\)/);
  assert.match(ui, /setProperty\("right", right \+ "px", "important"\)/);
  assert.match(ui, /setProperty\("z-index", "2147483000", "important"\)/);
  assert.match(ui, /toggle\.classList\.toggle\("is-active", open\)/);
  assert.match(ui, /addEventListener\("resize", syncFloatingPosition/);
  assert.match(ui, /childList: true, subtree: true/);
  assert.match(html, /clinical-workspace-clean\.css\?v=20261216-clean-shell-v1/);
  assert.match(html, /assistant-floating\.css\?v=20261222-hasil-terpadu-v1/);
  assert.match(html, /assistant-floating\.js\?v=20261222-hasil-terpadu-v1/);
});

test("floating assistant never reads app state or includes client data in its API payload", () => {
  assert.doesNotMatch(ui, /state\.clientId|state\.serverRecord|client-session|clinical-report/);
  assert.doesNotMatch(ui, /gaa-privacy-ack|privacyAcknowledgment/);
  assert.match(ui, /class="gaa-privacy-note"/);
  assert.match(ui, /const privacyAcknowledged = true/);
  assert.match(ui, /privacyAcknowledged,/);
  assert.match(worker, /body\.privacyAcknowledged !== true/);
  assert.match(worker, /containsPotentialClientData\(messages\)/);
  const privacyCss = fs.readFileSync("assistant-floating.css", "utf8");
  assert.match(privacyCss, /\.gaa-privacy-note/);
  assert.match(ui, /messages: boundedHistory/);
  assert.match(ui, /const recentMessages = attachment \? state\.messages\.slice\(-2\) : state\.messages\.slice\(-10\)/);
  assert.match(ui, /historyLength > 15000/);
});

test("privacy filter rejects high-confidence client identifiers but permits general education", () => {
  const start = worker.indexOf("function containsPotentialClientData");
  const end = worker.indexOf("\n}", start) + 2;
  assert.ok(start >= 0 && end > start);
  const sandbox = {};
  vm.runInNewContext(worker.slice(start, end) + "\nglobalThis.containsPotentialClientData = containsPotentialClientData;", sandbox);
  assert.equal(sandbox.containsPotentialClientData([{ role: "user", content: "Jelaskan teori kognitif dalam psikologi." }]), false);
  assert.equal(sandbox.containsPotentialClientData([{ role: "user", content: "Kontak klien 081234567890" }]), true);
  assert.equal(sandbox.containsPotentialClientData([{ role: "user", content: "NIK 3201010101010001" }]), true);
  assert.equal(sandbox.containsPotentialClientData([{ role: "user", content: "Email klien: user@example.com" }]), true);
  assert.equal(sandbox.containsPotentialClientData([{ role: "user", content: "ID CLI-12345678" }]), true);
  for (const content of ["Klien saya bernama Budi Santoso, skor PHQ-9 18", "Pasien saya usia 27, HIV positif. Apa analisanya?", '{"clientName":"Sari","completedSessions":["sesi1"]}']) {
    assert.equal(sandbox.containsPotentialClientData([{ role: "user", content }]), true, content);
  }
  assert.equal(sandbox.containsPotentialClientData([{ role: "user", content: "Bagaimana cara mendampingi klien dengan HIV yang cemas?" }]), false);
});



test("Copilot has no topic restriction but still refuses pasted client data", () => {
  assert.doesNotMatch(worker, /isAllowedCopilotTopic|ASSISTANT_TOPIC_OUT_OF_SCOPE/);
  assert.match(worker, /ASSISTANT_POTENTIAL_CLIENT_DATA/);
});

test("external web search backend is exposed as an opt-in toggle", () => {
  assert.match(worker, /callGeneralAssistantWebSearch/);
  assert.match(worker, /https:\/\/openrouter\.ai\/api\/v1\/chat\/completions/);
  assert.match(worker, /type: "openrouter:web_search"/);
  assert.match(worker, /message\.annotations/);
  assert.match(worker, /conversationStorage: "browser_memory_only"/);
  assert.match(worker, /mode === "web_search"/);
  assert.match(ui, /id="gaa-web"[^>]*aria-pressed="false"/);
  assert.match(ui, /message\.sources/);
  assert.match(ui, /noopener noreferrer/);
  assert.match(wrangler, /AI_ASSISTANT_OPENROUTER_WEB_SEARCH_MODEL = "openrouter\/auto"/);
});

test("external web search remains counselor-authenticated and independent of clinical AI", () => {
  const start = worker.indexOf("async function handleGeneralAssistantChat");
  const end = worker.indexOf("\nasync function handleAiClinicalAssistant", start);
  const handler = worker.slice(start, end);
  assert.match(handler, /authenticateCounselor\(request, env\)/);
  assert.match(handler, /containsPotentialClientData\(messages\)/);
  assert.match(handler, /body\.privacyAcknowledged !== true/);
  assert.doesNotMatch(handler, /ASESMEN_KV\.(get|put)/);
  assert.doesNotMatch(wrangler, /DPA_APPROVED_PROVIDERS/);
});


test("AI Copilot can navigate counselor dashboard sections locally without provider calls", () => {
  assert.match(ui, /function handleAppNavigationCommand/);
  for (const section of ["overview", "psych-tests", "affirmative", "documentation", "adult-record"]) {
    assert.ok(ui.includes('section: "' + section + '"'));
  }
  assert.match(ui, /tab\.click\(\)/);
  assert.match(ui, /rekam medis/);
  assert.match(ui, /Navigasi aplikasi:/);
});

test("AI Copilot prompt describes app features but denies client record access and write actions", () => {
  const start = worker.indexOf("const systemInstruction = [", worker.indexOf("async function handleGeneralAssistantChat"));
  const end = worker.indexOf("].join", start);
  assert.ok(start >= 0 && end > start);
  const prompt = worker.slice(start, end);
  for (const feature of ["Ringkasan", "Alat Test Psikologi", "LGBTQ+", "Hasil Asesmen", "Rekam Klinis"]) assert.ok(prompt.includes(feature));
  assert.match(prompt, /tidak memiliki akses ke identitas/);
  assert.match(prompt, /tidak boleh mengklaim telah menyimpan/);
});

test("AI provider failures return safe quota, authentication, model, and network diagnostics", () => {
  assert.match(adapter, /ASSISTANT_PROVIDER_RATE_LIMITED/);
  assert.match(adapter, /ASSISTANT_PROVIDER_AUTH_FAILED/);
  assert.match(adapter, /ASSISTANT_PROVIDER_NOT_FOUND/);
  assert.match(adapter, /ASSISTANT_PROVIDER_NETWORK_ERROR/);
  assert.match(adapter, /rawProviderCode/);
  assert.match(worker, /providerCode: String\(error && error\.providerCode/);
  assert.match(ui, /Rincian:/);
  assert.match(ui, /kredensial ditolak/);
});

test("Gemini Assistant uses a supported non-retired model", () => {
  assert.match(wrangler, /AI_ASSISTANT_GEMINI_MODEL = "gemini-3\.5-flash-lite"/);
  assert.match(adapter, /AI_ASSISTANT_GEMINI_MODEL \|\| "gemini-3\.5-flash-lite"/);
  assert.doesNotMatch(wrangler, /AI_ASSISTANT_GEMINI_MODEL = "gemini-2\.5-flash"/);
});


test("floating assistant provider status element exists and rendering guards missing nodes", () => {
  assert.match(ui, /<small id="gaa-provider-status"/);
  assert.match(ui, /function renderProviderStatus\(\) \{[\s\S]*?if \(!node\) return;/);
  assert.match(ui, /function setStatus\(message, isError\) \{[\s\S]*?if \(!statusNode\) return;/);
  assert.match(html, /assistant-floating\.js\?v=20261222-hasil-terpadu-v1/);
});
test("Copilot normalizes raw LaTeX and math markup into readable plain text", () => {
  const source = ui.match(/function normalizeAssistantDisplayText\(value\) \{[\s\S]*?\n  \}/);
  assert.ok(source, "normalizer function should exist");
  const normalize = vm.runInNewContext("(" + source[0] + ")");
  assert.equal(normalize("Kecemasan \\rightarrow kepanikan"), "Kecemasan → kepanikan");
  assert.equal(normalize("$x \\leq 5$ dan $a \\times b$"), "x ≤ 5 dan a × b");
  assert.equal(normalize("\\(\\frac{1}{2}\\) + \\[\\sqrt{9}\\]"), "1/2 + √(9)");
  assert.equal(normalize("\\begin{aligned}a \\Rightarrow b\\end{aligned}"), "a ⇒ b");
  assert.doesNotMatch(normalize("Hasil: $\\alpha \\rightarrow \\beta$"), /\\\\|\$|\{|\}/);
});

test("Copilot applies plain-text normalization to assistant, comparison and web-source output", () => {
  assert.match(ui, /bubble\.textContent = normalizeAssistantDisplayText\(content\)/);
  assert.match(ui, /normalizeAssistantDisplayText\(result\.text\)/);
  assert.match(ui, /normalizeAssistantDisplayText\(source\.title \|\| url\.hostname\)/);
  assert.match(worker, /FORMAT WAJIB UNTUK SEMUA JAWABAN/);
  assert.match(worker, /FORMAT WAJIB: Tulis jawaban sebagai teks biasa/);
  assert.match(html, /assistant-floating\.js\?v=20261222-hasil-terpadu-v1/);
});


test("Copilot accepts bounded text-file attachments in browser memory only", () => {
  assert.match(ui, /id="gaa-attachment-input" type="file"/);
  assert.match(ui, /\.txt,\.md,\.csv,\.json,\.log/);
  assert.match(ui, /allowedExtensions = \["txt", "md", "csv", "json", "log"\]/);
  assert.match(ui, /file\.size > 12 \* 1024/);
  assert.match(ui, /await file\.text\(\)/);
  assert.match(ui, /extractedText\.length > 3500/);
  assert.match(ui, /displayContent: attachment \?/);
  assert.match(ui, /pendingAttachment = null/);
  assert.match(ui, /attachmentInput\.value = ""/);
  assert.match(ui, /messages: boundedHistory/);
  assert.match(worker, /body\.privacyAcknowledged !== true/);
  assert.match(worker, /containsPotentialClientData\(messages\)/);
  const start = worker.indexOf("async function handleGeneralAssistantChat");
  const end = worker.indexOf("\nasync function handleAiClinicalAssistant", start);
  assert.ok(start >= 0 && end > start);
  assert.doesNotMatch(worker.slice(start, end), /ASESMEN_KV\.(get|put)/);
});

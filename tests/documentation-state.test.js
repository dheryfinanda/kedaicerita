const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const readme = fs.readFileSync("README.md", "utf8");
const assistantDocs = fs.readFileSync("docs/GENERAL-AI-ASSISTANT.md", "utf8");
const providerValidationDocs = fs.readFileSync("docs/PROVIDER-SYNTHETIC-VALIDATION.md", "utf8");

test("README documents the complete current assessment sessions and guarded clinical AI state", () => {
  assert.match(readme, /WHODAS 2\.0/);
  assert.match(readme, /DPA_APPROVED_PROVIDERS/);
  assert.match(readme, /CLINICAL_AI_CLINICAL_SCOPE_APPROVED_PROVIDERS/);
  assert.match(readme, /AI Assistant umum/);
  assert.match(readme, /Cari Web/);
  assert.doesNotMatch(readme, /gemini-3\.8-flash/);
  assert.doesNotMatch(readme, /Google Gemini API is the only generative AI provider for clinical workflows/);
});

test("general AI documentation matches the verified Cloudflare-only production provider configuration", () => {
  assert.ok(assistantDocs.includes("| Cloudflare Workers AI | Enabled | \`@cf/openai/gpt-oss-20b\` |"));
  assert.ok(assistantDocs.includes("active automatic provider order is \`cloudflare\` only"));
  for (const provider of ["OpenAI", "Google Gemini", "Groq", "OpenRouter", "Anthropic"]) {
    assert.ok(assistantDocs.includes("| " + provider + " | Disabled | Not used |"), provider + " documentation must reflect its disabled production state");
  }
  assert.match(assistantDocs, /AI_CLINICAL_EXTERNAL_PROVIDERS_ENABLED=false/);
  assert.match(assistantDocs, /browser memory only/i);
  assert.match(assistantDocs, /Cari Web|web search/i);
  assert.match(assistantDocs, /AI_ASSISTANT_OPENROUTER_ENABLED=true/);
  assert.doesNotMatch(assistantDocs, /gemini,openai,cloudflare/);
  assert.doesNotMatch(assistantDocs, /gpt-4\.1-mini|gemini-3\.5-flash-lite|gpt-6\.2-astra/);
});

test("provider validation instructions separate offline synthetic checks from clinical approval", () => {
  assert.match(providerValidationDocs, /VALIDATION_DRY_RUN=1/);
  assert.match(providerValidationDocs, /VALIDATION_LIVE_SYNTHETIC=1/);
  assert.match(providerValidationDocs, /bukan uji klinis/i);
  assert.match(providerValidationDocs, /data klien nyata tidak digunakan/i);
  assert.match(providerValidationDocs, /AI_CLINICAL_EXTERNAL_PROVIDERS_ENABLED=false/);
});

# General AI Assistant / Copilot

## Scope

The floating Copilot is a general-purpose knowledge, productivity, and application-navigation assistant for authenticated counselors. It is separate from `/api/ai-clinical-assistant`.

Capabilities:
- General knowledge and educational explanations, including non-individualized psychology/psychiatry education.
- Writing, planning, and other general productivity tasks.
- External web search through OpenRouter's `openrouter:web_search` tool when the dedicated OpenRouter flag and secret are enabled. This capability is disabled in the current production configuration.
- Local, deterministic navigation to Ringkasan, Alat Test Psikologi, LGBTQ+ dan HIV Awareness, Hasil Asesmen, and Rekam Klinis. Navigation is executed in the browser and makes no provider request.

It is not an assistant for client-specific clinical analysis and must not be used with names, identifiers, assessment responses, clinical notes, records, or reports.

## Production provider configuration

| Provider | General assistant state | Current model |
|---|---|---|
| OpenAI | Disabled | Not used |
| Google Gemini | Disabled | Not used |
| Groq | Disabled | Not used |
| OpenRouter | Disabled | Not used |
| Anthropic | Disabled | Not used |
| Cloudflare Workers AI | Enabled | `@cf/openai/gpt-oss-20b` |

The production Worker settings were checked directly in Cloudflare on 20 December 2026. The active automatic provider order is `cloudflare` only. Therefore normal Copilot requests do not fall back to OpenAI, Gemini, Groq, OpenRouter, or Anthropic. Comparison mode can call only providers that are both enabled and configured; with the current settings, Cloudflare Workers AI is the only available provider.

OpenRouter web search is separately gated by `AI_ASSISTANT_OPENROUTER_ENABLED=true` and `OPENROUTER_API_KEY`; it is not available under the current production settings. No OpenAI Responses API web-search integration is present in the Worker implementation.

Cloudflare documents a free allocation of 10,000 Neurons per day. On Workers Free, requests above the free allocation fail until the daily reset; on Workers Paid, usage above the free allocation is billed at $0.011 per 1,000 Neurons. Keep the account on Workers Free to avoid AI overage charges, and monitor daily Neuron usage in the Cloudflare dashboard. The app does not currently enforce its own daily Neuron budget. See [Cloudflare Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/).

Provider enablement flags in `wrangler.toml` are separate from credential configuration. The Cloudflare Workers AI integration uses the `AI` binding. Other provider keys, when explicitly enabled, must remain Cloudflare Worker Secrets; never move provider credentials into browser files, static assets, or `wrangler.toml`.

## Privacy and operational limits

- Counselor authentication is required for `GET /api/assistant/status` and `POST /api/assistant/chat`.
- Before a provider request, the counselor must actively check the privacy acknowledgement in the Copilot composer; the UI sends the checked state rather than assuming consent. Local menu navigation does not need this acknowledgement because it makes no provider request.
- The server rejects several high-confidence PII patterns (email, phone, national ID patterns, app client IDs, and explicit client-record phrases), but this is not a complete DLP system. The acknowledgement is not permission to submit client data.
- No client/session/report context is loaded into assistant requests. The Worker does not query client records and does not persist chat in KV.
- Conversation history and an optional single text-file attachment are held in browser memory only and are cleared when the UI session is cleared or the counselor session expires.
- The composer accepts TXT, MD, CSV, JSON, and LOG files up to 12 KB and 3,500 extracted characters. Text is read locally in the browser, then included in the acknowledged Copilot request; it is not stored in KV or another application database. PDF, DOCX, spreadsheets, images, and other binary formats are not supported by this text-only attachment flow.
- Attachments are for non-clinical/general material only. The existing privacy acknowledgement and server-side high-confidence client-data filter still apply; the filter is not a complete DLP system. Never attach client identifiers, assessment answers, reports, SOAP notes, or other health/clinical information.
- The Worker applies separate Durable Object rate limits: 15 automatic/web-search requests and 3 comparison requests per counselor per 10 minutes. Provider availability is still controlled by the production enablement flags.
- The UI appears only after counselor authentication in the counselor dashboard and is hidden from client questionnaire routes.
- Source URLs returned by web search are restricted to HTTPS links in the UI.
- Provider failures expose safe status/code diagnostics; do not log prompt content, responses, identifiers, or secret values.

## Clinical boundary

`AI_CLINICAL_EXTERNAL_PROVIDERS_ENABLED=false` and `AI_CLINICAL_PROVIDER_APPROVAL_REQUIRED=true` remain enforced. General Assistant provider flags do not enable clinical inference. Gemini clinical processing is restricted by the provider's healthcare terms; Anthropic clinical processing remains behind separate approval and client-consent gates; Cloudflare clinical inference remains not approved. No general Copilot mode may access client records or report-generation payloads.

Deterministic instrument scoring and critical safety flags remain outside generative AI. Human examiners retain clinical judgment and final report approval.

## Tests

Regression tests live in:
- `tests/general-ai-assistant.test.js`
- `tests/general-assistant-adapters.test.mjs`
- `tests/clinical-ai-routing.test.js`

Run with:
```bash
node --test tests/*.test.js tests/*.test.mjs
```

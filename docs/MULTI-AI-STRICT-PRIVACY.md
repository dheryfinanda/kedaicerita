# Multi-AI Clinical Processing: Strict Privacy Policy

Status: **DESIGNED / NOT ENABLED FOR CLINICAL INFERENCE**

This document defines the approved-by-configuration provider shortlist. It does not itself constitute a legal, contractual, regulatory, or client-consent approval.

## Selected architecture

- Routing mode: `hybrid`
- Budget target: free tiers only; availability and quotas are not guaranteed.
- Strict privacy: fail closed. No provider receives clinical data unless its provider-specific approval gate is enabled after documented review.
- Evaluation assumption only: Cloudflare Workers AI through `env.AI` was listed as a candidate, not a provider approval or production selection. Current runtime keeps clinical inference disabled and Cloudflare clinical inference unapproved.
- External providers: Google Gemini, Groq, and OpenRouter remain disabled for clinical payloads by default. They are not automatic fallbacks.

## Provider decision matrix

| Provider | Clinical data decision | Reason / prerequisites |
|---|---|---|
| Cloudflare Workers AI | **Not enabled until approval gate is completed** | Cloudflare documents zero data retention for standard inference and no model training on Workers AI Customer Content. Application logging, KV/DO/R2 storage, caching, and other stateful features are separate retention surfaces and must be reviewed. Review the selected model's license and Cloudflare agreement. |
| Google Gemini Developer API (AI Studio free tier) | **Blocked for clinical use** | Google Cloud Service Specific Terms include a Healthcare Restriction prohibiting use of Generative AI Services for clinical purposes. The free tier also says submitted content may be used to improve Google products. Do not route clinical prompts or client records here. |
| Groq | **Disabled pending separate approval** | Groq documents that inference is not retained by default, but reliability/abuse logs may retain inputs and outputs for up to 30 days unless Zero Data Retention is enabled. Data location is documented as US. Verify current ZDR eligibility, agreement, transfer basis, and clinical-use acceptability before any use. |
| OpenRouter | **Disabled pending separate approval** | Free model routing does not provide plan-level data-policy-based routing. Requests can be handled by underlying model providers with their own terms. Although OpenRouter documents ZDR options, the free plan's routing and provider controls are insufficient for this app's strict clinical-data policy. |

## Required gates before enabling any clinical provider

1. Written privacy/security and contractual review for the exact service, account tier, model, purpose, processing region, subprocessors, retention, deletion, and incident terms.
2. Confirm the provider permits the intended clinical use. A client consent checkbox cannot override provider terms.
3. Document the lawful basis, data minimization, transfer safeguards, and applicable Indonesian personal-data / health-data obligations.
4. Provider-specific client consent for the exact provider and purpose, separate from general assessment consent; refusal must not reduce access to ordinary services.
5. Keep credentials in Cloudflare Worker Secrets only. Never put keys in frontend assets, Git, logs, or client-visible responses.
6. Keep provider routing allowlisted server-side. Do not automatically fail over clinical payloads to another provider.
7. Never send direct identifiers, contact details, access tokens, signatures, or full records unless a separately approved necessity assessment explicitly permits them.
8. Keep validated instrument scoring deterministic and server-side. AI may draft explanatory text only; it must not alter scores, norms, cutoffs, risk flags, or diagnoses.
9. Store AI output as an unapproved draft. Require counselor review before it enters the clinical record.
10. Log provider ID, policy version, consent reference, request ID, and outcome only; never log prompts, answers, names, or generated clinical text.

## Runtime defaults

- `AI_CLINICAL_ROUTING_MODE=hybrid`
- `AI_CLINICAL_PROVIDER_APPROVAL_REQUIRED=true`
- `AI_CLINICAL_PRIMARY_PROVIDER=cloudflare-workers-ai`
- `AI_CLINICAL_EXTERNAL_PROVIDERS_ENABLED=false`

The Worker must return a safe unavailable response until the Cloudflare clinical approval gate, client consent, and model allowlist are all satisfied. No external provider is a fallback for clinical payloads.

## Official references

- Cloudflare Workers AI data usage: https://developers.cloudflare.com/workers-ai/platform/data-usage/
- Cloudflare Workers AI pricing: https://developers.cloudflare.com/workers-ai/platform/pricing/
- Cloudflare Workers AI binding: https://developers.cloudflare.com/workers-ai/configuration/bindings/
- Google Cloud Service Specific Terms (Healthcare Restrictions): https://cloud.google.com/terms/service-terms/
- Gemini API pricing and free-tier data use: https://ai.google.dev/gemini-api/docs/pricing
- Groq data controls: https://console.groq.com/docs/your-data
- OpenRouter pricing and provider/data controls: https://openrouter.ai/pricing

**Operational warning:** "Free" means a limited quota or trial, not a service-level commitment. Do not use a free tier for production clinical processing without the full review above.

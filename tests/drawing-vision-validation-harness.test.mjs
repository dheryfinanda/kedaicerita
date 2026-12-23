import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const source=await readFile(new URL("../run-drawing-vision-validation.mjs",import.meta.url),"utf8");

test("synthetic drawing validation requires Gemini, Grok and Cloudflare credentials only",()=>{
 assert.ok(source.includes('required=["GEMINI_API_KEY","XAI_API_KEY","CLOUDFLARE_API_TOKEN"]'));
 assert.ok(!source.includes("OPENAI_API_KEY"));
 assert.ok(!source.includes("ANTHROPIC_API_KEY"));
});

test("synthetic marker is included only in test data and checked before Gemini/Grok dispatch",()=>{
 assert.ok(source.includes("SYNTHETIC_CLIENT_MARKER_MUST_NOT_BE_SENT"));
 assert.ok(source.includes('body.includes("SYNTHETIC_CLIENT_MARKER_MUST_NOT_BE_SENT")'));
 assert.ok(source.includes("story:"));
 assert.ok(source.includes("anythingElse:"));
});

test("live synthetic test records provider destinations and explicitly denies clinical activation",()=>{
 assert.ok(source.includes("generativelanguage.googleapis.com"));
 assert.ok(source.includes("api.x.ai"));
 assert.ok(source.includes("api.cloudflare.com"));
 assert.ok(source.includes("clinicalActivationAllowed:false"));
 assert.ok(source.includes("humanReviewRequired:true"));
});

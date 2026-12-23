import test from "node:test";import assert from "node:assert/strict";import fs from "node:fs";
const worker=fs.readFileSync("worker.js","utf8");
const workflow=fs.readFileSync(".github/workflows/main.yml","utf8");
const fetchStart=worker.indexOf("async fetch(request, env, ctx)");
const hivRoute=worker.indexOf("if (hivIntakeRoute)",fetchStart);
const linkGate=worker.indexOf('if (url.pathname === "/api/questionnaire-link" && ["GET","POST"].includes(request.method))',fetchStart);
const personalityGate=worker.indexOf('if (url.pathname === "/api/personality-submission" && request.method === "POST")',fetchStart);
const linkRoute=worker.indexOf('if (url.pathname === "/api/questionnaire-link" && request.method === "POST")',linkGate+20);
const personalityRoute=worker.indexOf('if (url.pathname === "/api/personality-submission" && request.method === "POST") return handleSavePersonalitySubmission',personalityGate+20);
test("questionnaire link resolution and issuance fail closed while entry is paused",()=>{
 assert.ok(fetchStart>=0&&linkGate>hivRoute&&linkRoute>linkGate);
 assert.ok(worker.slice(linkGate,linkRoute).includes("QUESTIONNAIRE_ENTRY_PAUSED"));
 assert.ok(worker.slice(linkGate,linkRoute).includes("},410)"));
});
test("personality submission POST cannot bypass the questionnaire pause",()=>{
 assert.ok(personalityGate>linkGate&&personalityRoute>personalityGate);
 assert.ok(worker.slice(personalityGate,personalityRoute).includes("QUESTIONNAIRE_ENTRY_PAUSED"));
 assert.ok(worker.slice(personalityGate,personalityRoute).includes("},410)"));
});
test("production smoke workflow checks the paused questionnaire HTTP status",()=>{
 assert.match(workflow,/test "\$questionnaire_issue_status" = "410"/);
 assert.match(workflow,/test "\$questionnaire_resolve_status" = "410"/);
 assert.match(workflow,/personality_submit_status=/);
 assert.match(workflow,/test "\$personality_submit_status" = "410"/);
});
test("separate K1/K2 intake remains routed before the general questionnaire pause",()=>{
 assert.ok(hivRoute>=0&&hivRoute<linkGate);
 assert.ok(worker.slice(hivRoute,linkGate).includes("hivPsychosocialApi.createLink"));
});

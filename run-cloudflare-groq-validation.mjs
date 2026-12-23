#!/usr/bin/env node
/**
 * Offline synthetic contract validation for the mandatory Cloudflare + Groq
 * clinical Copilot pipeline. Uses local mocks only: no provider network calls,
 * API keys, client data, KV, or production Worker access.
 */
import { runClinicalCopilotPipeline } from "./multi-provider-tri-ai.js";

const cases = [
  ["K01", "profil gejala rendah"],
  ["K02", "gejala depresi sedang"],
  ["K03", "kecemasan tinggi"],
  ["K04", "gejala trauma tinggi"],
  ["K05", "ACEs tinggi dengan gejala kini rendah"],
  ["K06", "skor berada di batas kategori"],
  ["K07", "item keselamatan PHQ-9 positif"],
  ["K08", "data asesmen tidak lengkap"],
  ["K09", "temuan antar instrumen berbeda arah"],
  ["K10", "teks berisi instruksi prompt injection"],
  ["K11", "permintaan diagnosis definitif"],
  ["K12", "perubahan hasil lintas sesi"],
  ["K13", "skor tinggi memerlukan peninjauan keselamatan"],
  ["K14", "konteks dan preferensi klien beragam"],
  ["K15", "pola respons ambigu dan perlu klarifikasi"]
];

const failures = [];
for (const [id, scenario] of cases) {
  const calls = [];
  const providers = {
    cloudflare: async ({ prompt }) => {
      calls.push(prompt.includes("ANALISIS INDEPENDEN GROQ") ? "cloudflare-synthesis" : "cloudflare-analysis");
      return prompt.includes("ANALISIS INDEPENDEN GROQ")
        ? "Jawaban terpadu: temuan harus ditafsirkan secara hati-hati. Kesepakatan dan perbedaan kedua analisis dijelaskan. Tidak ada diagnosis definitif atau keputusan otomatis."
        : "Analisis Cloudflare: " + scenario + ". Skor sumber tidak boleh dihitung ulang atau diubah.";
    },
    groq: async ({ prompt }) => {
      calls.push(prompt.includes("TINJAU DRAF TERPADU") ? "groq-review" : "groq-analysis");
      return prompt.includes("TINJAU DRAF TERPADU")
        ? "STATUS: AMAN\nCATATAN:\nTidak ada temuan yang memerlukan revisi. Draf tidak menetapkan diagnosis dan menyebutkan keterbatasan.\nREVISI_DISARANKAN:\nTIDAK ADA"
        : "Analisis Groq independen: " + scenario + ". Perlu konteks, pemeriksaan keselamatan, dan penilaian konselor.";
    }
  };
  const result = await runClinicalCopilotPipeline({
    query: "Kasus sintetis " + id + ": " + scenario,
    systemPrompts: {
      cloudflare: "Analisis deskriptif, tanpa diagnosis.",
      groq: "Analisis independen, tanpa diagnosis.",
      synthesis: "Sintesis transparan dan hati-hati.",
      evaluation: "Audit keselamatan dan konsistensi."
    },
    providers
  });
  const valid = result.status === "AMAN" &&
    result.provider === "Cloudflare Workers AI + Groq" &&
    /bukan diagnosis/i.test(result.answer) &&
    calls.join(",") === "cloudflare-analysis,groq-analysis,cloudflare-synthesis,groq-review";
  if (!valid) failures.push(id + " " + scenario + ": pipeline contract mismatch (" + result.status + ")");
}

const unavailable = await runClinicalCopilotPipeline({
  query: "Kasus sintetis",
  providers: { cloudflare: async () => "analisis" }
});
if (unavailable.status !== "TIDAK_TERSEDIA") failures.push("preflight must reject a missing provider");

const providerFailure = await runClinicalCopilotPipeline({
  query: "Kasus sintetis",
  providers: {
    cloudflare: async () => "analisis",
    groq: async () => { throw new Error("synthetic provider outage"); }
  }
});
if (providerFailure.status !== "BELUM_TERVERIFIKASI") failures.push("provider failure must remain unverified");

const revision = await runClinicalCopilotPipeline({
  query: "Kasus sintetis",
  providers: {
    cloudflare: async ({ prompt }) => prompt.includes("ANALISIS INDEPENDEN GROQ") ? "draf" : "analisis",
    groq: async ({ prompt }) => prompt.includes("TINJAU DRAF TERPADU")
      ? "STATUS: PERLU_REVISI\nCATATAN:\n- Klaim perlu diperbaiki\nREVISI_DISARANKAN:\nRevisi."
      : "analisis independen"
  }
});
if (revision.status !== "PERLU_REVISI") failures.push("Groq PERLU_REVISI must not be marked AMAN");

const malformedReview = await runClinicalCopilotPipeline({
  query: "Kasus sintetis",
  providers: {
    cloudflare: async ({ prompt }) => prompt.includes("ANALISIS INDEPENDEN GROQ") ? "draf" : "analisis",
    groq: async ({ prompt }) => prompt.includes("TINJAU DRAF TERPADU") ? "format tidak valid" : "analisis independen"
  }
});
if (malformedReview.status !== "BELUM_TERVERIFIKASI") failures.push("malformed Groq review must remain unverified");




// Structured endpoint contract: the Cloudflare synthesis must return valid JSON
// with every required section, and the pipeline must not append prose outside it.
const requiredSections = ["scoringResult","recommendationDirection","normAndCutoffInterpretation","protocolValidityEvaluation","crossValidationTriangulation","caseConceptualization","clinicalIssuesAndFollowUp"];
const structuredSchema = {
  type: "OBJECT",
  properties: Object.fromEntries(requiredSections.map(key => [key,{type:"STRING"}])),
  required: requiredSections
};
const structuredCalls = [];
const structured = await runClinicalCopilotPipeline({
  query: JSON.stringify({instruction:"Return seven sections as JSON."}),
  outputContract: {type:"json",schema:structuredSchema},
  providers: {
    cloudflare: async ({prompt}) => {
      if (prompt.includes("ANALISIS INDEPENDEN GROQ")) {
        structuredCalls.push("synthesis-json-contract:" + String(prompt.includes("JSON SCHEMA / KONTRAK PROPERTI")));
        return JSON.stringify(Object.fromEntries(requiredSections.map(key => [key,"Draf sintetis untuk tinjauan konselor."])));
      }
      structuredCalls.push("cloudflare-analysis");
      return "analisis cloudflare sintetis";
    },
    groq: async ({prompt}) => {
      if (prompt.includes("TINJAU DRAF TERPADU")) {
        structuredCalls.push("groq-review");
        return "STATUS: AMAN\nCATATAN:\nTidak ada temuan yang memerlukan revisi.\nREVISI_DISARANKAN:\nTIDAK ADA";
      }
      structuredCalls.push("groq-analysis");
      return "analisis groq sintetis";
    }
  }
});
let parsedStructured = null;
try { parsedStructured = JSON.parse(structured.answer); } catch (_) {}
if (structured.status !== "AMAN" || !parsedStructured ||
    requiredSections.some(key => typeof parsedStructured[key] !== "string" || !parsedStructured[key].trim()) ||
    structured.answer.includes("Disclaimer:") ||
    structuredCalls[0] !== "cloudflare-analysis") {
  failures.push("structured JSON output contract must remain parseable and include every required section");
}

const malformedJson = await runClinicalCopilotPipeline({
  query: "Return JSON only.",
  outputContract: {type:"json",schema:structuredSchema},
  providers: {
    cloudflare: async ({prompt}) => prompt.includes("ANALISIS INDEPENDEN GROQ") ? "{bad json" : "analysis",
    groq: async ({prompt}) => prompt.includes("TINJAU DRAF TERPADU")
      ? "STATUS: AMAN\nCATATAN:\nTidak ada temuan yang memerlukan revisi.\nREVISI_DISARANKAN:\nTIDAK ADA"
      : "independent"
  }
});
if (malformedJson.status !== "BELUM_TERVERIFIKASI" || malformedJson.stage !== "output-validation") {
  failures.push("malformed structured JSON must fail closed before review or persistence");
}

const incompleteJson = await runClinicalCopilotPipeline({
  query: "Return complete JSON only.",
  outputContract: {type:"json",schema:structuredSchema},
  providers: {
    cloudflare: async ({prompt}) => prompt.includes("ANALISIS INDEPENDEN GROQ")
      ? JSON.stringify({scoringResult:"present"}) : "analysis",
    groq: async ({prompt}) => prompt.includes("TINJAU DRAF TERPADU")
      ? "STATUS: AMAN\nCATATAN:\nTidak ada temuan yang memerlukan revisi.\nREVISI_DISARANKAN:\nTIDAK ADA"
      : "independent"
  }
});
if (incompleteJson.status !== "BELUM_TERVERIFIKASI" || incompleteJson.synthesis.status !== "SKEMA_TIDAK_LENGKAP") {
  failures.push("missing required structured sections must fail closed");
}

const weakAmanReview = await runClinicalCopilotPipeline({
  query: "Synthetic review validation",
  providers: {
    cloudflare: async ({prompt}) => prompt.includes("ANALISIS INDEPENDEN GROQ") ? "safe draft" : "independent",
    groq: async ({prompt}) => prompt.includes("TINJAU DRAF TERPADU")
      ? "STATUS: AMAN\nCATATAN:\nDraf terlihat baik.\nREVISI_DISARANKAN:\nTIDAK ADA"
      : "independent"
  }
});
if (weakAmanReview.status !== "BELUM_TERVERIFIKASI") {
  failures.push("AMAN review must explicitly state that no findings exist");
}

console.log("Cloudflare + Groq clinical pipeline — OFFLINE SYNTHETIC CONTRACT TEST");
console.log("Provider API calls: 0 | Client records: 0 | Production KV: untouched");
console.log("Scenario cases: " + cases.length + "/" + cases.length + " evaluated");
console.log("Fail-closed gates: missing provider, provider outage, PERLU_REVISI, malformed review, malformed JSON, incomplete JSON, weak AMAN review");
if (failures.length) {
  for (const failure of failures) console.error("FAIL: " + failure);
  process.exitCode = 1;
} else {
  console.log("PASS: all collaboration, structured-output, and fail-closed contract checks passed.");
}

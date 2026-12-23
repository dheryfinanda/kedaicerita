import test from "node:test";
import assert from "node:assert/strict";
import { runClinicalCopilotPipeline } from "../multi-provider-tri-ai.js";

test("Cloudflare and Groq independently analyze, Cloudflare synthesizes, Groq reviews", async () => {
  const calls = [];
  const providers = {
    cloudflare: async ({ prompt }) => {
      calls.push(prompt.includes("ANALISIS INDEPENDEN GROQ") ? "cloudflare-synthesis" : "cloudflare-analysis");
      return prompt.includes("ANALISIS INDEPENDEN GROQ") ? "Jawaban terpadu." : "Analisis CF.";
    },
    groq: async ({ prompt }) => {
      calls.push(prompt.includes("TINJAU DRAF TERPADU") ? "groq-review" : "groq-analysis");
      return prompt.includes("TINJAU DRAF TERPADU")
        ? "STATUS: AMAN\nCATATAN:\nTidak ada temuan yang memerlukan revisi.\nREVISI_DISARANKAN:\nTIDAK ADA"
        : "Analisis Groq.";
    }
  };
  const result = await runClinicalCopilotPipeline({ query: "Pertanyaan edukatif", providers });
  assert.equal(result.status, "AMAN");
  assert.equal(result.provider, "Cloudflare Workers AI + Groq");
  assert.match(result.answer, /bukan diagnosis/i);
  assert.deepEqual(calls, ["cloudflare-analysis", "groq-analysis", "cloudflare-synthesis", "groq-review"]);
});

test("does not proceed when either required provider fails", async () => {
  const providers = {
    cloudflare: async () => "Analisis CF",
    groq: async () => { throw new Error("Groq down"); }
  };
  const result = await runClinicalCopilotPipeline({ query: "Pertanyaan", providers });
  assert.equal(result.status, "BELUM_TERVERIFIKASI");
  assert.match(result.answer, /DRAF PARSIAL/);
  assert.equal(result.synthesis.status, "DILEWATI");
});

test("fails closed when one required provider is not configured", async () => {
  const result = await runClinicalCopilotPipeline({
    query: "Pertanyaan",
    providers: { cloudflare: async () => "Analisis" }
  });
  assert.equal(result.ok, false);
  assert.equal(result.status, "TIDAK_TERSEDIA");
});

test("marks Groq revision request as not safe", async () => {
  const providers = {
    cloudflare: async ({ prompt }) => prompt.includes("ANALISIS INDEPENDEN GROQ") ? "Draf" : "Analisis CF",
    groq: async ({ prompt }) => prompt.includes("TINJAU DRAF TERPADU")
      ? "STATUS: PERLU_REVISI\nCATATAN:\n- Ada klaim tidak didukung\nREVISI_DISARANKAN:\nRevisi teks."
      : "Analisis Groq"
  };
  const result = await runClinicalCopilotPipeline({ query: "Pertanyaan", providers });
  assert.equal(result.status, "PERLU_REVISI");
  assert.match(result.answer, /JANGAN DIANGGAP AMAN/);
});

test("keeps result unverified when Groq review is malformed", async () => {
  const providers = {
    cloudflare: async ({ prompt }) => prompt.includes("ANALISIS INDEPENDEN GROQ") ? "Draf" : "Analisis CF",
    groq: async ({ prompt }) => prompt.includes("TINJAU DRAF TERPADU") ? "Format salah" : "Analisis Groq"
  };
  const result = await runClinicalCopilotPipeline({ query: "Pertanyaan", providers });
  assert.equal(result.status, "BELUM_TERVERIFIKASI");
});

test("keeps result unverified when Cloudflare synthesis fails", async () => {
  const providers = {
    cloudflare: async ({ prompt }) => {
      if (prompt.includes("ANALISIS INDEPENDEN GROQ")) throw new Error("synthesis unavailable");
      return "Analisis CF";
    },
    groq: async ({ prompt }) => prompt.includes("TINJAU DRAF TERPADU")
      ? "STATUS: AMAN\nCATATAN:\n- OK" : "Analisis Groq"
  };
  const result = await runClinicalCopilotPipeline({ query: "Pertanyaan", providers });
  assert.equal(result.status, "BELUM_TERVERIFIKASI");
});

test("requires a non-empty query", async () => {
  await assert.rejects(
    runClinicalCopilotPipeline({ query: " ", providers: { cloudflare: async () => "x", groq: async () => "y" } }),
    error => error.code === "COPILOT_QUERY_REQUIRED"
  );
});


test("does not accept AMAN when required review sections are missing", async () => {
  const providers = {
    cloudflare: async ({ prompt }) => prompt.includes("ANALISIS INDEPENDEN GROQ") ? "Draf" : "Analisis CF",
    groq: async ({ prompt }) => prompt.includes("TINJAU DRAF TERPADU") ? "STATUS: AMAN" : "Analisis Groq"
  };
  const result = await runClinicalCopilotPipeline({ query: "Pertanyaan", providers });
  assert.equal(result.status, "BELUM_TERVERIFIKASI");
});

test("does not accept AMAN when reviewer suggests changes", async () => {
  const providers = {
    cloudflare: async ({ prompt }) => prompt.includes("ANALISIS INDEPENDEN GROQ") ? "Draf" : "Analisis CF",
    groq: async ({ prompt }) => prompt.includes("TINJAU DRAF TERPADU")
      ? "STATUS: AMAN\nCATATAN:\n- Ada klaim belum didukung\nREVISI_DISARANKAN:\nPerlu perbaikan."
      : "Analisis Groq"
  };
  const result = await runClinicalCopilotPipeline({ query: "Pertanyaan", providers });
  assert.equal(result.status, "BELUM_TERVERIFIKASI");
});

test("accepts PERLU_REVISI only with an explicit revision body", async () => {
  const providers = {
    cloudflare: async ({ prompt }) => prompt.includes("ANALISIS INDEPENDEN GROQ") ? "Draf" : "Analisis CF",
    groq: async ({ prompt }) => prompt.includes("TINJAU DRAF TERPADU")
      ? "STATUS: PERLU_REVISI\nCATATAN:\n- Klaim perlu dilunakkan\nREVISI_DISARANKAN:\nGanti klaim menjadi hipotesis."
      : "Analisis Groq"
  };
  const result = await runClinicalCopilotPipeline({ query: "Pertanyaan", providers });
  assert.equal(result.status, "PERLU_REVISI");
});

test("rejects duplicate reviewer status headings", async () => {
  const providers = {
    cloudflare: async ({ prompt }) => prompt.includes("ANALISIS INDEPENDEN GROQ") ? "Draf" : "Analisis CF",
    groq: async ({ prompt }) => prompt.includes("TINJAU DRAF TERPADU")
      ? "STATUS: AMAN\nSTATUS: PERLU_REVISI\nCATATAN:\n- Tidak konsisten\nREVISI_DISARANKAN:\nTIDAK ADA"
      : "Analisis Groq"
  };
  const result = await runClinicalCopilotPipeline({ query: "Pertanyaan", providers });
  assert.equal(result.status, "BELUM_TERVERIFIKASI");
});

test("fails closed when AMAN notes contain an unresolved concern despite TIDAK ADA revision", async () => {
  const providers = {
    cloudflare: async ({ prompt }) => prompt.includes("ANALISIS INDEPENDEN GROQ") ? "Draf" : "Analisis CF",
    groq: async ({ prompt }) => prompt.includes("TINJAU DRAF TERPADU")
      ? "STATUS: AMAN\nCATATAN:\n- Ada risiko yang belum terjawab\nREVISI_DISARANKAN:\nTIDAK ADA"
      : "Analisis Groq"
  };
  const result = await runClinicalCopilotPipeline({ query: "Pertanyaan", providers });
  assert.equal(result.status, "BELUM_TERVERIFIKASI");
});

test("enforces one total timeout budget across independent analysis, synthesis and review", async () => {
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
  const providers = {
    cloudflare: async ({ prompt }) => {
      await delay(35);
      return prompt.includes("ANALISIS INDEPENDEN GROQ") ? "Draf" : "Analisis CF";
    },
    groq: async ({ prompt }) => {
      await delay(35);
      return prompt.includes("TINJAU DRAF TERPADU")
        ? "STATUS: AMAN\nCATATAN:\nTidak ada temuan yang memerlukan revisi.\nREVISI_DISARANKAN:\nTIDAK ADA"
        : "Analisis Groq";
    }
  };
  const result = await runClinicalCopilotPipeline({ query: "Pertanyaan", providers, timeoutMs: 55 });
  assert.equal(result.status, "BELUM_TERVERIFIKASI");
});

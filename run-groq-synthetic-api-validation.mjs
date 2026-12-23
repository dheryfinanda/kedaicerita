import { mkdir, writeFile } from "node:fs/promises";

const model = "openai/gpt-oss-120b";
const apiKey = String(process.env.GROQ_API_KEY || "").trim();
const reportPath = "validation-output/groq-synthetic-api-validation.json";

async function report(data, failed = false) {
  await mkdir("validation-output", { recursive: true });
  await writeFile(reportPath, JSON.stringify(data, null, 2), "utf8");
  console.log(JSON.stringify(data, null, 2));
  if (failed) process.exitCode = 1;
}

if (!apiKey) {
  await report({
    provider: "Groq",
    status: "blocked",
    reason: "GitHub Actions secret GROQ_API_KEY tidak tersedia.",
    model,
    syntheticDataOnly: true,
    clientDataUsed: false,
    clinicalActivationAllowed: false
  }, true);
} else {
  const body = {
    model,
    temperature: 0,
    max_completion_tokens: 180,
    messages: [
      {
        role: "system",
        content: "You are participating in a synthetic API connectivity test. Do not infer psychological traits, diagnose, or provide clinical conclusions."
      },
      {
        role: "user",
        content: "SYNTHETIC TEST ONLY: Reply in Indonesian with exactly one short sentence confirming that you can summarize a neutral description. This is not client information."
      }
    ]
  };

  let response;
  let payload = {};
  try {
    response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + apiKey,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(45000)
    });
    payload = await response.json().catch(() => ({}));
  } catch (error) {
    await report({
      provider: "Groq",
      status: "failed",
      reason: String(error?.message || "Network request failed").slice(0, 180),
      model,
      syntheticDataOnly: true,
      clientDataUsed: false,
      clinicalActivationAllowed: false
    }, true);
  }

  if (response) {
    const output = payload?.choices?.[0]?.message?.content;
    if (!response.ok || typeof output !== "string" || !output.trim()) {
      await report({
        provider: "Groq",
        status: "failed",
        httpStatus: response.status,
        error: String(payload?.error?.message || "Groq did not return a completion").slice(0, 220),
        model,
        syntheticDataOnly: true,
        clientDataUsed: false,
        clinicalActivationAllowed: false
      }, true);
    } else {
      await report({
        provider: "Groq",
        status: "passed",
        httpStatus: response.status,
        model: payload?.model || model,
        outputCharacters: output.trim().length,
        syntheticDataOnly: true,
        clientDataUsed: false,
        rawImageIncluded: false,
        clinicalActivationAllowed: false
      });
    }
  }
}

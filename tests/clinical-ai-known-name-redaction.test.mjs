import test from "node:test";
import assert from "node:assert/strict";
import { sanitizeClinicalPayloadForAI } from "../ai-privacy-guard.js";

test("known server-side client names are removed from free-text fields even when no name key is in the payload", () => {
  const raw = {
    session: "sesi1",
    clinicalDocumentation: {
      background: "Synthetic Client reported difficulty sleeping and work stress.",
      interview: "Synthetic Client discussed family context."
    },
    questionnaireResponses: { PHQ9: [1, 0, 2] }
  };
  const safe = sanitizeClinicalPayloadForAI(raw, ["Synthetic Client"]);
  const serialized = JSON.stringify(safe);
  assert.doesNotMatch(serialized, /Synthetic Client/i);
  assert.match(serialized, /\[KLIEN\]/);
  assert.deepEqual(safe.questionnaireResponses.PHQ9, [1, 0, 2]);
  assert.equal(safe._privacyMeta.directIdentifiersExcluded, true);
});

test("known-name sanitization does not add the name itself to the outgoing payload", () => {
  const safe = sanitizeClinicalPayloadForAI({ background: "The client is anxious." }, ["Synthetic Client"]);
  assert.equal(Object.prototype.hasOwnProperty.call(safe, "clientName"), false);
  assert.doesNotMatch(JSON.stringify(safe), /Synthetic Client/i);
});

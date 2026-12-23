const HISTORY_LIMIT = 100;

function safeText(value, max = 12000) {
  return typeof value === "string" ? value.slice(0, max) : "";
}
function cloneJson(value, fallback) {
  try { return JSON.parse(JSON.stringify(value === undefined ? fallback : value)); }
  catch (_) { return cloneJson(fallback, null); }
}

export function buildClinicalSessionRevision(previous, payload, actor, sessionNumber, now = new Date().toISOString()) {
  const prior = previous && typeof previous === "object" ? previous : null;
  const body = payload && typeof payload === "object" ? payload : {};
  const identity = actor && typeof actor === "object" ? actor : {};
  const previousRevision = prior && Number.isSafeInteger(Number(prior.revision)) && Number(prior.revision) > 0
    ? Number(prior.revision) : prior ? 1 : 0;
  const history = Array.isArray(prior && prior.revisionHistory) ? prior.revisionHistory.slice(-HISTORY_LIMIT) : [];

  if (prior) {
    history.push({
      revision: previousRevision,
      savedAt: safeText(prior.updatedAt || prior.createdAt || "", 80),
      savedBy: safeText(prior.updatedBy || prior.createdBy || "legacy", 120),
      savedByRole: safeText(prior.updatedByRole || "legacy", 40),
      savedByProfession: safeText(prior.updatedByProfession || "", 80),
      snapshot: {
        label: safeText(prior.label, 180),
        date: safeText(prior.date, 20),
        instruments: cloneJson(prior.instruments, {}),
        interviewHistory: safeText(prior.interviewHistory),
        interventionHistory: safeText(prior.interventionHistory),
        clinicalDraft: cloneJson(prior.clinicalDraft, { status: "DRAF_TINJAUAN_KONSELOR", soap: { S: "", O: "", A: "", P: "" } })
      }
    });
  }

  const soapInput = body.clinicalDraft && body.clinicalDraft.soap && typeof body.clinicalDraft.soap === "object"
    ? body.clinicalDraft.soap : {};
  const actorUser = safeText(identity.user || "profesional", 120);
  const actorRole = safeText(identity.role || "professional", 40);
  const actorProfession = safeText(identity.profession || "", 80);
  const createdAt = prior && prior.createdAt ? prior.createdAt : now;
  const createdBy = prior && prior.createdBy ? prior.createdBy : actorUser;

  return {
    sessionNumber,
    label: safeText(body.label || (prior && prior.label) || ("Sesi " + sessionNumber), 180),
    date: /^\d{4}-\d{2}-\d{2}$/.test(String(body.date || "")) ? body.date : ((prior && prior.date) || now.slice(0, 10)),
    instruments: body.instruments && typeof body.instruments === "object" && !Array.isArray(body.instruments)
      ? cloneJson(body.instruments, {}) : cloneJson(prior && prior.instruments, {}),
    interviewHistory: body.interviewHistory === undefined ? safeText(prior && prior.interviewHistory) : safeText(body.interviewHistory),
    interventionHistory: body.interventionHistory === undefined ? safeText(prior && prior.interventionHistory) : safeText(body.interventionHistory),
    clinicalDraft: {
      status: body.clinicalDraft && body.clinicalDraft.status === "FINAL_REVIEWED" ? "FINAL_REVIEWED" : "DRAF_TINJAUAN_KONSELOR",
      soap: {
        S: safeText(soapInput.S),
        O: safeText(soapInput.O),
        A: safeText(soapInput.A),
        P: safeText(soapInput.P)
      }
    },
    revision: previousRevision + 1,
    revisionHistory: history.slice(-HISTORY_LIMIT),
    createdAt,
    createdBy,
    updatedAt: now,
    updatedBy: actorUser,
    updatedByRole: actorRole,
    updatedByProfession: actorProfession
  };
}

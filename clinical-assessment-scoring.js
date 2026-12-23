import { QUESTIONNAIRE_SCHEMA, getClinicalAssessmentSessionsForAge } from "./clinical-assessment-schema.js";

export function scoreSessionsAndDraftFormulation(questionnaireSchema = QUESTIONNAIRE_SCHEMA, answersMap = {}, meta = {}) {
  const scaleMin = questionnaireSchema?.scale?.min ?? 0;
  const scaleMax = questionnaireSchema?.scale?.max ?? 3;
  const span = scaleMax - scaleMin;
  const selectedSessions = questionnaireSchema === QUESTIONNAIRE_SCHEMA && Number.isInteger(Number(meta.clientAge))
    ? getClinicalAssessmentSessionsForAge(meta.clientAge,meta.sessionKey || "both")
    : (questionnaireSchema?.sessions || []);
  const sessionResults = selectedSessions.map((session) => {
    const domainResults = (session.domains || []).map((domain) => {
      let rawSum = 0;
      let answeredCount = 0;
      let missingCount = 0;
      let invalidCount = 0;
      const invalidItemIds = [];
      const highItems = [];
      for (const item of domain.items || []) {
        const val = answersMap && Object.prototype.hasOwnProperty.call(answersMap,item.id)
          ? answersMap[item.id] : undefined;
        if (val === undefined || val === null || val === "") { missingCount += 1; continue; }
        if (!Number.isInteger(val) || val < scaleMin || val > scaleMax) {
          invalidCount += 1;
          invalidItemIds.push(item.id);
          continue;
        }
        const effectiveScore = item.reverse ? scaleMin + scaleMax - val : val;
        const highThreshold = item.critical ? scaleMin + 1 : scaleMin + Math.ceil(span * 0.66);
        rawSum += effectiveScore;
        answeredCount += 1;
        if (effectiveScore >= highThreshold) {
          highItems.push({ id:item.id, text:item.text, raw:val, effective:effectiveScore, reverse:Boolean(item.reverse), critical:Boolean(item.critical) });
        }
      }
      const totalItems = (domain.items || []).length;
      const minScore = totalItems * scaleMin;
      const maxScore = totalItems * scaleMax;
      const scoreEligible = totalItems > 0 && answeredCount === totalItems && missingCount === 0 && invalidCount === 0;
      const meanScore = scoreEligible ? Number((rawSum / answeredCount).toFixed(2)) : null;
      const percentage = scoreEligible && maxScore > minScore
        ? Math.round(((rawSum - minScore) / (maxScore - minScore)) * 100)
        : (scoreEligible ? 0 : null);
      return {
        domainId:domain.domain_id, label:domain.label, answeredCount, totalItems, missingCount, invalidCount,
        invalidItemIds, scoreEligible, completionStatus:scoreEligible ? "complete" : "incomplete",
        rawSum:scoreEligible ? rawSum : null, minScore, maxScore, meanScore, percentage,
        level:scoreEligible ? classifyDomainLevel(percentage) : "Belum lengkap", highItems
      };
    });
    const sessionComplete = domainResults.length > 0 && domainResults.every(domain => domain.scoreEligible);
    const sessionRawSum = sessionComplete ? domainResults.reduce((sum, domain) => sum + domain.rawSum, 0) : null;
    const sessionMinScore = domainResults.reduce((sum, domain) => sum + domain.minScore, 0);
    const sessionMaxScore = domainResults.reduce((sum, domain) => sum + domain.maxScore, 0);
    return {
      sessionId:session.session_id, sessionKey:session.session_key, ageRange:session.age_range,
      scoreEligible:sessionComplete, completionStatus:sessionComplete ? "complete" : "incomplete",
      rawSum:sessionRawSum, minScore:sessionMinScore, maxScore:sessionMaxScore,
      percentage:sessionComplete && sessionMaxScore > sessionMinScore
        ? Math.round(((sessionRawSum - sessionMinScore) / (sessionMaxScore - sessionMinScore)) * 100)
        : (sessionComplete ? 0 : null),
      domains:domainResults
    };
  });
  const allDomains = sessionResults.flatMap((session) => session.domains || []);
  const alerts = detectScreeningFollowUps(allDomains);
  const safetyDomain = allDomains.find((domain) => domain.domainId === "risiko_keamanan_diri");
  const safetyPriority = Boolean(meta.safeModeActive || (safetyDomain?.highItems || []).length);
  const draftFormulation = buildCaseFormulationDraft(sessionResults, alerts, meta);
  return {
    generatedAt:new Date().toISOString(),
    meta:{ clientName:meta.clientName || "Klien", clientAge:meta.clientAge ?? null, safeModeActive:Boolean(meta.safeModeActive) },
    sessions:sessionResults, alerts, safetyPriority, draftFormulation
  };
}

export function detectScreeningFollowUps(domainScores = []) {
  const alerts = [];
  const getDomain = (id) => domainScores.find((domain) => domain.domainId === id);
  const scoreAvailable = (domain) => Boolean(domain && domain.scoreEligible === true && Number.isFinite(domain.percentage));
  const safety = getDomain("risiko_keamanan_diri");
  if (safety && (safety.highItems || []).length > 0) {
    const activeSuicidal = safety.highItems.some((item) => item.id === "SI_02" || item.id === "SI_03");
    alerts.push({
      domainId:"risiko_keamanan_diri", severity:activeSuicidal ? "kritis" : "tinggi",
      title:"Sinyal Risiko Menyakiti Diri / Keinginan Bunuh Diri",
      action:"Prioritas utama: lakukan asesmen risiko langsung (niat, rencana, sarana, keamanan), aktifkan safe mode bila diperlukan, susun safety plan, dan pertimbangkan rujukan/pendampingan darurat."
    });
  }
  const bipolar = getDomain("skrining_bipolar");
  if (scoreAvailable(bipolar) && (bipolar.percentage >= 34 || bipolar.highItems.length >= 2)) alerts.push({
    domainId:"skrining_bipolar", severity:bipolar.percentage >= 67 ? "tinggi" : "sedang",
    title:"Indikasi Skrining Bipolar",
    action:"Klarifikasi durasi episode peningkatan mood/energi, penurunan kebutuhan tidur tanpa lelah, dan riwayat episode depresif; pertimbangkan evaluasi psikiatris."
  });
  const psychosis = getDomain("skrining_psikosis");
  if (scoreAvailable(psychosis) && (psychosis.percentage >= 34 || psychosis.highItems.length >= 1)) alerts.push({
    domainId:"skrining_psikosis", severity:psychosis.percentage >= 67 ? "tinggi" : "sedang",
    title:"Indikasi Skrining Psikosis / Uji Realitas",
    action:"Evaluasi pengalaman perseptual/keyakinan secara empatik tanpa konfrontasi, periksa durasi dan dampak fungsi, serta rujuk untuk asesmen psikiatris."
  });
  const ptsd = getDomain("skrining_ptsd");
  if (scoreAvailable(ptsd) && (ptsd.percentage >= 34 || ptsd.highItems.length >= 2)) alerts.push({
    domainId:"skrining_ptsd", severity:ptsd.percentage >= 67 ? "tinggi" : "sedang",
    title:"Indikasi Skrining PTSD",
    action:"Utamakan stabilisasi emosi dan grounding sebelum eksplorasi memori traumatik mendalam; konfirmasi paparan peristiwa traumatik dan gejala."
  });
  const anxiety = getDomain("kecemasan");
  if (scoreAvailable(anxiety) && anxiety.percentage >= 34) alerts.push({
    domainId:"kecemasan", severity:anxiety.percentage >= 67 ? "tinggi" : "sedang",
    title:"Sinyal Kecemasan",
    action:"Petakan pemicu kekhawatiran, gejala somatik, dan penghindaran; susun intervensi regulasi kecemasan dan pastikan kondisi medis/pemicu akut tertelaah."
  });
  const antisocial = getDomain("skrining_antisosial");
  if (scoreAvailable(antisocial) && (antisocial.percentage >= 34 || antisocial.highItems.length >= 2)) alerts.push({
    domainId:"skrining_antisosial", severity:antisocial.percentage >= 67 ? "tinggi" : "sedang",
    title:"Sinyal Pola Antisosial / Pelanggaran Norma",
    action:"Telaah konsistensi pola sejak masa kanak/remaja lintas situasi, bedakan reaksi situasional/impulsivitas akut, dan lakukan triangulasi informasi."
  });
  return alerts;
}

export function classifyDomainLevel(percentage) {
  if (percentage >= 67) return "Tinggi";
  if (percentage >= 34) return "Sedang";
  return "Rendah";
}

function buildCaseFormulationDraft(sessionResults, alerts, meta) {
  const s1 = sessionResults.find((session) => session.sessionId.includes("sesi_1")) || { domains:[] };
  const s2 = sessionResults.find((session) => session.sessionId.includes("sesi_2")) || { domains:[] };
  const s1Elevated = s1.domains.filter((domain) => domain.scoreEligible && domain.level !== "Rendah").map((domain) => domain.label + " (" + domain.percentage + "%, " + domain.level + ")");
  const s2Elevated = s2.domains.filter((domain) => domain.scoreEligible && (domain.level !== "Rendah" || domain.highItems.length > 0)).map((domain) => domain.label + " (" + domain.percentage + "%, " + domain.level + ")");
  const s1Incomplete = s1.domains.filter((domain) => !domain.scoreEligible).map((domain) => domain.label + " (" + domain.answeredCount + "/" + domain.totalItems + " butir)");
  const s2Incomplete = s2.domains.filter((domain) => !domain.scoreEligible).map((domain) => domain.label + " (" + domain.answeredCount + "/" + domain.totalItems + " butir)");
  const hasSafety = alerts.some((alert) => alert.domainId === "risiko_keamanan_diri") || Boolean(meta.safeModeActive);
  const sessionNarratives = [];
  if (sessionResults.some(session => session.sessionKey === "sesi1")) {
    sessionNarratives.push(s1Elevated.length
      ? "Sesi 1 (5–18 th): sinyal yang perlu ditelaah pada " + s1Elevated.join(", ") + "."
      : s1Incomplete.length
        ? "Sesi 1 (5–18 th): sebagian domain belum dapat diinterpretasikan karena jawaban belum lengkap pada " + s1Incomplete.join(", ") + "."
        : "Sesi 1 (5–18 th): tidak ditemukan domain dengan ambang sinyal sedang/tinggi pada skoring awal.");
  }
  if (sessionResults.some(session => session.sessionKey === "sesi2")) {
    sessionNarratives.push(s2Elevated.length
      ? "Sesi 2 (18–50 th): sinyal yang perlu ditelaah pada " + s2Elevated.join(", ") + "."
      : s2Incomplete.length
        ? "Sesi 2 (18–50 th): sebagian domain belum dapat diinterpretasikan karena jawaban belum lengkap pada " + s2Incomplete.join(", ") + "."
        : "Sesi 2 (18–50 th): tidak ditemukan domain dengan ambang sinyal sedang/tinggi pada skoring awal.");
  }
  const summaryNarrative = [
    "[DRAF SKRINING AWAL — WAJIB DITINJAU, DIVERIFIKASI, DAN DIREVISI PEMERIKSA]",
    "Klien: " + (meta.clientName || "Klien") + (meta.clientAge ? " (Usia " + meta.clientAge + " th)." : "."),
    ...sessionNarratives,
    hasSafety ? "Prioritas keamanan aktif: lakukan evaluasi keselamatan langsung dan tindak lanjut pemeriksa." : "Tetap lakukan wawancara klinis dan verifikasi konteks sebelum menyimpulkan."
  ].join(" ");
  return { reviewStatus:"draft_for_examiner_review", summaryNarrative };
}

export function scoreClinicalAssessment(answers, meta = {}) {
  const selectedSchema = { ...QUESTIONNAIRE_SCHEMA, sessions:getClinicalAssessmentSessionsForAge(meta.clientAge,meta.sessionKey || "both") };
  return scoreSessionsAndDraftFormulation(selectedSchema, answers, meta);
}

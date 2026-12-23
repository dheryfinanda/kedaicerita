// apa-spkj-conceptualization.js
// Modul Safety Plan, Rujukan Sp.KJ (PDSKJI), Case Conceptualization & Validitas Silang (APA)
(function (global) {
  "use strict";

  var DEFAULT_REVIEW = {
    suicidalIdeation: false,
    intentPlan: false,
    protectiveFactor: false,
    safetyPlan: "",
    refSomatic: false,
    refPsychoticDissoc: false,
    refPharmacotherapy: false,
    spkjNotes: "",
    predisposing: "",
    precipitating: "",
    maintaining: "",
    protectiveCrossVal: ""
  };

  function el(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function readReviewFromUI() {
    return {
      suicidalIdeation: Boolean(el("risk-suicidal-ideation") && el("risk-suicidal-ideation").checked),
      intentPlan: Boolean(el("risk-intent-plan") && el("risk-intent-plan").checked),
      protectiveFactor: Boolean(el("risk-protective-factor") && el("risk-protective-factor").checked),
      safetyPlan: el("clinician-safety-plan") ? el("clinician-safety-plan").value.trim() : "",
      refSomatic: Boolean(el("ref-spkj-somatic") && el("ref-spkj-somatic").checked),
      refPsychoticDissoc: Boolean(el("ref-spkj-psychotic-dissoc") && el("ref-spkj-psychotic-dissoc").checked),
      refPharmacotherapy: Boolean(el("ref-spkj-pharmacotherapy") && el("ref-spkj-pharmacotherapy").checked),
      spkjNotes: el("clinician-spkj-notes") ? el("clinician-spkj-notes").value.trim() : "",
      predisposing: el("cc-predisposing") ? el("cc-predisposing").value.trim() : "",
      precipitating: el("cc-precipitating") ? el("cc-precipitating").value.trim() : "",
      maintaining: el("cc-maintaining") ? el("cc-maintaining").value.trim() : "",
      protectiveCrossVal: el("cc-protective") ? el("cc-protective").value.trim() : ""
    };
  }

  function applyReviewToUI(rev) {
    var merged = Object.assign({}, DEFAULT_REVIEW, rev || {});
    if (el("risk-suicidal-ideation")) el("risk-suicidal-ideation").checked = merged.suicidalIdeation;
    if (el("risk-intent-plan")) el("risk-intent-plan").checked = merged.intentPlan;
    if (el("risk-protective-factor")) el("risk-protective-factor").checked = merged.protectiveFactor;
    if (el("clinician-safety-plan")) el("clinician-safety-plan").value = merged.safetyPlan;
    if (el("ref-spkj-somatic")) el("ref-spkj-somatic").checked = merged.refSomatic;
    if (el("ref-spkj-psychotic-dissoc")) el("ref-spkj-psychotic-dissoc").checked = merged.refPsychoticDissoc;
    if (el("ref-spkj-pharmacotherapy")) el("ref-spkj-pharmacotherapy").checked = merged.refPharmacotherapy;
    if (el("clinician-spkj-notes")) el("clinician-spkj-notes").value = merged.spkjNotes;
    if (el("cc-predisposing")) el("cc-predisposing").value = merged.predisposing;
    if (el("cc-precipitating")) el("cc-precipitating").value = merged.precipitating;
    if (el("cc-maintaining")) el("cc-maintaining").value = merged.maintaining;
    if (el("cc-protective")) el("cc-protective").value = merged.protectiveCrossVal;
    return merged;
  }

  function getSpkjFlags(rev) {
    var flags = [];
    if (rev.refSomatic) flags.push("gejala somatik/vegetatif atau gangguan tidur persisten");
    if (rev.refPsychoticDissoc) flags.push("indikasi gejala psikotik, disosiasi berat, atau hendaya fungsi berat");
    if (rev.refPharmacotherapy) flags.push("pertimbangan evaluasi psikiatris & farmakoterapi");
    return flags;
  }

  function buildApaExtensionText(rev, alerts) {
    var r = Object.assign({}, DEFAULT_REVIEW, rev || {});
    var spkjFlags = getSpkjFlags(r);
    var lines = [];

    lines.push("A. EVALUASI RISIKO, SAFETY PLAN & RUJUKAN PSIKIATRI (APA & PDSKJI)");
    if (alerts && alerts.length > 0) {
      alerts.forEach(function (a) {
        lines.push("- [PERINGATAN] " + a.title + ": " + a.detail);
      });
    } else {
      lines.push("- Tidak ada alarm otomatis kritis pada skrining; tetap lakukan pemantauan klinis berkala.");
    }
    lines.push(
      "- Skrining Keselamatan: Ideasi=" + (r.suicidalIdeation ? "Ya" : "Tidak/Belum Tercatat") +
      " | Rencana/Sarana=" + (r.intentPlan ? "Ya" : "Tidak/Belum Tercatat") +
      " | Faktor Protektif=" + (r.protectiveFactor ? "Ya" : "Perlu Diperkuat")
    );
    if (r.safetyPlan) {
      lines.push("- Safety Plan & Kontak Darurat: " + r.safetyPlan);
    }
    if (spkjFlags.length || r.spkjNotes) {
      lines.push(
        "- Indikator Rujukan Dokter Sp.KJ (PDSKJI): " +
        (spkjFlags.length ? spkjFlags.join("; ") : "Dipertimbangkan") +
        (r.spkjNotes ? " | Catatan: " + r.spkjNotes : "")
      );
    }
    lines.push("");

    lines.push("B. CASE CONCEPTUALIZATION, VALIDITAS SILANG & BATASAN KLINIS");
    lines.push(
      "- Pernyataan Batasan: Hasil kuesioner self-report bersifat skrining/pendukung (bukan diagnosis tunggal) " +
      "dan wajib divalidasi silang melalui wawancara klinis, riwayat perkembangan, serta observasi perilaku (APA & PDSKJI)."
    );
    if (r.predisposing) lines.push("- Predisposisi: " + r.predisposing);
    if (r.precipitating) lines.push("- Presipitasi: " + r.precipitating);
    if (r.maintaining) lines.push("- Pemeliharaan: " + r.maintaining);
    if (r.protectiveCrossVal) lines.push("- Faktor Protektif & Validitas Silang: " + r.protectiveCrossVal);

    return lines.join("\n");
  }

  function buildPrintExtensionHtml(rev) {
    var r = Object.assign({}, DEFAULT_REVIEW, rev || {});
    var spkjFlags = getSpkjFlags(r);
    return (
      '<div style="margin-top:10px;border:1px solid #6495ED;padding:8px;">' +
        "<strong>Safety Plan &amp; Indikator Rujukan Dokter Sp.KJ (PDSKJI):</strong>" +
        "<p style='margin:4px 0 2px;'><strong>Status Risiko:</strong> Ideasi: " + (r.suicidalIdeation ? "Ya" : "Tidak/Belum Tercatat") +
        " | Rencana/Sarana: " + (r.intentPlan ? "Ya" : "Tidak/Belum Tercatat") +
        " | Faktor Protektif: " + (r.protectiveFactor ? "Ya" : "Perlu Diperkuat") + "</p>" +
        (r.safetyPlan ? "<p style='margin:2px 0;'><strong>Safety Plan:</strong> " + escapeHtml(r.safetyPlan) + "</p>" : "") +
        (spkjFlags.length || r.spkjNotes
          ? "<p style='margin:2px 0;'><strong>Rujukan Sp.KJ:</strong> " + escapeHtml(spkjFlags.join("; ") || "Dipertimbangkan") +
            (r.spkjNotes ? " — " + escapeHtml(r.spkjNotes) : "") + "</p>"
          : "") +
      "</div>" +
      '<div style="margin-top:10px;border:1px solid #64748B;padding:8px;">' +
        "<strong>Case Conceptualization &amp; Validitas Silang (APA):</strong>" +
        (r.predisposing ? "<p style='margin:4px 0 2px;'><strong>Predisposisi:</strong> " + escapeHtml(r.predisposing) + "</p>" : "") +
        (r.precipitating ? "<p style='margin:2px 0;'><strong>Presipitasi:</strong> " + escapeHtml(r.precipitating) + "</p>" : "") +
        (r.maintaining ? "<p style='margin:2px 0;'><strong>Pemeliharaan:</strong> " + escapeHtml(r.maintaining) + "</p>" : "") +
        (r.protectiveCrossVal ? "<p style='margin:2px 0;'><strong>Protektif &amp; Validitas Silang:</strong> " + escapeHtml(r.protectiveCrossVal) + "</p>" : "") +
        "<p style='margin:6px 0 0;font-size:8.5pt;color:#334155;'><em>Catatan: Skor instrumen bersifat skrining/pendukung dan divalidasi silang dengan wawancara klinis serta observasi perilaku.</em></p>" +
      "</div>"
    );
  }

  global.ClinicalApaExtension = {
    DEFAULT_REVIEW: DEFAULT_REVIEW,
    readReviewFromUI: readReviewFromUI,
    applyReviewToUI: applyReviewToUI,
    buildApaExtensionText: buildApaExtensionText,
    buildPrintExtensionHtml: buildPrintExtensionHtml
  };
})(window);

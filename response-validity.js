// response-validity.js
// Deteksi pola respons untuk membantu klarifikasi wawancara; bukan uji validitas diagnostik.
(function (global) {
  "use strict";

  var MIN_SECONDS_PER_ITEM = 2.0;

  function evaluateInstrumentTiming(instrumentId, itemCount, startedAtMs, finishedAtMs) {
    if (!Number.isFinite(Number(startedAtMs)) || !Number.isFinite(Number(finishedAtMs)) ||
        Number(startedAtMs) <= 0 || Number(finishedAtMs) <= Number(startedAtMs) || !itemCount) {
      return { instrumentId: instrumentId, durationSec: null, secPerItem: null, speeding: false,
        note: "Durasi pengisian belum terekam penuh" };
    }
    var durationSec = Number(((Number(finishedAtMs) - Number(startedAtMs)) / 1000).toFixed(1));
    var secPerItem = Number((durationSec / itemCount).toFixed(2));
    var speeding = itemCount >= 5 && secPerItem < MIN_SECONDS_PER_ITEM;
    return { instrumentId: instrumentId, durationSec: durationSec, secPerItem: secPerItem, speeding: speeding,
      note: speeding ? "Terlalu cepat (" + secPerItem + " dtk/butir; total " + durationSec + " dtk)" :
        "Wajar (" + secPerItem + " dtk/butir; total " + durationSec + " dtk)" };
  }

  function detectStraightLining(instrumentId, answers) {
    if (!Array.isArray(answers) || answers.length < 6) return { instrumentId: instrumentId, straightLining: false, repeatedValue: null };
    var first = answers[0];
    if (first === undefined || first === null || (typeof first === "object")) return { instrumentId: instrumentId, straightLining: false, repeatedValue: null };
    var allSame = answers.every(function (v) { return v !== null && v !== undefined && typeof v !== "object" && v === first; });
    return { instrumentId: instrumentId, straightLining: allSame, repeatedValue: allSame ? first : null };
  }

  function checkCrossInstrumentConsistency(scores) {
    var notes = [], s = scores || {};
    var phq = s["PHQ-9"];
    var dassDep = s["DASS-21"] && s["DASS-21"].subscales ? s["DASS-21"].subscales.depression : null;
    var who5 = s["WHO-5"];
    if (phq && phq.severity === "severe" && typeof dassDep === "number" && dassDep <= 9)
      notes.push("PHQ-9 kategori berat namun subskala Depresi DASS-21 rendah/normal — perlu klarifikasi rentang waktu & butir gejala.");
    if (phq && phq.severity === "normal" && who5 && typeof who5.total === "number" && who5.total < 28)
      notes.push("Skor PHQ-9 rendah namun WHO-5 tergolong kesejahteraan rendah — eksplorasi kelelahan, tekanan hidup, atau afek datar.");
    var pcl = s["PCL-5"], lec = s["LEC-5"];
    if (pcl && pcl.severity === "severe" && lec && typeof lec.exposedCount === "number" && lec.exposedCount === 0)
      notes.push("PCL-5 tinggi namun paparan peristiwa traumatis pada LEC-5 tercatat 0 — periksa kembali riwayat peristiwa menekan saat wawancara.");
    var pid = s["PID-5-BF"], ders = s["DERS-16"];
    if (pid && typeof pid.na === "number" && pid.na >= 10 && ders && typeof ders.total === "number" && ders.total < 24)
      notes.push("Negative Affectivity (PID-5-BF) tinggi namun kesulitan regulasi emosi (DERS-16) relatif rendah — cek konsistensi persepsi diri.");
    return notes;
  }

  function assessValidity(options) {
    var opts = options || {}, answersByInst = opts.answersByInstrument || {},
      timingByInst = opts.timingByInstrument || {}, instrumentsMap = opts.instrumentsMap || {}, scores = opts.scores || {};
    var flags = [], timingDetails = [];
    Object.keys(answersByInst).forEach(function (instId) {
      var ans = answersByInst[instId] || [], inst = instrumentsMap[instId];
      var itemCount = inst && Array.isArray(inst.items) ? inst.items.length : ans.length;
      var tInfo = timingByInst[instId] || {};
      var timing = evaluateInstrumentTiming(instId, itemCount, tInfo.startedAt, tInfo.finishedAt);
      timingDetails.push(timing);
      if (timing.speeding) flags.push({ type: "speeding", instrumentId: instId,
        label: "Pengisian Cepat (" + (inst ? inst.shortName : instId) + ")", detail: timing.note });
      var straight = detectStraightLining(instId, ans);
      if (straight.straightLining) flags.push({ type: "straight-lining", instrumentId: instId,
        label: "Jawaban Seragam (" + (inst ? inst.shortName : instId) + ")",
        detail: "Seluruh butir dijawab dengan nilai yang sama (" + straight.repeatedValue + ")." });
    });
    var consistencyNotes = checkCrossInstrumentConsistency(scores);
    consistencyNotes.forEach(function (msg) { flags.push({ type: "consistency", instrumentId: "CROSS",
      label: "Cek Konsistensi Lintas Tes", detail: msg }); });
    var status = "Baik / Cukup Konsisten";
    if (flags.length >= 3) status = "Perlu Tinjauan Validitas Menyeluruh";
    else if (flags.length >= 1) status = "Ada Catatan Validitas (Klarifikasi di Wawancara)";
    return { status: status, flags: flags, timingDetails: timingDetails, consistencyNotes: consistencyNotes };
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function renderValiditySummaryHtml(validityResult) {
    var res = validityResult || { status: "Belum dievaluasi", flags: [] };
    if (!res.flags || res.flags.length === 0) return '<div class="glass-card p-3 rounded-xl border border-emerald-200 bg-emerald-50/60 text-xs text-slate-700"><strong>Validitas Respons:</strong> ' +
      escapeHtml(res.status) + ' — tidak terdeteksi pola pengisian terburu-buru atau jawaban seragam. <span class="block mt-1 text-[11px]">Indikator ini bersifat skrining dan bukan bukti valid/tidak valid.</span></div>';
    var itemsHtml = res.flags.map(function (f) { return '<li class="text-xs text-slate-700"><strong>' +
      escapeHtml(f.label) + ":</strong> " + escapeHtml(f.detail) + "</li>"; }).join("");
    return '<div class="glass-card p-3.5 rounded-xl border border-amber-300 bg-amber-50/70 space-y-1.5"><div class="text-xs font-bold text-slate-900">Validitas Respons — ' +
      escapeHtml(res.status) + '</div><ul class="list-disc pl-4 space-y-1">' + itemsHtml +
      '</ul><p class="text-[11px] text-slate-600 mt-2">Tinjau bersama wawancara dan konteks; indikator otomatis tidak menetapkan validitas atau diagnosis.</p></div>';
  }

  function buildValidityApaText(validityResult) {
    var res = validityResult || { status: "Belum dievaluasi", flags: [] };
    if (!res.flags || res.flags.length === 0) return "- Validitas Respons: " + res.status +
      " (tidak ada indikasi pola speeding, straight-lining, atau inkonsistensi yang terdeteksi; bukan bukti validitas psikometrik).";
    return "- Validitas Respons [" + res.status + "]: " + res.flags.map(function (f) {
      return f.label + " (" + f.detail + ")";
    }).join("; ") + ". Indikator ini perlu diklarifikasi melalui wawancara.";
  }

  global.ResponseValidityModule = {
    evaluateInstrumentTiming: evaluateInstrumentTiming,
    detectStraightLining: detectStraightLining,
    checkCrossInstrumentConsistency: checkCrossInstrumentConsistency,
    assessValidity: assessValidity,
    renderValiditySummaryHtml: renderValiditySummaryHtml,
    buildValidityApaText: buildValidityApaText
  };
})(window);

(() => {
  "use strict";
  const SAFETY_ITEMS = [
    ["SAF_01","Aktifkan atau pertahankan Safe Mode dan bantu stabilisasi/grounding bila klien kewalahan."],
    ["SAF_02","Evaluasi langsung pikiran, niat, dan frekuensi keinginan bunuh diri atau menyakiti diri saat ini."],
    ["SAF_03","Periksa rencana, target waktu, dan akses terhadap sarana berbahaya."],
    ["SAF_04","Identifikasi faktor protektif, dukungan terdekat, serta riwayat risiko."],
    ["SAF_05","Susun rencana keamanan (safety plan) bersama klien."],
    ["SAF_06","Libatkan pendamping tepercaya atau lakukan rujukan/pendampingan darurat bila diperlukan."],
    ["SAF_07","Dokumentasikan tindak lanjut pada formulasi dan laporan asesmen."]
  ];
  const escapeHtml = (value) => String(value == null ? "" : value).replace(/[&<>"']/g, ch => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[ch]));
  const context = () => window.getClientJournalingContext ? window.getClientJournalingContext() : {};
  const authHeaders = (json) => {
    const ctx = context();
    const headers = {Authorization:"Bearer " + String(ctx.counselorToken || "")};
    if (json) headers["Content-Type"] = "application/json";
    return headers;
  };
  async function api(path,options={}) {
    const response = await fetch(path,Object.assign({cache:"no-store"},options));
    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.ok !== true) throw new Error(data.message || "Permintaan tidak berhasil (HTTP " + response.status + ").");
    return data;
  }
  function status(node,message,type="") {
    node.textContent = message;
    node.dataset.state = type;
  }
  function makeCard(className="rounded-2xl border border-indigo-100 bg-white/90 p-4 sm:p-5") {
    const card = document.createElement("section");
    card.className = className;
    return card;
  }
  function mountLinkControls(root) {
    if (!root || root.querySelector("#clinical-assessment-link-tools")) return;
    const notice = makeCard("rounded-2xl border border-amber-200 bg-amber-50/70 p-4");
    notice.id = "clinical-assessment-link-tools";
    appendText(notice,"p","text-xs font-bold uppercase tracking-wider text-amber-800","STATUS PENGISIAN");
    appendText(notice,"h3","mt-1 text-sm font-bold text-slate-900","Pengisian sesi klinis sedang dijeda");
    appendText(notice,"p","mt-1 text-xs leading-relaxed text-slate-700","Sesi 1–4 masih tercatat dalam skema lama, tetapi tautan klien belum tersedia. Pengaktifan kembali dilakukan per instrumen setelah hak penggunaan digital, versi Bahasa Indonesia, skoring, persetujuan, dan protokol keselamatan diverifikasi. Arsip hasil lama tetap dapat ditinjau pada panel Hasil. K1 dan K2 memiliki alur terpisah pada menu HIV/Psikososial.");
    root.appendChild(notice);
  }
  function appendText(parent,tag,className,textValue) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    node.textContent = textValue == null ? "" : String(textValue);
    parent.appendChild(node);
    return node;
  }
  function renderDomainTable(parent,session) {
    const section = makeCard("rounded-xl border border-slate-200 bg-white p-3 sm:p-4");
    appendText(section,"h4","text-sm font-bold text-slate-900",session.sessionKey === "sesi1" ? "Sesi 1 • Masa Kecil (5–18 Tahun)" : "Sesi 2 • Dewasa (18–50 Tahun)");
    appendText(section,"p","mt-1 text-xs text-slate-500","Skor domain hanya dihitung pada butir yang lengkap dan valid; tafsirkan bersama wawancara serta konteks klien.");
    const wrap = document.createElement("div");
    wrap.className = "mt-3 overflow-x-auto";
    const table = document.createElement("table");
    table.className = "w-full min-w-[620px] text-left text-xs";
    table.innerHTML = "<thead><tr class='border-b border-slate-200 text-slate-500'><th class='py-2 pr-3'>Domain</th><th class='py-2 pr-3'>Kelengkapan</th><th class='py-2 pr-3'>Skor</th><th class='py-2 pr-3'>Persentase</th><th class='py-2'>Kategori</th></tr></thead>";
    const tbody = document.createElement("tbody");
    (session.domains || []).forEach(domain => {
      const row = document.createElement("tr");
      row.className = "border-b border-slate-100";
      const complete = domain.scoreEligible === true || (domain.scoreEligible === undefined &&
        domain.answeredCount === domain.totalItems && Number.isFinite(domain.rawSum) &&
        Number.isFinite(domain.percentage) && (domain.missingCount || 0) === 0);
      const scoreText = complete && Number.isFinite(domain.rawSum) ? domain.rawSum + "/" + domain.maxScore : "Belum dihitung";
      const percentageText = complete && Number.isFinite(domain.percentage) ? domain.percentage + "%" : "—";
      [(domain.label || "Domain"),(domain.answeredCount || 0) + "/" + (domain.totalItems || 0) + " butir",
        scoreText,percentageText,complete ? domain.level : "Belum lengkap"].forEach(value => {
        const cell = document.createElement("td");
        cell.className = "py-2 pr-3 text-slate-700";
        cell.textContent = String(value == null ? "—" : value);
        row.appendChild(cell);
      });
      tbody.appendChild(row);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    section.appendChild(wrap);
    if (session.scoreEligible === false) {
      appendText(section,"p","mt-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900",
        "Sebagian jawaban belum lengkap atau tidak valid. Skor sesi, persentase, dan kategori tidak dihitung. Jawaban kosong tidak dianggap sebagai skor nol.");
    }
    parent.appendChild(section);
  }
  function renderResultCard(record,clientId) {
    const card = makeCard("rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4");
    const heading = document.createElement("div");
    heading.className = "flex flex-wrap items-start justify-between gap-2";
    const title = document.createElement("div");
    appendText(title,"h3","text-base font-bold text-slate-900",record.participantName || "Klien");
    const sessionLabel=record.sessionKey==="sesi1"?"Sesi 1 — Masa Kecil":record.sessionKey==="sesi2"?"Sesi 2 — Dewasa":"Kedua Sesi (tautan arsip)";
    appendText(title,"p","text-xs font-semibold text-indigo-700",sessionLabel);
    appendText(title,"p","text-xs text-slate-500","Usia " + record.clientAge + " tahun • Dikirim " + new Date(record.submittedAt).toLocaleString("id-ID"));
    const badge = document.createElement("span");
    badge.className = "rounded-full px-3 py-1 text-[11px] font-bold " + (record.safetyPriority ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-800");
    badge.textContent = record.safetyPriority ? "Prioritas tinjauan keselamatan" : (record.review && record.review.status === "reviewed_by_examiner" ? "Sudah ditinjau pemeriksa" : "Menunggu tinjauan pemeriksa");
    heading.append(title,badge);
    card.appendChild(heading);

    const consent = record.consent || {};
    const consentCard = makeCard("rounded-xl border border-slate-200 bg-slate-50 p-3");
    appendText(consentCard,"h4","text-sm font-bold text-slate-900","Persetujuan elektronik klien");
    if(consent.accepted === true && consent.clientName && consent.signatureDataUrl) {
      appendText(consentCard,"p","mt-1 text-xs text-slate-700","Disetujui oleh " + consent.clientName +
        " • " + (consent.acceptedAt ? new Date(consent.acceptedAt).toLocaleString("id-ID") : "waktu tidak tersedia"));
      const signature = document.createElement("img");
      signature.src = consent.signatureDataUrl;
      signature.alt = "Tanda tangan elektronik " + consent.clientName;
      signature.className = "mt-2 block max-h-24 max-w-full rounded-lg border border-slate-200 bg-white p-2";
      consentCard.appendChild(signature);
    } else {
      appendText(consentCard,"p","mt-1 text-xs text-red-700","Persetujuan bernama atau tanda tangan elektronik belum tercatat.");
    }
    card.appendChild(consentCard);

    const score = record.scoringResult || {};
    const scoreSection = makeCard("rounded-xl border border-indigo-100 bg-indigo-50/30 p-3 sm:p-4 space-y-3");
    appendText(scoreSection,"h4","text-sm font-bold text-slate-900","1. Ringkasan Skor & Hasil Instrumen");
    appendText(scoreSection,"p","text-xs leading-relaxed text-slate-600","Skor dihitung secara deterministik hanya bila seluruh butir domain lengkap dan valid. Kategori merupakan sinyal skrining, bukan diagnosis atau kesimpulan klinis.");
    (score.sessions || []).forEach(session => renderDomainTable(scoreSection,session));
    if ((score.alerts || []).length) {
      const follow = makeCard("rounded-xl border border-amber-200 bg-amber-50 p-3");
      appendText(follow,"h4","text-xs font-bold text-amber-900","Sinyal tindak lanjut skrining");
      const list = document.createElement("ul");
      list.className = "mt-2 space-y-2";
      score.alerts.forEach(alert => {
        const li = document.createElement("li");
        li.className = "text-xs text-amber-950";
        const strong = document.createElement("strong"); strong.textContent = alert.title + " • " + String(alert.severity || "").toUpperCase();
        const p = document.createElement("p"); p.className = "mt-1"; p.textContent = alert.action;
        li.append(strong,p); list.appendChild(li);
      });
      follow.appendChild(list); scoreSection.appendChild(follow);
    }
    if (record.safetyPriority || (score.alerts || []).some(a=>a.domainId==="risiko_keamanan_diri")) {
      const warning = makeCard("rounded-xl border-2 border-red-200 border-l-4 border-l-red-700 bg-red-50 p-3");
      appendText(warning,"strong","text-sm text-red-900","Sinyal keselamatan perlu ditinjau langsung");
      appendText(warning,"p","mt-1 text-xs leading-relaxed text-red-800","Skor ini bukan penilaian risiko final. Pemeriksa perlu melakukan klarifikasi langsung, menilai keamanan saat ini, dan menetapkan tindak lanjut sesuai kondisi klien.");
      scoreSection.appendChild(warning);
    }
    card.appendChild(scoreSection);

    const review = record.review || {};
    const savedSummary = review.clinicalSummary || {};
    const recommendationDraft = (score.alerts || []).map(alert => alert.title + ": " + alert.action).join("\n") ||
      "Belum ada sinyal tindak lanjut otomatis dari skor yang tersedia. Lakukan klarifikasi melalui wawancara, observasi langsung, konteks kehidupan, fungsi sehari-hari, dan preferensi klien sebelum menyusun arah intervensi.";
    const recommendationBox = makeCard("rounded-xl border border-violet-100 bg-violet-50/30 p-3 sm:p-4 space-y-2");
    appendText(recommendationBox,"h4","text-sm font-bold text-slate-900","2. Rekomendasi Arah Intervensi Klinis");
    appendText(recommendationBox,"p","text-xs leading-relaxed text-slate-600","Draf awal berdasarkan sinyal skrining yang tersedia. Edit dan sesuaikan hanya setelah verifikasi wawancara serta pertimbangan pemeriksa; bukan instruksi terapi otomatis.");
    const recommendationInput = document.createElement("textarea");
    recommendationInput.className = "min-h-32 w-full rounded-xl border border-violet-200 bg-white px-3 py-2.5 text-sm text-slate-800";
    recommendationInput.maxLength = 10000;
    recommendationInput.placeholder = "Tuliskan arah intervensi, fokus sesi berikutnya, dukungan, rujukan/kolaborasi, atau alasan belum dapat ditentukan.";
    recommendationInput.value = typeof savedSummary.interventionRecommendations === "string" ? savedSummary.interventionRecommendations : recommendationDraft;
    recommendationBox.appendChild(recommendationInput);
    card.appendChild(recommendationBox);

    const soapBox = makeCard("rounded-xl border border-blue-100 bg-blue-50/30 p-3 sm:p-4 space-y-3");
    appendText(soapBox,"h4","text-sm font-bold text-slate-900","3. Observasi Lanjutan sesuai SOAP");
    appendText(soapBox,"p","text-xs leading-relaxed text-slate-600","Catat data yang benar-benar disampaikan atau diamati. Kolom kosong tidak diisi otomatis agar tidak membentuk observasi atau temuan yang belum dilakukan.");
    const soapFields = [
      ["S","Subjective (Subjektif)","Keluhan, pengalaman, riwayat, dan pernyataan klien dengan kata-kata yang relevan."],
      ["O","Objective (Objektif)","Perilaku, respons, kondisi, atau temuan yang benar-benar diamati/diperiksa."],
      ["A","Assessment (Analisis)","Formulasi sementara pemeriksa berdasarkan skor, wawancara, observasi, dan konteks."],
      ["P","Plan (Rencana)","Rencana tindak lanjut yang disepakati/ditetapkan, termasuk pemantauan atau rujukan."]
    ];
    const soapInputs = {};
    soapFields.forEach(([key,label,placeholder]) => {
      const field = document.createElement("label");
      field.className = "block text-xs font-semibold text-slate-700";
      appendText(field,"span","block mb-1",key + " — " + label);
      const input = document.createElement("textarea");
      input.className = "min-h-20 w-full rounded-xl border border-blue-200 bg-white px-3 py-2.5 text-sm font-normal text-slate-800";
      input.maxLength = 6000;
      input.placeholder = placeholder;
      input.value = savedSummary.soap && typeof savedSummary.soap[key] === "string" ? savedSummary.soap[key] : "";
      field.appendChild(input);
      soapInputs[key] = input;
      soapBox.appendChild(field);
    });
    card.appendChild(soapBox);

    const reviewBox = makeCard("rounded-xl border border-indigo-100 bg-indigo-50/50 p-3 sm:p-4 space-y-2");
    appendText(reviewBox,"h4","text-sm font-bold text-slate-900","Tinjauan dan keputusan pemeriksa");
    const nameLabel = appendText(reviewBox,"label","mt-2 block text-xs font-semibold text-slate-700","Nama pemeriksa");
    const nameInput = document.createElement("input");
    nameInput.className = "mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm";
    nameInput.maxLength = 160; nameInput.value = review.examinerName || context().counselorName || "";
    nameLabel.appendChild(nameInput);
    const noteLabel = appendText(reviewBox,"label","mt-2 block text-xs font-semibold text-slate-700","Catatan tambahan pemeriksa");
    const notes = document.createElement("textarea");
    notes.className = "mt-1 min-h-24 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm";
    notes.maxLength = 12000; notes.placeholder = "Catatan klarifikasi wawancara, konteks, faktor protektif, keterbatasan skrining, dan tindak lanjut yang benar-benar dilakukan.";
    notes.value = review.reviewNotes || "";
    noteLabel.appendChild(notes);
    const checkTitle = appendText(reviewBox,"p","mt-3 text-xs font-bold text-slate-700","Checklist tindakan keselamatan (isi sesuai tindakan yang benar-benar dilakukan)");
    checkTitle.setAttribute("aria-label","Checklist tindakan keselamatan");
    const checklist = document.createElement("div");
    checklist.className = "mt-2 grid grid-cols-1 gap-2";
    const checked = new Set(review.checkedSafetyIds || []);
    SAFETY_ITEMS.forEach(([id,label]) => {
      const row = document.createElement("label");
      row.className = "flex items-start gap-2 text-xs text-slate-700";
      const cb = document.createElement("input");
      cb.type = "checkbox"; cb.value = id; cb.checked = checked.has(id);
      cb.className = "mt-0.5";
      const span = document.createElement("span"); span.textContent = label;
      row.append(cb,span); checklist.appendChild(row);
    });
    reviewBox.appendChild(checklist);
    const buttons = document.createElement("div");
    buttons.className = "mt-3 flex flex-wrap gap-2";
    const save = document.createElement("button");
    save.type = "button"; save.className = "rounded-xl border border-indigo-200 bg-white px-4 py-2.5 text-xs font-bold text-indigo-800";
    save.textContent = "Simpan Hasil Asesmen";
    const mark = document.createElement("button");
    mark.type = "button"; mark.className = "rounded-xl bg-indigo-700 px-4 py-2.5 text-xs font-bold text-white";
    mark.textContent = review.status === "reviewed_by_examiner" ? "Sudah Ditinjau" : "Simpan & Tandai Ditinjau";
    const feedback = appendText(reviewBox,"p","mt-2 text-xs text-slate-600","");
    if (review.updatedAt) status(feedback,"Terakhir disimpan " + new Date(review.updatedAt).toLocaleString("id-ID"),"success");
    async function saveReview(markReviewed) {
      const activeCtx = context();
      if (!activeCtx.counselorToken) { status(feedback,"Sesi pemeriksa berakhir. Login kembali.","error"); return; }
      if (nameInput.value.trim().length < 2) { status(feedback,"Nama pemeriksa wajib diisi.","error"); return; }
      const checkedSafetyIds = Array.from(checklist.querySelectorAll("input:checked")).map(cb=>cb.value);
      save.disabled = true; mark.disabled = true;
      status(feedback,"Menyimpan hasil asesmen dan catatan SOAP...");
      try {
        const clinicalSummary = {
          interventionRecommendations:recommendationInput.value,
          soap:Object.fromEntries(Object.entries(soapInputs).map(([key,input])=>[key,input.value]))
        };
        const data = await api("/api/clinical-assessment/review",{
          method:"POST",headers:authHeaders(true),
          body:JSON.stringify({clientId,assessmentId:record.assessmentId,examinerName:nameInput.value.trim(),reviewNotes:notes.value,checkedSafetyIds,clinicalSummary,markReviewed})
        });
        status(feedback,data.review.status === "reviewed_by_examiner" ? "Hasil asesmen tersimpan dan ditandai telah ditinjau." : "Hasil asesmen, rekomendasi, dan SOAP berhasil disimpan.", "success");
        mark.textContent = data.review.status === "reviewed_by_examiner" ? "Sudah Ditinjau" : "Simpan & Tandai Ditinjau";
      } catch (error) {
        status(feedback,error.message || "Hasil asesmen belum berhasil disimpan.","error");
      } finally { save.disabled = false; mark.disabled = false; }
    }
    save.addEventListener("click",()=>saveReview(false));
    mark.addEventListener("click",()=>saveReview(true));
    buttons.append(save,mark); reviewBox.appendChild(buttons);
    card.appendChild(reviewBox);
    return card;
  }
  async function loadResults() {
    const host = document.querySelector("#clinical-assessment-results-content");
    if (!host) return;
    const ctx = context();
    const clientId = String(ctx.clientId || "").trim();
    host.replaceChildren();
    appendText(host,"p","text-xs text-slate-500","ID Klien aktif: " + (clientId || "belum dipilih"));
    if (!clientId || !/^[A-Za-z0-9_-]{1,100}$/.test(clientId)) {
      appendText(host,"p","mt-2 text-sm text-slate-600","Pilih ID Klien pada panel Kuesioner untuk memuat hasil asesmen.");
      return;
    }
    if (!ctx.counselorToken) {
      appendText(host,"p","mt-2 text-sm text-amber-800","Login pemeriksa diperlukan untuk melihat hasil asesmen.");
      return;
    }
    appendText(host,"p","mt-2 text-xs text-slate-500","Memuat hasil dari penyimpanan aman...");
    try {
      const data = await api("/api/clinical-assessment/results?clientId=" + encodeURIComponent(clientId),{headers:authHeaders(false)});
      host.replaceChildren();
      appendText(host,"p","text-xs text-slate-500","ID Klien: " + clientId + " • " + data.assessments.length + " hasil asesmen");
      if (!data.assessments.length) {
        appendText(host,"p","mt-3 rounded-xl border border-dashed border-slate-200 p-4 text-sm text-slate-600","Belum ada pengisian kuesioner yang selesai untuk ID Klien ini.");
        window.dispatchEvent(new CustomEvent("clinical:assessment-results-rendered"));
        return;
      }
      data.assessments.forEach(record => host.appendChild(renderResultCard(record,clientId)));
      window.dispatchEvent(new CustomEvent("clinical:assessment-results-rendered"));
    } catch (error) {
      host.replaceChildren();
      appendText(host,"p","text-sm text-rose-700",error.message || "Hasil asesmen belum dapat dimuat.");
      window.dispatchEvent(new CustomEvent("clinical:assessment-results-rendered"));
    }
  }
  function mount() {
    const questionnaire = document.querySelector("#psych-tools-questionnaire");
    // Session 1 and Session 2 belong to the first results submenu.
    // The general root is a compatibility fallback while dashboard recovery
    // is still constructing the dedicated psychological-results panel.
    const results = document.querySelector("#assessment-results-psychological") ||
      document.querySelector("#assessment-results-content");
    if (questionnaire && !questionnaire.querySelector("#clinical-assessment-link-tools")) mountLinkControls(questionnaire);

    let shell = document.querySelector("#clinical-assessment-results");
    if (results && !shell) {
      shell = makeCard();
      shell.id = "clinical-assessment-results";
      shell.innerHTML = '<div class="flex flex-wrap items-center justify-between gap-2"><div><p class="text-xs font-bold uppercase tracking-wider text-violet-700">HASIL ALAT TEST PSIKOLOGI</p><h2 class="mt-1 text-base font-bold text-slate-900">Hasil Kuesioner Asesmen Klinis</h2><p class="mt-1 text-xs text-slate-500">Hasil Sesi 1 dan Sesi 2 ditampilkan terpisah. Skor dan sinyal skrining harus diverifikasi pemeriksa; bukan diagnosis otomatis.</p></div><button id="btn-reload-assessment-results" type="button" class="rounded-xl border border-indigo-200 bg-white px-3 py-2 text-xs font-bold text-indigo-800">Muat Ulang</button></div><div id="clinical-assessment-result-list" class="mt-4 space-y-4"></div>';
      const list = shell.querySelector("#clinical-assessment-result-list");
      list.id = "clinical-assessment-results-content";
      results.appendChild(shell);
    }

    // Rehome an existing card too, including one created by an earlier app build.
    if (results && shell && shell.parentElement !== results) results.appendChild(shell);

    const reloadButton = shell && shell.querySelector("#btn-reload-assessment-results");
    if (reloadButton && !reloadButton.dataset.resultsBound) {
      reloadButton.addEventListener("click",loadResults);
      reloadButton.dataset.resultsBound = "true";
    }
    document.addEventListener("click",event=>{
      if (event.target.closest('[data-section="documentation"]') ||
          event.target.closest('[data-results-tab="psychological"]')) {
        window.setTimeout(loadResults,150);
      }
    });
    window.addEventListener("clinical:client-changed",loadResults);
    loadResults();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded",() => window.setTimeout(mount,0),{once:true});
  } else window.setTimeout(mount,0);
})();

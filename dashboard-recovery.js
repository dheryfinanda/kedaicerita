(function () {
  "use strict";

  // Independent dashboard recovery. This runs after dashboard-ui.js and restores
  // the six workspaces if the primary layout script did not finish mounting.
  const byId = (id) => document.getElementById(id);

  function setActiveDashboardSection(nav, content, selected) {
    if(!nav||!content)return false;
    const tabs=Array.from(nav.querySelectorAll("[data-section]"));
    const pages=Array.from(content.querySelectorAll(".dashboard-section-panel"));
    const activeTab=tabs.find(tab=>tab.dataset.section===selected);
    const activePage=pages.find(page=>page.id==="dashboard-section-"+selected);
    if(!activeTab||!activePage){
      console.error("Pemulihan navigasi dashboard ditolak; target tidak lengkap:",selected);
      return false;
    }
    tabs.forEach(tab=>{
      const active=tab===activeTab;
      tab.setAttribute("aria-selected",active?"true":"false");
      tab.tabIndex=active?0:-1;
    });
    pages.forEach(page=>{
      const active=page===activePage;
      page.hidden=!active;
      page.setAttribute("aria-hidden",active?"false":"true");
      page.classList.toggle("is-active",active);
    });
    return true;
  }

  function ensureDashboardTabSemantics(nav, content) {
    if(!nav||!content)return;
    nav.setAttribute("role","tablist");
    Array.from(nav.children).filter(child=>!child.matches("[data-section]")).forEach(child=>child.setAttribute("role","presentation"));
    const vertical=window.matchMedia
      ? window.matchMedia("(min-width:900px) and (min-height:561px)").matches
      : window.innerWidth>=900&&window.innerHeight>560;
    nav.setAttribute("aria-orientation",vertical?"vertical":"horizontal");
    const pages=Array.from(content.querySelectorAll(".dashboard-section-panel"));
    nav.querySelectorAll("[data-section]").forEach(tab=>{
      const section=tab.dataset.section;
      const page=pages.find(item=>item.id==="dashboard-section-"+section);
      tab.setAttribute("role","tab");
      if(!tab.id)tab.id="dashboard-tab-"+section;
      if(page){
        tab.setAttribute("aria-controls",page.id);
        page.setAttribute("role","tabpanel");
        page.setAttribute("aria-labelledby",tab.id);
      }
      tab.tabIndex=tab.getAttribute("aria-selected")==="true"?0:-1;
    });
  }

  function bindDashboardKeyboardNavigation(nav) {
    if(!nav||nav.dataset.dashboardKeyboardBound==="true")return;
    nav.addEventListener("keydown",event=>{
      if(!["ArrowRight","ArrowLeft","ArrowDown","ArrowUp","Home","End"].includes(event.key))return;
      const current=event.target.closest("[data-section]");
      if(!current||!nav.contains(current))return;
      const tabs=Array.from(nav.querySelectorAll("[data-section]"));
      const index=tabs.indexOf(current);
      if(index<0||!tabs.length)return;
      let nextIndex=index;
      if(event.key==="Home")nextIndex=0;
      else if(event.key==="End")nextIndex=tabs.length-1;
      else if(event.key==="ArrowRight"||event.key==="ArrowDown")nextIndex=(index+1)%tabs.length;
      else nextIndex=(index-1+tabs.length)%tabs.length;
      event.preventDefault();
      const next=tabs[nextIndex];
      if(next){next.focus();next.click();}
    });
    nav.dataset.dashboardKeyboardBound="true";
  }

  let recoveryMounted = false;

  function isAuthenticatedDashboard() {
    const view = byId("view-clinician");
    const auth = byId("clinician-auth-box");
    const panel = byId("clinician-report-panel");
    return Boolean(view && auth && panel &&
      !view.classList.contains("hidden") &&
      auth.classList.contains("hidden") &&
      !panel.classList.contains("hidden"));
  }

  function makeStyles() {
    if (byId("dashboard-recovery-style")) return;
    const style = document.createElement("style");
    style.id = "dashboard-recovery-style";
    // Keep only content-panel fallback rules here. Responsive navigation
    // geometry and presentation belong to the dedicated workspace stylesheets.
    // A global fixed-bottom dock would override the desktop/tablet landscape rail.
    style.textContent = `
      #dashboard-recovery-content { display:flex; flex-direction:column; gap:1rem; min-width:0; }
      #dashboard-recovery-content .dashboard-section-panel,
      #dashboard-recovery-content .dashboard-section-panel[hidden] { display:none !important; min-width:0; padding-bottom:1rem; }
      #dashboard-recovery-content .dashboard-section-panel.is-active:not([hidden]) { display:block !important; }
      #dashboard-recovery-content .dashboard-section-panel > * + * { margin-top:1rem; }
    `;
    document.head.appendChild(style);
  }

  function createResultsPanel(host) {
    const root = byId("integrated-results-host") || host;
    if (root) root.setAttribute("aria-label","Hasil Asesmen Terintegrasi");
    return root;
  }

  async function renderFallbackClientResult(client, record) {
    const detail = byId("client-result-detail");
    if (!detail) return;
    detail.replaceChildren();
    detail.classList.remove("hidden");
    const title = document.createElement("h4");
    title.className = "font-bold text-sm text-slate-900";
    title.textContent = "Hasil Alat Test Psikologi — " + (client.clientName || "Klien");
    detail.appendChild(title);
    const idLine = document.createElement("p");
    idLine.className = "text-xs font-semibold text-slate-600";
    idLine.textContent = "ID Klien: " + String(client.clientId || "—");
    detail.appendChild(idLine);

    const submissions = record.submissions && typeof record.submissions === "object" ? record.submissions : {};
    const resultSessionKeys = ["sesi1", "sesi2", "sesi3"].filter(key => submissions[key] && submissions[key].answers);
    let clientSummary = {};
    const reportSnapshots = {};
    try {
      const response = await fetch("/api/client-psychological-summary?clientId=" + encodeURIComponent(client.clientId), {
        headers: { Authorization: "Bearer " + state.counselorToken, Accept: "application/json" }, cache: "no-store"
      });
      const payload = await response.json().catch(() => ({}));
      if (response.ok && payload.ok) clientSummary = payload.client_summary || {};
    } catch (error) { console.warn("Ringkasan psikologis tidak dapat dimuat pada mode pemulihan.", error); }
    await Promise.all(resultSessionKeys.map(async sessionKey => {
      try {
        const response = await fetch("/api/report?clientId=" + encodeURIComponent(client.clientId) + "&sessionKey=" + encodeURIComponent(sessionKey), {
          headers: { Authorization: "Bearer " + state.counselorToken, Accept: "application/json" }, cache: "no-store"
        });
        const payload = await response.json().catch(() => ({}));
        if (response.ok && payload.ok) reportSnapshots[sessionKey] = payload.record || {};
      } catch (error) { console.warn("Revisi hasil asesmen gagal dimuat untuk " + sessionKey, error); }
    }));

    const summaryForm = clientSummary.clinical_formulation_client_view || {};
    const summaryProgress = clientSummary.progress_tracking || {};
    const summaryPlan = clientSummary.action_plan || {};
    let renderedSessions = 0;
    for (const sessionKey of ["sesi1", "sesi2", "sesi3"]) {
      const submission = submissions[sessionKey];
      if (!submission || !submission.answers) continue;
      renderedSessions++;
      const section = document.createElement("section");
      section.className = "rounded-xl border border-slate-200 bg-white p-3 space-y-2";
      const heading = document.createElement("h5");
      heading.className = "font-bold text-sm text-slate-900";
      heading.textContent = "Kuesioner " + sessionKey.toUpperCase();
      section.appendChild(heading);
      const identity = document.createElement("div");
      identity.className = "rounded-lg bg-slate-50 p-3 text-xs text-slate-700 space-y-1";
      const identityTitle = document.createElement("p");
      identityTitle.className = "font-bold";
      identityTitle.textContent = "1. Identitas Klien";
      identity.appendChild(identityTitle);
      [ "Nama: " + (client.clientName || record.clientName || "Belum tercatat"),
        "ID Klien: " + String(client.clientId || "—"),
        "Waktu pengiriman: " + (submission.savedAt ? new Date(submission.savedAt).toLocaleString("id-ID") : "Tidak tersedia")
      ].forEach(value => { const line = document.createElement("p"); line.textContent = value; identity.appendChild(line); });
      section.appendChild(identity);

      const ids = typeof SESSION_CONFIG !== "undefined" && SESSION_CONFIG[sessionKey] ? SESSION_CONFIG[sessionKey].instruments : [];
      const instrumentBox = document.createElement("div");
      instrumentBox.className = "rounded-lg border border-slate-200 p-3 space-y-1";
      const instrumentTitle = document.createElement("p");
      instrumentTitle.className = "text-xs font-bold";
      instrumentTitle.textContent = "Instrumen yang tercatat";
      instrumentBox.appendChild(instrumentTitle);
      ids.forEach(id => {
        const inst = typeof INSTRUMENTS !== "undefined" ? INSTRUMENTS[id] : null;
        const row = document.createElement("p");
        row.className = "text-xs text-slate-700";
        row.textContent = (inst && (inst.title || id) || id) + " — " + (Array.isArray(submission.answers[id]) ? "Jawaban tersimpan" : "Belum ada jawaban");
        instrumentBox.appendChild(row);
      });
      section.appendChild(instrumentBox);

      const scores = {};
      ids.forEach(id => {
        const inst = typeof INSTRUMENTS !== "undefined" ? INSTRUMENTS[id] : null;
        const values = submission.answers[id];
        if (!inst || typeof inst.score !== "function" || !Array.isArray(values)) return;
        const complete = inst.type === "dual-parent"
          ? values.length === inst.items.length && values.every(v => v && typeof v.ibu === "number" && typeof v.ayah === "number")
          : values.length === inst.items.length && values.every(v => typeof v === "number" && Number.isFinite(v));
        if (!complete) return;
        try { scores[id] = inst.type === "bullying" ? inst.score(values, submission.bullyingContextAnswers || []) : inst.score(values); }
        catch (error) { console.warn("Skoring sesi " + sessionKey + " gagal:", error); }
      });

      const scoring = document.createElement("div");
      scoring.className = "rounded-lg border border-teal-100 bg-teal-50/60 p-3 space-y-2";
      const scoringTitle = document.createElement("p");
      scoringTitle.className = "text-xs font-bold text-teal-900";
      scoringTitle.textContent = "1. Ringkasan Hasil Skor & Hasil Instrumen";
      scoring.appendChild(scoringTitle);
      if (Object.keys(scores).length) {
        Object.entries(scores).forEach(([id, score]) => {
          const line = document.createElement("p");
          line.className = "text-xs text-slate-700";
          line.textContent = id + ": " + (score.display || "Skor tersedia") + " — " + (score.level || "Deskriptif");
          scoring.appendChild(line);
        });
      } else {
        const empty = document.createElement("p");
        empty.className = "text-xs text-amber-800";
        empty.textContent = "Belum ada instrumen lengkap yang dapat diskor pada sesi ini.";
        scoring.appendChild(empty);
      }
      const highlightList = Array.isArray(summaryForm.assessment_highlights) ? summaryForm.assessment_highlights : [];
      const sessionCodes = ids.map(id => String(id).toUpperCase());
      const highlights = highlightList.filter(item => {
        const code = String(item && item.instrument_code || "").toUpperCase();
        return !code || sessionCodes.includes(code) || sessionKey === resultSessionKeys[resultSessionKeys.length - 1];
      });
      if (highlights.length) {
        const sourceTitle = document.createElement("p");
        sourceTitle.className = "pt-2 border-t border-teal-100 text-xs font-bold text-teal-900";
        sourceTitle.textContent = "Makna hasil dari Menu Ringkasan";
        scoring.appendChild(sourceTitle);
        highlights.forEach(item => {
          const line = document.createElement("p");
          line.className = "text-xs leading-relaxed text-slate-700";
          line.textContent = [item.client_friendly_title, item.functional_meaning].filter(Boolean).join(": ");
          scoring.appendChild(line);
        });
      }
      section.appendChild(scoring);

      const reportRecord = reportSnapshots[sessionKey] || {};
      const reportSections = reportRecord.sections || reportRecord.draft && reportRecord.draft.sections || {};
      const requiredKeys = ["scoringResult", "recommendationDirection", "normAndCutoffInterpretation", "protocolValidityEvaluation", "crossValidationTriangulation", "caseConceptualization", "clinicalIssuesAndFollowUp"];
      const hasReportSections = requiredKeys.every(key => typeof reportSections[key] === "string");
      const practice = (Array.isArray(summaryPlan.home_practice) ? summaryPlan.home_practice : [])
        .map(item => typeof item === "string" ? item : [item && item.task, item && item.safety_note].filter(Boolean).join(" — ")).filter(Boolean);
      const recommendation = document.createElement("div");
      recommendation.className = "rounded-xl border border-violet-100 bg-violet-50/60 p-3 space-y-2";
      const recommendationTitle = document.createElement("p");
      recommendationTitle.className = "text-xs font-bold text-violet-900";
      recommendationTitle.textContent = "2. Rekomendasi Arah Intervensi Klinis";
      recommendation.appendChild(recommendationTitle);
      const planLines = [summaryPlan.next_session_focus ? "Fokus sesi berikutnya: " + summaryPlan.next_session_focus : "", practice.length ? "Latihan mandiri: " + practice.join("; ") : "", summaryPlan.referral_or_collaboration ? "Rujukan/kolaborasi: " + summaryPlan.referral_or_collaboration : ""].filter(Boolean);
      const planText = document.createElement("p");
      planText.className = "text-xs leading-relaxed text-slate-700";
      planText.textContent = planLines.length ? "Dari Menu Ringkasan — " + planLines.join(" • ") : "Belum ada rencana tindak lanjut pada Menu Ringkasan.";
      recommendation.appendChild(planText);
      if (typeof generateInterventions === "function") {
        (generateInterventions(scores).recs || []).forEach(rec => {
          const line = document.createElement("p");
          line.className = "text-xs leading-relaxed text-slate-700";
          line.textContent = [rec.phase, rec.focus, (rec.actions || []).join("; ")].filter(Boolean).join(" — ");
          recommendation.appendChild(line);
        });
      }
      const recommendationEditor = document.createElement("textarea");
      recommendationEditor.className = "w-full min-h-24 rounded-lg border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-700";
      recommendationEditor.maxLength = 12000;
      recommendationEditor.setAttribute("aria-label", "Edit rekomendasi arah intervensi klinis");
      const savedRecommendation = String(reportSections.recommendationDirection || "");
      recommendationEditor.value = savedRecommendation && !/^Belum tersedia dari aturan skoring deterministik/i.test(savedRecommendation) ? savedRecommendation : planLines.join("\n") || savedRecommendation;
      recommendationEditor.placeholder = "Tambahkan atau sesuaikan arah intervensi berdasarkan hasil asesmen dan pertimbangan klinis.";
      recommendation.appendChild(recommendationEditor);
      section.appendChild(recommendation);

      const interim = document.createElement("div");
      interim.className = "rounded-xl border border-blue-100 bg-blue-50/60 p-3 space-y-2";
      const interimTitle = document.createElement("p");
      interimTitle.className = "text-xs font-bold text-blue-900";
      interimTitle.textContent = "3. Hasil Akhir Sementara dan Observasi Lanjutan";
      interim.appendChild(interimTitle);
      const interimLines = [summaryForm.diagnostic_or_working_statement,
        summaryProgress.improvements && summaryProgress.improvements.length ? "Kemajuan yang teramati: " + summaryProgress.improvements.join("; ") : "",
        summaryProgress.focus_areas && summaryProgress.focus_areas.length ? "Area yang masih perlu diperhatikan: " + summaryProgress.focus_areas.join("; ") : "",
        summaryProgress.session_engagement_note].filter(Boolean);
      const interimSource = document.createElement("p");
      interimSource.className = "text-xs leading-relaxed text-slate-700 whitespace-pre-line";
      interimSource.textContent = interimLines.join("\n") || "Belum ada kesimpulan sementara atau catatan perkembangan dari Menu Ringkasan.";
      interim.appendChild(interimSource);
      const observationLabel = document.createElement("label");
      observationLabel.className = "block text-xs font-semibold text-slate-800";
      observationLabel.textContent = "Observasi lanjutan / catatan pemeriksa";
      const observationEditor = document.createElement("textarea");
      observationEditor.className = "mt-1 w-full min-h-32 rounded-lg border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-700";
      observationEditor.maxLength = 12000;
      observationEditor.setAttribute("aria-label", "Edit hasil akhir sementara dan observasi lanjutan");
      observationEditor.placeholder = "Tambahkan hasil observasi langsung, wawancara, perubahan fungsi, faktor kontekstual, respons intervensi, atau informasi lanjutan yang sudah diverifikasi.";
      observationEditor.value = String(reportSections.clinicalIssuesAndFollowUp || "");
      observationLabel.appendChild(observationEditor);
      interim.appendChild(observationLabel);

      const saveButton = document.createElement("button");
      saveButton.type = "button";
      saveButton.className = "rounded-lg bg-[#142B4A] px-4 py-2 text-xs font-bold text-white disabled:opacity-50";
      saveButton.textContent = "Simpan Rekomendasi & Observasi";
      saveButton.disabled = !hasReportSections || reportRecord.status === "final" || !window.ClinicalReportStatusManager;
      const saveStatus = document.createElement("p");
      saveStatus.className = "text-xs text-slate-600";
      saveStatus.setAttribute("role", "status");
      saveStatus.textContent = hasReportSections ? "Perubahan tersimpan dengan revisi laporan per sesi." : "Sumber laporan belum siap. Lengkapi dan simpan sesi asesmen terlebih dahulu.";
      saveButton.addEventListener("click", async () => {
        if (!window.ClinicalReportStatusManager || !hasReportSections) return;
        saveButton.disabled = true;
        saveStatus.textContent = "Menyimpan perubahan…";
        const nextSections = Object.assign({}, reportSections, {
          recommendationDirection: recommendationEditor.value,
          clinicalIssuesAndFollowUp: observationEditor.value
        });
        try {
          const saved = await window.ClinicalReportStatusManager.saveSections(client.clientId, sessionKey, state.counselorToken, nextSections, Number(reportRecord.editRevision) || 0);
          reportSnapshots[sessionKey] = Object.assign({}, reportRecord, { sections: saved.sections || nextSections, editRevision: Number(saved.editRevision) || 0 });
          saveStatus.textContent = "Rekomendasi dan observasi tersimpan. Revisi " + String(saved.editRevision || 0) + ".";
        } catch (error) {
          saveStatus.textContent = error.message || "Gagal menyimpan. Muat ulang hasil sesi untuk menghindari perubahan tertimpa.";
        } finally { saveButton.disabled = reportRecord.status === "final"; }
      });
      interim.appendChild(saveButton);
      interim.appendChild(saveStatus);
      section.appendChild(interim);
      detail.appendChild(section);
    }

    if (!renderedSessions) {
      const empty = document.createElement("section");
      empty.className = "rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900";
      empty.textContent = "Belum ada hasil Alat Test Psikologi dari Kuesioner Sesi 1, 2, atau 3 yang tersimpan untuk klien ini.";
      detail.appendChild(empty);
    }
  }

  async function loadResultsFallback() {
    const status = byId("clients-results-status");
    const list = byId("clients-results-list");
    if (!status || !list) return;
    if (typeof state === "undefined" || !state.counselorToken) {
      status.textContent = "Login konselor diperlukan untuk melihat hasil asesmen.";
      return;
    }
    status.textContent = "Memuat daftar klien…";
    try {
      const response = await fetch("/api/clients", { headers: { Authorization: "Bearer " + state.counselorToken, Accept: "application/json" } });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.ok || !Array.isArray(payload.clients)) throw new Error(payload.message || "Daftar klien tidak dapat dimuat.");
      list.replaceChildren();
      if (!payload.clients.length) {
        status.textContent = "Belum ada klien yang memiliki hasil kuesioner tersimpan.";
        return;
      }
      status.textContent = payload.clients.length + " klien tersedia. Pilih klien untuk membuka hasil Sesi 1–3.";
      payload.clients.forEach(client => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "w-full rounded-xl border border-slate-200 bg-white p-3 text-left";
        const name = document.createElement("span");
        name.className = "block text-sm font-bold text-slate-900";
        name.textContent = client.clientName || "Klien";
        const meta = document.createElement("span");
        meta.className = "mt-1 block text-xs text-slate-600";
        meta.textContent = String(client.clientId || "") + " • " + ((client.sessions || []).filter(key => ["sesi1","sesi2","sesi3"].includes(key)).map(key => key.toUpperCase()).join(", ") || "Belum ada hasil Sesi 1–3");
        button.append(name, meta);
        button.addEventListener("click", async () => {
          status.textContent = "Memuat hasil asesmen klien…";
          try {
            const detailResponse = await fetch("/api/client-session?clientId=" + encodeURIComponent(client.clientId), { headers: { Authorization: "Bearer " + state.counselorToken, Accept: "application/json" } });
            const detailPayload = await detailResponse.json().catch(() => ({}));
            if (!detailResponse.ok || !detailPayload.ok) throw new Error(detailPayload.message || "Hasil klien tidak dapat dimuat.");
            await renderFallbackClientResult(client, detailPayload.record || {});
            status.textContent = "Hasil asesmen " + (client.clientName || client.clientId) + " berhasil dimuat.";
          } catch (error) { status.textContent = error.message || "Hasil asesmen gagal dimuat."; }
        });
        list.appendChild(button);
      });
    } catch (error) {
      status.textContent = error.message || "Daftar klien gagal dimuat.";
    }
  }

  function activateResultsFallback() {
    if (typeof window.refreshSubmittedClients === "function") {
      window.refreshSubmittedClients();
      return;
    }
    window.refreshSubmittedClients = loadResultsFallback;
    loadResultsFallback();
  }

  function bindExistingNavigation(nav, content) {
    if (!nav || !content) return;
    ensureDashboardTabSemantics(nav,content);
    bindDashboardKeyboardNavigation(nav);
    if (nav.dataset.dashboardNavigationBound === "true") return;
    nav.addEventListener("click", event => {
      const button = event.target.closest("[data-section]");
      if (!button || !nav.contains(button)) return;
      const selected = button.dataset.section;
      if (selected === "telecounseling") {
        window.location.assign("/telecounseling.html");
        return;
      }
      if(!setActiveDashboardSection(nav,content,selected))return;
      if (selected === "overview" && typeof window.refreshSubmittedClients === "function") {
        window.refreshSubmittedClients();
      }
      if (selected === "documentation") {
        const notice = byId("integrated-results-mount-status");
        try {
          if (typeof window.mountIntegratedClientResults === "function") {
            const mounted = window.mountIntegratedClientResults();
            if (mounted === false && notice) notice.textContent = "Modul Hasil Asesmen belum menemukan area tampilan yang sesuai.";
            else if (notice) notice.remove();
          } else if (notice) {
            notice.textContent = "Modul Hasil Asesmen belum berhasil dimuat. Periksa koneksi lalu coba kembali.";
          }
          if (typeof window.refreshIntegratedClientResults === "function") window.refreshIntegratedClientResults();
          else if (typeof window.refreshSubmittedClients === "function") window.refreshSubmittedClients();
        } catch (error) {
          if (notice) notice.textContent = "Hasil Asesmen gagal dibuka: " + String(error && error.message || "kesalahan tidak diketahui");
          console.error("Pemulihan navigasi Hasil Asesmen gagal:", error);
        }
      }
      if (selected === "adult-record") {
        const adultRecord = byId("adult-record-panel");
        if (adultRecord) adultRecord.classList.remove("hidden");
        if (typeof window.openAdultClinicalRecord === "function") {
          window.requestAnimationFrame(() => window.openAdultClinicalRecord());
        }
      }
      window.dispatchEvent(new CustomEvent("dashboard:section-changed", { detail: { section: selected } }));
    });
    nav.dataset.dashboardNavigationBound = "true";
  }

  function mountFallback() {
    if (!isAuthenticatedDashboard()) return;
    const panel = byId("clinician-report-panel");
    const main = byId("clinician-main-content");
    if (!panel || !main) return;

    let nav = byId("counselor-bottom-nav");
    let content = byId("dashboard-recovery-content") || main.querySelector(".dashboard-section-content");
    let existingPages = content ? Array.from(content.querySelectorAll(".dashboard-section-panel")) : [];
    if (nav && nav.querySelectorAll("[data-section]").length >= 6 && existingPages.length >= 6) {
      bindExistingNavigation(nav, content);
      ensureDashboardTabSemantics(nav,content);
      if (nav.parentElement !== panel) panel.appendChild(nav);
      makeStyles();
      nav.classList.add("dashboard-section-nav");
      const selectedTab = nav.querySelector('[data-section][aria-selected="true"]');
      const selectedPageId = selectedTab ? "dashboard-section-" + selectedTab.dataset.section : "";
      const activePage = existingPages.find(page => page.id === selectedPageId)
        || existingPages.find(page => page.classList.contains("is-active"))
        || existingPages[0];
      if (activePage) {
        const activeSection = activePage.id.replace(/^dashboard-section-/, "");
        setActiveDashboardSection(nav,content,activeSection);
      }
      const existingDocumentationPage = byId("dashboard-section-documentation");
      const integratedResultsHost = byId("integrated-results-host");
      if (existingDocumentationPage && integratedResultsHost && integratedResultsHost.parentElement !== existingDocumentationPage) {
        existingDocumentationPage.appendChild(integratedResultsHost);
      }

      // Older dashboard sessions can leave the journal panel attached to Alat Tes Psikologi.
      // Enforce its dedicated workspace even when the recovery script takes this fast path.
      const journalPage = byId("dashboard-section-client-journaling");
      let journal = byId("client-journaling-panel");
      if (!journal && window.ClientJournaling && typeof window.ClientJournaling.createExaminerPanel === "function") {
        journal = window.ClientJournaling.createExaminerPanel();
      }
      if (journalPage && journal && journal.parentElement !== journalPage) {
        journalPage.appendChild(journal);
      }
      if (journal && window.ClientJournaling && typeof window.ClientJournaling.mountExaminer === "function" && journal.dataset.examinerMounted !== "true") {
        try {
          window.ClientJournaling.mountExaminer(journal);
          journal.dataset.examinerMounted = "true";
        } catch (error) {
          console.error("Jurnaling Klien gagal dipindahkan ke ruang kerja khusus:", error);
        }
      }
      recoveryMounted = true;
      window.dispatchEvent(new CustomEvent("dashboard:recovered"));
      return;
    }

    if (recoveryMounted) return;
    makeStyles();

    const summary = byId("dashboard-summary-view");
    const sessionTools = byId("clinician-session-access");
    const documentation = byId("clinician-documentation");
    const summaryMenu = byId("client-summary-menu");
    const summaryWorkspace = byId("client-summary-workspace");
    const adultRecord = byId("adult-record-panel");

    let journal = byId("client-journaling-panel");
    if (!journal && window.ClientJournaling && typeof window.ClientJournaling.createExaminerPanel === "function") {
      journal = window.ClientJournaling.createExaminerPanel();
    }

    content = document.createElement("div");
    content.id = "dashboard-recovery-content";
    content.className = "dashboard-section-content";

    const definitions = [
      { id:"overview", label:"Ringkasan", icon:"▦", nodes:[summary] },
      { id:"psych-tests", label:"Alat Tes Psikologi", icon:"☷", nodes:[sessionTools] },
      { id:"client-journaling", label:"Jurnaling Klien", icon:"▤", nodes:[journal] },
      { id:"documentation", label:"Hasil Asesmen", icon:"▤", nodes:[integratedResultsHost] },
      { id:"worksheets", label:"Lembar Kerja Ringkasan", icon:"▧", nodes:[summaryMenu, summaryWorkspace] },
      { id:"adult-record", label:"Rekam Klien", icon:"✚", nodes:[adultRecord, documentation] },
      { id:"telecounseling", label:"Telekonseling", icon:"▣", nodes:[], externalHref:"/telecounseling.html" }
    ];

    nav = document.createElement("nav");
    nav.id = "counselor-bottom-nav";
    nav.className = "dashboard-section-nav no-print";
    nav.setAttribute("aria-label", "Navigasi utama aplikasi");
    nav.setAttribute("role", "tablist");
    const vertical=window.matchMedia
      ? window.matchMedia("(min-width:900px) and (min-height:561px)").matches
      : window.innerWidth>=900&&window.innerHeight>560;
    nav.setAttribute("aria-orientation",vertical?"vertical":"horizontal");

    definitions.forEach((definition, index) => {
      const page = document.createElement("section");
      page.id = "dashboard-section-" + definition.id;
      page.className = "dashboard-section-panel" + (index === 0 ? " is-active" : "");
      page.setAttribute("role", "tabpanel");
      page.setAttribute("aria-label", definition.label);
      page.hidden = index !== 0;
      page.setAttribute("aria-hidden", index === 0 ? "false" : "true");
      if (definition.id === "psych-tests") {
        const questionnairePanel = document.createElement("section");
        questionnairePanel.id = "psych-tools-questionnaire";
        questionnairePanel.className = "psych-tools-subpanel";
        questionnairePanel.setAttribute("aria-label", "Kuesioner Asesmen Klinis");
        const intro = document.createElement("div");
        intro.className = "rounded-2xl border border-indigo-100 bg-white/80 p-4 mb-4";
        intro.innerHTML='<h2 class="text-base font-bold text-slate-900">Kuesioner Asesmen Klinis</h2><p class="mt-1 text-sm text-slate-600">Kuesioner per sesi serta modul HIV/psikososial independen dengan skoring otomatis dan tautan khusus.</p><p class="mt-2 text-xs text-slate-500">Terbitkan tautan khusus dari panel konselor. Tautan asesmen menggunakan akses perangkat terpisah.</p>';
        questionnairePanel.appendChild(intro);
        if (definition.nodes[0]) questionnairePanel.appendChild(definition.nodes[0]);
        page.appendChild(questionnairePanel);
      } else {
        definition.nodes.forEach(node => {
          if (node && node !== page) page.appendChild(node);
        });
      }
      if(definition.id==="documentation"){
        const mountNotice=document.createElement("p");
        mountNotice.id="integrated-results-mount-status";
        mountNotice.className="rounded-xl border border-violet-200 bg-white/90 p-4 text-sm text-slate-600";
        mountNotice.setAttribute("role","status");
        mountNotice.setAttribute("aria-live","polite");
        mountNotice.textContent="Menyiapkan ruang kerja Hasil Asesmen…";
        page.appendChild(mountNotice);
      }
      content.appendChild(page);

      const button = document.createElement("button");
      button.type = "button";
      button.className = "dashboard-section-tab";
      button.dataset.section = definition.id;
      button.id = "dashboard-tab-" + definition.id;
      button.tabIndex = index === 0 ? 0 : -1;
      button.setAttribute("role", "tab");
      button.setAttribute("aria-controls", page.id);
      page.setAttribute("aria-labelledby", button.id);
      button.setAttribute("aria-selected", index === 0 ? "true" : "false");
      button.setAttribute("aria-label", definition.label);
      button.innerHTML = '<span class="dashboard-nav-icon dashboard-recovery-icon" aria-hidden="true">' + definition.icon + '</span><span class="dashboard-nav-label">' + definition.label + '</span>';
      nav.appendChild(button);
    });

    let restoringFallbackHistory=false;
    nav.addEventListener("click", event => {
      const button = event.target.closest("[data-section]");
      if (!button || !nav.contains(button)) return;
      const selected = button.dataset.section;
      const selectedDefinition=definitions.find(item=>item.id===selected);
      if(selectedDefinition && selectedDefinition.externalHref){
        window.location.assign(selectedDefinition.externalHref);
        return;
      }
      const currentTab=nav.querySelector('[data-section][aria-selected="true"]');
      if(!setActiveDashboardSection(nav,content,selected))return;
      if(!restoringFallbackHistory&&currentTab!==button){
        try{history.pushState({asesmenAppShell:true,dashboardSection:selected},"",window.location.href);}catch(_){}
      }

      if (selected === "documentation") {
        const notice=byId("integrated-results-mount-status");
        try {
          if(typeof window.mountIntegratedClientResults==="function") {
            const mounted=window.mountIntegratedClientResults();
            if(mounted===false && notice) notice.textContent="Modul Hasil Asesmen belum menemukan area tampilan yang sesuai.";
            else if(notice) notice.remove();
          } else if(notice) {
            notice.textContent="Modul Hasil Asesmen belum berhasil dimuat. Periksa koneksi lalu coba kembali.";
          }
          if(window.refreshSubmittedClients) window.refreshSubmittedClients();
          if(typeof window.refreshIntegratedClientResults==="function") window.refreshIntegratedClientResults();
        } catch(error) {
          if(notice) notice.textContent="Hasil Asesmen gagal dibuka: "+String(error&&error.message||"kesalahan tidak diketahui");
          console.error("Hasil Asesmen gagal dipasang pada mode pemulihan:",error);
        }
      }
      if (selected === "adult-record") {
        if (adultRecord) adultRecord.classList.remove("hidden");
        if (typeof window.openAdultClinicalRecord === "function") window.requestAnimationFrame(() => window.openAdultClinicalRecord());
      }
      window.dispatchEvent(new CustomEvent("dashboard:section-changed", { detail:{ section:selected } }));
    });
    nav.dataset.dashboardNavigationBound = "true";
    bindDashboardKeyboardNavigation(nav);

    window.addEventListener("popstate",event=>{
      const selected=event.state&&event.state.dashboardSection;
      if(!selected)return;
      const target=nav.querySelector('[data-section="'+selected+'"]');
      if(!target||target.getAttribute("aria-selected")==="true")return;
      restoringFallbackHistory=true;
      target.click();
      restoringFallbackHistory=false;
    });

    // Keep any unrecognized original dashboard block reachable rather than discarding it.
    const known = new Set([summary, sessionTools, documentation, summaryMenu, summaryWorkspace, adultRecord, journal].filter(Boolean));
    Array.from(main.children).forEach(node => {
      if (node === content || node.id === "dashboard-recovery-content") return;
      if (known.has(node) || Array.from(known).some(item => node.contains && node.contains(item))) return;
      const extras = content.querySelector("#dashboard-section-documentation");
      if (extras && node.parentElement === main) extras.appendChild(node);
    });

    main.replaceChildren(content);
    panel.appendChild(nav);
    if (journal && window.ClientJournaling && !journal.dataset.examinerMounted) {
      try {
        window.ClientJournaling.mountExaminer(journal);
        journal.dataset.examinerMounted = "true";
      } catch (error) {
        console.error("Jurnaling Klien gagal dipasang; workspace lain tetap tersedia:", error);
      }
    }
    recoveryMounted = true;
    if (typeof window.refreshSubmittedClients !== "function") window.refreshSubmittedClients = loadResultsFallback;
    activateResultsFallback();
    window.dispatchEvent(new CustomEvent("dashboard:recovered"));
  }

  function attempt() {
    try { mountFallback(); }
    catch (error) { console.error("Pemulihan dashboard gagal:", error); }
  }

  const start = () => {
    attempt();
    const watchIds = ["view-clinician", "clinician-auth-box", "clinician-report-panel"];
    const observer = new MutationObserver(attempt);
    watchIds.map(byId).filter(Boolean).forEach(node => observer.observe(node, { attributes:true, attributeFilter:["class","aria-hidden"] }));
    window.addEventListener("pageshow", attempt);
    window.addEventListener("dashboard:recovered", () => {
      if (window.GeneralAIAssistant && typeof window.GeneralAIAssistant.refreshVisibility === "function") window.GeneralAIAssistant.refreshVisibility();
    });
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once:true });
  else start();
})();

(function () {
  "use strict";

  const ID_PATTERN = /^[A-Za-z0-9_-]{1,100}$/;
  const $ = (id, root) => root && root !== document ? root.querySelector("#" + id) : document.getElementById(id);
  const getState = () => (typeof state !== "undefined" ? state : null);
  let mountedRoot = null;
  let clients = [];
  let loadingClients = false;
  let drawingPermissions = null;
  let drawingPermissionsToken = "";
  let drawingPermissionsPromise = null;
  let drawingPermissionsPromiseToken = "";

  const STYLE_ID = "psych-tools-workflow-style";
  function addStyles() {
    if ($(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      "#psych-tools-workflow-root{display:grid;gap:14px;width:100%;min-width:0}",
      "#psych-tools-workflow-root .ptw-shell{padding:clamp(14px,2.5vw,22px);border:1px solid rgba(68,94,179,.22);border-radius:22px;background:linear-gradient(145deg,rgba(255,255,255,.98),rgba(68,94,179,.04));box-shadow:0 12px 30px rgba(83,39,95,.07)}",
      "#psych-tools-workflow-root .ptw-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}",
      "#psych-tools-workflow-root .ptw-card{display:flex;flex-direction:column;gap:12px;min-width:0;padding:16px;border:1px solid rgba(68,94,179,.22);border-radius:17px;background:#FFFFFF}",
      "#psych-tools-workflow-root .ptw-card.ptw-primary{border:1.5px solid #53275F;background:#FFFFFF}",
      "#psych-tools-workflow-root .ptw-card h3{margin:0;color:#53275F;font-size:15px;font-weight:800;line-height:1.35}",
      "#psych-tools-workflow-root .ptw-card p{margin:0;color:#445EB3;font-size:12px;line-height:1.55}",
      "#psych-tools-workflow-root .ptw-muted{color:#445EB3;font-size:11px;line-height:1.5}",
      "#psych-tools-workflow-root .ptw-row{display:flex;align-items:center;gap:9px;min-width:0;flex-wrap:wrap}",
      "#psych-tools-workflow-root .ptw-select{width:100%;min-width:0;border:1px solid #445EB3;border-radius:11px;background:#FFFFFF;padding:11px 12px;color:#53275F;font-size:13px}",
      "#psych-tools-workflow-root .ptw-button{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:42px;border:1px solid #445EB3;border-radius:11px;padding:10px 13px;background:#FFFFFF;color:#445EB3;font-size:12px;font-weight:750;cursor:pointer;transition:background .15s,border-color .15s}",
      "#psych-tools-workflow-root .ptw-button.primary{border-color:#53275F;background:#53275F;color:#FFFFFF}",
      "#psych-tools-workflow-root .ptw-button:disabled{opacity:.48;cursor:not-allowed}",
      "#psych-tools-workflow-root .ptw-button:focus-visible,#psych-tools-workflow-root .ptw-select:focus-visible{outline:3px solid rgba(68,94,179,.30);outline-offset:2px}",
      "#psych-tools-workflow-root .ptw-status{min-height:17px;color:#445EB3;font-size:11px;line-height:1.5}",
      "#psych-tools-workflow-root .ptw-status[data-tone=success]{color:#53275F}",
      "#psych-tools-workflow-root .ptw-status[data-tone=error]{color:#53275F}",
      "#psych-tools-workflow-root .ptw-banner{display:flex;gap:10px;align-items:flex-start;border:1px solid rgba(68,94,179,.32);border-radius:13px;padding:12px;background:rgba(68,94,179,.06);color:#53275F;font-size:12px;line-height:1.5}",
      "#psych-tools-workflow-root .ptw-list{display:grid;gap:7px;max-height:330px;overflow:auto;padding-right:3px}",
      "#psych-tools-workflow-root .ptw-instrument{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;border:1px solid rgba(68,94,179,.22);border-radius:11px;padding:9px 10px;background:#FFFFFF}",
      "#psych-tools-workflow-root .ptw-instrument strong{display:block;color:#53275F;font-size:12px}",
      "#psych-tools-workflow-root .ptw-instrument small{display:block;margin-top:3px;color:#445EB3;font-size:10px;line-height:1.4}",
      "#psych-tools-workflow-root .ptw-tag{flex:none;border-radius:999px;padding:4px 8px;background:rgba(68,94,179,.10);color:#445EB3;font-size:9px;font-weight:800}",
      "#psych-tools-workflow-root .ptw-tag.paused{background:rgba(68,94,179,.10);color:#445EB3}",
      "#psych-tools-workflow-root .ptw-tag.ready{background:rgba(83,39,95,.08);color:#53275F}",
      "#psych-tools-workflow-root .ptw-lock-note{border-radius:10px;background:rgba(83,39,95,.05);padding:9px 10px;color:#445EB3;font-size:11px}",
      "#client-journaling-panel[data-ptw-managed=true]{margin-top:12px}",
      "@media(max-width:700px){#psych-tools-workflow-root .ptw-grid{grid-template-columns:minmax(0,1fr)}#psych-tools-workflow-root .ptw-card{padding:14px}}"
    ].join("");
    document.head.appendChild(style);
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = String(text);
    return node;
  }

  function currentClientId() {
    const s = getState();
    const value = s && s.clientId ? String(s.clientId).trim() : "";
    return ID_PATTERN.test(value) ? value : "";
  }

  function isCounselorReady() {
    const s = getState();
    return Boolean(s && s.counselorToken && s.clinicianUnlocked);
  }

  function applyDrawingPermissions(root) {
    const card = $("psych-tools-drawing-card", root);
    if (!card) return;
    const issue = $("psych-tools-drawing-issue", card);
    const results = $("psych-tools-drawing-results", card);
    const summary = $("psych-tools-drawing-summary", card);
    const ready = Boolean(currentClientId() && isCounselorReady() && getState() && getState().clientAccessReady === true);
    const verified = Boolean(drawingPermissions);
    if (issue) {
      issue.hidden = !verified || drawingPermissions.canIssueLink !== true;
      issue.disabled = !ready || !verified || drawingPermissions.canIssueLink !== true;
    }
    if (results) {
      results.hidden = !verified || drawingPermissions.canReview !== true;
      results.disabled = !ready || !verified || drawingPermissions.canReview !== true;
    }
    if (summary) {
      summary.hidden = !verified || drawingPermissions.canViewSummary !== true;
      summary.disabled = !ready || !verified || drawingPermissions.canViewSummary !== true;
    }
  }

  async function refreshDrawingPermissions(root) {
    const current = getState();
    const token = current && current.counselorToken ? String(current.counselorToken) : "";
    if (!token) {
      drawingPermissions = null;
      drawingPermissionsToken = "";
      drawingPermissionsPromise = null;
      drawingPermissionsPromiseToken = "";
      applyDrawingPermissions(root);
      return;
    }
    if (drawingPermissionsToken !== token) {
      // Never display the previous account's capabilities while the new
      // account's server-authoritative permissions are being loaded.
      drawingPermissions = null;
      drawingPermissionsToken = "";
      applyDrawingPermissions(root);
    }
    if (drawingPermissions && drawingPermissionsToken === token) {
      applyDrawingPermissions(root);
      return;
    }
    if (drawingPermissionsPromise && drawingPermissionsPromiseToken === token) {
      return drawingPermissionsPromise;
    }

    drawingPermissionsPromiseToken = token;
    const requestPromise = (async () => {
      try {
        const response = await fetch("/api/drawing/permissions", {
          headers:{Authorization:"Bearer " + token,Accept:"application/json"},
          cache:"no-store"
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.ok) throw new Error(data.message || "Hak akses Sesi Menggambar belum dapat diverifikasi.");
        const latest = getState();
        if (!latest || latest.counselorToken !== token) return;
        drawingPermissions = {
          canIssueLink:data.canIssueLink === true,
          canReview:data.canReview === true,
          canViewSummary:data.canViewSummary === true,
          aiProcessingAvailable:data.aiProcessingAvailable === true
        };
        drawingPermissionsToken = token;
        const safetyNotice = $("psych-tools-drawing-safety-notice", root);
        if (safetyNotice) {
          safetyNotice.textContent = drawingPermissions.aiProcessingAvailable
            ? "Pemrosesan AI HTP tersedia secara opsional setelah persetujuan khusus klien. Qwen menganalisis foto dan PDI; Grok melakukan pemeriksaan silang atau draf cadangan tanpa foto. Semua keluaran adalah draf dan wajib diperiksa konselor."
            : "Integrasi Qwen dan Grok telah diuji dengan data sintetis, tetapi pemrosesan otomatis data klien masih dinonaktifkan sampai persetujuan, lisensi, dan validasi model disahkan. Klien tetap dapat memilih peninjauan manual; semua foto wajib diperiksa langsung oleh konselor.";
        }
        applyDrawingPermissions(root);
        if (!drawingPermissions.canIssueLink && !drawingPermissions.canReview && !drawingPermissions.canViewSummary) {
          const status = $("psych-tools-drawing-status", root);
          if (status) status.textContent = "Akun ini tidak memiliki kewenangan penerbitan tautan atau peninjauan Sesi Menggambar.";
        }
      } catch (error) {
        const latest = getState();
        // A late failure from an expired/previous session must not clear or
        // overwrite permissions/status belonging to the currently signed-in account.
        if (latest && latest.counselorToken === token) {
          drawingPermissions = null;
          drawingPermissionsToken = "";
          applyDrawingPermissions(root);
          const status = $("psych-tools-drawing-status", root);
          if (status) status.textContent = error.message || "Hak akses Sesi Menggambar belum dapat diverifikasi.";
        }
      } finally {
        if (drawingPermissionsPromise === requestPromise) {
          drawingPermissionsPromise = null;
          drawingPermissionsPromiseToken = "";
        }
      }
    })();
    drawingPermissionsPromise = requestPromise;
    return requestPromise;
  }

  function createCard(id, title, description, className) {
    const card = element("section", "ptw-card" + (className ? " " + className : ""));
    card.id = id;
    card.append(element("h3", "", title));
    card.append(element("p", "", description));
    return card;
  }

  function createButton(id, label, className) {
    const button = element("button", "ptw-button" + (className ? " " + className : ""), label);
    button.type = "button";
    button.id = id;
    return button;
  }

  function buildRoot(sessionTools, page) {
    const legacyIdInput = $("client-id-custom-input", sessionTools);
    const newIdButton = $("btn-new-client-id", sessionTools);
    const telecounselingButton = $("btn-open-telecounseling", sessionTools);
    const legacyClientStatus = $("clinician-client-status", sessionTools);

    const root = element("section", "ptw-shell");
    root.id = "psych-tools-workflow-root";
    root.setAttribute("aria-label", "Alur Alat Tes Psikologi");
    const header = element("div", "space-y-1");
    header.append(element("p", "text-xs font-extrabold uppercase tracking-wider text-blue-700", "PUSAT INSTRUMEN ASESMEN"));
    header.append(element("h2", "text-lg font-extrabold text-slate-900", "Alat Tes Psikologi"));
    header.append(element("p", "text-xs text-slate-600", "Pilih atau buat ID Klien terlebih dahulu. Setiap tautan yang tersedia akan terhubung dengan klien aktif."));
    root.append(header);

    const activeBanner = element("div", "ptw-banner");
    activeBanner.id = "psych-tools-active-client-banner";
    activeBanner.setAttribute("role", "status");
    activeBanner.setAttribute("aria-live", "polite");
    root.append(activeBanner);

    const grid = element("div", "ptw-grid");
    const idCard = createCard("psych-tools-id-card", "1. Buat ID Klien", "ID Klien digunakan untuk menghubungkan data asesmen, tautan yang dibagikan, dan jurnaling pada satu identitas klien.", "ptw-primary");
    const idActions = element("div", "ptw-row");
    const newIdSlot = element("div", "flex-1 min-w-0");
    newIdSlot.id = "psych-tools-new-id-slot";
    if (newIdButton) {
      newIdButton.className = "ptw-button primary w-full";
      newIdButton.textContent = "＋ Buat ID Klien Baru";
      newIdButton.setAttribute("aria-label", "Buat ID Klien baru");
      newIdSlot.append(newIdButton);
    } else {
      const fallback = createButton("psych-tools-new-id-missing", "Buat ID Klien Baru", "primary");
      fallback.disabled = true;
      newIdSlot.append(fallback);
    }
    idActions.append(newIdSlot);
    const teleSlot = element("div", "");
    teleSlot.id = "psych-tools-telecounseling-slot";
    if (telecounselingButton) {
      telecounselingButton.className = "ptw-button";
      telecounselingButton.textContent = "Telekonseling";
      teleSlot.append(telecounselingButton);
    }
    idActions.append(teleSlot);
    idCard.append(idActions);
    const createdId = element("p", "ptw-status");
    createdId.id = "psych-tools-created-client-id";
    createdId.hidden = true;
    createdId.setAttribute("aria-live", "polite");
    idCard.append(createdId);
    if (legacyClientStatus) idCard.append(legacyClientStatus);
    if (legacyIdInput) {
      legacyIdInput.value = currentClientId();
      legacyIdInput.setAttribute("aria-hidden", "true");
      legacyIdInput.tabIndex = -1;
      legacyIdInput.style.cssText = "position:absolute!important;width:1px!important;height:1px!important;opacity:0!important;pointer-events:none!important";
      idCard.append(legacyIdInput);
    }
    grid.append(idCard);

    const selectCard = createCard("psych-tools-select-client-card", "2. Pilih ID Klien Tersimpan", "Pilih identitas klien yang sudah pernah dibuat. Data klien akan dimuat dan diverifikasi dari server sebelum fitur terkait digunakan.");
    const selectLabel = element("label", "text-xs font-bold text-slate-700", "Daftar ID Klien");
    selectLabel.htmlFor = "psych-tools-client-select";
    selectCard.append(selectLabel);
    const select = document.createElement("select");
    select.id = "psych-tools-client-select";
    select.className = "ptw-select";
    select.setAttribute("aria-label", "Pilih ID Klien tersimpan");
    const placeholder = element("option", "", "Memuat daftar klien…");
    placeholder.value = "";
    placeholder.disabled = true;
    select.append(placeholder);
    selectCard.append(select);
    const idStatus = element("p", "ptw-status", "Daftar ID Klien akan dimuat setelah sesi konselor terverifikasi.");
    idStatus.id = "psych-tools-client-status";
    idStatus.setAttribute("role", "status");
    idStatus.setAttribute("aria-live", "polite");
    selectCard.append(idStatus);
    grid.append(selectCard);

    const questionnaireCard = createCard("psych-tools-questionnaire-card", "3. Kuesioner", "Katalog memuat 25 sesi kuesioner; Sesi 1–24 dapat dibagikan melalui tautan khusus klien; Sesi 25 dikeluarkan dari pengisian klien. Sesi 5–13 dan 15 adalah formulir eksploratif orisinal aplikasi; Sesi 14 memuat tujuh instrumen Psikologi Komunikasi (140 butir); Sesi 16 memuat 19 instrumen laporan diri Psikologi Kognitif/kepribadian (442 butir); MBTI 40 butir tersedia terpisah pada Menu 5, sedangkan Sesi 17 memuat empat instrumen orisinal (80 butir) untuk EI/EQ, empati, pemecahan masalah, dan pengelolaan kemarahan; Sesi 22 memuat PMNT-24 untuk eksplorasi makna hidup, nilai, dan tujuan pribadi; Sesi 23 memuat KSD-24 untuk eksplorasi kesejahteraan digital; Sesi 24 memuat KSM-24 untuk pemetaan kesejahteraan sosial masyarakat; Sesi 25 memuat eksplorasi naratif orisinal untuk klien dewasa. Seluruh formulir eksploratif belum tervalidasi.");
    const questionnaireList = element("div", "ptw-list");
    questionnaireList.id = "psych-tools-questionnaire-list";
    questionnaireCard.append(questionnaireList);
    const questionnaireNotice = element("div", "ptw-lock-note", "Pengisian Sesi 1–24 tersedia melalui tautan khusus klien; Sesi 25 dikeluarkan dari pengisian klien. Jangan gunakan tautan lama. K1 dan K2 tersedia pada bagian Khusus HIV & Psikososial HIV dengan tautan, persetujuan, dan penyimpanan tersendiri.");
    questionnaireNotice.id = "psych-tools-questionnaire-notice";
    questionnaireCard.append(questionnaireNotice);
    grid.append(questionnaireCard);

    const hivCard = createCard("psych-tools-hiv-card", "4. Khusus HIV & Psikososial HIV", "Area khusus untuk instrumen asesmen HIV dan aspek psikososial yang terkait.");
    const hivToolsHost = element("div", "space-y-3");
    hivToolsHost.id = "psych-tools-hiv-tools";
    hivToolsHost.setAttribute("aria-live", "polite");
    hivCard.append(hivToolsHost);
    const hivAction = createButton("psych-tools-hiv-archive", "Lihat Hasil Tersimpan");
    hivAction.disabled = true;
    hivCard.append(hivAction);
    grid.append(hivCard);

    const personalityCard = createCard(
      "psych-tools-personality-card",
      "5. Kepribadian, Preferensi & Pola Relasi",
      "Ruang asesmen mandiri untuk eksplorasi preferensi kepribadian dan pola relasi. Instrumen dan hasil tersimpan terpisah dari Sesi Kuesioner 1–25."
    );
    const personalityIntro = element("p", "ptw-muted", "Pilih instrumen yang akan dibagikan kepada klien. Gunakan hasil sebagai bahan refleksi dan diskusi, bukan diagnosis atau dasar tunggal keputusan klinis.");
    personalityCard.append(personalityIntro);
    const personalityList = element("div", "ptw-list");
    personalityList.id = "psych-tools-personality-list";
    const personalityItems = [
      {id:"mbti40",module:"personality-mbti40",name:"MBTI berbasis dikotomi — 40 butir",detail:"PDF pengguna · E/I, S/N, T/F, J/P · 16 kombinasi · bukan MBTI resmi berlisensi",active:true},
      {id:"big5",module:"personality-big5",name:"Big Five / IPIP-compatible — 30 butir",detail:"5 domain · bank butir orisinal · bukan edisi resmi IPIP",active:true},
      {id:"hexaco",module:"personality-hexaco",name:"HEXACO-inspired — 36 butir",detail:"6 domain · bank butir orisinal · bukan HEXACO-PI-R resmi",active:true},
      {id:"via",module:"personality-via",name:"Pemetaan 24 Kekuatan Karakter — 24 butir",detail:"Kerangka VIA-inspired · satu butir per kekuatan · bukan VIA Survey resmi",active:true},
      {id:"attachment",module:"personality-attachment",name:"Attachment Style — 24 butir",detail:"4 pola relasional · refleksi eksploratif orisinal",active:true},
      {id:"love-language",module:"personality-love-language",name:"Love Language — 25 butir",detail:"5 preferensi afeksi · bank butir orisinal, bukan kuesioner resmi",active:true},
      {id:"disc",module:"personality-disc",name:"DISC-inspired — 24 butir",detail:"4 preferensi perilaku · refleksi eksploratif orisinal, bukan profil DISC resmi",active:true}
    ];
    personalityItems.forEach(function(item){
      const row = element("div", "ptw-instrument");
      const details = element("div", "");
      details.append(element("strong", "", item.name));
      details.append(element("small", "", item.detail));
      const actions = element("div", "ptw-row");
      const issueId = item.id === "mbti40" ? "psych-tools-mbti40-issue" : "psych-tools-" + item.id + "-issue";
      const resultsId = item.id === "mbti40" ? "psych-tools-mbti40-results" : "psych-tools-" + item.id + "-results";
      const statusId = item.id === "mbti40" ? "psych-tools-mbti40-status" : "psych-tools-" + item.id + "-status";
      const issue = createButton(issueId, "Buat & Salin Tautan", "primary");
      const results = createButton(resultsId, "Lihat Hasil Tersimpan");
      const status = element("small", "ptw-muted", "Pilih dan verifikasi ID Klien untuk menerbitkan tautan mandiri.");
      status.id = statusId;
      issue.disabled = true;
      results.disabled = true;
      issue.addEventListener("click", async function(){
        issue.disabled = true; issue.textContent = "Membuat tautan…";
        try {
          const result = await window.createAndCopyQuestionnaireLink(item.module, true);
          status.textContent = result.message + " " + result.url;
          status.dataset.tone = "success";
          issue.textContent = "Terbitkan Tautan Baru";
        } catch(error) {
          status.textContent = error && error.message ? error.message : "Tautan gagal dibuat.";
          status.dataset.tone = "error"; issue.textContent = "Coba Lagi";
        } finally {
          const current = getState();
          issue.disabled = !(currentClientId() && isCounselorReady() && current && current.clientAccessReady === true);
        }
      });
      results.addEventListener("click", async function(){
        results.disabled = true; results.textContent = "Memuat hasil…";
        try {
          const current = getState();
          const response = await fetch("/api/personality-submission?clientId="+encodeURIComponent(currentClientId())+"&instrumentId="+encodeURIComponent(item.id), {
            headers:{Authorization:"Bearer "+current.counselorToken,Accept:"application/json"},cache:"no-store"
          });
          const data = await response.json().catch(function(){return {};});
          if(!response.ok || !data.ok) throw new Error(data.message || "Hasil belum dapat dimuat.");
          const submissions = Array.isArray(data.submissions) ? data.submissions : [];
          if(!submissions.length){ status.textContent="Belum ada jawaban "+item.name+" yang dikirim klien."; status.dataset.tone=""; return; }
          const latest = submissions[0], result = latest.result || {};
          const tiedDimensions = (result.dimensions || []).filter(d => d.tied);
          const summary = result.code
            ? (result.requiresCounselorReview ? "Kode sementara · " : "Kode · ") + result.code +
              (tiedDimensions.length ? " · klarifikasi butir " + tiedDimensions.map(d => d.tieItemNumber || "awal").join(", ") : "")
            : (result.scores || []).slice().sort((a,b)=>b.scorePercent-a.scorePercent).slice(0,3).map(d=>d.label+" "+d.scorePercent+"%").join(" · ");
          status.textContent = "Hasil terbaru "+latest.participantName+" · "+summary+" · "+new Date(latest.completedAt).toLocaleString("id-ID");
          status.dataset.tone="success";
        } catch(error) { status.textContent=error.message || "Hasil gagal dimuat."; status.dataset.tone="error"; }
        finally { results.disabled=false; results.textContent="Muat Ulang Hasil"; }
      });
      actions.append(issue,results,status);
      row.append(details,actions);
      personalityList.append(row);
    });
    personalityCard.append(personalityList);
    const integratedButton = createButton("psych-tools-personality-integrated-results", "Bangun Profil Terintegrasi");
    const integratedStatus = element("p", "ptw-lock-note", "Profil terintegrasi menggabungkan hasil terbaru dari instrumen yang sudah selesai. Profil bersifat deskriptif dan wajib ditinjau bersama konteks wawancara.");
    integratedStatus.id = "psych-tools-personality-integrated-status";
    integratedButton.disabled = true;
    integratedButton.addEventListener("click", async function(){
      integratedButton.disabled=true; integratedButton.textContent="Menyusun profil…";
      try{
        const current=getState();
        const response=await fetch("/api/personality-submission?clientId="+encodeURIComponent(currentClientId())+"&instrumentId=all",{
          headers:{Authorization:"Bearer "+current.counselorToken,Accept:"application/json"},cache:"no-store"
        });
        const data=await response.json().catch(function(){return {};});
        if(!response.ok||!data.ok)throw new Error(data.message||"Profil terintegrasi belum dapat dimuat.");
        const latestByInstrument=new Map();
        (Array.isArray(data.submissions)?data.submissions:[]).forEach(function(entry){
          const old=latestByInstrument.get(entry.instrumentId);
          if(!old||Date.parse(entry.completedAt||0)>Date.parse(old.completedAt||0))latestByInstrument.set(entry.instrumentId,entry);
        });
        const summaries=Array.from(latestByInstrument.values()).sort((a,b)=>String(a.instrumentId).localeCompare(String(b.instrumentId))).map(function(entry){
          const result=entry.result||{};
          const tiedDimensions=(result.dimensions||[]).filter(d=>d.tied);
          const summary=result.code
            ? (result.requiresCounselorReview ? "Kode sementara · " : "Kode · ")+result.code+
              (tiedDimensions.length ? " · klarifikasi butir "+tiedDimensions.map(d=>d.tieItemNumber||"awal").join(", ") : "")
            : (result.scores||[]).slice().sort((a,b)=>b.scorePercent-a.scorePercent).slice(0,2).map(d=>d.label+" "+d.scorePercent+"%").join(", ");
          return (result.title||entry.instrumentId)+": "+summary;
        });
        integratedStatus.textContent=summaries.length
          ? "Profil tersedia dari "+summaries.length+" jenis instrumen. "+summaries.join(" | ")+". Ini ringkasan lintas-instrumen, bukan diagnosis, bukan norma, dan tidak boleh menjadi dasar tunggal keputusan klinis."
          : "Belum ada hasil Menu 5 yang tersimpan untuk ID Klien ini.";
        integratedStatus.dataset.tone=summaries.length?"success":"";
      }catch(error){integratedStatus.textContent=error.message||"Profil terintegrasi gagal dimuat.";integratedStatus.dataset.tone="error";}
      finally{
        const current=getState();
        integratedButton.disabled=!(currentClientId()&&isCounselorReady()&&current&&current.clientAccessReady===true);
        integratedButton.textContent="Muat Ulang Profil Terintegrasi";
      }
    });
    personalityCard.append(integratedButton,integratedStatus);
    const personalityNotice = element("p", "ptw-lock-note", "Batasan: MBTI-40 mengikuti PDF pengguna dan tetap memerlukan klarifikasi pada skor seri. Enam bank lainnya adalah butir orisinal eksploratif, bukan edisi resmi, tidak dinormakan, dan tidak memiliki cut-off klinis. Semua hasil memerlukan interpretasi konselor.");
    personalityCard.append(personalityNotice);
    grid.append(personalityCard);

    const drawingCard = createCard(
      "psych-tools-drawing-card",
      "6. Sesi Menggambar",
      "Pengumpulan gambar rumah, pohon, dan orang beserta refleksi klien. Foto, jawaban, dan analisa sementara HTP serta grafologi dapat dibuka konselor. Bukan diagnosis."
    );
    const drawingNotice = element("div", "ptw-lock-note", "Tautan khusus klien berlaku 7 hari. Pastikan nomor WhatsApp konselor sudah diisi pada Edit Profil agar klien memiliki kontak bantuan.");
    const drawingSafetyNotice = element("div", "ptw-lock-note", "Integrasi Qwen dan Grok telah diuji dengan data sintetis, tetapi pemrosesan otomatis data klien masih dinonaktifkan sampai persetujuan, lisensi, dan validasi model disahkan. Klien tetap dapat memilih peninjauan manual; semua foto wajib diperiksa langsung oleh konselor.");
    drawingSafetyNotice.id = "psych-tools-drawing-safety-notice";
    drawingCard.append(drawingNotice,drawingSafetyNotice);
    const drawingActions = element("div", "ptw-row");
    const drawingIssue = createButton("psych-tools-drawing-issue", "Buat & Salin Tautan Sesi Menggambar", "primary");
    const drawingResults = createButton("psych-tools-drawing-results", "Muat Hasil & Analisa Sementara");
    const drawingSummary = createButton("psych-tools-drawing-summary", "Muat Ringkasan Disahkan (Peer Counselor)");
    const drawingStatus = element("p", "ptw-status", "Pilih dan verifikasi ID Klien terlebih dahulu.");
    drawingStatus.id = "psych-tools-drawing-status";
    drawingIssue.disabled = true;
    drawingResults.disabled = true;
    drawingSummary.disabled = true;
    drawingSummary.addEventListener("click", async function(){
      drawingSummary.disabled = true; drawingSummary.textContent = "Memuat ringkasan…";
      try {
        const current=getState(), clientId=currentClientId();
        const response=await fetch("/api/drawing/summary?clientId="+encodeURIComponent(clientId),{
          headers:{Authorization:"Bearer "+current.counselorToken,Accept:"application/json"},cache:"no-store"
        });
        const data=await response.json().catch(()=>({}));
        if(!response.ok||!data.ok)throw new Error(data.message||"Ringkasan belum dapat dimuat.");
        let host=$("psych-tools-drawing-submissions",root);
        if(!host){host=element("div","ptw-list");host.id="psych-tools-drawing-submissions";drawingCard.append(host);}
        host.replaceChildren();
        if(!data.summaries.length)host.append(element("p","ptw-muted","Belum ada ringkasan Sesi Menggambar yang disahkan profesional."));
        const labels=[["subjective","Ringkasan laporan klien"],["objective","Catatan hasil peninjauan"],["assessment","Ringkasan asesmen profesional"],["plan","Rencana tindak lanjut"]];
        for(const item of data.summaries){
          const panel=element("section","ptw-instrument");
          const content=element("div","w-full min-w-0");
          content.append(element("strong","",item.clientName+" · Disahkan "+new Date(item.approvedAt).toLocaleString("id-ID")));
          if(item.reviewerName)content.append(element("small","", "Ditinjau oleh: "+item.reviewerName));
          for(const [key,label] of labels){
            const value=String(item.summary&&item.summary[key]||"").trim();
            if(value){content.append(element("strong","",label));content.append(element("p","ptw-muted",value));}
          }
          content.append(element("small","ptw-muted","Ringkasan ini telah disahkan profesional. Peer Counselor dapat menggunakannya untuk dukungan dan rujukan, bukan untuk menetapkan diagnosis atau mengubah kesimpulan klinis."));
          panel.append(content);host.append(panel);
        }
        drawingStatus.textContent=data.summaries.length+" ringkasan yang telah disahkan dimuat. Foto asli, jawaban mentah, dan hasil otomatis yang belum ditinjau tidak disertakan.";
        drawingStatus.dataset.tone="success";
      }catch(error){drawingStatus.textContent=error.message||"Ringkasan belum dapat dimuat.";drawingStatus.dataset.tone="error";}
      finally{
        const latest=getState();
        drawingSummary.disabled=!(currentClientId()&&isCounselorReady()&&latest&&latest.clientAccessReady===true&&drawingPermissions&&drawingPermissions.canViewSummary===true);
        drawingSummary.textContent="Muat Ulang Ringkasan Disahkan";
      }
    });
    drawingIssue.addEventListener("click", async function(){
      drawingIssue.disabled = true; drawingIssue.textContent = "Menerbitkan tautan…";
      try {
        const current = getState();
        const response = await fetch("/api/drawing/link", {
          method:"POST", headers:{"Content-Type":"application/json",Authorization:"Bearer "+current.counselorToken},
          body:JSON.stringify({clientId:currentClientId()})
        });
        const data = await response.json().catch(()=>({}));
        if(!response.ok || !data.ok) throw new Error(data.message || "Tautan Sesi Menggambar gagal diterbitkan.");
        try { await navigator.clipboard.writeText(data.url); } catch (_) {}
        drawingStatus.textContent = "Tautan berlaku hingga "+new Date(data.expiresAt).toLocaleString("id-ID")+". "+data.url;
        drawingStatus.dataset.tone = "success";
        drawingIssue.textContent = "Terbitkan Tautan Baru";
      } catch(error) {
        drawingStatus.textContent = error.message || "Tautan gagal dibuat.";
        drawingStatus.dataset.tone = "error";
        drawingIssue.textContent = "Coba Lagi";
      } finally {
        const latest=getState();
        drawingIssue.disabled=!(currentClientId()&&isCounselorReady()&&latest&&latest.clientAccessReady===true&&drawingPermissions&&drawingPermissions.canIssueLink===true);
      }
    });
    drawingResults.addEventListener("click", async function(){
      drawingResults.disabled=true; drawingResults.textContent="Memuat hasil…";
      try {
        const current=getState(), clientId=currentClientId();
        const response=await fetch("/api/drawing/results?clientId="+encodeURIComponent(clientId),{
          headers:{Authorization:"Bearer "+current.counselorToken,Accept:"application/json"},cache:"no-store"
        });
        const data=await response.json().catch(()=>({}));
        if(!response.ok||!data.ok)throw new Error(data.message||"Hasil belum dapat dibuka.");
        let resultHost=$("psych-tools-drawing-submissions",root);
        if(!resultHost){resultHost=element("div","ptw-list");resultHost.id="psych-tools-drawing-submissions";drawingCard.append(resultHost);}
        resultHost.replaceChildren();
        if(!data.submissions.length){resultHost.append(element("p","ptw-muted","Belum ada kiriman Sesi Menggambar untuk ID Klien ini."));}
        for(const item of data.submissions){
          const panel=element("section","ptw-instrument");
          const content=element("div","w-full min-w-0");
          content.append(element("strong","",item.clientName+" · "+new Date(item.createdAt).toLocaleString("id-ID")));
          content.append(element("small","", "Status: "+item.status+(item.dangerFlag?" · PERLU TINJAUAN KESELAMATAN":"")));
          if(item.dangerFlag) content.append(element("p","ptw-status","Terdapat jawaban yang terdeteksi mengandung sinyal risiko. Lakukan penilaian keselamatan secara langsung dan tandai setelah ditinjau."));
          const answers=item.answers||{};
          const prompts=[
            ["story","Ceritakan sedikit tentang gambarmu."],["household","Siapa yang tinggal di rumah itu, bagaimana suasananya?"],
            ["treeDescription","Pohon apa itu, berapa umurnya, bagaimana keadaannya?"],
            ["personDescription","Siapa orang itu, sedang apa, apa yang ia rasakan/butuhkan?"],
            ["firstDrawn","Bagian mana yang digambar lebih dulu?"],["feeling","Bagaimana perasaanmu saat menggambar?"],
            ["anythingElse","Ada hal lain yang ingin diceritakan?"]
          ];
          prompts.forEach(([key,label])=>{const p=element("p","ptw-muted",label+" "+(answers[key]||"—"));content.append(p);});
          const photoGrid=element("div","ptw-grid");
          const photoKinds=Array.isArray(item.photoKinds)&&item.photoKinds.includes("htp")?["htp"]:["house","tree","person"];
          for(const kind of photoKinds){
            const photoWrap=element("div","ptw-card");
            photoWrap.append(element("small","ptw-muted",kind==="htp"?"Paket gambar HTP · satu komposisi utuh":"Dokumentasi gambar "+({house:"rumah",tree:"pohon",person:"orang"}[kind])));
            const img=element("img","");
            img.alt=kind==="htp"?"Satu komposisi HTP rumah, pohon, dan orang dari klien":"Gambar "+kind+" dari klien";
            img.loading="lazy";img.style.cssText="width:100%;height:auto;max-height:520px;object-fit:contain;border-radius:8px;background:#f4f6f4";
            try{
              const photoResponse=await fetch("/api/drawing/photo?clientId="+encodeURIComponent(clientId)+"&sessionId="+encodeURIComponent(item.sessionId)+"&kind="+kind,{headers:{Authorization:"Bearer "+current.counselorToken},cache:"no-store"});
              if(!photoResponse.ok)throw new Error("Foto tidak dapat dibuka.");
              img.src=URL.createObjectURL(await photoResponse.blob());
            }catch(_){img.alt="Foto "+kind+" belum dapat dimuat";}
            photoWrap.append(img);photoGrid.append(photoWrap);
          }
          content.append(photoGrid);
          const analysis=item.analysis||{status:"manual_only",providers:{}};
          const analysisPanel=element("div","ptw-lock-note");
          analysisPanel.append(element("strong","","Hasil pengamatan berbantuan sistem otomatis"));
          const analysisStatusLabels={manual_only:"Klien memilih peninjauan manual; tidak ada data yang dikirim ke penyedia AI.",queued:"Sedang menunggu: Qwen (gambar) dan Grok (pemeriksaan silang teks).",blocked_setup:"Belum diproses: persetujuan tata kelola, DPA/lisensi, validasi model, atau kredensial provider belum lengkap.",completed:"Draf sementara tersedia. Periksa status setiap provider dan verifikasi seluruh isi sebelum digunakan.",partial:"Hasil sebagian tersedia; periksa provider yang gagal atau belum selesai.",failed:"Pemrosesan AI tidak berhasil; lakukan peninjauan manual."};
          analysisPanel.append(element("p","ptw-muted",analysisStatusLabels[analysis.status]||"Status pemrosesan belum tersedia."));
          const providerLabels={gemini:"Google Gemini",cloudflare:"Cloudflare Workers AI / Qwen",grok:"xAI Grok"};
          if(analysis.draftProvider)analysisPanel.append(element("p","ptw-muted","Penyusun draf 14 bagian: "+(providerLabels[analysis.draftProvider]||analysis.draftProvider)+"." ));
          if(analysis.degraded===true)analysisPanel.append(element("p","ptw-status","Draf visual tidak berhasil dibuat. Lakukan peninjauan manual."));
          if(analysis.draftNotice)analysisPanel.append(element("p","ptw-muted",analysis.draftNotice));
          if(item.aiConsent&&item.aiConsent.accepted){
            Object.entries(providerLabels).forEach(([key,label])=>{
              const provider=analysis.providers&&analysis.providers[key];
              if(!provider)return;
              const block=element("div","mt-2");
              block.append(element("strong","",label+" · "+(provider&&provider.status||"queued")));
              if(provider&&provider.role)block.append(element("small","ptw-muted",provider.role==="fallback_draft"?"Penyusun draf cadangan":provider.role==="cross_check"?"Pemeriksaan silang":"Peran provider: "+provider.role));
              if(provider&&provider.model)block.append(element("small","ptw-muted","Model: "+provider.model));
              if(provider&&provider.error)block.append(element("p","ptw-muted",provider.error));
              if(provider&&provider.result){const output=element("pre","ptw-muted",provider.result);output.style.cssText="white-space:pre-wrap;overflow-wrap:anywhere;max-height:520px;overflow:auto;font-family:inherit";block.append(output);}
              analysisPanel.append(block);
            });
          }
          analysisPanel.append(element("p","ptw-muted","Seluruh keluaran hanya bahan eksplorasi. Periksa foto dan konteks wawancara secara mandiri; jangan menyalin keluaran otomatis langsung ke SOAP atau menjadikannya diagnosis."));
          content.append(analysisPanel);
          const soap=item.soapDraft||{};
          const fields=[["subjective","S — Subjective"],["objective","O — Objective"],["assessment","A — Assessment"],["plan","P — Plan"]];
          const soapInputs={};
          fields.forEach(([key,label])=>{
            const wrap=element("div","mt-2");
            const labelNode=element("label","ptw-muted",label);labelNode.htmlFor="drawing-"+item.sessionId+"-"+key;
            const input=element("textarea","ptw-select",soap[key]||"");
            input.id="drawing-"+item.sessionId+"-"+key;input.rows=3;input.maxLength=5000;
            soapInputs[key]=input;wrap.append(labelNode,input);content.append(wrap);
          });
          content.append(element("small","ptw-muted","SOAP tetap disusun dan disahkan secara manual oleh peninjau. Keluaran pengamatan otomatis tidak mengisi SOAP dan tidak masuk ke laporan terintegrasi tanpa penilaian peninjau."));
          const actions=element("div","ptw-row");
          const save=createButton("drawing-save-"+item.sessionId,"Simpan Draf SOAP");
          const approve=createButton("drawing-approve-"+item.sessionId,"Sahkan ke Hasil Asesmen Terintegrasi","primary");
          const flag=createButton("drawing-flag-"+item.sessionId,"Simpan Penilaian Keselamatan");
          const safetyFields=element("div","mt-3");
          let safetyDisposition=null,safetyNote=null;
          if(item.dangerFlag){
            const dispositionLabel=element("label","ptw-muted","Hasil penilaian keselamatan");
            safetyDisposition=document.createElement("select");
            safetyDisposition.className="ptw-select";
            safetyDisposition.id="drawing-"+item.sessionId+"-safety-disposition";
            [["","Pilih hasil penilaian…"],["no_immediate_concern","Tidak ditemukan indikasi bahaya segera setelah penilaian"],["follow_up_required","Perlu tindak lanjut terjadwal"],["urgent_support","Perlu dukungan/rujukan segera"],["unable_to_assess","Belum dapat dinilai; perlu kontak dan klarifikasi langsung"]].forEach(([value,label])=>{
              const option=element("option","",label);option.value=value;safetyDisposition.append(option);
            });
            if(item.dangerReview&&item.dangerReview.disposition)safetyDisposition.value=item.dangerReview.disposition;
            dispositionLabel.htmlFor=safetyDisposition.id;
            const noteLabel=element("label","ptw-muted","Catatan penilaian keselamatan (minimal 20 karakter)");
            safetyNote=element("textarea","ptw-select",item.dangerReview&&item.dangerReview.note||"");
            safetyNote.id="drawing-"+item.sessionId+"-safety-note";safetyNote.rows=3;safetyNote.maxLength=2000;
            noteLabel.htmlFor=safetyNote.id;
            safetyFields.append(dispositionLabel,safetyDisposition,noteLabel,safetyNote);
            if(item.dangerReview&&item.dangerReview.reviewedAt){
              safetyFields.append(element("small","ptw-muted","Terakhir ditinjau: "+new Date(item.dangerReview.reviewedAt).toLocaleString("id-ID")+" · "+(item.dangerReview.reviewerName||"Peninjau")));
            }
            content.append(safetyFields);
          }
          save.disabled=item.status==="approved";approve.disabled=item.status==="approved";
          async function review(action,button){
            button.disabled=true;
            try{
              const payload={clientId,sessionId:item.sessionId,action,soapDraft:Object.fromEntries(Object.entries(soapInputs).map(([key,node])=>[key,node.value]))};
              const res=await fetch("/api/drawing/review",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+current.counselorToken},body:JSON.stringify(payload)});
              const result=await res.json().catch(()=>({}));
              if(!res.ok||!result.ok)throw new Error(result.message||"Perubahan belum tersimpan.");
              drawingStatus.textContent=action==="approve"?"Hasil telah disahkan dan masuk ke Hasil Asesmen Terintegrasi.":"Draf SOAP berhasil disimpan.";
              drawingStatus.dataset.tone="success";
              if(action==="approve"){save.disabled=true;approve.disabled=true;}
            }catch(error){drawingStatus.textContent=error.message;drawingStatus.dataset.tone="error";button.disabled=false;}
          }
          save.addEventListener("click",()=>review("save",save));
          approve.addEventListener("click",()=>review("approve",approve));
          flag.addEventListener("click",async()=>{
            flag.disabled=true;
            try{
              const safetyReview={disposition:safetyDisposition?safetyDisposition.value:"",note:safetyNote?safetyNote.value:""};
              const res=await fetch("/api/drawing/review",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+current.counselorToken},body:JSON.stringify({clientId,sessionId:item.sessionId,action:"flag_reviewed",safetyReview})});
              const result=await res.json().catch(()=>({}));if(!res.ok||!result.ok)throw new Error(result.message||"Status tinjauan gagal disimpan.");
              flag.textContent="Penilaian keselamatan tersimpan";
              drawingStatus.textContent="Penilaian keselamatan dan catatan profesional berhasil disimpan.";
              drawingStatus.dataset.tone="success";
            }catch(error){drawingStatus.textContent=error.message;drawingStatus.dataset.tone="error";flag.disabled=false;}
          });
          actions.append(save,approve);if(item.dangerFlag)actions.append(flag);
          content.append(actions);panel.append(content);resultHost.append(panel);
        }
        drawingStatus.textContent=data.submissions.length+" kiriman dimuat. Analisa bersifat sementara, bukan diagnosis.";
        drawingStatus.dataset.tone="success";
      } catch(error) {
        drawingStatus.textContent=error.message||"Hasil belum dapat dimuat.";
        drawingStatus.dataset.tone="error";
      } finally {
        drawingResults.disabled=!(currentClientId()&&isCounselorReady()&&getState()&&getState().clientAccessReady===true&&drawingPermissions&&drawingPermissions.canReview===true);drawingResults.textContent="Muat Ulang Hasil";
      }
    });
    drawingActions.append(drawingIssue,drawingSummary,drawingResults);
    drawingCard.append(drawingActions,drawingStatus);
    grid.append(drawingCard);



    root.append(grid);
    const footer = element("div", "ptw-banner", "Tautan kuesioner terikat pada ID klien dan sesi yang dipilih. Jawaban setiap sesi disimpan dan ditinjau secara terpisah.");
    footer.id = "psych-tools-workflow-note";
    root.append(footer);

    const hiddenCompatibility = element("div", "");
    hiddenCompatibility.id = "psych-tools-legacy-controls";
    hiddenCompatibility.hidden = true;
    sessionTools.replaceChildren(root, hiddenCompatibility);
    if (page && sessionTools.parentElement !== page) page.appendChild(sessionTools);

    // Remove the former two-tab layout after moving its functional modules.
    const oldSubnav = $("psych-tools-subnav");
    const oldQuestionnaire = $("psych-tools-questionnaire");
    if (oldSubnav) oldSubnav.remove();
    if (oldQuestionnaire && oldQuestionnaire !== sessionTools) oldQuestionnaire.remove();

    mountedRoot = root;
    bind(root);
    renderCatalog(root);
    renderClientState(root);
    window.dispatchEvent(new CustomEvent("psych-tools:mounted"));
    return root;
  }

  function renderCatalog(root) {
    const list = $("psych-tools-questionnaire-list", root);
    if (!list) return;
    list.replaceChildren();
    let catalog = [];
    try {
      catalog = typeof window.getPsychToolsSessionCatalog === "function"
        ? window.getPsychToolsSessionCatalog()
        : [];
    } catch (_) { catalog = []; }

    if (!catalog.length) {
      list.append(element("p", "ptw-muted", "Katalog sesi belum tersedia."));
      return;
    }
    catalog.forEach((item, index) => {
      const row = element("div", "ptw-instrument");
      const details = element("div", "");
      const menuNumber = index + 1;
      details.append(element("strong", "", menuNumber + ". " + (item.label || item.key) + " — " + (item.title || "Sesi asesmen")));
      if (item.subtitle) details.append(element("small", "", item.subtitle));
      const tag = element("span", "ptw-tag " + (item.enabled ? "ready" : "paused"), item.statusLabel || "Belum dapat diluncurkan");
      tag.setAttribute("title", item.statusExplanation || "Status kesiapan sesi belum tersedia.");
      const explanation = element("small", "ptw-muted", item.statusExplanation || "Sesi belum dapat diluncurkan.");
      details.append(explanation);
      if (item.enabled && /^sesi(?:[1-9]|1[0-9]|2[0-5])$/.test(item.key)) {
        const clientState = getState();
        const canIssue = Boolean(currentClientId() && isCounselorReady() && clientState && clientState.clientAccessReady === true);
        const actions = element("div", "ptw-row");
        const issueButton = element("button", "ptw-button primary", "Buat & Salin Tautan");
        issueButton.type = "button";
        issueButton.disabled = !canIssue;
        issueButton.title = canIssue ? "Terbitkan tautan khusus " + item.label + " untuk ID Klien aktif." : "Pilih dan verifikasi ID Klien terlebih dahulu.";
        const issueStatus = element("small", "ptw-muted", canIssue ? "Tautan berlaku 7 hari." : "Pilih ID Klien untuk membuka fitur berbagi.");
        issueButton.addEventListener("click", async function () {
          if (issueButton.disabled) return;
          issueButton.disabled = true;
          issueButton.textContent = "Membuat tautan…";
          try {
            if (typeof window.createAndCopyQuestionnaireLink !== "function") throw new Error("Fitur tautan belum siap. Muat ulang halaman.");
            const result = await window.createAndCopyQuestionnaireLink(item.key, true);
            issueStatus.textContent = result.message + " " + result.url;
            issueStatus.dataset.tone = "success";
            issueButton.textContent = "Buat Tautan Baru";
          } catch (error) {
            issueStatus.textContent = error && error.message ? error.message : "Tautan belum berhasil dibuat.";
            issueStatus.dataset.tone = "error";
            issueButton.textContent = "Coba Lagi";
          } finally {
            const latest = getState();
            issueButton.disabled = !(currentClientId() && isCounselorReady() && latest && latest.clientAccessReady === true);
          }
        });
        actions.append(issueButton, issueStatus);
        details.append(actions);
      }
      row.append(details, tag);
      list.append(row);
    });
  }

  function setStatus(id, message, tone) {
    const node = $(id, mountedRoot || document);
    if (!node) return;
    node.textContent = message || "";
    node.dataset.tone = tone || "";
    node.dataset.manualStatus = "true";
  }

  function renderClientState(root) {
    const id = currentClientId();
    const clientState = getState();
    const ready = Boolean(id && isCounselorReady() && clientState && clientState.clientAccessReady === true);
    const banner = $("psych-tools-active-client-banner", root);
    const select = $("psych-tools-client-select", root);
    const status = $("psych-tools-client-status", root);
    const createdId = $("psych-tools-created-client-id", root);
    const newButton = $("btn-new-client-id", root);
    const teleButton = $("btn-open-telecounseling", root);
    const questionnaireCard = $("psych-tools-questionnaire-card", root);
    const hivCard = $("psych-tools-hiv-card", root);
    const personalityCard = $("psych-tools-personality-card", root);
    const drawingCard = $("psych-tools-drawing-card", root);

    if (banner) {
      banner.textContent = ready
        ? "✓ ID Klien aktif: " + id + ". Tautan asesmen berikutnya akan menggunakan ID ini."
        : "Pilih klien tersimpan atau buat ID Klien baru untuk membagikan tautan sesi kuesioner.";
    }
    if (status && !status.dataset.manualStatus) {
      status.textContent = ready
        ? "ID Klien aktif telah dimuat dan diverifikasi dari server."
        : "Pilih ID tersimpan atau buat ID baru. Pemilihan akan diverifikasi ke server.";
      status.dataset.tone = ready ? "success" : "";
    }
    if (createdId) {
      createdId.hidden = !id;
      createdId.textContent = id ? "ID Klien dipilih: " + id : "";
    }
    if (select) {
      select.disabled = !isCounselorReady() || loadingClients;
      if (id && Array.from(select.options).some(option => option.value === id)) select.value = id;
      else select.value = "";
    }
    if (newButton) newButton.disabled = !isCounselorReady() || newButton.dataset.creating === "true";
    if (teleButton) teleButton.disabled = !ready;
    [questionnaireCard, hivCard, personalityCard, drawingCard].forEach(card => {
      if (card) card.classList.toggle("opacity-60", !ready);
    });
    const hivAction = $("psych-tools-hiv-archive", root);
    if (hivAction) hivAction.disabled = !ready;
    renderCatalog(root);
    if(personalityCard) personalityCard.querySelectorAll("#psych-tools-personality-list button, #psych-tools-personality-integrated-results").forEach(button => { button.disabled = !ready; });
    if(drawingCard){ applyDrawingPermissions(root); refreshDrawingPermissions(root); }
  }

  function bind(root) {
    const select = $("psych-tools-client-select", root);
    if (select) {
      select.addEventListener("change", async () => {
        const selectedId = select.value;
        if (!selectedId) return;
        select.disabled = true;
        setStatus("psych-tools-client-status", "Memuat data klien " + selectedId + "…");
        try {
          if (typeof window.selectCounselorClient !== "function") throw new Error("Modul pemilihan ID Klien belum siap. Muat ulang halaman.");
          await window.selectCounselorClient(selectedId);
          setStatus("psych-tools-client-status", "ID Klien " + selectedId + " berhasil dipilih.", "success");
        } catch (error) {
          setStatus("psych-tools-client-status", error.message || "Data klien belum berhasil dimuat.", "error");
        } finally {
          select.disabled = false;
          renderClientState(root);
        }
      });
    }

    const hivAction = $("psych-tools-hiv-archive", root);
    if (hivAction && hivAction.dataset.bound !== "true") {
      hivAction.dataset.bound = "true";
      hivAction.addEventListener("click", () => {
        const nav = document.querySelector('#counselor-bottom-nav [data-section="documentation"]');
        if (nav) nav.click();
        const researchTab = document.querySelector('[data-results-tab="research"]');
        if (researchTab) researchTab.click();
      });
    }


  }

  async function refreshClients() {
    const root = $("psych-tools-workflow-root");
    if (!root || !isCounselorReady()) return [];
    if (loadingClients) return clients;
    loadingClients = true;
    renderClientState(root);
    const select = $("psych-tools-client-select", root);
    const status = $("psych-tools-client-status", root);
    try {
      const s = getState();
      const response = await fetch("/api/clients", {
        method:"GET",
        headers:{ Authorization:"Bearer " + s.counselorToken, Accept:"application/json" },
        cache:"no-store"
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) {
        throw new Error("Sesi konselor berakhir. Login kembali untuk memuat daftar klien.");
      }
      if (!response.ok || !data.ok || !Array.isArray(data.clients)) {
        throw new Error(data.message || "Daftar klien tersimpan belum dapat dimuat.");
      }
      clients = data.clients.filter(item => item && ID_PATTERN.test(String(item.clientId || "")));
      const activeId = currentClientId();
      if (activeId && !clients.some(item => item.clientId === activeId)) {
        // Keep a previously used local selection visible, but never pretend it
        // exists on the server: selecting it will be verified by the session API.
        clients.unshift({ clientId:activeId, clientName:"Klien tersimpan pada perangkat", localSelection:true });
      }
      select.replaceChildren();
      const first = element("option", "", "Pilih ID Klien tersimpan…");
      first.value = "";
      select.append(first);
      clients.forEach(client => {
        const option = element("option", "",
          (client.clientName || "Klien tanpa nama") + " • " + client.clientId +
          (client.localSelection ? " • verifikasi diperlukan" : ""));
        option.value = client.clientId;
        select.append(option);
      });
      if (activeId && Array.from(select.options).some(option => option.value === activeId)) select.value = activeId;
      else select.value = "";
      if (status) {
        status.textContent = data.clients.length + " klien tersedia dari server. Data lama tetap dipertahankan.";
        status.dataset.tone = "success";
      }
      renderClientState(root);
      return clients;
    } catch (error) {
      if (status) {
        status.textContent = error.message || "Daftar klien gagal dimuat.";
        status.dataset.tone = "error";
      }
      return [];
    } finally {
      loadingClients = false;
      renderClientState(root);
    }
  }

  window.refreshPsychToolsClientList = refreshClients;

  function mount() {
    const sessionTools = $("clinician-session-access");
    const page = $("dashboard-section-psych-tests");
    if (!sessionTools || !page) return false;
    const existing = $("psych-tools-workflow-root");
    if (existing && existing.isConnected) {
      mountedRoot = existing;
      if (sessionTools.parentElement !== page) page.appendChild(sessionTools);
      // The examiner journal belongs only to its dedicated dashboard workspace.
      // Never reparent it into the Alat Tes Psikologi page during recovery/remount.
      const journal = $("client-journaling-panel");
      const journalPage = $("dashboard-section-client-journaling");
      if (journal && journalPage && journal.parentElement !== journalPage) journalPage.appendChild(journal);
      renderClientState(existing);
      // A recovery can preserve the workflow root while replacing its child
      // panel. Re-emit the mount event so dependent modules can reattach.
      window.dispatchEvent(new CustomEvent("psych-tools:mounted"));
      return true;
    }
    addStyles();
    const root = buildRoot(sessionTools, page);
    if (isCounselorReady()) refreshClients();
    return Boolean(root);
  }

  document.addEventListener("DOMContentLoaded", mount);
  window.addEventListener("dashboard:recovered", mount);
  window.addEventListener("dashboard:section-changed", event => {
    if (event.detail && event.detail.section === "psych-tests") refreshClients();
  });
  window.addEventListener("clinical:client-selected", () => {
    if (mountedRoot && mountedRoot.isConnected) {
      renderClientState(mountedRoot);
      refreshClients();
    }
  });
  window.addEventListener("asesmen:counselor-session-expired", () => {
    if (mountedRoot && mountedRoot.isConnected) {
      const select = $("psych-tools-client-select", mountedRoot);
      if (select) select.disabled = true;
      renderClientState(mountedRoot);
    }
  });

  const observer = new MutationObserver(() => {
    if (!mountedRoot || !mountedRoot.isConnected) mount();
  });
  observer.observe(document.documentElement, { childList:true, subtree:true });
})();
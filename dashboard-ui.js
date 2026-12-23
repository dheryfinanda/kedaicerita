(() => {
  "use strict";
  const initDashboardLayout = () => {
    const panel = document.getElementById("clinician-report-panel");
    const main = document.getElementById("clinician-main-content");
    if (!panel || !main || panel.dataset.sectioned === "true") return;

    // Select stable semantic elements; do not depend on a brittle child count.
    const sessionTools = document.getElementById("clinician-session-access");
    const documentation = document.getElementById("clinician-documentation");
    const summary = document.getElementById("dashboard-summary-view");
    const adultRecord = document.getElementById("adult-record-panel");
    const clientSummaryMenu = document.getElementById("client-summary-menu");
    const clientSummaryWorkspace = document.getElementById("client-summary-workspace");
    const integratedResultsHost = document.getElementById("integrated-results-host") || document.createElement("section");
    integratedResultsHost.id = "integrated-results-host";
    integratedResultsHost.setAttribute("aria-label","Hasil Asesmen Terintegrasi");
    if (!integratedResultsHost.parentElement) panel.prepend(integratedResultsHost);
    // Reuse the existing examiner panel if an earlier/legacy layout already mounted it.
    // Creating a second element with the same ID leaves the visible journal in Alat Tes Psikologi.
    const existingJournalPanels = Array.from(document.querySelectorAll("#client-journaling-panel"));
    let journalPanel = existingJournalPanels.find(item => item.querySelector("#j30-client-select")) || existingJournalPanels[0] || null;
    if (!journalPanel && window.ClientJournaling && typeof window.ClientJournaling.createExaminerPanel === "function") {
      journalPanel = window.ClientJournaling.createExaminerPanel();
    }
    existingJournalPanels.filter(item => item !== journalPanel).forEach(item => item.remove());
    if (!journalPanel) {
      journalPanel = document.createElement("section");
      journalPanel.id = "client-journaling-panel";
      journalPanel.className = "rounded-2xl border border-amber-200 bg-white p-4 space-y-3";
      journalPanel.innerHTML = '<h2 class="text-lg font-bold">Jurnaling Klien</h2><p id="j30-status" role="status" aria-live="polite">Modul Jurnaling Klien belum berhasil dimuat. Muat ulang halaman atau hubungi administrator.</p>';
    }
    if (!sessionTools || !documentation || !summary || !adultRecord) {
      console.error("Dashboard layout: required sections are missing.");
      return;
    }

    const reportHeader = document.getElementById("report-client-title")?.closest(".glass-panel");
    const alerts = document.getElementById("clinical-alerts");
    const validity = document.getElementById("response-validity-box");
    const governancePanel = document.getElementById("clinical-governance-panel");
    const scores = document.getElementById("score-cards-grid")?.parentElement;
    const recommendations = document.getElementById("intervention-recommendations")?.closest(".glass-panel");
    // Summary widgets are optional dashboard content. A missing widget must never
    // prevent the primary navigation and the other application modules from mounting.
    if (!reportHeader || !alerts || !scores || !recommendations) {
      console.warn("Dashboard layout: some summary widgets are unavailable; continuing with the remaining modules.");
    }

    // Presentation is owned by clinical-workspace-clean.css; keep this module focused on navigation and content mounting.

    const nav = document.createElement("nav");
    nav.className = "dashboard-section-nav no-print";
    nav.id = "counselor-bottom-nav";
    nav.setAttribute("aria-label","Navigasi utama aplikasi");
    nav.setAttribute("role","tablist");
    const syncDashboardNavigationOrientation=()=>{
      const vertical=window.matchMedia
        ? window.matchMedia("(min-width:480px) and (orientation:landscape), (min-width:900px)").matches
        : window.innerWidth>=900||(window.innerWidth>=480&&window.innerWidth>window.innerHeight);
      nav.setAttribute("aria-orientation",vertical?"vertical":"horizontal");
    };
    syncDashboardNavigationOrientation();
    window.addEventListener("resize",syncDashboardNavigationOrientation,{passive:true});
    const navBrand=document.createElement("div");
    navBrand.className="counselor-sidebar-brand";
    navBrand.setAttribute("role","presentation");
    navBrand.innerHTML='<svg class="counselor-sidebar-brand-logo ruangteduh-leaf" viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="36" fill="#E3DDF5"/><path d="M36 17c-9 5-14 12-14 20 0 8 6 14 14 14s14-6 14-14c0-8-5-15-14-20z" fill="#5B3FA0"/><path d="M36 50c0-12 4-20 12-25M36 42c-4-5-8-8-13-10" fill="none" stroke="#E3DDF5" stroke-width="2" stroke-linecap="round"/></svg><div><strong>KedaiCerita</strong><span>Ruang kerja profesional</span></div>';
    nav.appendChild(navBrand);
    const navPopup=document.createElement("div");
    navPopup.className="dashboard-nav-label-popup";
    navPopup.id="dashboard-nav-label-popup";
    navPopup.setAttribute("role","status");
    navPopup.setAttribute("aria-live","polite");
    navPopup.hidden=true;
    document.body.appendChild(navPopup);
    let navPopupTimer=null;

    const content = document.createElement("div");
    content.className = "dashboard-section-content";
    const sections = [
      {id:"overview",label:"Ringkasan",displayLabel:"Dashboard",icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="8" height="10" rx="2"/><rect x="13" y="3" width="8" height="6" rx="2"/><rect x="13" y="11" width="8" height="10" rx="2"/><rect x="3" y="15" width="8" height="6" rx="2"/><path d="M5 5h3M5 7h2"/></svg>',nodes:[summary]},
      {id:"psych-tests",label:"Alat Tes Psikologi",displayLabel:"Alat Test Psikologi",icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',nodes:[sessionTools]},
      {id:"client-journaling",label:"Jurnaling Klien",icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11"/><path d="M9 8h6M9 11h4"/></svg>',nodes:[journalPanel]},
      {id:"documentation",label:"Hasil Asesmen",icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/><path d="m7.5 16 2.3-2.3 2 1.8 4.7-4.2"/><path d="M7.5 18.5h9"/></svg>',nodes:[integratedResultsHost]},
      {id:"worksheets",label:"Lembar Kerja Ringkasan",icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3.5A1.5 1.5 0 0 1 10.5 2h3A1.5 1.5 0 0 1 15 3.5V4"/><path d="M8.5 9h7M8.5 13h7M8.5 17h4"/></svg>',nodes:[clientSummaryMenu,clientSummaryWorkspace]},
      {id:"adult-record",label:"Rekam Klien",icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2.5"/><path d="M12 7.5v7M8.5 11h7"/><path d="M8 17.5h8"/></svg>',nodes:[adultRecord,documentation]},
      {id:"telehealth-session",label:"Telehealth Session",displayLabel:"Telehealth Session",icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="13" height="14" rx="2"/><path d="m16 10 5-3v10l-5-3M7 9h5M7 13h5"/></svg>',nodes:[window.RuangTeduhTelehealth&&window.RuangTeduhTelehealth.createDashboardPanel?window.RuangTeduhTelehealth.createDashboardPanel():null]},
    ];
    sections.forEach((section,index) => {
      const button=document.createElement("button");
      button.type="button"; button.className="dashboard-section-tab";
      button.dataset.section=section.id; button.id="dashboard-tab-"+section.id; button.setAttribute("role","tab");
      button.tabIndex=index===0?0:-1;
      button.setAttribute("aria-controls","dashboard-section-"+section.id);
      button.setAttribute("aria-selected",index===0?"true":"false");
      if(index===0) button.setAttribute("aria-current","page");
      if(section.disabled){button.disabled=true;button.setAttribute("aria-disabled","true");}
      button.setAttribute("aria-label",section.label);
      if(section.displayLabel) button.setAttribute("aria-label",section.displayLabel);
      button.title=section.displayLabel||section.label;
      button.innerHTML='<span class="dashboard-nav-icon" aria-hidden="true">'+section.icon+'</span><span class="dashboard-nav-label">'+(section.displayLabel||section.label)+'</span>';
      nav.appendChild(button);

      const page=document.createElement("section");
      page.className="dashboard-section-panel"+(index===0?" is-active":"");
      page.id="dashboard-section-"+section.id;
      page.setAttribute("role","tabpanel");
      page.setAttribute("aria-labelledby",button.id);
      page.setAttribute("aria-label",section.displayLabel||section.label);
      page.hidden = index !== 0;
      page.setAttribute("aria-hidden", index === 0 ? "false" : "true");
      if(section.id==="psych-tests"){
        const questionnairePanel=document.createElement("section");
        questionnairePanel.id="psych-tools-questionnaire";
        questionnairePanel.className="psych-tools-subpanel";
        questionnairePanel.setAttribute("aria-label","Kuesioner Asesmen Klinis");
        const intro=document.createElement("div");
        intro.className="rounded-2xl border border-indigo-100 bg-white/80 p-4 mb-4";
        intro.innerHTML='<h2 class="text-base font-bold text-slate-900">Kuesioner Asesmen Klinis</h2><p class="mt-1 text-sm text-slate-600">Kuesioner utama per sesi serta modul HIV/psikososial independen dengan skoring otomatis, tautan khusus, dan hasil terpisah.</p><p class="mt-2 text-xs text-slate-500">Terbitkan tautan khusus dari panel konselor. Tautan asesmen menggunakan akses perangkat terpisah.</p>';
        questionnairePanel.appendChild(intro);
        if(section.nodes[0]) questionnairePanel.appendChild(section.nodes[0]);
        page.appendChild(questionnairePanel);
      } else {
        section.nodes.forEach(node=>{if(node)page.appendChild(node);});
      }
      if(section.id==="documentation"){
        const mountNotice=document.createElement("p");
        mountNotice.id="integrated-results-mount-status";
        mountNotice.className="rounded-xl border border-violet-200 bg-white/90 p-4 text-sm text-slate-600";
        mountNotice.setAttribute("role","status");
        mountNotice.setAttribute("aria-live","polite");
        mountNotice.textContent="Menyiapkan ruang kerja Hasil Asesmen…";
        page.appendChild(mountNotice);
      }
      content.appendChild(page);
    });

    // Dedicated counselor workspace; the client-facing /jurnal/ PWA is preserved.

    const billingMenu=document.createElement("div");
    billingMenu.className="ruangteduh-extra-menu-wrap";
    billingMenu.setAttribute("role","presentation");
    billingMenu.innerHTML='<button class="dashboard-section-tab" type="button" id="dashboard-tab-billing" data-section="billing" aria-selected="false" tabindex="-1" aria-label="Billing" title="Billing"><span class="dashboard-nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/></svg></span><span class="dashboard-nav-label">Billing</span></button>';
    nav.querySelector('[data-section="telehealth-session"]')?.after(billingMenu);

    const billingPage=document.createElement("section");
    billingPage.className="dashboard-section-panel";
    billingPage.id="dashboard-section-billing";
    billingPage.setAttribute("role","tabpanel");
    billingPage.setAttribute("aria-labelledby","dashboard-tab-billing");
    billingPage.setAttribute("aria-label","Billing");
    billingPage.hidden=true;
    billingPage.setAttribute("aria-hidden","true");
    if(window.RuangTeduhBilling && typeof window.RuangTeduhBilling.createDashboardPanel==="function") {
      billingPage.appendChild(window.RuangTeduhBilling.createDashboardPanel());
    } else {
      const billingError=document.createElement("p");
      billingError.className="rounded-xl border border-rose-200 bg-white p-4 text-sm text-rose-700";
      billingError.textContent="Modul Billing belum berhasil dimuat. Muat ulang halaman untuk mencoba kembali.";
      billingPage.appendChild(billingError);
    }
    content.appendChild(billingPage);

    // Professional Clinical Dashboard: metrics are populated only from authenticated API records.
    const overviewDashboard=document.createElement("section");
    overviewDashboard.id="dashboard-overview-dashboard";
    overviewDashboard.setAttribute("aria-label","Ringkasan praktik konseling");
    overviewDashboard.innerHTML=
      '<section class="rounded-2xl overflow-hidden p-5 sm:p-6 text-slate-950" style="background:linear-gradient(120deg,#f5f8ff 0%,#e8efff 52%,#f5eaff 100%);border:1px solid rgba(100,149,237,.22)">' +
        '<div class="flex flex-wrap items-start justify-between gap-3"><div><p class="text-xs font-bold uppercase tracking-widest text-black">Professional Clinical Dashboard</p><h2 class="mt-1 text-xl sm:text-2xl font-bold text-black">Ringkasan hari ini</h2><p class="mt-1 text-xs sm:text-sm text-black">Pusat kendali aktivitas, asesmen, dan tindak lanjut klinis.</p></div><button id="btn-refresh-overview" type="button" class="rounded-xl border border-slate-400/60 bg-white/80 px-3 py-2 text-xs font-bold text-black shadow-sm">↻ Perbarui data</button></div>' +
        '<p id="overview-last-updated" class="mt-4 text-[11px] text-black" role="status">Menunggu data dashboard…</p>' +
      '</section>' +
      '<section class="grid grid-cols-2 xl:grid-cols-4 gap-2.5 sm:gap-3" aria-label="Statistik utama">' +
        '<article class="overview-stat"><span class="text-xs font-semibold text-slate-500">Klien dengan data tersimpan</span><strong id="overview-total-clients">—</strong><span class="text-[11px] text-slate-500">Data klien tersimpan</span></article>' +
        '<article class="overview-stat"><span class="text-xs font-semibold text-slate-500">Sesi terkirim</span><strong id="overview-total-sessions">—</strong><span class="text-[11px] text-slate-500">Seluruh sesi tersimpan</span></article>' +
        '<article class="overview-stat"><span class="text-xs font-semibold text-slate-500">Sesi selesai</span><strong id="overview-completed-sessions">—</strong><span class="text-[11px] text-slate-500">Status selesai dari server</span></article>' +
        '<article class="overview-stat"><span class="text-xs font-semibold text-slate-500">Sesi perlu dilengkapi</span><strong id="overview-pending-sessions">—</strong><span class="text-[11px] text-slate-500">Draft / belum lengkap</span></article>' +
      '</section>' +
      '<section class="grid grid-cols-1 lg:grid-cols-5 gap-3">' +
        '<article class="overview-panel lg:col-span-3 space-y-3"><div class="flex flex-wrap items-center justify-between gap-2"><div><h3 class="text-sm font-bold text-slate-900">Prioritas tindak lanjut</h3><p class="text-xs text-slate-500">Klien dengan sesi tersimpan yang belum berstatus selesai.</p></div><span id="overview-priority-count" class="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">—</span></div><div id="overview-priority-list" class="space-y-2"><p class="text-xs text-slate-500">Data belum dimuat.</p></div></article>' +
        '<article class="overview-panel lg:col-span-2 space-y-3"><h3 class="text-sm font-bold text-slate-900">Akses cepat</h3><p class="text-xs text-slate-500">Pintasan sesuai menu kerja yang tersedia.</p><div class="flex flex-wrap gap-2"><button type="button" class="overview-action" data-overview-section="psych-tests">Alat Test Psikologi</button><button type="button" class="overview-action" data-overview-section="documentation">Hasil Asesmen</button><button type="button" class="overview-action" data-overview-section="worksheets">Lembar Kerja Ringkasan</button><button type="button" class="overview-action" data-overview-section="adult-record">Rekam Klien</button></div></article>' +
      '</section>' +
      '<section class="grid grid-cols-1 lg:grid-cols-2 gap-3">' +
        '<article class="overview-panel space-y-3"><div><h3 class="text-sm font-bold text-slate-900">Aktivitas terbaru</h3><p class="text-xs text-slate-500">Klien diurutkan berdasarkan waktu pengiriman asesmen terakhir.</p></div><label class="block"><span class="sr-only">Cari klien</span><input id="overview-client-search" type="search" placeholder="Cari nama atau ID klien…" class="glass-input w-full rounded-xl px-3 py-2.5 text-xs"></label><div id="overview-recent-list" class="space-y-2"><p class="text-xs text-slate-500">Data belum dimuat.</p></div></article>' +
        '<article class="overview-panel space-y-3"><div><h3 class="text-sm font-bold text-slate-900">Tren aktivitas</h3><p class="text-xs text-slate-500">Jumlah klien berdasarkan bulan pengiriman asesmen terakhir.</p></div><div id="overview-activity-chart" class="flex h-36 items-end gap-2 border-b border-slate-200 pb-1"><p class="text-xs text-slate-500">Data belum dimuat.</p></div><p class="text-[11px] text-slate-500">Grafik ini menunjukkan aktivitas pengiriman terakhir per klien, bukan jumlah seluruh sesi bulanan.</p></article>' +
      '</section>' +
      '<section id="clients-results-panel" class="overview-panel space-y-3" aria-labelledby="clients-results-heading">' +
        '<div class="flex flex-wrap items-center justify-between gap-2"><div><h3 id="clients-results-heading" class="text-sm font-bold text-slate-900">Daftar klien</h3><p class="text-xs text-slate-500">Data klien yang telah tersimpan pada server.</p></div><span id="clients-results-status" class="text-xs text-slate-500" role="status" aria-live="polite">Menyiapkan daftar klien…</span></div>' +
        '<div id="clients-results-list" class="grid grid-cols-1 md:grid-cols-2 gap-2"></div>' +
        '<div id="client-result-detail" class="hidden space-y-3" aria-live="polite"></div>' +
      '</section>';
    content.querySelector("#dashboard-section-overview").prepend(overviewDashboard);

    let overviewClientsCache=[];
    function normalizeOverviewMetrics(item) {
      item = item && typeof item === "object" ? item : {};
      function explicitCount(key, fallback) {
        if (item[key] !== undefined && item[key] !== null && item[key] !== "") {
          var value = Number(item[key]);
          return Number.isFinite(value) && value >= 0 ? Math.floor(value) : fallback;
        }
        return fallback;
      }
      var sessions = Array.isArray(item.sessions) ? item.sessions.length : 0;
      var completed = Array.isArray(item.completedSessions) ? item.completedSessions.length : 0;
      var sessionCount = explicitCount("sessionCount", sessions);
      var completedSessionCount = explicitCount("completedSessionCount", completed);
      var pendingSessionCount = explicitCount("pendingSessionCount", Math.max(0, sessionCount - completedSessionCount));
      return { sessionCount:sessionCount, completedSessionCount:completedSessionCount, pendingSessionCount:pendingSessionCount };
    }
    function formatOverviewDate(value) {
      if(!value)return "Waktu belum tersedia";
      const date=new Date(value);
      return Number.isNaN(date.getTime())?"Waktu belum tersedia":date.toLocaleString("id-ID",{dateStyle:"medium",timeStyle:"short"});
    }
    function renderOverviewDashboard(clients) {
      overviewClientsCache=Array.isArray(clients)?clients.slice():[];
      const metrics=overviewClientsCache.map(item=>normalizeOverviewMetrics(item));
      const totalSessions=metrics.reduce((sum,item)=>sum+item.sessionCount,0);
      const completedSessions=metrics.reduce((sum,item)=>sum+item.completedSessionCount,0);
      const pendingSessions=metrics.reduce((sum,item)=>sum+item.pendingSessionCount,0);
      const setText=(id,value)=>{const node=document.getElementById(id);if(node)node.textContent=String(value);};
      setText("overview-total-clients",overviewClientsCache.length);
      setText("overview-total-sessions",totalSessions);
      setText("overview-completed-sessions",completedSessions);
      setText("overview-pending-sessions",pendingSessions);
      const updated=document.getElementById("overview-last-updated");
      if(updated)updated.textContent="Data diperbarui "+new Date().toLocaleString("id-ID")+" • Sumber: daftar klien tersimpan";
      const priority=overviewClientsCache.filter(item=>normalizeOverviewMetrics(item).pendingSessionCount>0);
      setText("overview-priority-count",priority.length+" klien");
      const priorityHost=document.getElementById("overview-priority-list");
      if(priorityHost){
        priorityHost.replaceChildren();
        if(!priority.length){const empty=document.createElement("p");empty.className="text-xs text-emerald-700";empty.textContent="Tidak ada sesi draft/belum lengkap pada data yang dimuat.";priorityHost.appendChild(empty);}
        priority.slice(0,5).forEach(item=>{
          const row=document.createElement("button");row.type="button";row.className="overview-client-row";row.dataset.overviewClient=item.clientId;
          const left=document.createElement("span");left.className="min-w-0";
          const name=document.createElement("span");name.className="block truncate text-xs font-bold text-slate-800";name.textContent=item.clientName||"Klien";
          const meta=document.createElement("span");meta.className="mt-1 block text-[11px] text-slate-500";meta.textContent=(item.clientId||"")+" • "+normalizeOverviewMetrics(item).pendingSessionCount+" sesi belum lengkap";
          left.append(name,meta);
          const badge=document.createElement("span");badge.className="shrink-0 rounded-full bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-800";badge.textContent="Tinjau";
          row.append(left,badge);priorityHost.appendChild(row);
        });
      }
      const search=document.getElementById("overview-client-search");
      const query=String(search&&search.value||"").trim().toLowerCase();
      const recentHost=document.getElementById("overview-recent-list");
      if(recentHost){
        recentHost.replaceChildren();
        const filtered=overviewClientsCache.filter(item=>(String(item.clientName||"")+" "+String(item.clientId||"")).toLowerCase().includes(query)).slice(0,6);
        if(!filtered.length){const empty=document.createElement("p");empty.className="text-xs text-slate-500";empty.textContent=query?"Tidak ada klien yang cocok.":"Belum ada aktivitas asesmen.";recentHost.appendChild(empty);}
        filtered.forEach(item=>{
          const row=document.createElement("button");row.type="button";row.className="overview-client-row";row.dataset.overviewClient=item.clientId;
          const left=document.createElement("span");left.className="min-w-0";
          const name=document.createElement("span");name.className="block truncate text-xs font-bold text-slate-800";name.textContent=item.clientName||"Klien";
          const meta=document.createElement("span");meta.className="mt-1 block text-[11px] text-slate-500";meta.textContent=(item.clientId||"")+" • "+(item.sessions||[]).length+" sesi • "+formatOverviewDate(item.latestSubmissionAt);
          left.append(name,meta);
          const status=document.createElement("span");status.className="shrink-0 text-[10px] font-semibold text-slate-500";status.textContent=normalizeOverviewMetrics(item).completedSessionCount+" selesai";
          row.append(left,status);recentHost.appendChild(row);
        });
      }
      const chart=document.getElementById("overview-activity-chart");
      if(chart){
        chart.replaceChildren();
        const now=new Date();
        const months=[];
        for(let offset=5;offset>=0;offset--){const date=new Date(now.getFullYear(),now.getMonth()-offset,1);months.push({year:date.getFullYear(),month:date.getMonth(),label:date.toLocaleDateString("id-ID",{month:"short"}) ,count:0});}
        overviewClientsCache.forEach(item=>{const date=new Date(item.latestSubmissionAt||"");if(Number.isNaN(date.getTime()))return;const month=months.find(m=>m.year===date.getFullYear()&&m.month===date.getMonth());if(month)month.count++;});
        const max=Math.max(1,...months.map(m=>m.count));
        months.forEach(month=>{
          const col=document.createElement("div");col.className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1";
          const value=document.createElement("span");value.className="text-[10px] font-semibold text-slate-600";value.textContent=month.count;
          const bar=document.createElement("div");bar.className="overview-bar rt-activity-bar";bar.style.height=Math.max(4,Math.round(month.count/max*82))+"%";
          const palette=["#8B75D1","#6F56B5","#A78BDF","#8064C8","#B39AE8","#5B3FA0"];
          const shade=palette[months.indexOf(month)%palette.length];
          bar.style.background="linear-gradient(180deg,"+shade+" 0%,#D9CFF1 100%)";
          bar.title=month.label+": "+month.count+" klien";bar.setAttribute("role","img");bar.setAttribute("aria-label",month.label+": "+month.count+" klien");
          const label=document.createElement("span");label.className="text-[10px] text-slate-500";label.textContent=month.label;
          col.append(value,bar,label);chart.appendChild(col);
        });
      }
    }
    overviewDashboard.addEventListener("click",event=>{
      const shortcut=event.target.closest("[data-overview-section]");
      if(shortcut){const target=nav.querySelector('[data-section="'+shortcut.dataset.overviewSection+'"]');if(target)target.click();return;}
      const clientButton=event.target.closest("[data-overview-client]");
      if(clientButton){const client=overviewClientsCache.find(item=>item.clientId===clientButton.dataset.overviewClient);if(client){const tab=nav.querySelector('[data-section="documentation"]');if(tab)tab.click();window.dispatchEvent(new CustomEvent("clinical:open-client",{detail:{clientId:client.clientId}}));} }
    });
    overviewDashboard.querySelector("#overview-client-search")?.addEventListener("input",()=>renderOverviewDashboard(overviewClientsCache));
    overviewDashboard.querySelector("#btn-refresh-overview")?.addEventListener("click",()=>loadSubmittedClients());


    nav.id = "counselor-bottom-nav";
    nav.classList.add("no-print");
    main.replaceChildren(content);
    panel.appendChild(nav);

    // Mount the examiner journal after attachment. Mounting it while detached throws
    // because client-journaling.js resolves its controls through document.getElementById().
    const mountJournalWorkspace = () => {
      const journalPage = document.getElementById("dashboard-section-client-journaling");
      if (!journalPage) return false;
      if (!journalPanel) {
        journalPanel = window.ClientJournaling && typeof window.ClientJournaling.createExaminerPanel === "function"
          ? window.ClientJournaling.createExaminerPanel() : null;
      }
      if (!journalPanel) return false;
      // Always enforce ownership, even when the legacy panel is already connected
      // elsewhere in the document. isConnected alone does not mean it is in this page.
      if (journalPanel.parentElement !== journalPage) journalPage.appendChild(journalPanel);
      if (window.ClientJournaling && typeof window.ClientJournaling.mountExaminer === "function" && journalPanel.dataset.examinerMounted !== "true") {
        try {
          window.ClientJournaling.mountExaminer(journalPanel);
          journalPanel.dataset.examinerMounted = "true";
        } catch (error) {
          console.error("Jurnaling Klien gagal dimuat; menu dashboard lainnya tetap tersedia:", error);
          let journalStatus = journalPanel.querySelector("#j30-status");
          if (!journalStatus) {
            journalStatus = document.createElement("p");
            journalStatus.id = "j30-status";
            journalStatus.setAttribute("role", "status");
            journalStatus.setAttribute("aria-live", "polite");
            journalPanel.prepend(journalStatus);
          }
          journalStatus.textContent = "Ruang kerja Jurnaling Klien gagal diinisialisasi: " + (error && error.message || "kesalahan tidak diketahui") + ". Tekan Muat Ulang Jurnal setelah halaman dimuat ulang.";
          return false;
        }
      }
      return true;
    };
    mountJournalWorkspace();
    nav.querySelector('[data-section="client-journaling"]')?.addEventListener("click", () => {
      if (!mountJournalWorkspace()) return;
      window.dispatchEvent(new Event("counselor:dashboard-ready"));
    });
    const clinicianView=document.getElementById("view-clinician");
    const authBox=document.getElementById("clinician-auth-box");
    let overviewInitialLoadStarted=false;
    const syncNavVisibility=()=>{
      const authenticated=Boolean(typeof state!=="undefined" && state.counselorToken && state.clinicianUnlocked);
      const dashboardVisible=Boolean(clinicianView && !clinicianView.classList.contains("hidden") &&
        panel && !panel.classList.contains("hidden") && authBox && authBox.classList.contains("hidden"));
      document.body.classList.toggle("counselor-dashboard-active",authenticated && dashboardVisible);
      if(authenticated && dashboardVisible && !overviewInitialLoadStarted){overviewInitialLoadStarted=true;loadSubmittedClients();}
    };
    syncNavVisibility();
    const navVisibilityObserver=new MutationObserver(syncNavVisibility);
    if(panel)navVisibilityObserver.observe(panel,{attributes:true,attributeFilter:["class"]});
    if(authBox)navVisibilityObserver.observe(authBox,{attributes:true,attributeFilter:["class"]});
    if(clinicianView)navVisibilityObserver.observe(clinicianView,{attributes:true,attributeFilter:["class"]});
    window.refreshCounselorNavVisibility=syncNavVisibility;
    window.addEventListener("counselor:dashboard-ready",syncNavVisibility);
    panel.dataset.sectioned="true";

    async function loadSubmittedClients() {
      const status=document.getElementById("clients-results-status");
      const host=document.getElementById("clients-results-list");
      const overviewStatus=document.getElementById("overview-last-updated");
      const refreshButton=document.getElementById("btn-refresh-overview");
      const showOverviewError=message=>{
        if(overviewStatus)overviewStatus.textContent="Data dashboard gagal dimuat: "+message;
        ["overview-priority-list","overview-recent-list","overview-activity-chart"].forEach(id=>{
          const node=document.getElementById(id);
          if(node){node.replaceChildren();const p=document.createElement("p");p.className="text-xs text-slate-600";p.textContent=message;node.appendChild(p);}
        });
      };
      if(!status||!host){showOverviewError("Komponen daftar klien tidak tersedia. Muat ulang halaman.");return;}
      if(refreshButton?.disabled)return;
      if(!state.counselorToken){const message="Sesi login konselor tidak tersedia. Silakan login kembali.";status.textContent=message;showOverviewError(message);return;}
      if(refreshButton){refreshButton.disabled=true;refreshButton.setAttribute("aria-busy","true");refreshButton.textContent="Memuat…";}
      status.textContent="Memuat daftar klien…";
      if(overviewStatus)overviewStatus.textContent="Memuat data dashboard…";
      const controller=new AbortController();
      const timeoutId=window.setTimeout(()=>controller.abort(),15000);
      try {
        const response=await fetch("/api/clients",{headers:{Authorization:"Bearer "+state.counselorToken,Accept:"application/json"},cache:"no-store",signal:controller.signal});
        const data=await response.json();
        if(!response.ok||!data.ok)throw new Error(data.message||"Gagal memuat daftar klien.");
        host.replaceChildren();
        if(!Array.isArray(data.clients)||!data.clients.length){status.textContent="Belum ada klien yang mengirim jawaban kuesioner.";renderOverviewDashboard([]);return;}
        status.textContent=data.clients.length+" klien telah mengirim jawaban.";
        renderOverviewDashboard(data.clients);
        data.clients.forEach(client=>{
          const row=document.createElement("div");row.className="rt-client-result-row";
          const button=document.createElement("button");button.type="button";button.className="rt-client-result-open";
          const name=document.createElement("span");name.className="rt-client-result-name";name.textContent=client.clientName||"Klien";
          const meta=document.createElement("span");meta.className="rt-client-result-meta";
          const resultSessions=(client.sessions||[]).filter(x=>["sesi1","sesi2","sesi3"].includes(x));
          meta.textContent=(client.clientId||"")+" • "+(resultSessions.length?resultSessions.map(x=>x.toUpperCase()).join(", "):"Belum ada kuesioner Sesi 1–3")+" • "+(client.journalEntries?"Jurnal "+client.journalEntries+"/30 • ":"")+"Terakhir: "+String(resultSessions.includes(client.latestSession)?client.latestSession:(resultSessions[resultSessions.length-1]||"—")).toUpperCase();
          button.append(name,meta);button.addEventListener("click",()=>showClientResult(client));
          const remove=document.createElement("button");remove.type="button";remove.className="rt-client-result-delete";remove.textContent="Hapus";remove.setAttribute("aria-label","Hapus klien "+(client.clientName||client.clientId));
          remove.addEventListener("click",async(event)=>{
            event.preventDefault();event.stopPropagation();
            if(!window.confirm("Hapus permanen seluruh data klien "+client.clientId+", termasuk jawaban, hasil asesmen, dan rekam klinis? Tindakan ini tidak dapat dibatalkan."))return;
            remove.disabled=true;remove.textContent="Menghapus…";
            try{
              const deletion=await fetch("/api/client?clientId="+encodeURIComponent(client.clientId),{method:"DELETE",headers:{Authorization:"Bearer "+state.counselorToken,Accept:"application/json"}});
              const result=await deletion.json().catch(()=>({}));
              if(!deletion.ok||!result.ok)throw new Error(result.message||"Penghapusan klien gagal.");
              const detail=document.getElementById("client-result-detail");if(detail)detail.replaceChildren();
              if(state.clientId===client.clientId){state.clientId="";state.serverRecord=null;state.meta.clientName="";state.meta.normalizedClientName="";}
              window.dispatchEvent(new CustomEvent("clinical:client-deleted",{detail:{clientId:client.clientId}}));
              await loadSubmittedClients();
              const status=document.getElementById("clients-results-status");if(status)status.textContent="Klien berhasil dihapus.";
            }catch(error){remove.disabled=false;remove.textContent="Hapus";status.textContent=error.message||"Penghapusan gagal; data tetap tersimpan.";}
          });
          row.append(button,remove);host.appendChild(row);
        });
      } catch(error){
        const message=error&&error.name==="AbortError"
          ?"Server tidak merespons dalam 15 detik. Periksa koneksi lalu pilih Perbarui data."
          :(error&&error.message)||"Gagal memuat daftar klien.";
        status.textContent=message;
        showOverviewError(message);
      } finally {
        window.clearTimeout(timeoutId);
        if(refreshButton){refreshButton.disabled=false;refreshButton.removeAttribute("aria-busy");refreshButton.textContent="↻ Perbarui data";}
      }
    }

    async function showClientResult(client) {
      const detail=document.getElementById("client-result-detail");
      if(!detail){console.error("Panel detail hasil klien tidak tersedia.");return;}
      detail.classList.remove("hidden");detail.replaceChildren();
      const heading=document.createElement("h4");heading.className="font-bold text-sm text-slate-900";
      heading.textContent="Hasil asesmen — "+(client.clientName||"Klien");detail.appendChild(heading);
      const clientIdLine=document.createElement("p");clientIdLine.className="text-xs font-semibold text-slate-600";clientIdLine.textContent="ID Klien: "+String(client.clientId||"—");detail.appendChild(clientIdLine);
      try {
        const response=await fetch("/api/client-session?clientId="+encodeURIComponent(client.clientId),{headers:{Authorization:"Bearer "+state.counselorToken}});
        const payload=await response.json();
        if(!response.ok||!payload.ok)throw new Error(payload.message||"Hasil tidak dapat dimuat.");
        const record=payload.record||{};
        const resultSessionKeys=["sesi1","sesi2","sesi3"].filter(key=>record.submissions&&record.submissions[key]&&record.submissions[key].answers);
        const summaryPayload = await fetch("/api/client-psychological-summary?clientId="+encodeURIComponent(client.clientId), {
          headers:{Authorization:"Bearer "+state.counselorToken,Accept:"application/json"}, cache:"no-store"
        }).then(async response => {
          const data=await response.json().catch(()=>({}));
          return response.ok&&data.ok ? (data.client_summary||{}) : {};
        }).catch(()=>({}));
        const summaryForm=summaryPayload.clinical_formulation_client_view||{};
        const summaryProgress=summaryPayload.progress_tracking||{};
        const summaryPlan=summaryPayload.action_plan||{};
        const reportSnapshots={};
        await Promise.all(resultSessionKeys.map(async sessionKey=>{
          try {
            const response=await fetch("/api/report?clientId="+encodeURIComponent(client.clientId)+"&sessionKey="+encodeURIComponent(sessionKey), {
              headers:{Authorization:"Bearer "+state.counselorToken,Accept:"application/json"}, cache:"no-store"
            });
            const payload=await response.json().catch(()=>({}));
            if(response.ok&&payload.ok) reportSnapshots[sessionKey]=payload.record||{};
          } catch(error) { console.warn("Revisi hasil asesmen tidak dapat dimuat untuk "+sessionKey,error); }
        }));
        const availableByDate=resultSessionKeys.slice().sort((a,b)=>String(record.submissions[a].savedAt||"").localeCompare(String(record.submissions[b].savedAt||"")));
        const activeSession=availableByDate[availableByDate.length-1]||"sesi1";
        state.clientId=client.clientId; state.serverRecord=record; state.timingByInstrument=record.timingByInstrument&&typeof record.timingByInstrument==="object"?record.timingByInstrument:{}; state.meta.clientName=client.clientName||""; state.meta.normalizedClientName=String(client.clientName||"").trim().toLowerCase().replace(/\s+/g," ");
        if(window.LgbtqAffirmativeModule)state.lgbtqAffirmative=window.LgbtqAffirmativeModule.applyLgbtqDataToUI(record.lgbtqAffirmative||window.LgbtqAffirmativeModule.DEFAULT_LGBTQ_DATA);
        state.lgbtqHivAwareness = record.lgbtqHivAwareness || (window.LgbtqHivAwarenessHub ? window.LgbtqHivAwarenessHub.getDefaultHubState() : null);
        if (window.refreshLgbtqHivAwarenessHub) window.refreshLgbtqHivAwarenessHub(state.lgbtqHivAwareness);
        state.meta.activeSessionKey=activeSession;
        if(typeof SESSION_CONFIG!=="undefined"&&SESSION_CONFIG[activeSession])state.selectedIds=SESSION_CONFIG[activeSession].instruments.slice();
        state.answers=(record.submissions&&record.submissions[activeSession]&&record.submissions[activeSession].answers)||{};
        if(window.ClinicalApaExtension) window.ClinicalApaExtension.applyReviewToUI(record.clinicalReview||{});

        state.bullyingContextAnswers=(record.submissions&&record.submissions[activeSession]&&record.submissions[activeSession].bullyingContextAnswers)||[];
        if(typeof renderClinicianReport==="function")renderClinicianReport();
        const longitudinalScores={};
        if (!resultSessionKeys.length) {
          const empty = document.createElement("section");
          empty.className = "rounded-xl border border-amber-200 bg-amber-50/70 p-3";
          empty.textContent = "Belum ada hasil Alat Test Psikologi dari Kuesioner Sesi 1, 2, atau 3 yang tersimpan untuk klien ini. Data jurnaling atau klaster penelitian ditampilkan pada menu terpisah.";
          detail.appendChild(empty);
        }
        resultSessionKeys.forEach(sessionKey=>{
          const submission=record.submissions&&record.submissions[sessionKey];if(!submission)return;
          const section=document.createElement("section");section.className="rounded-xl border border-slate-200 bg-white p-3 space-y-2";
          const title=document.createElement("h5");title.className="font-semibold text-xs";
          title.textContent=sessionKey.toUpperCase()+" • "+(submission.savedAt?new Date(submission.savedAt).toLocaleString("id-ID"):"");section.appendChild(title);
          const identityBox=document.createElement("div");identityBox.className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-1";
          const identityTitle=document.createElement("p");identityTitle.className="text-xs font-bold text-slate-800";identityTitle.textContent="1. Identitas Klien";identityBox.appendChild(identityTitle);
          const identityName=document.createElement("p");identityName.className="text-xs text-slate-700";identityName.textContent="Nama: "+(client.clientName||record.clientName||"Belum tercatat");identityBox.appendChild(identityName);
          const identityId=document.createElement("p");identityId.className="text-xs text-slate-700";identityId.textContent="ID Klien: "+String(client.clientId||"—");identityBox.appendChild(identityId);
          const identitySession=document.createElement("p");identitySession.className="text-xs text-slate-700";identitySession.textContent="Sesi: "+sessionKey.toUpperCase()+" • "+(submission.savedAt?new Date(submission.savedAt).toLocaleString("id-ID"):"waktu tidak tersedia");identityBox.appendChild(identitySession);
          section.appendChild(identityBox);
          const instrumentBox=document.createElement("div");instrumentBox.className="rounded-xl border border-slate-200 bg-white p-3 space-y-2";
          const instrumentTitle=document.createElement("p");instrumentTitle.className="text-xs font-bold text-slate-800";instrumentTitle.textContent="Instrumen yang tercatat";instrumentBox.appendChild(instrumentTitle);
          const instrumentIds=(typeof SESSION_CONFIG!=="undefined"&&SESSION_CONFIG[sessionKey])?SESSION_CONFIG[sessionKey].instruments:Object.keys(submission.answers||{});
          instrumentIds.forEach(id=>{const row=document.createElement("p");row.className="text-xs text-slate-700";const inst=typeof INSTRUMENTS!=="undefined"?INSTRUMENTS[id]:null;row.textContent=(inst?(inst.title||id):id)+" — "+(Array.isArray((submission.answers||{})[id])?"Jawaban tersimpan":"Belum ada jawaban");instrumentBox.appendChild(row);});
          section.appendChild(instrumentBox);
          const scores={};
          const ids=(typeof SESSION_CONFIG!=="undefined"&&SESSION_CONFIG[sessionKey])?SESSION_CONFIG[sessionKey].instruments:[];
          ids.forEach(id=>{
            const inst=typeof INSTRUMENTS!=="undefined"?INSTRUMENTS[id]:null, values=(submission.answers||{})[id];
            if(!inst||typeof inst.score!=="function"||!Array.isArray(values))return;
            const complete=inst.type==="dual-parent"
              ? values.length===inst.items.length&&values.every(v=>v&&typeof v.ibu==="number"&&typeof v.ayah==="number")
              : values.length===inst.items.length&&values.every(v=>typeof v==="number"&&Number.isFinite(v));
            if(!complete)return;
            try { if(inst.type==="bullying")scores[id]=inst.score(values,submission.bullyingContextAnswers||[]); else scores[id]=inst.score(values); }
            catch(error){console.warn("Skoring gagal untuk",id,error);}
          });
          longitudinalScores[sessionKey]=scores;
          const scoreBox=document.createElement("div");scoreBox.className="rounded-lg border border-teal-100 bg-teal-50/60 p-3 space-y-2";
          const scoreTitle=document.createElement("p");scoreTitle.className="text-xs font-bold text-teal-900";scoreTitle.textContent="1. Ringkasan Hasil Skor & Hasil Instrumen";scoreBox.appendChild(scoreTitle);
          if(Object.keys(scores).length){
            Object.entries(scores).forEach(([id,score])=>{const line=document.createElement("p");line.className="text-xs text-slate-700";line.textContent=id+": "+(score.display||"Skor tersedia")+" — "+(score.level||"Deskriptif");scoreBox.appendChild(line);});
          } else {
            const empty=document.createElement("p");empty.className="text-xs text-amber-800";empty.textContent="Belum ada instrumen dengan jawaban lengkap yang dapat dihitung. Periksa kelengkapan data pada sesi ini.";scoreBox.appendChild(empty);
          }
          const sessionInstrumentCodes=ids.map(id=>String(id).toUpperCase());
          const summaryHighlights=(Array.isArray(summaryForm.assessment_highlights)?summaryForm.assessment_highlights:[]).filter(item=>{
            const code=String(item&&item.instrument_code||"").toUpperCase();
            return !code || sessionInstrumentCodes.includes(code) || sessionKey===activeSession;
          });
          if(summaryHighlights.length){
            const sourceTitle=document.createElement("p");sourceTitle.className="pt-2 border-t border-teal-100 text-xs font-bold text-teal-900";sourceTitle.textContent="Makna hasil dari Menu Ringkasan";scoreBox.appendChild(sourceTitle);
            summaryHighlights.forEach(item=>{
              const line=document.createElement("p");line.className="text-xs leading-relaxed text-slate-700";
              line.textContent=[item.client_friendly_title,item.functional_meaning].filter(Boolean).join(": ");scoreBox.appendChild(line);
            });
          }
          section.appendChild(scoreBox);

          const reportRecord=reportSnapshots[sessionKey]||{};
          const workspaceUpdates=reportRecord.professionalWorkspaceUpdates||{};
          const syncDetails=document.createElement("details");
          syncDetails.className="rounded-xl border border-slate-200 bg-white p-3 text-xs";
          const syncSummary=document.createElement("summary");
          syncSummary.className="cursor-pointer font-semibold text-slate-800";
          syncSummary.textContent="Sinkronisasi otomatis: Lembar Kerja Ringkasan & Rekam Klien";
          syncDetails.appendChild(syncSummary);
          const syncBody=document.createElement("div");syncBody.className="mt-3 space-y-3";
          for(const [label,source] of [["Lembar Kerja Ringkasan",workspaceUpdates.clientSummary],["Rekam Klien",workspaceUpdates.adultClinicalRecord]]){
            const block=document.createElement("section");
            const heading=document.createElement("p");heading.className="font-semibold text-slate-700";heading.textContent=label;block.appendChild(heading);
            const pre=document.createElement("pre");pre.className="mt-1 max-h-56 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-2 text-[11px] text-slate-700";
            pre.textContent=source?JSON.stringify(source,null,2):"Belum ada pembaruan tersimpan untuk sesi ini.";
            block.appendChild(pre);syncBody.appendChild(block);
          }
          syncDetails.appendChild(syncBody);section.appendChild(syncDetails);
          const reportSections=reportRecord.sections||reportRecord.draft&&reportRecord.draft.sections||{};
          const hasReportSections=["scoringResult","recommendationDirection","normAndCutoffInterpretation","protocolValidityEvaluation","crossValidationTriangulation","caseConceptualization","clinicalIssuesAndFollowUp"].every(key=>typeof reportSections[key]==="string");
          const summaryPractice=(Array.isArray(summaryPlan.home_practice)?summaryPlan.home_practice:[]).map(item=>typeof item==="string"?item:[item&&item.task,item&&item.safety_note].filter(Boolean).join(" — ")).filter(Boolean);
          const recommendationBox=document.createElement("div");recommendationBox.className="rounded-xl border border-violet-100 bg-violet-50/50 p-3 space-y-2";
          const recommendationTitle=document.createElement("p");recommendationTitle.className="text-xs font-bold text-violet-900";recommendationTitle.textContent="2. Rekomendasi Arah Intervensi Klinis";recommendationBox.appendChild(recommendationTitle);
          const summaryPlanLines=[summaryPlan.next_session_focus?"Fokus sesi berikutnya: "+summaryPlan.next_session_focus:"",summaryPractice.length?"Latihan mandiri: "+summaryPractice.join("; "):"",summaryPlan.referral_or_collaboration?"Rujukan/kolaborasi: "+summaryPlan.referral_or_collaboration:""].filter(Boolean);
          const summaryPlanText=document.createElement("p");summaryPlanText.className="text-xs leading-relaxed text-slate-700";summaryPlanText.textContent=summaryPlanLines.length?"Dari Menu Ringkasan — "+summaryPlanLines.join(" • "):"Belum ada rencana tindak lanjut yang diisi pada Menu Ringkasan.";recommendationBox.appendChild(summaryPlanText);
          if(typeof generateInterventions==="function"){
            const generated=generateInterventions(scores);
            (generated.recs||[]).forEach(rec=>{const line=document.createElement("p");line.className="text-xs leading-relaxed text-slate-700";line.textContent=[rec.phase,rec.focus,(rec.actions||[]).join("; ")].filter(Boolean).join(" — ");recommendationBox.appendChild(line);});
          }
          const recommendationEditor=document.createElement("textarea");recommendationEditor.className="w-full min-h-24 rounded-lg border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-700";recommendationEditor.maxLength=12000;recommendationEditor.setAttribute("aria-label","Edit rekomendasi arah intervensi klinis");
          const savedRecommendation=String(reportSections.recommendationDirection||"");
          recommendationEditor.value=savedRecommendation&& !/^Belum tersedia dari aturan skoring deterministik/i.test(savedRecommendation)
            ? savedRecommendation : summaryPlanLines.join("\n") || savedRecommendation;
          recommendationEditor.placeholder="Tambahkan atau sesuaikan arah intervensi berdasarkan hasil asesmen dan pertimbangan klinis.";
          recommendationBox.appendChild(recommendationEditor);section.appendChild(recommendationBox);

          const interim=document.createElement("div");interim.className="rounded-xl border border-blue-100 bg-blue-50/50 p-3 space-y-2";
          const interimTitle=document.createElement("p");interimTitle.className="text-xs font-bold text-blue-900";interimTitle.textContent="3. Hasil Akhir Sementara dan Observasi Lanjutan";interim.appendChild(interimTitle);
          const interimSummary=[summaryForm.diagnostic_or_working_statement,summaryProgress.improvements&&summaryProgress.improvements.length?"Kemajuan yang teramati: "+summaryProgress.improvements.join("; "):"",summaryProgress.focus_areas&&summaryProgress.focus_areas.length?"Area yang masih perlu diperhatikan: "+summaryProgress.focus_areas.join("; "):"",summaryProgress.session_engagement_note].filter(Boolean).join("\n");
          const interimSource=document.createElement("p");interimSource.className="text-xs leading-relaxed text-slate-700 whitespace-pre-line";interimSource.textContent=interimSummary||"Belum ada kesimpulan sementara atau catatan perkembangan dari Menu Ringkasan.";interim.appendChild(interimSource);
          const observationLabel=document.createElement("label");observationLabel.className="block text-xs font-semibold text-slate-800";observationLabel.textContent="Observasi lanjutan / catatan pemeriksa";
          const observationEditor=document.createElement("textarea");observationEditor.className="mt-1 w-full min-h-32 rounded-lg border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-700";observationEditor.maxLength=12000;observationEditor.setAttribute("aria-label","Edit hasil akhir sementara dan observasi lanjutan");observationEditor.placeholder="Tambahkan hasil observasi langsung, wawancara, perubahan fungsi, faktor kontekstual, respons intervensi, atau informasi lanjutan yang sudah diverifikasi.";
          observationEditor.value=String(reportSections.clinicalIssuesAndFollowUp||"");
          observationLabel.appendChild(observationEditor);interim.appendChild(observationLabel);
          const saveRow=document.createElement("div");saveRow.className="flex flex-wrap items-center gap-2";
          const saveButton=document.createElement("button");saveButton.type="button";saveButton.className="rounded-lg bg-[#142B4A] px-4 py-2 text-xs font-bold text-white disabled:opacity-50";saveButton.textContent="Simpan Rekomendasi & Observasi";
          const saveStatus=document.createElement("p");saveStatus.className="text-xs text-slate-600";saveStatus.setAttribute("role","status");saveStatus.textContent=hasReportSections?"Perubahan tersimpan dengan revisi laporan per sesi.":"Sumber laporan belum siap. Lengkapi dan simpan sesi asesmen terlebih dahulu.";
          saveButton.disabled=!hasReportSections||reportRecord.status==="final"||!window.ClinicalReportStatusManager;
          saveButton.addEventListener("click",async()=>{
            if(!window.ClinicalReportStatusManager||!hasReportSections)return;
            saveButton.disabled=true;saveStatus.textContent="Menyimpan perubahan…";
            const nextSections=Object.assign({},reportSections,{
              recommendationDirection:recommendationEditor.value,
              clinicalIssuesAndFollowUp:observationEditor.value
            });
            try{
              const saved=await window.ClinicalReportStatusManager.saveSections(client.clientId,sessionKey,state.counselorToken,nextSections,Number(reportRecord.editRevision)||0);
              reportSnapshots[sessionKey]=Object.assign({},reportRecord,{sections:saved.sections||nextSections,editRevision:Number(saved.editRevision)||0});
              saveStatus.textContent="Rekomendasi dan observasi tersimpan. Revisi "+String(saved.editRevision||0)+".";
            }catch(error){saveStatus.textContent=error.message||"Gagal menyimpan. Muat ulang hasil sesi untuk menghindari perubahan tertimpa.";}
            finally{saveButton.disabled=reportRecord.status==="final";}
          });
          saveRow.append(saveButton,saveStatus);interim.appendChild(saveRow);section.appendChild(interim);
          detail.appendChild(section);
        });

        const governance=window.ClinicalGovernanceSuite;
        if(governance) {
          const ordered=(client.sessions||[]).slice().sort((a,b)=>String(record.submissions[a]?.savedAt||"").localeCompare(String(record.submissions[b]?.savedAt||"")));
          const baseline=ordered.length?longitudinalScores[ordered[0]]||{}:{}, latest=ordered.length?longitudinalScores[ordered[ordered.length-1]]||{}:{};
          const trend=document.getElementById("longitudinal-trend-box");
          if(trend) trend.innerHTML=governance.renderLongitudinalHtml(governance.compareLongitudinalScores(baseline,latest));
          const latestSubmission=record.submissions&&record.submissions[activeSession]||{};
          const validity=window.ResponseValidityModule?window.ResponseValidityModule.assessValidity({answersByInstrument:latestSubmission.answers||{},timingByInstrument:record.timingByInstrument||{},instrumentsMap:typeof INSTRUMENTS!=="undefined"?INSTRUMENTS:{},scores:longitudinalScores[activeSession]||{}}):null;
          const soap=governance.generateSoapDraft({scores:longitudinalScores[activeSession]||{},validity:validity,clinicalReview:record.clinicalReview||{},existingSoap:record.soapNote||{}});
          ["subjective","objective","assessment","plan"].forEach(field=>{const input=document.getElementById("soap-"+field);if(input)input.value=soap[field]||"";});
          // Give the late-loaded clinical orchestrator one authenticated, scoped context.
          window.dispatchEvent(new CustomEvent("clinical:client-selected", { detail: {
            clientId: client.clientId, token: state.counselorToken, sessionKey: activeSession,
            clientName: client.clientName || "", ageGender: state.meta.ageGender || "",
            examiner: state.meta.examiner || "Konselor", anonymizedAt: record.anonymizedAt || "", updatedAt: record.clinicalPacketUpdatedAt || (record.soapNote && record.soapNote.updatedAt) || "",
            clinicalReview: record.clinicalReview || {}, soapNote: record.soapNote || {},
            scores: longitudinalScores[activeSession] || {}, validity: validity || {}
          }}));
          const consentSummary=document.getElementById("consent-log-summary");
          if(consentSummary) {
            const consent=record.consentLog;
            consentSummary.textContent=consent&&consent.accepted
              ? "Informed consent: diterima • Versi "+String(consent.version||"-")+" • "+(consent.acceptedAt?new Date(consent.acceptedAt).toLocaleString("id-ID"):"waktu tidak tersedia")
              : "Log informed consent belum tersedia pada rekaman sesi ini.";
          }
          const status=document.getElementById("governance-action-status");
          const action=async(actionName,extra={})=>{const response=await fetch("/api/client-retention",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+state.counselorToken},body:JSON.stringify(Object.assign({clientId:client.clientId,action:actionName},extra))});const result=await response.json();if(!response.ok||!result.ok)throw new Error(result.message||"Aksi tata kelola gagal.");return result;};
          const ttlButton=document.getElementById("btn-save-link-ttl");
          if(ttlButton)ttlButton.onclick=async()=>{const days=Number(document.getElementById("client-link-ttl-days")?.value||7);if(!Number.isInteger(days)||days<1||days>30){if(status)status.textContent="Masukkan TTL antara 1–30 hari.";return;}try{const result=await action("set_ttl",{daysValid:days});if(status)status.textContent="Masa berlaku tautan diperbarui hingga "+new Date(result.record.linkExpiresAt).toLocaleString("id-ID")+". Tautan yang sama tetap digunakan."; }catch(e){if(status)status.textContent=e.message;}};
          const save=document.getElementById("btn-save-soap");
          if(save)save.onclick=async()=>{try{const soapNote={};["subjective","objective","assessment","plan"].forEach(f=>soapNote[f]=document.getElementById("soap-"+f)?.value||"");await action("save_soap",{soapNote});if(status)status.textContent="SOAP tersimpan dan dicatat dalam audit."; }catch(e){if(status)status.textContent=e.message;}};
          const print=document.getElementById("btn-print-spkj-referral");
          if(print)print.onclick=()=>{const html=governance.buildSpkjReferralLetterHtml({meta:{clientId:client.clientId,clientName:client.clientName,ageGender:state.meta.ageGender},scores:longitudinalScores[activeSession]||{},clinicalReview:record.clinicalReview||{},validity:validity});const win=window.open("","_blank");if(!win){if(status)status.textContent="Izinkan pop-up untuk mencetak surat.";return;}win.document.open();win.document.write("<!doctype html><html><head><title>Rujukan Sp.KJ</title><style>@page{size:A4;margin:12mm}body{margin:0}</style></head><body>"+html+"<script>window.onload=function(){window.print();};<\\/script></body></html>");win.document.close();};
          const anon=document.getElementById("btn-anonymize-client");
          if(anon)anon.onclick=async()=>{if(!window.confirm("Anonimkan nama pada metadata klien dan metadata sesi? Teks bebas pada catatan tidak otomatis disamarkan."))return;try{await action("anonymize");if(status)status.textContent="Nama terstruktur dianonimkan. Periksa teks bebas/dokumen terkait secara manual.";await loadSubmittedClients();}catch(e){if(status)status.textContent=e.message;}};
          const remove=document.getElementById("btn-retention-delete");
          if(remove)remove.onclick=async()=>{if(!window.confirm("Hapus permanen data klien, sesi, dokumentasi, dan draf terkait dari KV? Tindakan ini tidak dapat dibatalkan."))return;try{await action("delete");window.dispatchEvent(new CustomEvent("clinical:client-deleted",{detail:{clientId:client.clientId}}));detail.replaceChildren();await loadSubmittedClients();}catch(e){if(status)status.textContent=e.message;}};
        }
        const targetSession=activeSession;
        const completed=Array.isArray(client.completedSessions)&&client.completedSessions.includes(targetSession);
        const next=document.createElement("button");next.type="button";
        next.className="w-full rounded-xl bg-[#142B4A] px-4 py-3 text-sm font-semibold text-white disabled:opacity-50";
        next.textContent=completed?"Lanjut ke Rekam Klinis "+targetSession.toUpperCase():"Sesi belum selesai";
        next.disabled=!completed;
        next.addEventListener("click",()=>{
          state.clientId=client.clientId;state.serverRecord=record;
          state.meta.clientName=client.clientName||"";state.meta.activeSessionKey=targetSession;
          state.answers=(record.submissions&&record.submissions[targetSession]&&record.submissions[targetSession].answers)||{};
          state.bullyingContextAnswers=(record.submissions&&record.submissions[targetSession]&&record.submissions[targetSession].bullyingContextAnswers)||[];
          if(typeof SESSION_CONFIG!=="undefined"&&SESSION_CONFIG[targetSession])state.selectedIds=SESSION_CONFIG[targetSession].instruments.slice();
          if(typeof renderClinicianReport==="function")renderClinicianReport();
          const recordPanel=document.getElementById("adult-record-panel");
          if(recordPanel)recordPanel.classList.remove("hidden");
          const recordTitle=recordPanel&&recordPanel.querySelector("h3");
          if(recordTitle)recordTitle.textContent="Rekam Klinis — "+targetSession.toUpperCase()+" • "+(client.clientName||"Klien");
          const recordTab=nav.querySelector('[data-section="adult-record"]');
          if(recordTab)recordTab.click();
        });
        detail.appendChild(next);

        const deleteButton=document.createElement("button");
        deleteButton.type="button";
        deleteButton.className="w-full rounded-xl border border-red-300 bg-white px-4 py-3 text-sm font-semibold text-red-700 hover:bg-red-50";
        deleteButton.textContent="Hapus Klien";
        deleteButton.addEventListener("click",async()=>{
          const confirmed=window.confirm("Hapus permanen klien "+(client.clientName||client.clientId)+"? Seluruh jawaban asesmen, rekam klinis, hasil analisis, dokumentasi, dan riwayat terkait klien ini akan dihapus. Tindakan ini tidak dapat dibatalkan.");
          if(!confirmed)return;
          deleteButton.disabled=true;deleteButton.textContent="Menghapus data klien…";
          try{
            const deleted=await fetch("/api/client?clientId="+encodeURIComponent(client.clientId),{method:"DELETE",headers:{Authorization:"Bearer "+state.counselorToken}});
            const result=await deleted.json();
            if(!deleted.ok||!result.ok)throw new Error(result.message||"Klien gagal dihapus.");
            window.dispatchEvent(new CustomEvent("clinical:client-deleted",{detail:{clientId:client.clientId}}));
            if(state.clientId===client.clientId){
              state.clientId="";state.serverRecord=null;state.answers={};state.bullyingContextAnswers=[];state.timingByInstrument={};
              state.meta.clientName="";state.meta.normalizedClientName="";state.meta.activeSessionKey="sesi1";
              if(typeof renderClinicianReport==="function")renderClinicianReport();
            }
            detail.replaceChildren();
            const listStatus=document.getElementById("clients-results-status");
            if(listStatus)listStatus.textContent="Data klien berhasil dihapus.";
            await loadSubmittedClients();
          }catch(error){
            deleteButton.disabled=false;deleteButton.textContent="Hapus Klien";
            window.alert(error.message||"Gagal menghapus data klien.");
          }
        });
        detail.appendChild(deleteButton);
      } catch(error) {
        const err=document.createElement("p");err.className="text-xs text-red-600";err.textContent=error.message||"Hasil tidak dapat dimuat.";detail.appendChild(err);
      }
    }

    const activateDashboardSection = selected => {
      const tabs=Array.from(nav.querySelectorAll("[data-section]"));
      const pages=Array.from(content.querySelectorAll(".dashboard-section-panel"));
      const activeTab=tabs.find(tab=>tab.dataset.section===selected);
      const activePage=pages.find(page=>page.id==="dashboard-section-"+selected);
      // Validate both halves before mutating either one; a partial DOM must not
      // leave the user with every workspace hidden and no active destination.
      if(!activeTab||!activePage){
        console.error("Navigasi dashboard tidak dapat membuka workspace:",selected);
        return false;
      }
      tabs.forEach(tab=>{
        const active=tab===activeTab;
        tab.setAttribute("aria-selected",active?"true":"false");
        if(active) tab.setAttribute("aria-current","page"); else tab.removeAttribute("aria-current");
        tab.tabIndex=active?0:-1;
      });
      pages.forEach(page=>{
        const active=page===activePage;
        page.hidden=!active;
        page.setAttribute("aria-hidden",active?"false":"true");
        page.classList.toggle("is-active",active);
      });
      return true;
    };

    let restoringDashboardHistory=false;
    nav.addEventListener("click",event=>{
      const button=event.target.closest("[data-section]");if(!button||!nav.contains(button))return;
      const selected=button.dataset.section;
      const selectedSection=sections.find(item=>item.id===selected);
      if(selectedSection && selectedSection.externalHref){
        window.location.assign(selectedSection.externalHref);
        return;
      }
      const currentTab=nav.querySelector('[data-section][aria-selected="true"]');
      if(!activateDashboardSection(selected))return;
      if(!restoringDashboardHistory&&currentTab!==button){
        try{history.pushState({asesmenAppShell:true,dashboardSection:selected},"",window.location.href);}catch(_){}
      }
      const sectionMeta=sections.find(item=>item.id===selected);
      if(sectionMeta && navPopup) {
        navPopup.textContent=sectionMeta.displayLabel||sectionMeta.label;
        navPopup.hidden=false;
        const navRect=nav.getBoundingClientRect();
        const buttonRect=button.getBoundingClientRect();
        navPopup.style.left=(buttonRect.left+buttonRect.width/2)+"px";
        navPopup.style.transform="translateX(-50%)";
        navPopup.style.bottom=(window.innerHeight-navRect.top+10)+"px";
        window.clearTimeout(navPopupTimer);
        navPopupTimer=window.setTimeout(()=>{navPopup.hidden=true;},1500);
      }
      nav.querySelectorAll("[data-section]").forEach(tab=>tab.classList.remove("is-pop"));
      // Replay the pop animation on every activation, including the current tab.
      void button.offsetWidth;
      button.classList.add("is-pop");
      button.addEventListener("animationend",function clearPop(event){
        if(event.animationName!=="dashboardNavPop")return;
        button.classList.remove("is-pop");
        button.removeEventListener("animationend",clearPop);
      });
      if(selected==="documentation") {
        const notice=document.getElementById("integrated-results-mount-status");
        try {
          if(typeof window.mountIntegratedClientResults==="function") {
            const mounted=window.mountIntegratedClientResults();
            if(mounted===false && notice) notice.textContent="Modul Hasil Asesmen belum menemukan area tampilan yang sesuai.";
            else if(notice) notice.remove();
          } else if(notice) {
            notice.textContent="Modul Hasil Asesmen belum berhasil dimuat. Tutup dan buka kembali dashboard setelah koneksi pulih.";
          }
          if(typeof window.refreshIntegratedClientResults==="function") window.refreshIntegratedClientResults();
        } catch(error) {
          if(notice) notice.textContent="Hasil Asesmen gagal dibuka: "+String(error&&error.message||"kesalahan tidak diketahui");
          console.error("Hasil Asesmen gagal dipasang:",error);
        }
      }
      if(selected==="overview")loadSubmittedClients();
      if(selected==="adult-record") {
        adultRecord.classList.remove("hidden");
        adultRecord.scrollIntoView({block:"nearest",behavior:"smooth"});
        const recordStatus=document.getElementById("record-status");
        if(typeof window.openAdultClinicalRecord==="function") {
          window.requestAnimationFrame(()=>window.openAdultClinicalRecord());
        } else if(recordStatus) {
          recordStatus.textContent="Modul rekam klinis belum siap. Muat ulang halaman dan coba kembali.";
        }
      }
    });
    nav.dataset.dashboardNavigationBound = "true";
    nav.addEventListener("keydown",event=>{
      if(!["ArrowRight","ArrowLeft","ArrowDown","ArrowUp","Home","End"].includes(event.key))return;
      const current=event.target.closest("[data-section]");
      if(!current||!nav.contains(current))return;
      const tabs=Array.from(nav.querySelectorAll("[data-section]:not(:disabled)"));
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
    nav.dataset.dashboardKeyboardBound = "true";
    window.addEventListener("popstate",event=>{
      const selected=event.state&&event.state.dashboardSection;
      if(!selected)return;
      const target=nav.querySelector('[data-section="'+selected+'"]');
      if(!target||target.getAttribute("aria-selected")==="true")return;
      restoringDashboardHistory=true;
      target.click();
      restoringDashboardHistory=false;
    });
    // Legacy Telehealth entry points are redirected here so old bookmarks and installed app links open the in-app workspace.
    try {
      const requestedSection = new URLSearchParams(window.location.search).get("open");
      if (requestedSection === "telehealth-session") {
        const target = nav.querySelector('[data-section="telehealth-session"]');
        if (target) {
          target.click();
          const cleanUrl = new URL(window.location.href);
          cleanUrl.searchParams.delete("open");
          cleanUrl.searchParams.delete("legacy");
          history.replaceState({ asesmenAppShell:true, dashboardSection:"telehealth-session" }, "", cleanUrl.pathname + cleanUrl.search + cleanUrl.hash);
        }
      }
    } catch (error) { console.warn("Tidak dapat memulihkan pintasan Telehealth lama:", error); }
    document.getElementById("btn-refresh-client-results")?.addEventListener("click",loadSubmittedClients);
    window.refreshSubmittedClients=loadSubmittedClients;
  };

  const boot=()=>{try{initDashboardLayout();}catch(error){console.error("Dashboard layout initialization failed:",error);}};
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot,{once:true});
  else boot();
})();
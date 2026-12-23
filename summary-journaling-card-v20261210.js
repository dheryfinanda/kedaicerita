(function () {
  "use strict";
  const CARD_ID = "summary-client-journaling-card";
  const PANEL_ID = "client-journaling-panel";
  const MAX_CLIENTS = 5;
  let clients = [];
  let loadRequestId = 0;
  let openJournalRequestId = 0;

  function context() {
    try { return window.getClientJournalingContext ? window.getClientJournalingContext() || {} : {}; }
    catch (_) { return {}; }
  }
  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function mount() {
    const overview = document.getElementById("dashboard-overview-dashboard") || document.getElementById("dashboard-section-overview") || document.getElementById("dashboard-summary-view");
    if (!overview || document.getElementById(CARD_ID)) return Boolean(overview);
    const card = make("section", "overview-panel space-y-3");
    card.id = CARD_ID;
    card.setAttribute("aria-labelledby", "summary-journal-title");
    const header = make("div", "flex flex-wrap items-start justify-between gap-2");
    const heading = make("div");
    heading.append(make("h3", "text-sm font-bold text-slate-900", "Jurnaling Klien"));
    heading.append(make("p", "text-xs text-slate-500 mt-1", "Tinjau catatan harian dan perkembangan klien."));
    heading.querySelector("h3").id = "summary-journal-title";
    const count = make("span", "rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-800", "0 klien");
    count.id = "summary-journal-count";
    header.append(heading, count);
    const searchLabel = make("label", "block");
    const searchCaption = make("span", "block text-xs font-semibold text-slate-600 mb-1", "Cari Klien");
    const search = make("input", "glass-input w-full rounded-xl px-3 py-2.5 text-xs");
    search.id = "summary-journal-search";
    search.type = "search";
    search.placeholder = "Cari nama atau Client ID…";
    search.autocomplete = "off";
    search.setAttribute("aria-label", "Cari klien jurnaling");
    searchLabel.append(searchCaption, search);
    const status = make("p", "text-xs text-slate-500");
    status.id = "summary-journal-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    status.textContent = "Memuat klien dengan jurnal…";
    const list = make("div", "space-y-2");
    list.id = "summary-journal-list";
    const refresh = make("button", "rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700", "↻ Perbarui daftar");
    refresh.type = "button";
    refresh.addEventListener("click", loadClients);
    search.addEventListener("input", render);
    card.append(header, searchLabel, status, list, refresh);
    overview.append(card);
    const panel = document.getElementById(PANEL_ID);
    if (panel) {
      panel.hidden = true;
      if (!panel.querySelector("#summary-journal-back")) {
        const back = make("button", "rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 mb-3", "← Kembali ke daftar Jurnaling Klien");
        back.id = "summary-journal-back";
        back.type = "button";
        back.addEventListener("click", () => { panel.hidden = true; card.scrollIntoView({behavior:"smooth",block:"start"}); });
        panel.prepend(back);
      }
    }
    loadClients();
    return true;
  }
  function render() {
    const list = document.getElementById("summary-journal-list");
    const status = document.getElementById("summary-journal-status");
    const count = document.getElementById("summary-journal-count");
    const search = document.getElementById("summary-journal-search");
    if (!list || !status || !count) return;
    const query = String(search && search.value || "").trim().toLocaleLowerCase("id");
    const filtered = clients.filter(client =>
      (String(client.clientName || "") + " " + String(client.clientId || "")).toLocaleLowerCase("id").includes(query)
    ).slice(0, MAX_CLIENTS);
    count.textContent = clients.length + " klien";
    list.replaceChildren();
    if (!filtered.length) {
      status.textContent = clients.length ? "Tidak ada klien yang cocok dengan pencarian." : "Belum ada klien yang memiliki entri jurnaling.";
      list.append(make("p", "rounded-xl border border-dashed border-slate-200 p-4 text-xs text-slate-500", clients.length ? "Coba nama atau Client ID lain." : "Daftar akan terisi setelah klien mengirim jurnal harian."));
      return;
    }
    status.textContent = "Menampilkan maksimal " + MAX_CLIENTS + " klien. Pilih nama untuk membuka laporan jurnaling harian.";
    filtered.forEach(client => {
      const button = make("button", "w-full flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 text-left hover:border-teal-300 focus:outline-none focus:ring-2 focus:ring-teal-500");
      button.type = "button";
      const left = make("span", "min-w-0");
      left.append(make("span", "block truncate text-sm font-bold text-slate-900", client.clientName || "Klien"));
      left.append(make("span", "block mt-1 text-[11px] text-slate-500", String(client.clientId || "") + " • " + Number(client.journalEntries || 0) + "/30 entri"));
      const right = make("span", "shrink-0 text-xs font-bold text-teal-700", "Lihat jurnal →");
      button.append(left, right);
      button.addEventListener("click", () => openJournal(client, button));
      list.append(button);
    });
  }
  async function loadClients() {
    const requestId = ++loadRequestId;
    const status = document.getElementById("summary-journal-status");
    const list = document.getElementById("summary-journal-list");
    const requestToken = String(context().counselorToken || "");
    try {
      if (!requestToken) throw new Error("Login konselor diperlukan untuk melihat laporan jurnaling.");
      if (status) status.textContent = "Memuat daftar klien…";
      const response = await fetch("/api/clients", {headers:{Authorization:"Bearer " + requestToken, Accept:"application/json"}, cache:"no-store"});
      const payload = await response.json().catch(() => ({}));
      if (requestId !== loadRequestId || String(context().counselorToken || "") !== requestToken) return;
      if (!response.ok || !payload.ok || !Array.isArray(payload.clients)) throw new Error(payload.message || "Daftar klien gagal dimuat.");
      clients = payload.clients
        .filter(client => Number(client.journalEntries || 0) > 0 || client.hasJournal === true || client.hasOverwhelmSignal === true)
        .sort((a,b) => Number(b.journalEntries || 0) - Number(a.journalEntries || 0) || String(b.updatedAt || "").localeCompare(String(a.updatedAt || "")));
      render();
    } catch (error) {
      if (requestId !== loadRequestId || (requestToken && String(context().counselorToken || "") !== requestToken)) return;
      clients = [];
      if (status) status.textContent = error.message || "Daftar jurnaling tidak dapat dimuat.";
      if (list) { list.replaceChildren(); list.append(make("p", "rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800", error.message || "Terjadi kesalahan.")); }
    }
  }
  async function openJournal(client, button) {
    const requestId = ++openJournalRequestId;
    const requestToken = String(context().counselorToken || "");
    const panel = document.getElementById(PANEL_ID);
    const status = document.getElementById("summary-journal-status");
    if (!panel) { if (status) status.textContent = "Panel laporan jurnaling belum siap. Muat ulang halaman."; return; }
    if (!window.ClientJournaling || typeof window.ClientJournaling.selectExaminerClient !== "function") {
      if (status) status.textContent = "Modul laporan jurnaling belum siap. Muat ulang halaman.";
      return;
    }
    if (!requestToken) { if (status) status.textContent = "Login konselor diperlukan untuk melihat jurnal klien."; return; }
    if (button) button.disabled = true;
    if (status) status.textContent = "Membuka laporan " + (client.clientName || client.clientId) + "…";
    try {
      const selected = await window.ClientJournaling.selectExaminerClient(client.clientId);
      if (requestId !== openJournalRequestId || String(context().counselorToken || "") !== requestToken || selected === false) return;
      panel.hidden = false;
      panel.scrollIntoView({behavior:"smooth",block:"start"});
      if (status) status.textContent = "Laporan jurnaling " + (client.clientName || client.clientId) + " berhasil dibuka.";
    } catch (error) {
      if (requestId !== openJournalRequestId || String(context().counselorToken || "") !== requestToken) return;
      if (status) status.textContent = error.message || "Laporan jurnaling gagal dibuka.";
    } finally { if (button && requestId === openJournalRequestId) button.disabled = false; }
  }
  window.addEventListener("asesmen:counselor-session-expired", () => {
    loadRequestId++;
    openJournalRequestId++;
    clients = [];
    const panel = document.getElementById(PANEL_ID);
    if (panel) panel.hidden = true;
    const list = document.getElementById("summary-journal-list");
    const status = document.getElementById("summary-journal-status");
    const count = document.getElementById("summary-journal-count");
    if (list) list.replaceChildren();
    if (count) count.textContent = "0 klien";
    if (status) status.textContent = "Sesi konselor berakhir. Login kembali untuk memuat jurnal klien.";
  });

  function boot() {
    if (mount()) return;
    const observer = new MutationObserver(() => { if (mount()) observer.disconnect(); });
    observer.observe(document.documentElement, {childList:true,subtree:true});
    window.addEventListener("dashboard:recovered", mount);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot, {once:true});
  else boot();
})();

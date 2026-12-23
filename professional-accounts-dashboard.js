(() => {
  "use strict";
  const root = document.getElementById("professional-account-manager");
  if (!root) return;
  const form = document.getElementById("professional-account-form");
  const list = document.getElementById("professional-account-list");
  const status = document.getElementById("professional-account-status");
  const refreshButton = document.getElementById("btn-counselor-settings");
  let currentIsOwner = null;

  async function api(path, options = {}) {
    const response = await fetch(path, {
      credentials: "same-origin",
      ...options,
      headers: { "Content-Type": "application/json", Accept: "application/json", ...(options.headers || {}) }
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.ok) throw new Error(data.message || "Permintaan manajemen akun gagal.");
    return data;
  }

  function message(text, error = false) {
    status.textContent = text;
    status.className = "text-xs " + (error ? "text-red-700" : "text-slate-600");
  }

  function makeAccountRow(account) {
    const card = document.createElement("article");
    card.className = "flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-3 sm:flex-row sm:items-center sm:justify-between";
    const details = document.createElement("div");
    details.className = "min-w-0";
    const name = document.createElement("p");
    name.className = "text-sm font-semibold text-slate-900";
    name.textContent = account.name + " · " + account.profession;
    const meta = document.createElement("p");
    meta.className = "mt-1 break-all text-xs text-slate-500";
    meta.textContent = "@" + account.username + (account.email ? " · " + account.email : "");
    const badge = document.createElement("span");
    badge.className = "inline-flex w-fit rounded-full px-2 py-1 text-[10px] font-semibold " +
      (account.active ? "bg-emerald-50 text-emerald-800" : "bg-slate-100 text-slate-600");
    badge.textContent = account.active ? "Aktif" : "Dinonaktifkan";
    details.append(name, meta, badge);

    const actions = document.createElement("div");
    actions.className = "flex flex-wrap gap-2";
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "min-h-10 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700";
    toggle.textContent = account.active ? "Nonaktifkan" : "Aktifkan";
    toggle.addEventListener("click", async () => {
      toggle.disabled = true;
      try {
        await api("/api/admin/professionals/" + encodeURIComponent(account.username), {
          method: "PATCH", body: JSON.stringify({ active: !account.active })
        });
        await loadAccounts();
        message("Status akun @" + account.username + " berhasil diperbarui.");
      } catch (error) {
        message(error.message, true);
        toggle.disabled = false;
      }
    });
    const reset = document.createElement("button");
    reset.type = "button";
    reset.className = "min-h-10 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700";
    reset.textContent = "Reset kata sandi";
    reset.addEventListener("click", async () => {
      const password = window.prompt("Masukkan kata sandi baru (minimal 10 karakter, huruf dan angka).");
      if (password === null) return;
      reset.disabled = true;
      try {
        await api("/api/admin/professionals/" + encodeURIComponent(account.username), {
          method: "PATCH", body: JSON.stringify({ newPassword: password })
        });
        message("Kata sandi akun @" + account.username + " berhasil direset. Sampaikan kata sandi baru melalui saluran pribadi yang aman.");
      } catch (error) {
        message(error.message, true);
      } finally {
        reset.disabled = false;
      }
    });
    actions.append(toggle, reset);
    card.append(details, actions);
    return card;
  }

  async function loadAccounts() {
    list.replaceChildren();
    const loading = document.createElement("p");
    loading.className = "text-xs text-slate-500";
    loading.textContent = "Memuat akun profesional…";
    list.append(loading);
    try {
      const data = await api("/api/admin/professionals");
      setAdminAccess(true);
      list.replaceChildren();
      if (!data.accounts || !data.accounts.length) {
        const empty = document.createElement("p");
        empty.className = "text-xs text-slate-500";
        empty.textContent = "Belum ada akun Psikolog Klinis atau Psikiater.";
        list.append(empty);
        return;
      }
      data.accounts.forEach(account => list.append(makeAccountRow(account)));
    } catch (error) {
      // Keep the management panel visible to the Owner even if the account-list
      // request fails; the backend remains the authority for every write.
      setAdminAccess(currentIsOwner === true);
      list.replaceChildren();
      const failure = document.createElement("p");
      failure.className = "text-xs text-red-700";
      failure.textContent = error.message;
      list.append(failure);
    }
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    const values = Object.fromEntries(new FormData(form).entries());
    button.disabled = true;
    button.textContent = "Membuat akun…";
    try {
      const data = await api("/api/admin/professionals", { method: "POST", body: JSON.stringify(values) });
      form.reset();
      message("Akun @" + data.account.username + " berhasil dibuat. Berikan username dan kata sandi awal secara pribadi kepada profesional tersebut.");
      await loadAccounts();
    } catch (error) {
      message(error.message, true);
    } finally {
      button.disabled = false;
      button.textContent = "Buat Akun Profesional";
    }
  });

  function setAdminAccess(enabled) {
    form.hidden = !enabled;
    if (!enabled) {
      list.replaceChildren();
      const note = document.createElement("p");
      note.className = "text-xs text-slate-500";
      note.textContent = "Manajemen akun hanya tersedia untuk Owner/Peer Counselor.";
      list.append(note);
    }
  }

  async function applyRoleVisibility() {
    try {
      const response = await fetch("/api/counselor-profile", { credentials: "same-origin", cache: "no-store" });
      if (!response.ok) return;
      const data = await response.json();
      const profession = String(data.profile && data.profile.profession || "");
      const isOwner = profession === "Peer Counselor";
      currentIsOwner = isOwner;
      setAdminAccess(isOwner);
      const billingTab = document.getElementById("dashboard-tab-billing");
      const billingMenu = billingTab && billingTab.closest(".ruangteduh-extra-menu-wrap");
      const billingPage = document.getElementById("dashboard-section-billing");
      if (!isOwner) {
        if (billingTab && billingTab.getAttribute("aria-selected") === "true") {
          document.querySelector('[data-section="beranda"]')?.click();
        }
        if (billingMenu) billingMenu.hidden = true;
        if (billingPage) {
          billingPage.hidden = true;
          billingPage.setAttribute("aria-hidden", "true");
        }
      } else {
        if (billingMenu) billingMenu.hidden = false;
      }
    } catch (_) {}
  }

  if (refreshButton) refreshButton.addEventListener("click", async () => {
    await applyRoleVisibility();
    if (currentIsOwner === true) await loadAccounts();
  });
  const authObserver = new MutationObserver(records => {
    const authChanged = records.some(record => record.type === "attributes" && record.attributeName === "class");
    const dashboardChanged = records.some(record => record.type === "childList");
    if (authChanged && !document.body.classList.contains("auth-login-active")) {
      applyRoleVisibility();
      loadAccounts().catch(() => {});
    } else if (dashboardChanged && currentIsOwner === false) {
      const billingTab = document.getElementById("dashboard-tab-billing");
      const billingMenu = billingTab && billingTab.closest(".ruangteduh-extra-menu-wrap");
      if (billingMenu) billingMenu.hidden = true;
      const billingPage = document.getElementById("dashboard-section-billing");
      if (billingPage) billingPage.hidden = true;
    }
  });
  authObserver.observe(document.body, { attributes: true, attributeFilter: ["class"], childList: true, subtree: true });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) applyRoleVisibility();
  });
})();

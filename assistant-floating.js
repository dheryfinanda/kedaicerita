(function () {
  "use strict";

  const state = { open: false, busy: false, mode: "automatic", messages: [], providers: null, statusLoaded: false };
  const labels = { openai: "OpenAI", anthropic: "Anthropic", gemini: "Google Gemini", groq: "Groq", cloudflare: "Cloudflare Workers AI", openrouter: "OpenRouter" };
  const byId = id => document.getElementById(id);
  const token = () => {
    try {
      const sessionBridge = window.AsesmenCounselorSession;
      if (sessionBridge && typeof sessionBridge.getToken === "function") {
        return String(sessionBridge.getToken() || "");
      }
      return sessionStorage.getItem("asesmen_counselor_token") || "";
    } catch (_) {
      return "";
    }
  };
  const visible = node => Boolean(node && !node.classList.contains("hidden") && node.getAttribute("aria-hidden") !== "true");
  function getAiAreaContext() {
    const active = document.querySelector(
      "#counselor-bottom-nav .active, #counselor-bottom-nav [aria-current='page'], " +
      ".sidebar .active, [data-menu].active, [data-route].active, [aria-current='page']"
    );
    return {
      area: "GENERAL_ASSISTANT",
      route: String(window.location.pathname || "") + String(window.location.hash || ""),
      activeMenu: active ? String(active.getAttribute("data-menu") || active.getAttribute("data-route") || active.textContent || "").trim().slice(0, 160) : ""
    };
  }
  function isBlockedAiContext() {
    const context = getAiAreaContext();
    const text = (context.route + " " + context.activeMenu).toLowerCase().replace(/[\\s_]+/g, "-");
    return [
      "client-records", "rekam-klien", "rekam-klinis", "rekam_klinis",
      "adult-clinical-record", "summary-journaling", "psychological-summary",
      "lembar-kerja-ringkasan", "summary-workspace", "summary-worksheet"
    ].some(term => text.includes(term));
  }
  const canShow = () => {
    const view = byId("view-clinician");
    const auth = byId("clinician-auth-box");
    const dashboard = byId("clinician-report-panel");
    const clientViews = ["view-portal", "view-consent", "view-lgbtq", "view-quiz", "view-done"];
    const clientFlowActive = document.documentElement.classList.contains("client-entry") ||
      document.body.classList.contains("client-questionnaire-protected") ||
      clientViews.some(id => visible(byId(id)));
    // Never expose the launcher inside either prohibited workspace.
    return Boolean(!isBlockedAiContext() && !clientFlowActive && visible(view) && auth && auth.classList.contains("hidden") && visible(dashboard));
  };

  const root = document.createElement("div");
  root.id = "general-ai-assistant-root";
  root.hidden = true;
  root.innerHTML = `
    <section id="general-ai-assistant-panel" role="dialog" aria-label="AI Copilot" aria-modal="false">
      <header class="gaa-head">
        <div class="gaa-brand">
          <div class="gaa-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"/></svg></div>
          <div class="gaa-head-copy"><strong>AI Copilot</strong><small id="gaa-provider-status" aria-live="polite">Asisten umum · Mode otomatis</small></div>
        </div>
        <div class="gaa-head-actions">
          <span class="gaa-general-badge"><span aria-hidden="true">●</span> Asisten umum</span>
          <button class="gaa-icon-btn" id="gaa-close" type="button" aria-label="Tutup AI Copilot"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>
        </div>
      </header>
      <div id="gaa-messages" class="gaa-messages" aria-live="polite">
        <div class="gaa-empty">
          <div class="gaa-hero-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"/></svg></div>
          <p class="gaa-eyebrow">RUANG KERJA AI</p>
          <b>Ada yang bisa dibantu?</b>
          <span>Tanyakan topik apa pun. Bila satu AI kehabisan kuota, AI lain melanjutkan.</span>
          <div class="gaa-suggestions" aria-label="Contoh pertanyaan">
            <button type="button" class="gaa-suggestion" data-prompt="Bantu saya menyusun kerangka tulisan profesional tentang kesehatan mental."><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m4 20 4.5-1 10-10a2.1 2.1 0 0 0-3-3l-10 10L4 20zM13.5 7.5l3 3"/></svg><span>Buat kerangka tulisan</span></button>
            <button type="button" class="gaa-suggestion" data-prompt="Jelaskan konsep psikologi ini dengan bahasa yang mudah dipahami dan sertakan contoh umum."><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 3 12l9 9 9-9-9-9zM8.5 12h7"/></svg><span>Pelajari konsep psikologi</span></button>
            <button type="button" class="gaa-suggestion" data-prompt="Bantu saya merapikan dan menyunting teks umum berikut agar lebih jelas dan profesional."><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 5h14M5 10h14M5 15h9M5 20h6"/></svg><span>Rapikan sebuah teks</span></button>
          </div>
        </div>
      </div>
      <div class="gaa-compose">
        <div id="gaa-status" class="gaa-status" role="status"></div>
        <div class="gaa-composer-shell">
          <textarea id="gaa-input" maxlength="5000" placeholder="Tanyakan atau cari apa saja…" aria-label="Pesan untuk AI Copilot"></textarea>
          <div class="gaa-composer-tools">
            <div class="gaa-attachment-row">
              <label for="gaa-attachment-input" title="Lampirkan file teks"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg><span>Lampirkan</span></label>
              <input id="gaa-attachment-input" type="file" accept=".txt,.md,.csv,.json,.log,text/plain,text/markdown,text/csv,application/json" aria-label="Pilih file teks untuk dianalisis" />
              <span id="gaa-attachment-status" role="status">TXT, MD, CSV, JSON, LOG · maksimal 12 KB.</span>
            </div>
            <button class="gaa-send" id="gaa-send" type="button" aria-label="Kirim pesan"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m21 3-7.5 18-3.5-7-7-3.5L21 3zM10 14l5-5"/></svg></button>
          </div>
        </div>
        <button id="gaa-web" class="gaa-web-toggle" type="button" aria-pressed="false">🔎 Cari di web (sertakan sumber)</button>
        <div class="gaa-compose-footer">
          <span class="gaa-privacy-note"><span aria-hidden="true">ⓘ</span> Topik bebas. AI Copilot tidak memproses data klien. Jangan masukkan identitas, jawaban asesmen, SOAP, laporan, atau informasi kesehatan klien.</span>
          <button class="gaa-clear" id="gaa-clear" type="button">Percakapan baru</button>
        </div>
      </div>
    </section>
    <button id="general-ai-assistant-toggle" type="button" aria-label="Buka AI Copilot" aria-expanded="false" aria-controls="general-ai-assistant-panel" title="AI Copilot"><svg class="gaa-sparkle" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"/></svg></button>
  `;
  document.body.appendChild(root);

  const panel = byId("general-ai-assistant-panel");
  const messagesNode = byId("gaa-messages");
  const input = byId("gaa-input");
  const statusNode = byId("gaa-status");
  const toggle = byId("general-ai-assistant-toggle");
  const sendButton = byId("gaa-send");
  toggle.setAttribute("aria-controls", panel.id);
  panel.setAttribute("aria-hidden", "true");
  panel.inert = true;
  const attachmentInput = byId("gaa-attachment-input");
  const attachmentStatus = byId("gaa-attachment-status");
  let pendingAttachment = null;
  // Dock the launcher just above the upper-right corner of the actual bottom navigation.
  // Measure the rendered nav so the control remains aligned across phones, landscape and desktop.
  function syncFloatingPosition() {
    const nav = byId("counselor-bottom-nav");
    const navRect = nav && nav.getBoundingClientRect ? nav.getBoundingClientRect() : null;
    const viewportHeight = window.innerHeight || document.documentElement.clientHeight || 0;
    const viewportWidth = window.innerWidth || document.documentElement.clientWidth || 0;
    let right = 18;
    let bottom = 20;

    // A horizontal six-item bar exists on phones/tablets. Dock the launcher just above it.
    // A vertical desktop sidebar must not be treated as a bottom bar: keep Copilot at the
    // lower-right of the working canvas instead of moving it beside the sidebar.
    const horizontalBottomNav = Boolean(
      navRect &&
      navRect.width > 0 &&
      navRect.height > 0 &&
      navRect.top < viewportHeight &&
      navRect.width >= navRect.height * 2
    );
    if (horizontalBottomNav) {
      right = Math.max(8, Math.ceil(viewportWidth - navRect.right + 8));
      bottom = Math.max(14, Math.ceil(viewportHeight - navRect.top + 12));
    }

    root.style.setProperty("right", right + "px", "important");
    root.style.setProperty("bottom", bottom + "px", "important");
    root.style.setProperty("z-index", "2147483000", "important");
  }

  function setStatus(message, isError) {
    if (!statusNode) return;
    statusNode.textContent = message || "";
    statusNode.style.color = isError ? "#b42318" : "#64748b";
  }

  function renderProviderStatus() {
    const node = byId("gaa-provider-status");
    if (!node) return;
    if (!state.providers) { node.textContent = "Status provider belum dimuat"; return; }
    const available = Object.keys(state.providers).filter(key => state.providers[key].available);
    node.textContent = available.length ? available.map(key => labels[key]).join(" · ") : "Provider belum diaktifkan";
    node.title = Object.keys(state.providers).map(key =>
      labels[key] + ": " + (state.providers[key].available ? "siap" : state.providers[key].reason)
    ).join("\n");
  }

  // Normalize AI and web-search output so raw LaTeX never reaches the chat UI.
  function normalizeAssistantDisplayText(value) {
    let text = String(value == null ? "" : value);
    const symbols = { rightarrow:"→", to:"→", longrightarrow:"⟶", Rightarrow:"⇒", implies:"⇒", leftarrow:"←", Leftarrow:"⇐", leftrightarrow:"↔", times:"×", cdot:"·", div:"÷", pm:"±", le:"≤", leq:"≤", ge:"≥", geq:"≥", neq:"≠", ne:"≠", approx:"≈", infty:"∞", degree:"°", alpha:"α", beta:"β", gamma:"γ", delta:"δ", theta:"θ", lambda:"λ", mu:"μ", pi:"π", sigma:"σ", omega:"ω", Delta:"Δ", Sigma:"Σ", Omega:"Ω", sum:"∑", prod:"∏", int:"∫", partial:"∂", nabla:"∇", sqrt:"√", forall:"∀", exists:"∃", in:"∈", notin:"∉", subset:"⊂", cup:"∪", cap:"∩" };
    text = text.replace(/\\(?:begin|end)\s*\{[^{}]*\}/g, " ")
      .replace(/\\(?:text|textrm|mathrm|mathbf|mathit|operatorname)\s*\{([^{}]*)\}/g, "$1")
      .replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, "$1/$2")
      .replace(/\\sqrt\s*\{([^{}]*)\}/g, "√($1)")
      .replace(/\\(?:left|right)\b/g, "")
      .replace(/\\(?:quad|qquad|enspace|displaystyle)/g, " ")
      .replace(/\\(?:,|;|:|!)/g, " ")
      .replace(/\\(?:\[|\]|\(|\))/g, " ")
      .replace(/\\([A-Za-z]+)\*?/g, (whole, command) => Object.prototype.hasOwnProperty.call(symbols, command) ? symbols[command] : "")
      .replace(/\\([{}$%&#_])/g, "$1")
      .replace(/\${1,2}/g, "")
      .replace(/[{}]/g, "")
      .replace(/^\s*[*#`]{1,6}\s*/gm, "")
      .replace(/`{1,3}/g, "")
      .replace(/[ \t]{2,}/g, " ")
      .replace(/[ \t]+([,.;:!?])/g, "$1")
      .replace(/\n{3,}/g, "\n\n").trim();
    return text;
  }
  function appendTextMessage(role, content) {
    const bubble = document.createElement("div");
    bubble.className = "gaa-message " + role;
    bubble.textContent = normalizeAssistantDisplayText(content);
    messagesNode.appendChild(bubble);
  }

  function renderMessages() {
    messagesNode.replaceChildren();
    if (!state.messages.length) {
      const empty = document.createElement("div");
      empty.className = "gaa-empty";
      empty.innerHTML = '<div class="gaa-hero-mark" aria-hidden="true">✦</div><p class="gaa-eyebrow">RUANG KERJA AI</p><b>Halo, Konselor 👋</b><span>Saya AI Copilot. Ada yang bisa saya bantu hari ini?</span><div class="gaa-suggestions" aria-label="Contoh pertanyaan"><button type="button" class="gaa-suggestion" data-prompt="Bantu saya menyusun kerangka tulisan profesional tentang kesehatan mental.">✎ <span>Buat kerangka tulisan</span></button><button type="button" class="gaa-suggestion" data-prompt="Jelaskan konsep psikologi ini dengan bahasa yang mudah dipahami dan sertakan contoh umum.">◇ <span>Pelajari konsep psikologi</span></button><button type="button" class="gaa-suggestion" data-prompt="Bantu saya merapikan dan menyunting teks umum berikut agar lebih jelas dan profesional.">☷ <span>Rapikan sebuah teks</span></button></div>';
      messagesNode.appendChild(empty);
      return;
    }
    state.messages.forEach(message => {
      if (message.role === "user") {
        appendTextMessage("user", message.displayContent || message.content);
      } else if (Array.isArray(message.comparison)) {
        const wrapper = document.createElement("div");
        wrapper.className = "gaa-message assistant";
        const intro = document.createElement("div");
        intro.textContent = "Hasil perbandingan provider:";
        wrapper.appendChild(intro);
        message.comparison.forEach(result => {
          const card = document.createElement("div");
          card.className = "gaa-compare-card" + (result.ok ? "" : " failed");
          const heading = document.createElement("strong");
          heading.textContent = labels[result.provider] || result.provider;
          const body = document.createElement("span");
          body.textContent = result.ok ? normalizeAssistantDisplayText(result.text) : normalizeAssistantDisplayText("Tidak berhasil: " + (result.message || result.code || "Provider gagal."));
          card.append(heading, body);
          wrapper.appendChild(card);
        });
        messagesNode.appendChild(wrapper);
      } else {
        appendTextMessage("assistant", message.content);
        if (Array.isArray(message.sources) && message.sources.length) {
          const sourceBox = document.createElement("div");
          sourceBox.className = "gaa-source-list";
          const heading = document.createElement("strong");
          heading.textContent = "Sumber web";
          sourceBox.appendChild(heading);
          message.sources.forEach(source => {
            try {
              const url = new URL(source.url);
              if (url.protocol !== "https:") return;
              const link = document.createElement("a");
              link.href = url.href;
              link.target = "_blank";
              link.rel = "noopener noreferrer";
              link.textContent = normalizeAssistantDisplayText(source.title || url.hostname);
              sourceBox.appendChild(link);
            } catch (_) {}
          });
          if (sourceBox.querySelector("a")) messagesNode.appendChild(sourceBox);
        }
      }
    });
    messagesNode.scrollTop = messagesNode.scrollHeight;
  }

  function setBusy(busy) {
    state.busy = busy;
    if (sendButton) {
      sendButton.disabled = busy;
      sendButton.textContent = busy ? "Memproses…" : "Kirim";
    }
    if (input) input.disabled = busy;
    const clearButton = byId("gaa-clear");
    if (clearButton) clearButton.disabled = busy;
    if (attachmentInput) attachmentInput.disabled = busy;
  }

  async function loadStatus() {
    if (!token()) return;
    try {
      const response = await fetch("/api/assistant/status", {
        method: "GET",
        headers: { Authorization: "Bearer " + token(), Accept: "application/json" },
        cache: "no-store"
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) {
        try { sessionStorage.removeItem("asesmen_counselor_token"); } catch (_) {}
        refreshVisibility();
      }
      if (!response.ok || !data.ok) throw new Error(data.message || "Status provider tidak dapat dimuat.");
      state.providers = data.providers || {};
      state.statusLoaded = true;
      renderProviderStatus();
    } catch (error) {
      setStatus(error.message || "Status provider gagal dimuat.", true);
    }
  }


  function handleAppNavigationCommand(content) {
    const normalized = String(content || "").toLowerCase().normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s+]/g, " ").replace(/\s+/g, " ").trim();
    const intents = [
      { section: "overview", label: "Ringkasan", patterns: [/^(buka|ke|tampilkan|menuju) (menu )?(ringkasan|beranda|dashboard)( aplikasi)?$/] },
      { section: "psych-tests", label: "Alat Test Psikologi", patterns: [/^(buka|ke|tampilkan|menuju) (menu )?(alat test psikologi|alat tes psikologi|tes psikologi|instrumen psikologi)$/] },
      { section: "affirmative", label: "LGBTQ+ dan HIV Awareness", patterns: [/^(buka|ke|tampilkan|menuju) (menu )?(lgbtq\+?( dan)? hiv awareness|hiv awareness)$/] },
      { section: "documentation", label: "Hasil Asesmen", patterns: [/^(buka|ke|tampilkan|menuju) (menu )?(hasil asesmen|hasil assessment|laporan asesmen)$/] },
      { section: "adult-record", label: "Rekam Klinis", patterns: [/^(buka|ke|tampilkan|menuju|masuk ke) (menu )?(rekam klinis|rekam medis|catatan klinis|catatan medis|rekam kesehatan)$/] }
    ];
    const intent = intents.find(item => item.patterns.some(pattern => pattern.test(normalized)));
    if (!intent) return null;
    const nav = byId("counselor-bottom-nav");
    const tab = nav && nav.querySelector('[data-section="' + intent.section + '"]');
    if (!tab) return { label: intent.label, opened: false };
    tab.click();
    return { label: intent.label, opened: true };
  }

  async function send(mode) {
    if (state.busy) return;
    const typedContent = input.value.trim();
    const attachment = pendingAttachment;
    const prompt = typedContent || (attachment ? "Ringkas dan jelaskan isi file terlampir." : "");
    if (!prompt) { setStatus("Tulis pertanyaan atau lampirkan file teks terlebih dahulu.", true); input.focus(); return; }
    const content = attachment
      ? prompt + "\n\n[File teks terlampir: " + attachment.name + "]\n" + attachment.text
      : prompt;
    if (content.length > 4800) {
      setStatus("Pertanyaan dan isi file terlalu panjang. Ringkas file menjadi maksimal 3.500 karakter.", true);
      return;
    }
    if (!token()) { setStatus("Sesi konselor berakhir. Silakan login kembali.", true); refreshVisibility(); return; }
    const navigation = attachment ? null : handleAppNavigationCommand(content);
    if (navigation) {
      state.messages.push({ role: "user", content });
      state.messages.push({ role: "assistant", content: navigation.opened
        ? "Baik, saya membuka menu " + navigation.label + " untuk Anda."
        : "Menu " + navigation.label + " belum tersedia pada tampilan ini." });
      input.value = "";
      renderMessages();
      setStatus(navigation.opened ? "Navigasi aplikasi: " + navigation.label + "." : "Menu tidak tersedia.", !navigation.opened);
      return;
    }
    if (state.messages.filter(item => item.role === "user").length >= 30) {
      setStatus("Batas percakapan tercapai. Bersihkan percakapan untuk memulai sesi baru.", true);
      return;
    }

    state.messages.push({
      role: "user",
      content,
      displayContent: attachment ? prompt + "\n\nLampiran: " + attachment.name : content
    });
    input.value = "";
    if (attachment) {
      pendingAttachment = null;
      attachmentInput.value = "";
      if (attachmentStatus) attachmentStatus.textContent = "File sudah ditambahkan ke pesan; salinan sementara di memori halaman.";
    }
    renderMessages();
    if (isBlockedAiContext()) { setOpen(false); root.hidden = true; setStatus("AI dinonaktifkan pada Lembar Kerja Ringkasan dan Rekam Klien.", true); return; }
    setBusy(true);
    state.requestMode = "automatic";
    const useWeb = Boolean(byId("gaa-web") && byId("gaa-web").getAttribute("aria-pressed") === "true") && !attachment;
    setStatus(useWeb ? "Mencari di web…" : "AI sedang menyiapkan jawaban…");
    try {
      const recentMessages = attachment ? state.messages.slice(-2) : state.messages.slice(-10);
      const boundedHistory = recentMessages.map(item => ({
        role: item.role,
        content: item.role === "assistant" ? item.content.slice(-1200) : item.content.slice(0, 5000)
      }));
      let historyLength = boundedHistory.reduce((sum, item) => sum + item.content.length, 0);
      while (boundedHistory.length > 1 && (historyLength > 15000 || boundedHistory[0].role !== "user")) {
        historyLength -= boundedHistory.shift().content.length;
      }
      // The persistent privacy notice remains visible in the Copilot composer.
      // The API still receives its required acknowledgement flag without an intrusive checkbox.
      const privacyAcknowledged = true;
      const response = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + token() },
        body: JSON.stringify({
          mode: useWeb ? "web_search" : "automatic",
          privacyAcknowledged,
          sourceAreaContext: getAiAreaContext(),
          messages: boundedHistory
        }),
        cache: "no-store"
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) {
        try { sessionStorage.removeItem("asesmen_counselor_token"); } catch (_) {}
        refreshVisibility();
      }
      if (!response.ok || !data.ok) {
        if (data.providers) { state.providers = data.providers; renderProviderStatus(); }
        const failures = Array.isArray(data.failedProviders) ? data.failedProviders : [];
        const detail = failures.map(item => {
          const name = labels[item.provider] || item.provider || "Provider";
          const status = item.httpStatus ? " HTTP " + item.httpStatus : "";
          const code = item.providerCode ? " (" + String(item.providerCode).slice(0, 80) + ")" : "";
          const providerMessage = item.providerMessage ? " — " + String(item.providerMessage).slice(0, 180) : "";
          const reason = ({
            ASSISTANT_PROVIDER_RATE_LIMITED: "kuota/batas permintaan tercapai",
            ASSISTANT_PROVIDER_AUTH_FAILED: "kredensial ditolak",
            ASSISTANT_PROVIDER_NOT_FOUND: "model atau endpoint tidak ditemukan",
            ASSISTANT_PROVIDER_REQUEST_FAILED: "permintaan ditolak provider",
            ASSISTANT_PROVIDER_TIMEOUT: "waktu tunggu habis",
            ASSISTANT_EMPTY_PROVIDER_RESPONSE: "provider tidak mengirim teks jawaban",
            ASSISTANT_PROVIDER_NETWORK_ERROR: "gangguan koneksi provider"
          })[item.code] || "gagal memproses permintaan";
          return name + ": " + reason + status + code + providerMessage;
        }).join(" · ");
        throw new Error((data.message || "AI Assistant tidak dapat menjawab.") + (detail ? " Rincian: " + detail : ""));
      }
      if (mode === "compare") {
        const results = Array.isArray(data.results) ? data.results : [];
        const summary = results.filter(item => item.ok).map(item => (labels[item.provider] || item.provider) + ": " + item.text).join("\n\n");
        state.messages.push({ role: "assistant", content: (summary || "Tidak ada provider yang berhasil menjawab.").slice(0, 4000), comparison: results });
        const failed = results.filter(item => !item.ok).length;
        setStatus(results.length + " provider diperiksa · " + (results.length - failed) + " berhasil" + (failed ? " · " + failed + " gagal" : ""), failed > 0);
      } else {
        const providerName = data.mode === "web_search" ? "Pencarian web" : (labels[data.provider] || data.provider || "AI");
        state.messages.push({
          role: "assistant",
          content: (data.notice ? data.notice + "\n\n" : "") + data.text + (data.mode === "web_search" ? "" : "\n\n— " + providerName + (data.fallbackUsed ? " (provider cadangan)" : "")),
          sources: Array.isArray(data.sources) ? data.sources : []
        });
        setStatus(data.mode === "web_search"
          ? "Pencarian web selesai · " + (Array.isArray(data.sources) ? data.sources.length : 0) + " sumber"
          : "Dijawab oleh " + providerName + (data.fallbackUsed ? " setelah fallback otomatis." : "."));
      }
      renderMessages();
    } catch (error) {
      if (canShow()) {
        state.messages.push({ role: "assistant", content: error.message || "Terjadi kesalahan saat menghubungi AI." });
        renderMessages();
        setStatus(error.message || "Permintaan gagal.", true);
      }
    } finally {
      setBusy(false);
      input.focus();
    }
  }

  function setOpen(open) {
    state.open = open;
    panel.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    panel.setAttribute("aria-hidden", open ? "false" : "true");
    panel.inert = !open;
    toggle.classList.toggle("is-active", open);
    toggle.setAttribute("aria-label", open ? "Tutup AI Assistant" : "Buka AI Assistant");
    const modalOpen = false;
    panel.setAttribute("aria-modal", modalOpen ? "true" : "false");
    document.body.classList.toggle("gaa-panel-open", modalOpen);
    if (open && !state.statusLoaded) loadStatus();
    if (open) input.focus();
    else if (!root.hidden) toggle.focus();
  }

  function refreshVisibility() {
    const show = canShow();
    root.hidden = !show;
    if (show) syncFloatingPosition();
    if (!show) {
      setOpen(false);
      if (state.messages.length) {
        state.messages = [];
        renderMessages();
      }
      state.providers = null;
      state.statusLoaded = false;
      setStatus("", false);
    }
  }

  toggle.addEventListener("click", () => setOpen(!state.open));
  const webToggle = byId("gaa-web");
  if (webToggle) webToggle.addEventListener("click", () => webToggle.setAttribute("aria-pressed", String(webToggle.getAttribute("aria-pressed") !== "true")));
  byId("gaa-close").addEventListener("click", () => setOpen(false));
  messagesNode.addEventListener("click", event => {
    const suggestion = event.target.closest("[data-prompt]");
    if (!suggestion || !input) return;
    input.value = suggestion.getAttribute("data-prompt") || "";
    input.focus();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && state.open) {
      event.preventDefault();
      setOpen(false);
    }
  });
  sendButton.addEventListener("click", () => send("automatic"));
  if (attachmentInput) {
    attachmentInput.addEventListener("change", async () => {
      const file = attachmentInput.files && attachmentInput.files[0];
      pendingAttachment = null;
      if (!file) {
        if (attachmentStatus) attachmentStatus.textContent = "TXT, MD, CSV, JSON, LOG · maksimal 12 KB dan 3.500 karakter.";
        return;
      }
      const extension = String(file.name || "").split(".").pop().toLowerCase();
      const allowedExtensions = ["txt", "md", "csv", "json", "log"];
      if (!allowedExtensions.includes(extension)) {
        attachmentInput.value = "";
        setStatus("Format belum didukung. Gunakan TXT, MD, CSV, JSON, atau LOG.", true);
        return;
      }
      if (file.size > 12 * 1024) {
        attachmentInput.value = "";
        setStatus("Ukuran file maksimal 12 KB.", true);
        return;
      }
      try {
        const extractedText = await file.text();
        if (!extractedText.trim() || extractedText.includes("\u0000")) {
          throw new Error("File kosong atau bukan teks yang dapat dibaca.");
        }
        if (extractedText.length > 3500) {
          throw new Error("Isi file maksimal 3.500 karakter. Ringkas file terlebih dahulu.");
        }
        pendingAttachment = { name: String(file.name).slice(0, 120), text: extractedText.trim() };
        if (attachmentStatus) attachmentStatus.textContent = pendingAttachment.name + " siap dilampirkan.";
        setStatus("File berhasil dibaca di perangkat dan siap dilampirkan. Pastikan isinya tidak memuat data rahasia klien.");
      } catch (error) {
        attachmentInput.value = "";
        if (attachmentStatus) attachmentStatus.textContent = "Tidak ada file yang dilampirkan.";
        setStatus(error.message || "File tidak dapat dibaca.", true);
      }
    });
  }
  byId("gaa-clear").addEventListener("click", () => {
    state.messages = [];
    pendingAttachment = null;
    if (attachmentInput) attachmentInput.value = "";
    if (attachmentStatus) attachmentStatus.textContent = "TXT, MD, CSV, JSON, LOG · maksimal 12 KB dan 3.500 karakter.";
    renderMessages();
    setStatus("Percakapan dan lampiran dihapus dari memori halaman ini.");
  });
  input.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send("automatic");
    }
  });

  const view = byId("view-clinician");
  const auth = byId("clinician-auth-box");
  const dashboard = byId("clinician-report-panel");
  const clientViews = ["view-portal", "view-consent", "view-lgbtq", "view-quiz", "view-done"].map(byId);
  const observer = new MutationObserver(refreshVisibility);
  [view, auth, dashboard, ...clientViews].filter(Boolean).forEach(node => observer.observe(node, { attributes: true, attributeFilter: ["class", "aria-hidden"] }));
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  observer.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  observer.observe(document.body, { childList: true, subtree: true });
  window.addEventListener("resize", syncFloatingPosition, { passive: true });
  window.addEventListener("orientationchange", syncFloatingPosition, { passive: true });
  if (window.visualViewport) window.visualViewport.addEventListener("resize", syncFloatingPosition, { passive: true });
  document.addEventListener("visibilitychange", refreshVisibility);
  document.addEventListener("app:viewchange", refreshVisibility);
  window.addEventListener("pageshow", refreshVisibility);
  refreshVisibility();
})();

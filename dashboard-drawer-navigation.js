(() => {
  "use strict";

  const NAV_ID = "counselor-bottom-nav";
  const OPEN_CLASS = "counselor-drawer-open";
  let historyEntryActive = false;

  // Landscape tablets use the desktop sidebar; portrait tablets and phones use the drawer.
  const isMobileDrawer = () => window.innerWidth < 900;
  const isDesktopSlide = () => window.matchMedia("(min-width: 1024px) and (orientation: landscape)").matches;

  // Enforce icon-only mode on the collapsed mobile bar at runtime. Inline
  // !important wins over legacy workspace styles that re-display labels.
  const syncNavLabels = nav => {
    if (!nav) return;
    const collapsed = (isMobileDrawer() && !document.body.classList.contains(OPEN_CLASS)) || (isDesktopSlide() && !document.body.classList.contains("counselor-sidebar-expanded"));
    const labels = nav.querySelectorAll(
      ".dashboard-nav-label, .dashboard-section-tab > span:last-child:not(.dashboard-nav-icon), .dashboard-telecounseling-link > span:last-child:not(.dashboard-nav-icon)"
    );
    labels.forEach(label => {
      if (collapsed) {
        label.hidden = true;
        label.style.setProperty("display", "none", "important");
      } else {
        label.hidden = false;
        label.style.removeProperty("display");
      }
    });
  };

  const init = () => {
    const nav = document.getElementById(NAV_ID);
    const topActions = document.getElementById("counselor-top-actions");
    const profile = document.getElementById("counselor-profile-avatar");
    if (!nav || !topActions || !profile || nav.dataset.drawerNavigationReady === "true") return false;

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.id = "counselor-nav-toggle";
    toggle.className = "counselor-nav-toggle";
    toggle.setAttribute("aria-label", "Buka navigasi utama");
    toggle.setAttribute("aria-controls", NAV_ID);
    toggle.setAttribute("aria-expanded", "false");
    toggle.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
    // The workspace redesign moves the profile out of #counselor-top-actions
    // into the header row on mobile. Insert beside the profile in its actual
    // parent instead of assuming it is still a child of the action group.
    const headerRow = profile.parentElement;
    if (!headerRow) return false;
    headerRow.insertBefore(toggle, profile);
    toggle.classList.add("counselor-desktop-nav-toggle");

    const backdrop = document.createElement("button");
    backdrop.type = "button";
    backdrop.id = "counselor-nav-backdrop";
    backdrop.className = "counselor-nav-backdrop";
    backdrop.setAttribute("aria-label", "Tutup navigasi");
    backdrop.tabIndex = -1;
    document.body.appendChild(backdrop);

    nav.setAttribute("aria-label", "Navigasi utama aplikasi");
    nav.setAttribute("aria-orientation", "vertical");

    const syncMode = () => {
      const mobile = isMobileDrawer();
      const desktopSlide = isDesktopSlide();
      document.body.classList.toggle(OPEN_CLASS, mobile && document.body.classList.contains(OPEN_CLASS));
      if (desktopSlide) {
        document.body.classList.remove(OPEN_CLASS);
        document.body.classList.remove("counselor-sidebar-expanded");
        const brand = nav.querySelector(".counselor-sidebar-brand");
        if (toggle.parentElement !== nav) nav.insertBefore(toggle, brand || nav.firstChild);
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Perluas menu");
        nav.inert = false;
        nav.removeAttribute("aria-hidden");
        backdrop.hidden = true;
      } else if (!mobile) {
        document.body.classList.remove("counselor-sidebar-expanded");
        if (toggle.parentElement !== headerRow) headerRow.insertBefore(toggle, profile);
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Navigasi utama");
        document.body.classList.remove(OPEN_CLASS);
        nav.inert = false;
        nav.removeAttribute("aria-hidden");
        backdrop.hidden = true;
      } else {
        if (toggle.parentElement !== headerRow) headerRow.insertBefore(toggle, profile);
        const open = document.body.classList.contains(OPEN_CLASS);
        nav.inert = !open;
        nav.setAttribute("aria-hidden", open ? "false" : "true");
        backdrop.hidden = !open;
        nav.setAttribute("aria-orientation", "vertical");
      }
      syncNavLabels(nav);
    };

    const close = (fromPopState = false, restoreFocus = true) => {
      const wasOpen = document.body.classList.contains(OPEN_CLASS);
      document.body.classList.remove(OPEN_CLASS);
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Buka navigasi utama");
      nav.inert = isMobileDrawer();
      nav.setAttribute("aria-hidden", isMobileDrawer() ? "true" : "false");
      backdrop.hidden = true;
      syncNavLabels(nav);
      if (wasOpen && historyEntryActive && !fromPopState) {
        historyEntryActive = false;
        window.history.back();
      } else if (fromPopState) {
        historyEntryActive = false;
      }
      if (wasOpen && restoreFocus && isMobileDrawer()) toggle.focus({ preventScroll: true });
    };

    const open = () => {
      if (!isMobileDrawer()) return;
      document.body.classList.add(OPEN_CLASS);
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Tutup navigasi utama");
      nav.inert = false;
      nav.setAttribute("aria-hidden", "false");
      backdrop.hidden = false;
      syncNavLabels(nav);
      if (!historyEntryActive) {
        try {
          window.history.pushState({ ...(window.history.state || {}), counselorDrawerOpen: true }, "", window.location.href);
          historyEntryActive = true;
        } catch (_) {}
      }
      const activeTab = nav.querySelector('[data-section][aria-selected="true"]');
      if (activeTab) activeTab.focus({ preventScroll: true });
    };

    toggle.addEventListener("click", () => {
      if (isDesktopSlide()) {
        const expanded = document.body.classList.toggle("counselor-sidebar-expanded");
        toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
        toggle.setAttribute("aria-label", expanded ? "Ciutkan menu" : "Perluas menu");
        syncNavLabels(nav);
        return;
      }
      if (document.body.classList.contains(OPEN_CLASS)) close();
      else open();
    });
    backdrop.addEventListener("click", () => close());
    document.addEventListener("click", event => {
      if (!isMobileDrawer() || !document.body.classList.contains(OPEN_CLASS)) return;
      if (event.target.closest("#" + NAV_ID + " [data-section]")) {
        // Replace the temporary drawer history state before the existing tab
        // handler pushes its own workspace state; this avoids a back/forward race.
        if (historyEntryActive) {
          historyEntryActive = false;
          try {
            window.history.replaceState({ ...(window.history.state || {}), counselorDrawerOpen: false }, "", window.location.href);
          } catch (_) {}
        }
        close(true, false);
      }
    }, true);
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && isDesktopSlide() && document.body.classList.contains("counselor-sidebar-expanded")) {
        event.preventDefault();
        document.body.classList.remove("counselor-sidebar-expanded");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Perluas menu");
        syncNavLabels(nav);
      } else if (event.key === "Escape" && document.body.classList.contains(OPEN_CLASS)) {
        event.preventDefault();
        close();
      }
    });
    window.addEventListener("popstate", () => {
      if (historyEntryActive) close(true);
    });
    window.addEventListener("resize", syncMode, { passive: true });
    window.addEventListener("orientationchange", syncMode, { passive: true });

    const labelObserver = new MutationObserver(() => syncNavLabels(nav));
    labelObserver.observe(nav, { childList: true, subtree: true });
    nav.dataset.drawerNavigationReady = "true";
    syncMode();
    return true;
  };

  if (!init()) {
    const observer = new MutationObserver(() => {
      if (init()) observer.disconnect();
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
    window.setTimeout(() => observer.disconnect(), 20000);
  }
})();
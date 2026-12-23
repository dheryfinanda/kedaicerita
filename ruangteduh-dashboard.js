(() => {
  "use strict";

  // Apply brand and notification affordances after the real dashboard mounts.
  function syncRuangTeduhShell() {
    const nav = document.getElementById("counselor-bottom-nav");
    const title = document.getElementById("counselor-workspace-top-brand");
    if (title) {
      if (title.textContent.trim() !== "Dashboard") title.textContent = "Dashboard";
      title.classList.add("ruangteduh-dashboard-title");
    }
    if (nav) nav.querySelectorAll(".dashboard-section-tab").forEach((item,index) => {
      item.style.setProperty("--rt-order", String(index));
    });

    const count = document.getElementById("counselor-notification-count");
    const notificationButton = document.getElementById("btn-counselor-notifications");
    if (count && notificationButton) {
      const unread = Number(String(count.textContent || "").replace(/[^0-9]/g,"")) > 0;
      notificationButton.classList.toggle("has-unread", unread);
    }
  }

  syncRuangTeduhShell();
  const observer = new MutationObserver(syncRuangTeduhShell);
  const nav = document.getElementById("counselor-bottom-nav");
  const topbar = document.getElementById("app-topbar");
  const count = document.getElementById("counselor-notification-count");
  if (nav) observer.observe(nav,{childList:true,subtree:true,characterData:true});
  if (topbar) observer.observe(topbar,{childList:true,subtree:true,characterData:true});
  if (count) observer.observe(count,{childList:true,characterData:true,subtree:true});
  window.addEventListener("resize",syncRuangTeduhShell,{passive:true});
})();
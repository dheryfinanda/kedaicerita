// theme-glass-violet-blue.js
// Visual-only theme helper. Does not change data, event handlers, or application flows.
(function (global) {
  "use strict";
  var SELECTOR = ".glass-panel,.glass-card,.glass-input,.glass-pill-btn,[data-accent='psych-violet'],[data-accent='cornflower']";

  function applyThemeAccents(rootEl) {
    var scope = rootEl || document;
    if (!scope || !scope.querySelectorAll) return;
    if (scope.nodeType === 1 && scope.matches && scope.matches(SELECTOR)) {
      scope.classList.add("theme-" + (
        scope.matches(".glass-panel") ? "glass-panel" :
        scope.matches(".glass-card") ? "glass-card" : "accent"
      ));
    }
    scope.querySelectorAll(SELECTOR).forEach(function (el) {
      if (el.classList.contains("glass-panel")) el.classList.add("theme-glass-panel");
      if (el.classList.contains("glass-card")) el.classList.add("theme-glass-card");
      if (el.matches("[data-accent='psych-violet']")) el.classList.add("badge-psych-violet");
      if (el.matches("[data-accent='cornflower']")) el.classList.add("btn-cornflower-solid");
    });
  }

  function start() {
    applyThemeAccents(document);
    if (!document.body || !global.MutationObserver) return;
    var observer = new MutationObserver(function (mutations) {
      mutations.forEach(function (mutation) {
        mutation.addedNodes.forEach(function (node) {
          if (node && node.nodeType === 1) applyThemeAccents(node);
        });
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
    global.ThemeGlassVioletBlue = { applyThemeAccents: applyThemeAccents, observer: observer };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})(window);

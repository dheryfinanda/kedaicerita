// sos-tele-summary.js
// Contextual SOS nudge for counselor review; does not diagnose, contact emergency services, or notify third parties.
(function (global) {
  "use strict";
  function init() {
    var suicidal = document.getElementById("risk-suicidal-ideation");
    var intent = document.getElementById("risk-intent-plan");
    var safety = document.getElementById("clinician-safety-plan");
    if (!safety || safety.dataset.sosNudgeBound === "true") return;
    safety.dataset.sosNudgeBound = "true";
    var panel = document.createElement("div");
    panel.id = "clinical-sos-nudge";
    panel.className = "hidden mt-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950";
    panel.setAttribute("role", "alert");
    panel.innerHTML = '<strong>Pengingat keselamatan (SOS Nudge)</strong><p class="mt-1">Indikator risiko ditandai. Lakukan asesmen keselamatan langsung, klarifikasi intensi/rencana/akses sarana dan faktor protektif, dokumentasikan safety plan kolaboratif, serta ikuti protokol krisis dan rujukan setempat bila ada risiko segera.</p><button type="button" class="mt-2 rounded-lg border border-amber-400 bg-white px-3 py-2 font-semibold">Tinjau Safety Plan</button>';
    var button = panel.querySelector("button");
    button.addEventListener("click", function () {
      safety.scrollIntoView({ behavior: "smooth", block: "center" });
      safety.focus({ preventScroll: true });
    });
    safety.insertAdjacentElement("afterend", panel);
    function refresh() {
      var active = Boolean((suicidal && suicidal.checked) || (intent && intent.checked));
      panel.classList.toggle("hidden", !active);
    }
    [suicidal, intent].forEach(function (node) { if (node) node.addEventListener("change", refresh); });
    refresh();
  }
  global.SOSNudge = { init: init };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})(window);

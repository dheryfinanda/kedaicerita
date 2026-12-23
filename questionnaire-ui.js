/* Shared client questionnaire interaction primitives.
 * Keep questionnaire rendering, accessibility and choice behavior consistent
 * across current and future client-facing instruments.
 */
(function (global) {
  "use strict";

  function renderChoices(container, config) {
    if (!container) return;
    var options = Array.isArray(config.options) ? config.options : [];
    container.replaceChildren();
    container.classList.add("qf-option-list");
    container.setAttribute("role", "radiogroup");
    if (config.ariaLabel) container.setAttribute("aria-label", config.ariaLabel);
    options.forEach(function (option, index) {
      var label = document.createElement("label");
      label.className = "qf-option";
      var input = document.createElement("input");
      input.type = "radio";
      input.name = String(config.name || "questionnaire-answer");
      input.value = String(option.value);
      input.checked = String(config.selectedValue) === String(option.value);
      input.disabled = config.disabled === true;
      input.setAttribute("aria-label", String(option.label));
      var text = document.createElement("span");
      text.className = "qf-option-text";
      text.textContent = String(option.label);
      label.append(input, text);
      if (option.description) {
        var description = document.createElement("small");
        description.className = "qf-option-description";
        description.textContent = String(option.description);
        label.appendChild(description);
      }
      input.addEventListener("change", function () {
        if (typeof config.onChange === "function") config.onChange(option.value);
      });
      container.appendChild(label);
    });
  }

  function updateProgress(config) {
    var current = Math.max(1, Number(config.current) || 1);
    var total = Math.max(1, Number(config.total) || 1);
    var percent = Math.min(100, Math.round((current / total) * 100));
    if (config.label) config.label.textContent = "Pertanyaan " + current + " dari " + total;
    if (config.bar) {
      config.bar.style.width = percent + "%";
      config.bar.setAttribute("aria-valuenow", String(percent));
      config.bar.setAttribute("aria-valuemin", "0");
      config.bar.setAttribute("aria-valuemax", "100");
    }
    return percent;
  }

  function apply(root) {
    if (root) root.classList.add("questionnaire-ui-active");
  }

  global.QuestionnaireUI = Object.freeze({
    renderChoices: renderChoices,
    updateProgress: updateProgress,
    apply: apply,
    version: "1.0.0"
  });
})(window);

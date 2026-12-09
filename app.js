(function () {
  "use strict";

  var trigger = document.querySelector("[data-replay-trigger]");
  var panel = document.getElementById("replay-panel");
  if (!trigger || !panel) {
    return;
  }

  var closeBtn = panel.querySelector("[data-replay-close]");
  var outputs = panel.querySelector("[data-replay-outputs]");
  var parentCard = panel.querySelector("[data-replay-card='parent']");
  var editedCard = panel.querySelector("[data-replay-card='edited']");
  var modeButtons = Array.prototype.slice.call(
    panel.querySelectorAll("[data-replay-mode]")
  );

  function setMode(mode) {
    if (!outputs || !parentCard || !editedCard) {
      return;
    }
    outputs.setAttribute("data-mode", mode);
    parentCard.hidden = mode === "edited";
    editedCard.hidden = mode === "parent";

    modeButtons.forEach(function (btn) {
      var active = btn.getAttribute("data-replay-mode") === mode;
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function openPanel(focusPanel) {
    setMode("compare");
    panel.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
    if (focusPanel) {
      panel.focus({ preventScroll: false });
    }
  }

  function closePanel(returnFocus) {
    panel.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
    if (returnFocus) {
      trigger.focus();
    }
  }

  // Progressive enhancement: collapse panel by default unless linked via #replay-panel
  if (window.location.hash === "#replay-panel") {
    openPanel(false);
  } else {
    closePanel(false);
  }

  trigger.addEventListener("click", function (event) {
    event.preventDefault();
    if (panel.hidden) {
      openPanel(true);
    } else {
      closePanel(false);
    }
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", function () {
      closePanel(true);
    });
  }

  modeButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setMode(btn.getAttribute("data-replay-mode") || "compare");
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !panel.hidden) {
      closePanel(true);
    }
  });
})();

(function () {
  "use strict";

  const SETTINGS_HASHES = ["appearance-panel", "analysis-preferences"];
  const tabs = Array.prototype.slice.call(document.querySelectorAll("[data-sc-tab]"));
  const panels = Array.prototype.slice.call(document.querySelectorAll("[data-sc-tab-panel]"));

  function tabButton(id) {
    for (let index = 0; index < tabs.length; index += 1) {
      if (tabs[index].getAttribute("data-sc-tab") === id) return tabs[index];
    }
    return null;
  }

  function activate(id, options) {
    if (!id) return false;
    if (!tabButton(id)) return false;
    tabs.forEach(function (button) {
      const active = button.getAttribute("data-sc-tab") === id;
      button.classList.toggle("active", active);
      button.setAttribute("aria-selected", String(active));
      button.setAttribute("tabindex", active ? "0" : "-1");
    });
    panels.forEach(function (panel) {
      const active = panel.getAttribute("data-sc-tab-panel") === id;
      panel.hidden = !active;
    });
    if (options && options.focus) {
      const button = tabButton(id);
      if (button && typeof button.focus === "function") button.focus();
    }
    return true;
  }

  function activateSettingsFromHash() {
    const id = (location.hash || "").slice(1);
    if (SETTINGS_HASHES.indexOf(id) === -1) return;
    activate("settings");
    const panel = document.getElementById(id);
    if (!panel || panel.tagName.toLowerCase() !== "details") return;
    panel.open = true;
    requestAnimationFrame(function () {
      if (typeof panel.scrollIntoView === "function") panel.scrollIntoView({ block: "start", behavior: "smooth" });
    });
  }

  tabs.forEach(function (button, index) {
    button.addEventListener("click", function () {
      activate(button.getAttribute("data-sc-tab"));
    });
    button.addEventListener("keydown", function (event) {
      let next = -1;
      if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      if (next < 0) return;
      event.preventDefault();
      const target = tabs[next];
      activate(target.getAttribute("data-sc-tab"), { focus: true });
    });
  });

  document.addEventListener("click", function (event) {
    const routineTabTrigger = event.target && event.target.closest ? event.target.closest("#routine-start-from-tab") : null;
    if (routineTabTrigger) {
      const start = document.getElementById("btn-daily-routine");
      if (start) start.click();
      return;
    }
    const redemptionTrigger = event.target && event.target.closest ? event.target.closest("#btn-redemption-challenge") : null;
    if (redemptionTrigger) {
      activate("routine");
      return;
    }
    const trigger = event.target && event.target.closest ? event.target.closest("#btn-daily-routine") : null;
    if (!trigger) return;
    activate("routine");
  }, true);

  function setEngineProgress(value, state) {
    const progress = document.getElementById("engine-progress");
    if (!progress) return;
    progress.setAttribute("aria-valuenow", String(value));
    progress.classList.toggle("is-ready", state === "ready");
    progress.classList.toggle("is-slow", state === "slow");
  }

  document.addEventListener("supachess:engine-ready", function () {
    setEngineProgress(100, "ready");
  });

  if (document.body && document.body.dataset.engineReady === "1") setEngineProgress(100, "ready");

  window.setTimeout(function () {
    if (document.body.dataset.engineReady === "1") return;
    setEngineProgress(45, "slow");
    const label = document.getElementById("engine-label");
    if (label && /préparation/i.test(label.textContent || "")) {
      label.textContent = "Stockfish WASM — préparation lente (l’échiquier reste jouable)";
    }
  }, 15000);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      activate("play");
      activateSettingsFromHash();
    }, { once: true });
  } else {
    activate("play");
    activateSettingsFromHash();
  }

  window.addEventListener("hashchange", activateSettingsFromHash);

  window.SupachessProShell = {
    activateTab: activate,
    tabs: tabs
  };
})();

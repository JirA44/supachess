/* Dimensions du plateau et des panneaux, conservées sur cet appareil. */
(() => {
  "use strict";
  const key = "supachess.workspace-layout.v1";
  const root = document.documentElement;
  const clamp = (n, min, max, fallback) => Number.isFinite(Number(n))
    ? Math.max(min, Math.min(max, Math.round(Number(n)))) : fallback;
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(key) || "{}") || {}; } catch (_) {}
  const layout = {
    board: saved.board ? clamp(saved.board, 320, 1400, 900) : null,
    sidebar: clamp(saved.sidebar ?? 410, 280, 800, 410),
    locked: Boolean(saved.locked),
    panels: saved.panels && typeof saved.panels === "object" ? saved.panels : {},
  };
  const panels = [...document.querySelectorAll(".sc-tab-panel > .panel")];
  const names = new Map();
  panels.forEach((panel, index) => {
    const id = panel.id || "panel-" + index;
    panel.dataset.workspacePanel = id;
    names.set(id, panel.querySelector("h2, h3")?.textContent.trim() || id);
  });
  const byId = id => document.getElementById(id);
  const board = byId("workspace-board-size"), sidebar = byId("workspace-sidebar-size");
  const locked = byId("workspace-layout-lock"), select = byId("workspace-panel-select");
  const width = byId("workspace-panel-width"), height = byId("workspace-panel-height");
  const boardWrapper = document.querySelector(".sc-board-wrapper");
  function fitBoardToViewport() {
    if (!boardWrapper) return;
    const board = boardWrapper.querySelector("#board");
    const top = (board || boardWrapper).getBoundingClientRect().top + window.scrollY;
    const viewport = window.visualViewport?.height || window.innerHeight;
    const fit = Math.max(160, viewport - Math.max(0, top) - 20) + "px";
    if (root.style.getPropertyValue("--sc-board-fit") !== fit) root.style.setProperty("--sc-board-fit", fit);
  }
  window.addEventListener("resize", fitBoardToViewport);
  window.visualViewport?.addEventListener("resize", fitBoardToViewport);
  requestAnimationFrame(fitBoardToViewport);
  document.fonts?.ready.then(fitBoardToViewport);
  window.addEventListener("load", fitBoardToViewport);
  document.addEventListener("supachess:engine-ready", fitBoardToViewport);
  if (typeof ResizeObserver !== "undefined") {
    const header = document.querySelector("header");
    if (header) new ResizeObserver(() => requestAnimationFrame(fitBoardToViewport)).observe(header);
  }
  if (!board || !sidebar || !locked || !select || !width || !height) return;
  for (const [id, name] of names) select.add(new Option(name, id));
  function apply(save = true) {
    if (layout.board) {
      root.style.setProperty("--sc-board-max", layout.board + "px");
      root.dataset.customBoardSize = "true";
    } else {
      root.style.removeProperty("--sc-board-max");
      delete root.dataset.customBoardSize;
    }
    root.style.setProperty("--sc-sidebar-width", layout.sidebar + "px");
    for (const panel of panels) {
      const size = layout.panels[panel.dataset.workspacePanel] || {};
      panel.style.width = size.width ? clamp(size.width, 30, 100, 100) + "%" : "";
      panel.style.height = size.height ? clamp(size.height, 120, 1600, 120) + "px" : "";
      panel.classList.toggle("workspace-sized-panel", Boolean(size.height));
    }
    board.value = layout.board || ({ compact: 560, normal: 700, large: 900, max: 1120 }[root.dataset.boardSize] || 900);
    sidebar.value = layout.sidebar;
    locked.checked = layout.locked;
    root.dataset.workspaceLocked = String(layout.locked);
    for (const control of [board, sidebar, width, height, byId("sel-board-size")]) {
      if (control) control.disabled = layout.locked;
    }
    byId("workspace-board-value").textContent = board.value + " px";
    byId("workspace-sidebar-value").textContent = sidebar.value + " px";
    syncPanel();
    if (save) try { localStorage.setItem(key, JSON.stringify(layout)); } catch (_) {}
  }
  function syncPanel() {
    const size = layout.panels[select.value] || {};
    width.value = size.width || 100;
    height.value = size.height || 0;
    byId("workspace-panel-width-value").textContent = width.value + " %";
    byId("workspace-panel-height-value").textContent = Number(height.value) ? height.value + " px" : "Automatique";
  }
  board.addEventListener("input", () => { layout.board = Number(board.value); apply(); });
  sidebar.addEventListener("input", () => { layout.sidebar = Number(sidebar.value); apply(); });
  locked.addEventListener("change", () => { layout.locked = locked.checked; apply(); });
  select.addEventListener("change", syncPanel);
  for (const [control, property] of [[width, "width"], [height, "height"]]) {
    control.addEventListener("input", () => {
      if (!select.value) return;
      layout.panels[select.value] = { ...layout.panels[select.value], [property]: Number(control.value) };
      apply();
    });
  }
  byId("sel-board-size")?.addEventListener("change", () => { layout.board = null; apply(); });
  byId("workspace-layout-reset")?.addEventListener("click", () => {
    layout.board = null; layout.sidebar = 410; layout.panels = {}; layout.locked = false; apply();
  });
  byId("workspace-shortcuts")?.addEventListener("click", event => window.SupaKeyboardShortcuts?.open(event.currentTarget));
  apply(false);
})();

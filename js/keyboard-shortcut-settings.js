/* Fenêtre de réglage centralisée pour tous les raccourcis SupaChess. */
(function (root) {
  "use strict";

  const STORAGE_KEY = "supachess.keyboardShortcuts.v2";
  const DEFAULTS = Object.freeze({
    w: Object.freeze({
      brilliant: Object.freeze(["a", "z"]), best: Object.freeze(["q", "s"]),
      "very-good": Object.freeze(["w", "x"]), good: Object.freeze(["e", "r"]),
      ok: Object.freeze(["d", "f"]), inaccuracy: Object.freeze(["c", "v"]),
      error: Object.freeze(["t", "y"]), blunder: Object.freeze(["g", "h"]),
    }),
    b: Object.freeze({
      brilliant: Object.freeze(["b", "n"]), best: Object.freeze(["u", "i"]),
      "very-good": Object.freeze(["j", "k"]), good: Object.freeze([",", ";"]),
      ok: Object.freeze(["o", "p"]), inaccuracy: Object.freeze(["l", "m"]),
      error: Object.freeze([":", "!"]), blunder: Object.freeze(["^", "$"]),
    }),
    replay: Object.freeze({ previous: "ArrowLeft", next: "ArrowRight" }),
    corrections: Object.freeze(["Numpad1", "Numpad2", "Numpad3", "Numpad4", "Numpad5", "Numpad6", "Numpad7", "Numpad8", "Numpad9", "Numpad0"]),
    closeProfile: "Escape",
  });
  const LAYOUT_STORAGE_KEY = "supachess.keyboardLayoutPreset.v1";
  const LAYOUT_PRESETS = Object.freeze({
    azerty: Object.freeze({ label: "AZERTY · France", rows: Object.freeze(["azertyuiop", "qsdfghjklm", "wxcvbn,;:!"]) }),
    qwerty: Object.freeze({ label: "QWERTY · US / UK", rows: Object.freeze(["qwertyuiop", "asdfghjkl;", "zxcvbnm,./"]) }),
    qwertz: Object.freeze({ label: "QWERTZ · Allemagne", rows: Object.freeze(["qwertzuiop", "asdfghjklö", "yxcvbnm,.-"]) }),
  });
  const TYPE_LABELS = Object.freeze({
    brilliant: "Brillant", best: "Meilleur coup", "very-good": "Très bon coup",
    good: "Bon coup", ok: "Coup OK", inaccuracy: "Imprécision",
    error: "Erreur", blunder: "Gaffe",
  });
  const SPECIAL_KEYS = new Set(["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Escape", "Enter", "Home", "End", "PageUp", "PageDown", ...Array.from({ length: 12 }, (_, i) => "F" + (i + 1))]);
  const OPENER_KEY = "supachess.shortcutOpener.v1";
  function readOpener() {
    try {
      const pair = JSON.parse(root.localStorage.getItem(OPENER_KEY) || "null");
      if (Array.isArray(pair) && pair.length === 2 && pair.every(token => normalizeToken(token))) return pair;
    } catch (_) {}
    return ["F2", "F2"];
  }

  function normalizeToken(token) {
    if (typeof token !== "string") return null;
    if (/^Numpad[0-9]$/.test(token) || SPECIAL_KEYS.has(token)) return token;
    if (token.length === 1 && !/\s/.test(token)) return token.toLocaleLowerCase("fr");
    return null;
  }

  function tokenFromEvent(event) {
    if (/^Numpad[0-9]$/.test(event.code || "")) return event.code;
    if (SPECIAL_KEYS.has(event.code)) return event.code;
    return normalizeToken(event.key);
  }

  function keyLabel(token) {
    const names = { ArrowLeft: "←", ArrowRight: "→", ArrowUp: "↑", ArrowDown: "↓", Escape: "Échap", Enter: "Entrée", Home: "Début", End: "Fin", PageUp: "Page ↑", PageDown: "Page ↓" };
    if (names[token]) return names[token];
    if (/^Numpad[0-9]$/.test(token)) return "Pavé " + token.slice(-1);
    return String(token).toLocaleUpperCase("fr");
  }

  function cloneDefaults() {
    return {
      w: Object.fromEntries(Object.entries(DEFAULTS.w).map(([category, pair]) => [category, [...pair]])),
      b: Object.fromEntries(Object.entries(DEFAULTS.b).map(([category, pair]) => [category, [...pair]])),
      replay: { ...DEFAULTS.replay },
      corrections: [...DEFAULTS.corrections],
      closeProfile: DEFAULTS.closeProfile,
    };
  }

  function allBindings(bindings) {
    const values = [];
    for (const side of ["w", "b"]) for (const pair of Object.values(bindings[side])) values.push(...pair);
    values.push(bindings.replay.previous, bindings.replay.next, ...bindings.corrections, bindings.closeProfile);
    return values;
  }

  function readBindings() {
    let saved = null;
    try { saved = JSON.parse(root.localStorage.getItem(STORAGE_KEY) || root.localStorage.getItem("supachess.moveGradeShortcuts.v1") || "null"); } catch (_) {}
    const result = saved ? cloneDefaults() : (buildPreset(currentLayout()) || cloneDefaults());
    for (const side of ["w", "b"]) for (const [category, pair] of Object.entries(result[side])) {
      const candidate = saved && saved[side] && saved[side][category];
      result[side][category] = pair.map((fallback, index) => normalizeToken(candidate && candidate[index]) || fallback);
    }
    for (const key of ["previous", "next"]) result.replay[key] = normalizeToken(saved && saved.replay && saved.replay[key]) || result.replay[key];
    if (saved && Array.isArray(saved.corrections) && saved.corrections.length === result.corrections.length) {
      result.corrections = saved.corrections.map((token, index) => normalizeToken(token) || DEFAULTS.corrections[index]);
    }
    result.closeProfile = normalizeToken(saved && saved.closeProfile) || DEFAULTS.closeProfile;
    const values = allBindings(result);
    return new Set(values).size === values.length ? result : (buildPreset(currentLayout()) || cloneDefaults());
  }

  function assignBinding(bindings, id, token) {
    const parts = String(id || "").split(":");
    if (parts[0] === "grade" && parts.length === 4 && ["w", "b"].includes(parts[1]) && bindings[parts[1]][parts[2]]) {
      const index = Number(parts[3]);
      if (index === 0 || index === 1) { bindings[parts[1]][parts[2]][index] = token; return true; }
    }
    if (parts[0] === "replay" && ["previous", "next"].includes(parts[1])) { bindings.replay[parts[1]] = token; return true; }
    if (parts[0] === "correction" && Number.isInteger(Number(parts[1])) && Number(parts[1]) >= 0 && Number(parts[1]) < 10) {
      bindings.corrections[Number(parts[1])] = token; return true;
    }
    if (id === "closeProfile") { bindings.closeProfile = token; return true; }
    return false;
  }

  function saveBinding(id, rawToken) {
    const token = normalizeToken(rawToken);
    if (!token) return { ok: false, message: "Choisis une touche imprimable ou une touche de navigation." };
    const next = readBindings();
    if (!assignBinding(next, id, token)) return { ok: false, message: "Ce raccourci n’existe pas." };
    const values = allBindings(next);
    if (new Set(values).size !== values.length) return { ok: false, message: "Cette touche est déjà attribuée. Choisis-en une autre." };
    try {
      root.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      root.localStorage.setItem(LAYOUT_STORAGE_KEY, "custom");
    }
    catch (_) { return { ok: false, message: "Impossible d’enregistrer ce réglage sur cet appareil." }; }
    root.dispatchEvent(new CustomEvent("supachess:shortcuts-changed", { detail: next }));
    return { ok: true, token };
  }

  function presetKeyMap(layout) {
    const sourceRows = LAYOUT_PRESETS.azerty.rows;
    const targetRows = layout.rows;
    const keyMap = new Map();
    sourceRows.forEach((row, rowIndex) => {
      [...row].forEach((key, keyIndex) => {
        if (targetRows[rowIndex][keyIndex]) keyMap.set(key, targetRows[rowIndex][keyIndex]);
      });
    });
    return keyMap;
  }

  function buildPreset(id) {
    const layout = LAYOUT_PRESETS[id];
    if (!layout) return null;
    const bindings = cloneDefaults();
    const keyMap = presetKeyMap(layout);
    for (const side of ["w", "b"]) for (const pair of Object.values(bindings[side])) {
      for (let index = 0; index < pair.length; index++) pair[index] = keyMap.get(pair[index]) || pair[index];
    }
    const values = allBindings(bindings);
    return new Set(values).size === values.length ? bindings : null;
  }

  let detectedLayoutId = null;
  function localeLayoutFallback() {
    const locale = String(root.navigator && (root.navigator.language || root.navigator.userLanguage) || "").toLowerCase();
    if (!locale) return "azerty";
    if (/^(de|cs|sk|hu|sl|hr)(-|$)/.test(locale) || /^fr-(ch|lu)(-|$)/.test(locale)) return "qwertz";
    if (/^fr(-|$)/.test(locale) && !/^fr-ca(-|$)/.test(locale)) return "azerty";
    return "qwerty";
  }
  function detectLayoutFromMap(layoutMap) {
    if (!layoutMap || typeof layoutMap.get !== "function") return null;
    const key = (code) => normalizeToken(layoutMap.get(code) || "");
    const a = key("KeyA"), q = key("KeyQ"), y = key("KeyY"), z = key("KeyZ");
    if (a === "q" && q === "a") return "azerty";
    if (y === "z" && z === "y") return "qwertz";
    if (a === "a" && q === "q") return "qwerty";
    return null;
  }
  function hasSavedShortcutChoice() {
    try {
      return root.localStorage.getItem(LAYOUT_STORAGE_KEY) !== null ||
        !!(root.localStorage.getItem(STORAGE_KEY) || root.localStorage.getItem("supachess.moveGradeShortcuts.v1"));
    } catch (_) { return false; }
  }
  function currentLayout() {
    let savedPreset = null, hasSavedBindings = false;
    try {
      savedPreset = root.localStorage.getItem(LAYOUT_STORAGE_KEY);
      hasSavedBindings = !!(root.localStorage.getItem(STORAGE_KEY) || root.localStorage.getItem("supachess.moveGradeShortcuts.v1"));
    } catch (_) {}
    if (savedPreset === "custom") return "custom";
    if (LAYOUT_PRESETS[savedPreset]) return savedPreset;
    if (hasSavedBindings) return "custom";
    return detectedLayoutId || localeLayoutFallback();
  }
  function detectKeyboardLayout() {
    const keyboard = root.navigator && root.navigator.keyboard;
    if (keyboard && typeof keyboard.getLayoutMap === "function") {
      return Promise.resolve().then(() => keyboard.getLayoutMap())
        .then((layoutMap) => detectLayoutFromMap(layoutMap) || localeLayoutFallback())
        .catch(() => localeLayoutFallback());
    }
    return Promise.resolve(localeLayoutFallback());
  }
  function autoDetectDefaultLayout() {
    if (hasSavedShortcutChoice()) return Promise.resolve(currentLayout());
    return detectKeyboardLayout().then((layout) => {
      detectedLayoutId = LAYOUT_PRESETS[layout] ? layout : localeLayoutFallback();
      // If the player picked a grid while detection was pending, keep that choice.
      if (hasSavedShortcutChoice()) return currentLayout();
      const result = applyPreset(detectedLayoutId);
      return result.ok ? detectedLayoutId : detectedLayoutId;
    });
  }

  function applyPreset(id) {
    const bindings = buildPreset(id);
    if (!bindings) return { ok: false, message: "Ce préréglage de clavier n’est pas disponible." };
    let previousBindings = null, previousLayout = null;
    try {
      previousBindings = root.localStorage.getItem(STORAGE_KEY);
      previousLayout = root.localStorage.getItem(LAYOUT_STORAGE_KEY);
      root.localStorage.setItem(STORAGE_KEY, JSON.stringify(bindings));
      root.localStorage.setItem(LAYOUT_STORAGE_KEY, id);
    } catch (_) {
      try {
        if (previousBindings === null) root.localStorage.removeItem(STORAGE_KEY);
        else root.localStorage.setItem(STORAGE_KEY, previousBindings);
        if (previousLayout === null) root.localStorage.removeItem(LAYOUT_STORAGE_KEY);
        else root.localStorage.setItem(LAYOUT_STORAGE_KEY, previousLayout);
      } catch (_restoreError) {}
      return { ok: false, message: "Impossible d’enregistrer ce préréglage sur cet appareil." };
    }
    root.dispatchEvent(new CustomEvent("supachess:shortcuts-changed", { detail: bindings }));
    return { ok: true, layout: id };
  }

  function resetBindings() {
    try {
      root.localStorage.removeItem(STORAGE_KEY);
      root.localStorage.removeItem("supachess.moveGradeShortcuts.v1");
      root.localStorage.removeItem(LAYOUT_STORAGE_KEY);
      root.localStorage.removeItem(OPENER_KEY);
    } catch (_) { return false; }
    root.dispatchEvent(new CustomEvent("supachess:shortcuts-changed", { detail: readBindings() }));
    return true;
  }

  function matchesEvent(event, token) {
    if (/^Numpad[0-9]$/.test(token) || SPECIAL_KEYS.has(token)) return event.code === token;
    return normalizeToken(event.key) === token;
  }

  function renderSettings(container) {
    if (!container || container.querySelector("[data-keyboard-shortcut-opener]")) return;
    const panel = document.createElement("section");
    panel.dataset.keyboardShortcutOpener = "true";
    panel.style.cssText = "margin-top:20px;padding:16px;border:1px solid #52657d;border-radius:12px;background:#111827;color:#f5f7fa";
    panel.innerHTML = '<h3 style="margin:0 0 6px;color:#fff">Configurer les raccourcis clavier</h3><p style="margin:0 0 12px;color:#d5deea">SupaChess détecte d’abord la disposition du clavier si le navigateur le permet. Tu peux ensuite choisir AZERTY, QWERTY ou QWERTZ et personnaliser chaque touche.</p><button type="button" data-open-shortcuts aria-label="Ouvrir les raccourcis et les grilles de clavier" style="min-height:42px;padding:9px 14px;border:1px solid #8ba5c2;border-radius:8px;background:#26364a;color:#fff;font-weight:800;cursor:pointer">Ouvrir les raccourcis et grilles</button>';
    panel.querySelector("[data-open-shortcuts]").addEventListener("click", () => openSettingsWindow(panel.querySelector("[data-open-shortcuts]")));
    const profileHeader = container.firstElementChild;
    if (profileHeader && profileHeader.nextSibling) container.insertBefore(panel, profileHeader.nextSibling);
    else container.appendChild(panel);
  }

  function openSettingsWindow(returnFocus) {
    if (document.querySelector("[data-shortcut-window]")) return;
    const overlay = document.createElement("div");
    overlay.dataset.shortcutWindow = "true";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-labelledby", "shortcut-window-title");
    overlay.style.cssText = "position:fixed;inset:0;z-index:10020;background:rgba(0,0,0,.82);display:flex;align-items:center;justify-content:center;padding:14px;overflow:auto";
    const box = document.createElement("section");
    box.style.cssText = "box-sizing:border-box;width:min(900px,100%);max-height:92vh;overflow:auto;padding:20px;background:#172131;color:#f5f7fa;border:1px solid #68b5ff;border-radius:16px;box-shadow:0 18px 60px rgba(0,0,0,.65)";
    box.innerHTML = '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px"><div><h2 id="shortcut-window-title" style="margin:0;color:#fff">Tous les raccourcis clavier</h2><p style="margin:5px 0 0;color:#d5deea">Clique une touche puis appuie sur la nouvelle. Les réglages restent sur cet appareil.</p></div><button type="button" data-shortcut-close aria-label="Fermer les raccourcis clavier" style="min-width:42px;min-height:42px;border:1px solid #8797aa;border-radius:8px;background:#26364a;color:#fff;font-size:24px;cursor:pointer">×</button></div><section data-shortcut-presets style="margin-top:16px;padding:14px;border:1px solid #52657d;border-radius:10px;background:#1b2636"><h3 style="margin:0 0 6px;color:#fff">Préréglages selon le clavier</h3><p style="margin:0 0 8px;color:#d5deea">La liste ci-dessous montre les raccourcis déjà attribués. Choisir un préréglage remplace toutes les touches par une grille adaptée; tu pourras ensuite personnaliser chaque touche.</p><p data-shortcut-layout-status role="status" style="margin:0 0 10px;color:#a8eaff"></p><div style="display:flex;flex-wrap:wrap;gap:8px"><button type="button" data-layout-preset="azerty" style="min-height:40px;padding:8px 12px;border:1px solid #8ba5c2;border-radius:8px;background:#26364a;color:#fff;font-weight:800;cursor:pointer">AZERTY · A/Z · Q/S · W/X</button><button type="button" data-layout-preset="qwerty" style="min-height:40px;padding:8px 12px;border:1px solid #8ba5c2;border-radius:8px;background:#26364a;color:#fff;font-weight:800;cursor:pointer">QWERTY · Q/W · A/S · Z/X</button><button type="button" data-layout-preset="qwertz" style="min-height:40px;padding:8px 12px;border:1px solid #8ba5c2;border-radius:8px;background:#26364a;color:#fff;font-weight:800;cursor:pointer">QWERTZ · Q/W · A/S · Y/X</button></div><details style="margin-top:10px;color:#e9eef5"><summary style="cursor:pointer;font-weight:800">Voir la grille de raccourcis préfaits (AZERTY)</summary><p style="margin:8px 0 4px"><b>Blancs :</b> Brillant A/Z · Meilleur Q/S · Très bon W/X · Bon E/R · OK D/F · Imprécision C/V · Erreur T/Y · Gaffe G/H.</p><p style="margin:4px 0"><b>Noirs :</b> Brillant B/N · Meilleur U/I · Très bon J/K · Bon ,/; · OK O/P · Imprécision L/M · Erreur :/! · Gaffe ^/$.</p><p style="margin:4px 0 0"><b>Navigation :</b> ← / → · <b>Corriger une partie :</b> pavé numérique 1–9, puis 0 pour la dixième · <b>Fermer :</b> Échap. Pour chaque paire, la première touche va au demi-coup précédent et la seconde au suivant.</p></details></section><div data-shortcut-groups style="display:grid;gap:14px;margin-top:16px"></div><p data-shortcut-status role="status" aria-live="polite" style="min-height:1.4em;color:#a8eaff;margin:12px 0"></p><button type="button" data-shortcut-reset style="min-height:42px;padding:9px 14px;border:1px solid #8ba5c2;border-radius:8px;background:#26364a;color:#fff;font-weight:800;cursor:pointer">Rétablir tous les raccourcis par défaut</button>';
    overlay.appendChild(box);
    document.body.appendChild(overlay);

    const groups = box.querySelector("[data-shortcut-groups]");
    const opener = document.createElement("section");
    opener.innerHTML = '<h3>Ouvrir cette fenêtre au clavier</h3><p>Appuie sur les deux touches dans l’ordre, à moins d’une seconde d’intervalle.</p><div data-opener-buttons></div>';
    groups.before(opener);
    const openerButtons = opener.querySelector("[data-opener-buttons]");
    readOpener().forEach((token, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = "Touche " + (index + 1) + " · " + keyLabel(token);
      button.addEventListener("click", () => {
        button.textContent = "Appuie sur une touche…";
        const capture = event => {
          event.preventDefault();
          event.stopImmediatePropagation();
          const value = tokenFromEvent(event);
          if (!value || event.ctrlKey || event.altKey || event.metaKey) {
            button.textContent = "Touche " + (index + 1) + " · " + keyLabel(readOpener()[index]);
            return;
          }
          const pair = readOpener();
          pair[index] = value;
          try { root.localStorage.setItem(OPENER_KEY, JSON.stringify(pair)); } catch (_) {}
          button.textContent = "Touche " + (index + 1) + " · " + keyLabel(value);
        };
        button.addEventListener("keydown", capture, { once: true });
        button.focus();
      });
      openerButtons.appendChild(button);
    });
    const names = { w: "Joueur 1 · Blancs", b: "Joueur 2 · Noirs" };
    for (const side of ["w", "b"]) {
      addGroup(groups, names[side], Object.keys(DEFAULTS[side]).flatMap((category) => [
        { id: "grade:" + side + ":" + category + ":0", label: TYPE_LABELS[category] + " · demi-coup précédent" },
        { id: "grade:" + side + ":" + category + ":1", label: TYPE_LABELS[category] + " · demi-coup suivant" },
      ]));
    }
    addGroup(groups, "Navigation dans la partie", [
      { id: "replay:previous", label: "Demi-coup précédent" },
      { id: "replay:next", label: "Demi-coup suivant" },
    ]);
    addGroup(groups, "Aller à la correction d’une partie", Array.from({ length: 10 }, (_, index) => ({
      id: "correction:" + index, label: index === 9 ? "Dixième partie · Correction" : (index + 1) + (index === 0 ? "re partie" : "e partie") + " · Correction",
    })));
    addGroup(groups, "Fenêtres", [{ id: "closeProfile", label: "Fermer le profil ou la fenêtre ouverte" }]);

    box.querySelectorAll("[data-layout-preset]").forEach((button) => {
      button.addEventListener("click", () => {
        const result = applyPreset(button.dataset.layoutPreset);
        box.querySelector("[data-shortcut-status]").textContent = result.ok
          ? "Préréglage " + LAYOUT_PRESETS[result.layout].label + " appliqué. Les touches peuvent encore être personnalisées."
          : result.message;
        refreshWindow(overlay);
      });
    });

    box.querySelector("[data-shortcut-close]").addEventListener("click", () => closeSettingsWindow(overlay, returnFocus));
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) closeSettingsWindow(overlay, returnFocus);
    });
    box.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") return;
      const focusables = [...box.querySelectorAll("button:not([disabled])")];
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    });
    box.querySelector("[data-shortcut-reset]").addEventListener("click", () => {
      if (!resetBindings()) box.querySelector("[data-shortcut-status]").textContent = "Impossible de rétablir les raccourcis sur cet appareil.";
      else box.querySelector("[data-shortcut-status]").textContent = "Tous les raccourcis par défaut sont rétablis.";
      refreshWindow(overlay);
    });
    overlay.querySelector("[data-shortcut-close]").focus();
    overlay._returnFocus = returnFocus;
  }

  function addGroup(parent, title, actions) {
    const section = document.createElement("section");
    section.style.cssText = "padding:12px;border:1px solid #40536b;border-radius:10px;background:#1b2636";
    const heading = document.createElement("h3");
    heading.textContent = title;
    heading.style.cssText = "margin:0 0 8px;color:#fff;font-size:1.02rem";
    section.appendChild(heading);
    const grid = document.createElement("div");
    grid.style.cssText = "display:grid;grid-template-columns:minmax(150px,1fr) auto;gap:6px 10px;align-items:center";
    for (const action of actions) {
      const label = document.createElement("span");
      label.textContent = action.label;
      label.style.cssText = "color:#e9eef5;font-weight:700";
      grid.appendChild(label);
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.shortcutCapture = action.id;
      button.style.cssText = "min-width:58px;min-height:38px;padding:6px 9px;border:1px solid #8ba5c2;border-radius:7px;background:#25364a;color:#fff;font-size:.95rem;font-weight:800;cursor:pointer";
      button.setAttribute("aria-label", action.label + " ; cliquer puis appuyer sur une touche");
      button.addEventListener("click", () => {
        const overlay = button.closest("[data-shortcut-window]");
        overlay.querySelectorAll("[data-shortcut-capture]").forEach((item) => { item.dataset.waiting = "false"; });
        button.dataset.waiting = "true";
        overlay.querySelector("[data-shortcut-status]").textContent = "Appuie sur la touche à attribuer à « " + action.label + " ».";
        refreshWindow(overlay);
        button.focus();
      });
      button.addEventListener("keydown", (event) => {
        if (button.dataset.waiting !== "true") return;
        if (event.key === "Tab") {
          button.dataset.waiting = "false";
          refreshWindow(button.closest("[data-shortcut-window]"));
          return;
        }
        event.preventDefault();
        event.stopImmediatePropagation();
        const overlay = button.closest("[data-shortcut-window]");
        if (event.key === "Escape") {
          button.dataset.waiting = "false";
          overlay.querySelector("[data-shortcut-status]").textContent = "Modification annulée.";
          refreshWindow(overlay);
          return;
        }
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        const result = saveBinding(action.id, tokenFromEvent(event));
        overlay.querySelector("[data-shortcut-status]").textContent = result.ok
          ? "Raccourci enregistré : " + keyLabel(result.token) + "."
          : result.message;
        button.dataset.waiting = "false";
        refreshWindow(overlay);
      });
      grid.appendChild(button);
    }
    section.appendChild(grid);
    parent.appendChild(section);
  }

  function refreshWindow(overlay) {
    if (!overlay) return;
    const bindings = readBindings();
    const selectedLayout = currentLayout();
    const layoutStatus = overlay.querySelector("[data-shortcut-layout-status]");
    if (layoutStatus) layoutStatus.textContent = "Grille active : " + (selectedLayout === "custom" ? "personnalisée" : LAYOUT_PRESETS[selectedLayout].label) + ".";
    for (const button of overlay.querySelectorAll("[data-layout-preset]")) {
      const selected = button.dataset.layoutPreset === selectedLayout;
      button.setAttribute("aria-pressed", String(selected));
      button.style.outline = selected ? "2px solid #a8eaff" : "none";
    }
    for (const button of overlay.querySelectorAll("[data-shortcut-capture]")) {
      const id = button.dataset.shortcutCapture;
      let value;
      const parts = id.split(":");
      if (parts[0] === "grade") value = bindings[parts[1]][parts[2]][Number(parts[3])];
      else if (parts[0] === "replay") value = bindings.replay[parts[1]];
      else if (parts[0] === "correction") value = bindings.corrections[Number(parts[1])];
      else value = bindings.closeProfile;
      button.textContent = button.dataset.waiting === "true" ? "…" : keyLabel(value);
      button.setAttribute("aria-pressed", String(button.dataset.waiting === "true"));
      button.title = "Raccourci actuel : " + keyLabel(value);
    }
  }

  function closeSettingsWindow(overlay, returnFocus) {
    if (!overlay) return;
    overlay.remove();
    (returnFocus || document.querySelector("[data-open-shortcuts]"))?.focus();
  }

  let firstPress = null;
  document.addEventListener("keydown", event => {
    if (event.repeat || event.ctrlKey || event.altKey || event.metaKey ||
        document.querySelector("[data-shortcut-window]") ||
        (event.target?.closest?.("input,textarea,select,[contenteditable=true]") && !/^F([1-9]|1[0-2])$/.test(event.code))) return;
    const pair = readOpener(), now = Date.now();
    if (firstPress !== null && now - firstPress <= 1000 && matchesEvent(event, pair[1])) {
      firstPress = null;
      event.preventDefault();
      event.stopImmediatePropagation();
      openSettingsWindow(document.activeElement);
    } else if (matchesEvent(event, pair[0])) {
      firstPress = now;
      event.preventDefault();
      event.stopImmediatePropagation();
    } else firstPress = null;
  }, true);
  document.addEventListener("keydown", (event) => {
    const overlay = document.querySelector("[data-shortcut-window]");
    if (!overlay || !matchesEvent(event, readBindings().closeProfile)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    closeSettingsWindow(overlay, overlay._returnFocus);
  });

  const ready = autoDetectDefaultLayout();
  root.SupaKeyboardShortcuts = {
    STORAGE_KEY, LAYOUT_STORAGE_KEY, DEFAULTS, LAYOUT_PRESETS, getBindings: readBindings, saveBinding, resetBindings,
    normalizeToken, tokenFromEvent, matchesEvent, keyLabel, buildPreset, currentLayout, applyPreset, renderSettings, refreshWindow, open: openSettingsWindow, readOpener,
    detectLayoutFromMap, detectKeyboardLayout, autoDetectDefaultLayout, ready,
  };
})(window);

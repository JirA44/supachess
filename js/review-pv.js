/* Navigation indépendante dans la variante calculée pendant la relecture. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.SupaReviewPv = api.createViewer(root, typeof Chess !== "undefined" ? Chess : root.Chess);
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function mateDescription(line, sideIsWhite) {
    if (!line || !Number.isFinite(line.mate)) return "";
    if (line.mate === 0) return "Échec et mat";
    const whiteWins = (line.mate > 0) === Boolean(sideIsWhite);
    const moves = Math.abs(line.mate);
    return "Mat annoncé pour les " + (whiteWins ? "Blancs" : "Noirs") + " en " + moves + (moves === 1 ? " coup" : " coups");
  }

  function buildPositions(fen, pv, ChessCtor, limit = 12) {
    if (typeof fen !== "string" || !Array.isArray(pv)) return [];
    let chess;
    try { chess = new ChessCtor(fen); } catch (_) { return []; }
    const positions = [{ fen: chess.fen() }];
    for (const uci of pv.slice(0, limit)) {
      if (typeof uci !== "string" || !/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)) break;
      const number = Number(chess.fen().split(" ")[5]);
      try {
        const move = chess.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
        if (!move) break;
        const label = number + (move.color === "w" ? ". " : "... ") + move.san;
        positions.push({ fen: chess.fen(), uci, san: move.san, color: move.color, label });
      } catch (_) { break; }
    }
    return positions;
  }

  function checkAttempt(fen, uci, expected, ChessCtor) {
    if (typeof uci !== "string" || !/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)) return "illegal";
    try {
      const chess = new ChessCtor(fen);
      const legal = chess.moves({ square: uci.slice(0, 2), verbose: true }).some(move =>
        move.to === uci.slice(2, 4) && (move.promotion || "") === uci.slice(4));
      return legal ? (uci === expected ? "match" : "different") : "illegal";
    } catch (_) { return "illegal"; }
  }

  function practiceKey(positions) {
    return JSON.stringify([positions[0].fen, ...positions.slice(1).map(position => position.uci)]);
  }

  function restorePositions(key, ChessCtor) {
    if (typeof key !== "string" || key.length > 4096) return [];
    try {
      const data = JSON.parse(key);
      if (!Array.isArray(data) || data.length < 2 || data.length > 13) return [];
      const positions = buildPositions(data[0], data.slice(1), ChessCtor);
      return positions.length === data.length && practiceKey(positions) === key ? positions : [];
    } catch (_) { return []; }
  }

  function createPracticeStore(getStorage, now = Date.now) {
    const storageKey = "supachess-review-practice-v1";
    let memory = [], persistent = true;
    const count = value => Number.isSafeInteger(value) && value >= 0 ? Math.min(value, 1000000) : 0;
    function normalize(entry, total) {
      const progress = entry && entry.progress;
      const last = entry && entry.last;
      const validScore = score => score && Number.isSafeInteger(score.correct) &&
        Number.isSafeInteger(score.total) && score.total > 0 && score.total <= 12 &&
        score.correct >= 0 && score.correct <= score.total;
      const indices = value => Array.isArray(value)
        ? Array.from(new Set(value.filter(n => Number.isSafeInteger(n) && n >= 0 && n < total))).sort((a, b) => a - b)
        : null;
      return {
        completed: count(entry && entry.completed),
        best: validScore(entry && entry.best) ? { correct: entry.best.correct, total: entry.best.total } : null,
        last: validScore(last) ? {
          correct: last.correct, total: last.total, differences: count(last.differences),
          hints: count(last.hints), at: countTimestamp(last.at)
        } : null,
        reviewPending: indices(entry && entry.reviewPending),
        reviewLast: validScore(entry && entry.reviewLast) ? {
          correct: entry.reviewLast.correct, total: entry.reviewLast.total, at: countTimestamp(entry.reviewLast.at)
        } : null,
        progress: progress && Number.isSafeInteger(progress.index) && progress.index >= 0 && progress.index < total
          ? {
            index: progress.index, correct: Math.min(count(progress.correct), progress.index),
            differences: count(progress.differences), hints: count(progress.hints),
            assisted: progress.assisted === true, hinted: progress.hinted === true,
            missed: indices(progress.missed) || []
          } : null
      };
    }
    function countTimestamp(value) { return Number.isSafeInteger(value) && value > 0 ? value : 0; }
    function readEntries() {
      if (!persistent) return memory;
      try {
        const raw = getStorage().getItem(storageKey);
        let parsed;
        try { parsed = JSON.parse(raw || "[]"); } catch (_) { parsed = []; }
        memory = Array.isArray(parsed) ? parsed.filter(item => item && typeof item.key === "string").slice(0, 30) : [];
        persistent = true;
      } catch (_) { persistent = false; }
      return memory;
    }
    function writeEntries(entries) {
      memory = entries.slice(0, 30);
      try { getStorage().setItem(storageKey, JSON.stringify(memory)); persistent = true; }
      catch (_) { persistent = false; }
    }
    return {
      keys() { return readEntries().map(item => item.key).filter(key => key.length <= 4096); },
      updatedAt(key) { return countTimestamp(readEntries().find(item => item.key === key)?.updatedAt); },
      list() {
        return readEntries().flatMap(item => {
          if (item.key.length > 4096) return [];
          try {
            const parts = JSON.parse(item.key);
            if (!Array.isArray(parts) || parts.length < 2 || parts.length > 13) return [];
            return [{ key: item.key, updatedAt: countTimestamp(item.updatedAt), saved: normalize(item, parts.length - 1) }];
          } catch (_) { return []; }
        });
      },
      read(key, total) {
        return normalize(readEntries().find(item => item.key === key), total);
      },
      save(key, total, entry) {
        const entries = readEntries().filter(item => item.key !== key);
        entries.unshift({ key, ...normalize(entry, total), updatedAt: now() });
        writeEntries(entries);
      },
      remove(key) {
        const entries = readEntries();
        const removed = entries.find(item => item.key === key);
        if (removed) writeEntries(entries.filter(item => item.key !== key));
        return removed || null;
      },
      restore(entry) {
        if (!entry || typeof entry.key !== "string") return false;
        const entries = readEntries();
        if (entries.length >= 30 || entries.some(item => item.key === entry.key)) return false;
        writeEntries([entry, ...entries].sort((a, b) => countTimestamp(b.updatedAt) - countTimestamp(a.updatedAt)));
        return true;
      },
      isPersistent() { return persistent; }
    };
  }

  function selectLibraryEntries(entries, filter = "all", sort = "recent") {
    const filtered = entries.filter(({ saved }) => {
      if (filter === "progress") return Boolean(saved.progress);
      if (filter === "completed") return saved.completed > 0;
      if (filter === "review") return Array.isArray(saved.reviewPending)
        ? saved.reviewPending.length > 0 : Boolean(saved.last && saved.last.correct < saved.last.total);
      return true;
    });
    const score = entry => entry.saved.last ? entry.saved.last.correct / entry.saved.last.total : null;
    return filtered.sort((a, b) => {
      if (sort === "score") {
        const x = score(a), y = score(b);
        if (x !== null && y !== null && x !== y) return x - y;
        if (x === null && y !== null) return 1;
        if (x !== null && y === null) return -1;
      }
      return b.updatedAt - a.updatedAt;
    });
  }

  function createViewer(win, ChessCtor) {
    const doc = win.document;
    const panel = doc.getElementById("review-pv");
    if (!panel) return { show() {}, clear() {} };
    const board = doc.getElementById("review-pv-board");
    const status = doc.getElementById("review-pv-position");
    const meta = doc.getElementById("review-pv-meta");
    const moves = doc.getElementById("review-pv-moves");
    const controls = Array.from(panel.querySelectorAll("[data-pv-step]"));
    const toggle = doc.getElementById("review-pv-practice-toggle");
    const tools = doc.getElementById("review-pv-practice-tools");
    const hint = doc.getElementById("review-pv-hint");
    const reveal = doc.getElementById("review-pv-reveal");
    const restart = doc.getElementById("review-pv-restart");
    const feedback = doc.getElementById("review-pv-feedback");
    const promotion = doc.getElementById("review-pv-promotion");
    const explanation = doc.getElementById("review-best-move-explanation");
    const resume = doc.getElementById("review-pv-resume");
    const targeted = doc.getElementById("review-pv-targeted");
    const summary = doc.getElementById("review-pv-saved-result");
    const library = doc.getElementById("review-pv-library");
    const libraryList = doc.getElementById("review-pv-library-list");
    const libraryStatus = doc.getElementById("review-pv-library-status");
    const libraryFilter = doc.getElementById("review-pv-library-filter");
    const librarySort = doc.getElementById("review-pv-library-sort");
    const libraryCount = doc.getElementById("review-pv-library-count");
    const undoRemoval = doc.getElementById("review-pv-library-undo");
    const store = createPracticeStore(() => win.localStorage);
    const restoredCache = new Map();
    let positions = [], index = 0, practice = null, lineKey = null, pendingRemoval = null, removedEntry = null;
    const pieceNames = { p: "pion", n: "cavalier", b: "fou", r: "tour", q: "dame", k: "roi" };

    function say(message) {
      feedback.textContent = message;
      feedback.hidden = !message;
    }

    function updateSummary() {
      if (!lineKey) { summary.hidden = resume.hidden = targeted.hidden = true; return; }
      const saved = store.read(lineKey, positions.length - 1);
      const parts = [];
      if (saved.last) parts.push("Dernier bilan " + saved.last.correct + "/" + saved.last.total);
      if (saved.best) parts.push("Meilleur " + saved.best.correct + "/" + saved.best.total);
      if (saved.completed) parts.push(saved.completed + " séance(s) terminée(s)");
      if (saved.progress && !practice) parts.push("Reprise au demi-coup " + (saved.progress.index + 1));
      if (saved.reviewPending?.length) parts.push(saved.reviewPending.length + " demi-coup(s) à consolider");
      if (saved.reviewLast) parts.push("Dernière révision " + saved.reviewLast.correct + "/" + saved.reviewLast.total);
      if (!store.isPersistent()) parts.push("Stockage local indisponible");
      summary.textContent = parts.join(" · ");
      summary.hidden = !parts.length;
      resume.hidden = Boolean(practice) || !saved.progress;
      targeted.hidden = (Boolean(practice) && !practiceFinished()) || !saved.reviewPending?.length;
    }

    function practiceFinished() {
      return !practice || (practice.mode === "targeted"
        ? practice.cursor >= practice.queue.length : index >= positions.length - 1);
    }

    function markDifficult() {
      if (practice && practice.mode !== "targeted" && !practice.missed.includes(index)) practice.missed.push(index);
    }

    function restoredLine(key) {
      if (!restoredCache.has(key)) {
        if (restoredCache.size >= 30) restoredCache.delete(restoredCache.keys().next().value);
        restoredCache.set(key, restorePositions(key, ChessCtor));
      }
      return restoredCache.get(key);
    }

    function updateLibrary() {
      if (!library || !libraryList) return;
      const entries = store.list().map(entry => ({ ...entry, positions: restoredLine(entry.key) }))
        .filter(entry => entry.positions.length > 1);
      const visible = selectLibraryEntries(entries, libraryFilter.value, librarySort.value);
      libraryList.replaceChildren();
      library.hidden = entries.length === 0 && !removedEntry;
      libraryCount.textContent = visible.length + "/" + entries.length + " variante(s)";
      undoRemoval.hidden = !removedEntry;
      visible.forEach(entry => {
        const total = entry.positions.length - 1;
        const saved = entry.saved;
        const row = doc.createElement("div");
        row.className = "review-pv-library-row";
        row.setAttribute("role", "group");
        const label = doc.createElement("span");
        const fenParts = entry.positions[0].fen.split(" ");
        const date = entry.updatedAt ? new Date(entry.updatedAt).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }) : "";
        label.textContent = "Position " + fenParts[5] + (fenParts[1] === "w" ? "." : "...") +
          " · " + total + " demi-coups" + (saved.progress ? " · reprise " + (saved.progress.index + 1) : "") +
          (saved.last ? " · dernier " + saved.last.correct + "/" + saved.last.total : "") + (date ? " · " + date : "");
        row.setAttribute("aria-label", label.textContent);
        const actions = doc.createElement("div");
        actions.className = "review-pv-library-actions";
        function action(text, handler, disabled = false) {
          const button = doc.createElement("button");
          button.type = "button";
          button.className = "btn";
          button.textContent = text;
          button.disabled = disabled;
          button.addEventListener("click", handler);
          actions.appendChild(button);
          return button;
        }
        function open(mode) {
          const ended = typeof state !== "undefined" && (state.phase === "gameover" || state.abandoned || state.stopped);
          if (!ended && typeof win.isUnassistedAidLockActive === "function" && win.isUnassistedAidLockActive()) {
            libraryStatus.textContent = "Termine la partie sans aide avant d’ouvrir un entraînement.";
            return;
          }
          libraryStatus.textContent = "";
          stopPractice();
          if (explanation) explanation.hidden = true;
          viewer.show(entry.positions[0].fen, { pv: entry.positions.slice(1).map(p => p.uci), saved: true });
          if (mode === "preview") toggle.focus();
          else if (mode === "targeted") startTargeted();
          else startPractice(Boolean(saved.progress));
        }
        action("Explorer", () => open("preview"));
        action(saved.progress ? "Reprendre" : "Refaire", () => open("full"));
        if (saved.reviewPending?.length) action("Consolider", () => open("targeted"));
        if (pendingRemoval === entry.key) {
          const confirm = action("Confirmer le retrait", () => {
            if (practice && lineKey === entry.key) return;
            const removed = store.remove(entry.key);
            if (removed) {
              removedEntry = removed;
              if (lineKey === entry.key) viewer.clear();
            }
            pendingRemoval = null;
            libraryStatus.textContent = removed ? "Variante retirée. Tu peux annuler le retrait." : "Variante déjà retirée.";
            updateLibrary();
            if (removedEntry) undoRemoval.focus();
          });
          confirm.dataset.libraryConfirm = "true";
          action("Annuler", () => { pendingRemoval = null; updateLibrary(); });
        } else {
          action("Retirer", () => {
            pendingRemoval = entry.key;
            updateLibrary();
            libraryList.querySelector("[data-library-confirm]")?.focus();
          }, Boolean(practice && lineKey === entry.key));
        }
        row.append(label, actions);
        libraryList.appendChild(row);
      });
    }

    function saveProgress() {
      if (!practice || practice.mode === "targeted" || !lineKey || index >= positions.length - 1) return;
      const total = positions.length - 1;
      const saved = store.read(lineKey, total);
      saved.progress = {
        index, correct: practice.correct, differences: practice.differences, hints: practice.hints,
        assisted: practice.assisted, hinted: practice.hinted, missed: practice.missed
      };
      store.save(lineKey, total, saved);
      updateSummary();
      updateLibrary();
    }

    function saveTargetStep(step, assisted, finished) {
      const total = positions.length - 1;
      const saved = store.read(lineKey, total);
      const pending = new Set(saved.reviewPending || practice.queue);
      if (assisted) pending.add(step);
      else pending.delete(step);
      saved.reviewPending = Array.from(pending).sort((a, b) => a - b);
      if (finished) saved.reviewLast = { correct: practice.correct, total: practice.queue.length, at: Date.now() };
      store.save(lineKey, total, saved);
      updateSummary();
      updateLibrary();
    }

    function saveResult() {
      if (!lineKey || !practice) return;
      const total = positions.length - 1;
      const saved = store.read(lineKey, total);
      saved.completed++;
      saved.last = { correct: practice.correct, total, differences: practice.differences, hints: practice.hints, at: Date.now() };
      if (!saved.best || saved.last.correct > saved.best.correct) saved.best = { correct: practice.correct, total };
      saved.progress = null;
      saved.reviewPending = practice.missed.slice();
      saved.reviewLast = null;
      store.save(lineKey, total, saved);
      updateSummary();
      updateLibrary();
    }

    function resetPromotion() {
      promotion.hidden = true;
      promotion.replaceChildren();
    }

    function setPracticeUI() {
      const active = Boolean(practice);
      if (active && !practiceFinished()) targeted.hidden = true;
      toggle.textContent = active ? "Quitter l’entraînement" : "S’entraîner sur la variante";
      toggle.setAttribute("aria-pressed", String(active));
      tools.hidden = !active;
      moves.hidden = active;
      controls.forEach(button => { button.parentElement.hidden = active; });
      board.setAttribute("role", active && !practiceFinished() ? "group" : "img");
      hint.disabled = reveal.disabled = practiceFinished();
      if (explanation && practice) explanation.hidden = true;
    }

    function stopPractice() {
      if (!practice) return;
      if (explanation) explanation.hidden = practice.explanationHidden;
      practice = null;
      resetPromotion();
      say("");
      setPracticeUI();
      updateSummary();
    }

    function startPractice(resumeSaved = false) {
      if (!positions.length) return;
      if (practice) stopPractice();
      const saved = resumeSaved && lineKey ? store.read(lineKey, positions.length - 1).progress : null;
      practice = {
        mode: "full", missed: [], selected: null, focus: "a8", assisted: false, hinted: false, correct: 0, differences: 0, hints: 0,
        explanationHidden: explanation ? explanation.hidden : true,
        ...(saved || {})
      };
      index = saved ? saved.index : 0;
      resetPromotion();
      setPracticeUI();
      say(saved ? "Entraînement repris." : "Retrouve chaque demi-coup de la variante en sélectionnant une pièce puis sa destination.");
      saveProgress();
      render();
      focusSquare(practice.focus);
    }

    function startTargeted(previousQueue = null) {
      if (!lineKey) return;
      if (practice) stopPractice();
      const saved = store.read(lineKey, positions.length - 1);
      const queue = (previousQueue || saved.reviewPending || []).slice();
      if (!queue.length) return;
      practice = {
        mode: "targeted", queue, cursor: 0, selected: null, focus: "a8",
        assisted: false, hinted: false, correct: 0, differences: 0, hints: 0,
        explanationHidden: explanation ? explanation.hidden : true
      };
      index = queue[0];
      resetPromotion();
      setPracticeUI();
      say("Révision ciblée · retrouve les demi-coups qui ont demandé de l’aide.");
      render();
      focusSquare(practice.focus);
    }

    function focusSquare(square) {
      board.querySelector('[data-pv-square="' + square + '"]')?.focus();
    }

    function advance(message, revealed = false) {
      if (practice.mode === "targeted") {
        const step = index;
        const assisted = practice.assisted;
        practice.cursor++;
        const finished = practiceFinished();
        saveTargetStep(step, assisted, finished);
        index = finished ? step + 1 : practice.queue[practice.cursor];
        practice.selected = null;
        practice.assisted = practice.hinted = false;
        resetPromotion();
        say(finished
          ? (revealed ? message + " · " : "") + "Révision terminée · " + practice.correct + "/" + practice.queue.length + " au premier essai."
          : message);
        setPracticeUI();
        render();
        if (finished) toggle.focus();
        else focusSquare(practice.focus);
        return;
      }
      index++;
      practice.selected = null;
      practice.assisted = false;
      practice.hinted = false;
      resetPromotion();
      if (index === positions.length - 1) {
        const total = positions.length - 1;
        saveResult();
        say((revealed ? message + " · " : "") + "Terminé · " + practice.correct + "/" + total + " au premier essai · " +
          practice.differences + " écart(s) · " + practice.hints + " indice(s) ou coup(s) montré(s).");
      } else {
        say(message);
        saveProgress();
      }
      setPracticeUI();
      render();
      if (index < positions.length - 1) focusSquare(practice.focus);
      else toggle.focus();
    }

    function attempt(uci) {
      const result = checkAttempt(positions[index].fen, uci, positions[index + 1].uci, ChessCtor);
      resetPromotion();
      if (result === "match") {
        if (!practice.assisted) practice.correct++;
        advance("Demi-coup retrouvé.");
      } else {
        if (result === "different") {
          practice.differences++;
          practice.assisted = true;
          markDifficult();
        }
        saveProgress();
        practice.selected = null;
        say(result === "different" ? "Coup légal, différent de la variante. Réessaie." : "Ce déplacement est illégal. Réessaie.");
        render();
        focusSquare(practice.focus);
      }
    }

    function selectSquare(square) {
      if (practiceFinished()) return;
      practice.focus = square;
      const chess = new ChessCtor(positions[index].fen);
      const piece = chess.get(square);
      const legal = practice.selected ? chess.moves({ square: practice.selected, verbose: true }).filter(m => m.to === square) : [];
      if (legal.length) {
        const base = practice.selected + square;
        if (legal.some(move => move.promotion)) {
          resetPromotion();
          promotion.hidden = false;
          ["q", "r", "b", "n"].forEach((type, i) => {
            const button = doc.createElement("button");
            button.type = "button";
            button.className = "btn";
            button.textContent = ["Dame", "Tour", "Fou", "Cavalier"][i];
            button.addEventListener("click", () => attempt(base + type));
            promotion.appendChild(button);
          });
          const cancel = doc.createElement("button");
          cancel.type = "button";
          cancel.className = "btn";
          cancel.textContent = "Annuler";
          cancel.addEventListener("click", () => { resetPromotion(); focusSquare(square); });
          promotion.appendChild(cancel);
          promotion.querySelector("button").focus();
        } else attempt(base);
        return;
      }
      resetPromotion();
      practice.selected = piece && piece.color === chess.turn() && practice.selected !== square ? square : null;
      render();
      focusSquare(square);
    }

    function render() {
      if (!positions.length) return;
      const current = positions[index];
      const chess = new ChessCtor(current.fen);
      const theme = doc.documentElement.dataset.pieceTheme || "classic";
      const allowed = ["tournament", "club", "ivory", "classic", "bold", "outline", "flat", "carved", "site-white", "site-sky", "site-night", "site-gothic", "site-deco"];
      const cells = doc.createDocumentFragment();
      const occupied = [];
      const playing = Boolean(practice && !practiceFinished());
      const targets = playing && practice.selected
        ? new Set(chess.moves({ square: practice.selected, verbose: true }).map(move => move.to)) : new Set();
      chess.board().forEach((row, r) => row.forEach((piece, c) => {
        const square = "abcdefgh"[c] + (8 - r);
        const cell = doc.createElement(playing ? "button" : "span");
        cell.className = "review-pv-square " + ((r + c) % 2 ? "dark" : "light");
        if (playing) {
          cell.type = "button";
          cell.dataset.pvSquare = square;
          cell.tabIndex = practice.focus === square ? 0 : -1;
          cell.setAttribute("aria-label", square + (piece ? " " + pieceNames[piece.type] + (piece.color === "w" ? " blanc" : " noir") : " vide"));
          cell.setAttribute("aria-pressed", String(practice.selected === square));
          if (practice.selected === square) cell.classList.add("selected");
          if (targets.has(square)) cell.classList.add("target");
          if (practice.hinted && positions[index + 1].uci.slice(0, 2) === square) cell.classList.add("hinted");
        } else if (index && (current.uci.slice(0, 2) === square || current.uci.slice(2, 4) === square)) {
          cell.classList.add("last");
        }
        if (piece) {
          const img = doc.createElement("img");
          const chosen = win.SupaPieceCustomization?.themeFor(piece.type, theme, piece.color) || theme;
          const folder = allowed.includes(chosen) && chosen !== "classic" ? chosen + "/" : "";
          img.src = "assets/pieces/" + folder + piece.color + piece.type.toUpperCase() + ".svg?v=3";
          img.alt = "";
          cell.appendChild(img);
          occupied.push(square + " " + pieceNames[piece.type] + (piece.color === "w" ? " blanc" : " noir"));
        }
        cells.appendChild(cell);
      }));
      board.replaceChildren(cells);
      board.setAttribute("aria-label", playing ? "Échiquier d’entraînement" : "Position " + (index ? current.label : "initiale") + ". " + occupied.join(", "));
      status.textContent = practice
        ? (playing ? (chess.turn() === "w" ? "Aux Blancs" : "Aux Noirs") + " · demi-coup " + (index + 1) + "/" + (positions.length - 1) +
          (practice.mode === "targeted" ? " · révision " + (practice.cursor + 1) + "/" + practice.queue.length : "")
          : practice.mode === "targeted" ? "Révision ciblée terminée" : "Variante terminée")
        : (index ? current.label : "Position initiale") + " · " + index + "/" + (positions.length - 1) + " demi-coups";
      controls.forEach(button => {
        const step = button.dataset.pvStep;
        button.disabled = (step === "start" || step === "prev") ? index === 0 : index === positions.length - 1;
      });
      moves.querySelectorAll("[data-pv-index]").forEach(button => {
        if (Number(button.dataset.pvIndex) === index) button.setAttribute("aria-current", "step");
        else button.removeAttribute("aria-current");
      });
    }

    function go(next) {
      if (practice) return;
      index = Math.max(0, Math.min(positions.length - 1, next));
      render();
    }
    controls.forEach(button => button.addEventListener("click", () => {
      const step = button.dataset.pvStep;
      go(step === "start" ? 0 : step === "end" ? positions.length - 1 : index + (step === "next" ? 1 : -1));
    }));
    moves.addEventListener("click", event => {
      const button = event.target.closest("[data-pv-index]");
      if (button) go(Number(button.dataset.pvIndex));
    });
    toggle.addEventListener("click", () => {
      if (practice) { stopPractice(); render(); }
      else startPractice();
    });
    restart.addEventListener("click", () => {
      if (practice?.mode === "targeted") startTargeted(practice.queue);
      else startPractice();
    });
    resume.addEventListener("click", () => startPractice(true));
    targeted.addEventListener("click", () => startTargeted());
    hint.addEventListener("click", () => {
      if (practiceFinished()) return;
      if (!practice.hinted) practice.hints++;
      practice.hinted = practice.assisted = true;
      markDifficult();
      saveProgress();
      say("Indice · la pièce à jouer se trouve en " + positions[index + 1].uci.slice(0, 2) + ".");
      render();
    });
    reveal.addEventListener("click", () => {
      if (practiceFinished()) return;
      if (!practice.hinted) practice.hints++;
      practice.assisted = true;
      markDifficult();
      advance("Coup montré · " + positions[index + 1].label, true);
    });
    board.addEventListener("click", event => {
      const square = event.target.closest("[data-pv-square]");
      if (square) selectSquare(square.dataset.pvSquare);
    });
    board.addEventListener("keydown", event => {
      if (!practice || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      const square = event.target.dataset.pvSquare;
      if (!square) return;
      const file = "abcdefgh".indexOf(square[0]), rank = Number(square[1]);
      const x = Math.max(0, Math.min(7, file + (event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0)));
      const y = Math.max(1, Math.min(8, rank + (event.key === "ArrowUp" ? 1 : event.key === "ArrowDown" ? -1 : 0)));
      practice.focus = "abcdefgh"[x] + y;
      board.querySelectorAll("[data-pv-square]").forEach(cell => { cell.tabIndex = cell.dataset.pvSquare === practice.focus ? 0 : -1; });
      focusSquare(practice.focus);
    });
    panel.addEventListener("keydown", event => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      event.stopPropagation();
      go(event.key === "Home" ? 0 : event.key === "End" ? positions.length - 1 : index + (event.key === "ArrowRight" ? 1 : -1));
    });
    const observer = new win.MutationObserver(() => { if (!panel.hidden) render(); });
    observer.observe(doc.documentElement, { attributes: true, attributeFilter: ["data-piece-theme", ...["w", "b"].flatMap(side => [..."pnbrqk"].map(piece => "data-custom-" + side + piece))] });
    win.addEventListener("storage", event => {
      if (event.key === "supachess-review-practice-v1" || event.key === null) {
        if (!practice && lineKey) updateSummary();
        updateLibrary();
      }
    });
    [libraryFilter, librarySort].forEach(control => control?.addEventListener("change", () => {
      pendingRemoval = null;
      libraryStatus.textContent = "";
      updateLibrary();
    }));
    undoRemoval?.addEventListener("click", () => {
      if (!removedEntry) return;
      if (store.restore(removedEntry)) {
        removedEntry = null;
        libraryStatus.textContent = "Variante restaurée.";
      } else {
        libraryStatus.textContent = "Restauration impossible, la variante existe déjà ou la bibliothèque est pleine.";
      }
      updateLibrary();
      if (!removedEntry) library.querySelector("summary")?.focus();
    });

    const viewer = {
      show(fen, line, sideIsWhite) {
        stopPractice();
        positions = buildPositions(fen, line && line.pv, ChessCtor);
        if (positions.length < 2) { this.clear(); return; }
        lineKey = practiceKey(positions);
        updateSummary();
        index = line.saved ? 0 : 1;
        const details = [];
        if (Number.isFinite(line.depth) && line.depth > 0) details.push("Profondeur " + line.depth);
        const mate = mateDescription(line, sideIsWhite);
        if (mate) details.push(mate);
        else if (typeof win.formatScore === "function" && Number.isFinite(line.scoreCp)) {
          details.push("Évaluation pour les Blancs " + win.formatScore(line, sideIsWhite));
        }
        meta.textContent = line.saved ? "Variante enregistrée · échiquier indépendant" : details.join(" · ") || "Variante calculée par Stockfish";
        moves.replaceChildren();
        positions.slice(1).forEach((position, i) => {
          const button = doc.createElement("button");
          button.type = "button";
          button.className = "btn";
          button.dataset.pvIndex = String(i + 1);
          button.textContent = position.label;
          moves.appendChild(button);
        });
        panel.hidden = false;
        render();
      },
      clear() {
        stopPractice();
        panel.hidden = true;
        positions = [];
        lineKey = null;
        updateSummary();
        index = 0;
        board.replaceChildren();
        moves.replaceChildren();
        status.textContent = "";
        meta.textContent = "";
      }
    };
    updateLibrary();
    return viewer;
  }
  return { mateDescription, buildPositions, checkAttempt, practiceKey, restorePositions, createPracticeStore, selectLibraryEntries, createViewer };
});

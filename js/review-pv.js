/* Navigation indépendante dans la variante calculée pendant la relecture. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.SupaReviewPv = api.createViewer(root, typeof Chess !== "undefined" ? Chess : root.Chess);
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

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
    let positions = [], index = 0, practice = null;
    const pieceNames = { p: "pion", n: "cavalier", b: "fou", r: "tour", q: "dame", k: "roi" };

    function say(message) {
      feedback.textContent = message;
      feedback.hidden = !message;
    }

    function resetPromotion() {
      promotion.hidden = true;
      promotion.replaceChildren();
    }

    function setPracticeUI() {
      const active = Boolean(practice);
      toggle.textContent = active ? "Quitter l’entraînement" : "S’entraîner sur la variante";
      toggle.setAttribute("aria-pressed", String(active));
      tools.hidden = !active;
      moves.hidden = active;
      controls.forEach(button => { button.parentElement.hidden = active; });
      board.setAttribute("role", active && index < positions.length - 1 ? "group" : "img");
      hint.disabled = reveal.disabled = !active || index >= positions.length - 1;
      if (explanation && practice) explanation.hidden = true;
    }

    function stopPractice() {
      if (!practice) return;
      if (explanation) explanation.hidden = practice.explanationHidden;
      practice = null;
      resetPromotion();
      say("");
      setPracticeUI();
    }

    function startPractice() {
      if (!positions.length) return;
      if (practice) stopPractice();
      practice = {
        selected: null, focus: "a8", assisted: false, hinted: false, correct: 0, differences: 0, hints: 0,
        explanationHidden: explanation ? explanation.hidden : true
      };
      index = 0;
      resetPromotion();
      setPracticeUI();
      say("Retrouve chaque demi-coup de la variante en sélectionnant une pièce puis sa destination.");
      render();
      focusSquare(practice.focus);
    }

    function focusSquare(square) {
      board.querySelector('[data-pv-square="' + square + '"]')?.focus();
    }

    function advance(message, revealed = false) {
      index++;
      practice.selected = null;
      practice.assisted = false;
      practice.hinted = false;
      resetPromotion();
      if (index === positions.length - 1) {
        const total = positions.length - 1;
        say((revealed ? message + " · " : "") + "Terminé · " + practice.correct + "/" + total + " au premier essai · " +
          practice.differences + " écart(s) · " + practice.hints + " indice(s) ou coup(s) montré(s).");
      } else say(message);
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
        }
        practice.selected = null;
        say(result === "different" ? "Coup légal, différent de la variante. Réessaie." : "Ce déplacement est illégal. Réessaie.");
        render();
        focusSquare(practice.focus);
      }
    }

    function selectSquare(square) {
      if (!practice || index >= positions.length - 1) return;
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
      const allowed = ["tournament", "club", "ivory", "classic", "bold", "outline", "flat", "carved"];
      const folder = allowed.includes(theme) && theme !== "classic" ? theme + "/" : "";
      const cells = doc.createDocumentFragment();
      const occupied = [];
      const playing = Boolean(practice && index < positions.length - 1);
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
        ? (playing ? (chess.turn() === "w" ? "Aux Blancs" : "Aux Noirs") + " · demi-coup " + (index + 1) + "/" + (positions.length - 1) : "Variante terminée")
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
    restart.addEventListener("click", startPractice);
    hint.addEventListener("click", () => {
      if (!practice || index >= positions.length - 1) return;
      if (!practice.hinted) practice.hints++;
      practice.hinted = practice.assisted = true;
      say("Indice · la pièce à jouer se trouve en " + positions[index + 1].uci.slice(0, 2) + ".");
      render();
    });
    reveal.addEventListener("click", () => {
      if (!practice || index >= positions.length - 1) return;
      if (!practice.hinted) practice.hints++;
      practice.assisted = true;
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
    observer.observe(doc.documentElement, { attributes: true, attributeFilter: ["data-piece-theme"] });

    return {
      show(fen, line, sideIsWhite) {
        stopPractice();
        positions = buildPositions(fen, line && line.pv, ChessCtor);
        if (positions.length < 2) { this.clear(); return; }
        index = 1;
        const details = [];
        if (Number.isFinite(line.depth) && line.depth > 0) details.push("Profondeur " + line.depth);
        if (typeof win.formatScore === "function" && (Number.isFinite(line.scoreCp) || Number.isFinite(line.mate))) {
          details.push("Évaluation pour les Blancs " + win.formatScore(line, sideIsWhite));
        }
        meta.textContent = details.join(" · ") || "Variante calculée par Stockfish";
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
        index = 0;
        board.replaceChildren();
        moves.replaceChildren();
        status.textContent = "";
        meta.textContent = "";
      }
    };
  }
  return { buildPositions, checkAttempt, createViewer };
});

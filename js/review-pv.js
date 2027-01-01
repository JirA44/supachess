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

  function createViewer(win, ChessCtor) {
    const doc = win.document;
    const panel = doc.getElementById("review-pv");
    if (!panel) return { show() {}, clear() {} };
    const board = doc.getElementById("review-pv-board");
    const status = doc.getElementById("review-pv-position");
    const meta = doc.getElementById("review-pv-meta");
    const moves = doc.getElementById("review-pv-moves");
    const controls = Array.from(panel.querySelectorAll("[data-pv-step]"));
    let positions = [], index = 0;

    function render() {
      if (!positions.length) return;
      const current = positions[index];
      const chess = new ChessCtor(current.fen);
      const theme = doc.documentElement.dataset.pieceTheme || "classic";
      const allowed = ["tournament", "club", "ivory", "classic", "bold", "outline", "flat", "carved"];
      const folder = allowed.includes(theme) && theme !== "classic" ? theme + "/" : "";
      const cells = doc.createDocumentFragment();
      const occupied = [];
      chess.board().forEach((row, r) => row.forEach((piece, c) => {
        const square = "abcdefgh"[c] + (8 - r);
        const cell = doc.createElement("span");
        cell.className = "review-pv-square " + ((r + c) % 2 ? "dark" : "light");
        if (index && (current.uci.slice(0, 2) === square || current.uci.slice(2, 4) === square)) {
          cell.classList.add("last");
        }
        if (piece) {
          const img = doc.createElement("img");
          img.src = "assets/pieces/" + folder + piece.color + piece.type.toUpperCase() + ".svg?v=3";
          img.alt = "";
          cell.appendChild(img);
          occupied.push(square + " " + ({ p: "pion", n: "cavalier", b: "fou", r: "tour", q: "dame", k: "roi" })[piece.type] + (piece.color === "w" ? " blanc" : " noir"));
        }
        cells.appendChild(cell);
      }));
      board.replaceChildren(cells);
      board.setAttribute("aria-label", "Position " + (index ? current.label : "initiale") + ". " + occupied.join(", "));
      status.textContent = (index ? current.label : "Position initiale") + " · " + index + "/" + (positions.length - 1) + " demi-coups";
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
  return { buildPositions, createViewer };
});

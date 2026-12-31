(() => {
  "use strict";
  const trigger = document.getElementById("btn-position-export");
  if (!trigger) return;
  const dialog = document.createElement("dialog");
  dialog.className = "position-export-dialog";
  dialog.innerHTML = `
    <form method="dialog">
      <h2>Partager la position</h2>
      <p>Copie la position actuelle ou les coups joués pour les ouvrir dans un autre outil.</p>
      <div class="position-export-formats" role="group" aria-label="Format d’export">
        <button type="button" class="btn" data-format="fen" aria-pressed="true">Position FEN</button>
        <button type="button" class="btn" data-format="pgn" aria-pressed="false">Partie PGN</button>
      </div>
      <label for="position-export-text">Texte à copier</label>
      <textarea id="position-export-text" readonly rows="4" spellcheck="false"></textarea>
      <div class="position-export-formats">
        <button type="button" class="btn" id="position-export-copy">Copier</button>
        <button type="submit" class="btn">Fermer</button>
      </div>
      <p id="position-export-status" role="status" aria-live="polite"></p>
    </form>`;
  document.body.appendChild(dialog);
  const output = dialog.querySelector("textarea");
  const status = dialog.querySelector("[role=status]");
  let format = "fen";
  let snapshot = {};
  function display(next) {
    format = next;
    output.value = snapshot[format] || "";
    status.textContent = "";
    for (const button of dialog.querySelectorAll("[data-format]")) {
      button.setAttribute("aria-pressed", String(button.dataset.format === format));
    }
  }
  trigger.addEventListener("click", () => {
    if (typeof state === "undefined" || !state.chess) return;
    const fen = state.chess.fen();
    let pgn = state.chess.pgn() || "*";
    if (typeof reviewState !== "undefined" && reviewState.displayActive && reviewState.fens?.length) {
      try {
        const replay = new Chess(reviewState.fens[0]);
        const ply = Math.max(0, Math.min(Number(state.replayIdx) || 0, reviewState.moves.length));
        for (const move of reviewState.moves.slice(0, ply)) replay.move(move.san);
        if (replay.fen() === fen) pgn = replay.pgn() || "*";
        else pgn = '[SetUp "1"]\n[FEN "' + fen + '"]\n\n*';
      } catch (_) {
        pgn = '[SetUp "1"]\n[FEN "' + fen + '"]\n\n*';
      }
    }
    snapshot = { fen, pgn };
    display("fen");
    dialog.showModal();
  });
  dialog.addEventListener("click", (event) => {
    const button = event.target.closest("[data-format]");
    if (button) display(button.dataset.format);
  });
  dialog.querySelector("#position-export-copy").addEventListener("click", async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(output.value);
      status.textContent = "Texte copié.";
    } catch (_) {
      output.focus();
      output.select();
      status.textContent = "Texte sélectionné. Utilise la commande Copier de ton appareil.";
    }
  });
  dialog.addEventListener("close", () => trigger.focus());
})();

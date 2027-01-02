(() => {
  "use strict";
  const importer = document.querySelector('dialog[aria-label="Importer une position FEN"]');
  if (!importer) return;
  const input = importer.querySelector("textarea");
  const launch = document.createElement("button");
  launch.type = "button";
  launch.className = "btn";
  launch.textContent = "Éditer sur un échiquier";
  importer.querySelector(".position-export-formats").prepend(launch);
  const editor = document.createElement("dialog");
  editor.className = "position-export-dialog position-editor";
  editor.setAttribute("aria-label", "Éditeur de position");
  editor.innerHTML = `
    <form>
      <h2>Éditeur de position</h2>
      <p>Choisis une pièce, puis une case. La gomme retire une pièce.</p>
      <div class="position-editor-palette" role="group" aria-label="Pièces à placer"></div>
      <div class="position-editor-board" role="group" aria-label="Cases de la position"></div>
      <label>Camp au trait <select data-turn><option value="w">Blancs</option><option value="b">Noirs</option></select></label>
      <fieldset><legend>Droits de roque</legend>
        <label><input type="checkbox" value="K"> Blancs petit</label>
        <label><input type="checkbox" value="Q"> Blancs grand</label>
        <label><input type="checkbox" value="k"> Noirs petit</label>
        <label><input type="checkbox" value="q"> Noirs grand</label>
      </fieldset>
      <div class="position-export-formats">
        <button type="button" class="btn" data-undo title="Ctrl+Z">Annuler</button>
        <button type="button" class="btn" data-redo title="Ctrl+Y ou Ctrl+Maj+Z">Rétablir</button>
        <button type="button" class="btn" data-clear>Vider</button>
        <button type="submit" class="btn">Charger cette position</button>
        <button type="button" class="btn" data-back>Retour</button>
      </div>
      <p role="status" aria-live="polite"></p>
    </form>`;
  document.body.appendChild(editor);
  const palette = editor.querySelector(".position-editor-palette");
  const grid = editor.querySelector(".position-editor-board");
  const turn = editor.querySelector("[data-turn]");
  const rights = [...editor.querySelectorAll("input[type=checkbox]")];
  const status = editor.querySelector("[role=status]");
  const pieces = ["wP", "wN", "wB", "wR", "wQ", "wK", "bP", "bN", "bB", "bR", "bQ", "bK"];
  const names = { P: "pion", N: "cavalier", B: "fou", R: "tour", Q: "dame", K: "roi" };
  let selected = "wP", squares = {}, counters = ["0", "1"], enPassant = "-", previous = "";
  const undoButton = editor.querySelector("[data-undo]");
  const redoButton = editor.querySelector("[data-redo]");
  let history = [], historyIndex = -1;
  function snapshot() {
    return { squares: { ...squares }, turn: turn.value, rights: rights.map(b => b.checked),
      counters: [...counters], enPassant };
  }
  function updateHistoryButtons() {
    undoButton.disabled = historyIndex <= 0;
    redoButton.disabled = historyIndex >= history.length - 1;
  }
  function record() {
    const current = snapshot();
    if (JSON.stringify(current) !== JSON.stringify(history[historyIndex])) {
      history.splice(historyIndex + 1);
      history.push(current);
      if (history.length > 100) history.shift();
      historyIndex = history.length - 1;
    }
    updateHistoryButtons();
  }
  function restore(index) {
    if (index < 0 || index >= history.length) return;
    const active = document.activeElement;
    const squareIndex = [...grid.children].indexOf(active);
    historyIndex = index;
    const saved = history[index];
    squares = { ...saved.squares };
    turn.value = saved.turn;
    rights.forEach((b, i) => { b.checked = saved.rights[i]; });
    counters = [...saved.counters];
    enPassant = saved.enPassant;
    drawGrid();
    status.textContent = "";
    updateHistoryButtons();
    if (squareIndex >= 0) grid.children[squareIndex].focus({ preventScroll: true });
    else if (active === undoButton && undoButton.disabled) redoButton.focus();
    else if (active === redoButton && redoButton.disabled) undoButton.focus();
  }
  undoButton.onclick = () => restore(historyIndex - 1);
  redoButton.onclick = () => restore(historyIndex + 1);
  editor.addEventListener("keydown", event => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
    const key = event.key.toLowerCase();
    if (key !== "z" && key !== "y") return;
    event.preventDefault();
    restore(historyIndex + (key === "y" || event.shiftKey ? 1 : -1));
  });
  const name = (p) => p ? names[p[1]] + (p[0] === "w" ? " blanc" : " noir") : "Vide";
  function image(p) {
    const img = document.createElement("img");
    const base = document.documentElement.dataset.pieceTheme;
    const theme = window.SupaPieceCustomization?.themeFor(p[1].toLowerCase(), base, p[0]) || base;
    const folder = ["tournament", "club", "ivory", "bold", "outline", "flat", "carved", "site-white", "site-sky", "site-night", "site-gothic", "site-deco"].includes(theme) ? theme + "/" : "";
    img.src = "assets/pieces/" + folder + p + ".svg?v=3";
    img.alt = "";
    return img;
  }
  function drawPalette() {
    palette.replaceChildren();
    for (const p of [...pieces, "erase"]) {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", p === "erase" ? "Gomme" : name(p));
      b.setAttribute("aria-pressed", String(selected === p));
      if (p === "erase") b.textContent = "⌫";
      else b.appendChild(image(p));
      b.onclick = () => { selected = p; drawPalette(); palette.children[[...pieces, "erase"].indexOf(p)].focus(); };
      palette.appendChild(b);
    }
  }
  function drawGrid() {
    grid.replaceChildren();
    for (let rank = 8; rank >= 1; rank--) for (let file = 0; file < 8; file++) {
      const square = String.fromCharCode(97 + file) + rank;
      const b = document.createElement("button");
      b.type = "button";
      b.className = (file + 8 - rank) % 2 === 0 ? "light" : "dark";
      b.setAttribute("aria-label", square + " · " + name(squares[square]));
      if (squares[square]) b.appendChild(image(squares[square]));
      b.onclick = () => {
        if (selected === "erase") delete squares[square];
        else squares[square] = selected;
        enPassant = "-";
        record();
        const index = (8 - rank) * 8 + file;
        drawGrid();
        grid.children[index].focus();
      };
      grid.appendChild(b);
    }
  }
  function fenFromEditor() {
    const rows = [];
    for (let rank = 8; rank >= 1; rank--) {
      let row = "", empty = 0;
      for (let file = 0; file < 8; file++) {
        const p = squares[String.fromCharCode(97 + file) + rank];
        if (!p) { empty++; continue; }
        if (empty) { row += empty; empty = 0; }
        row += p[0] === "w" ? p[1] : p[1].toLowerCase();
      }
      if (empty) row += empty;
      rows.push(row);
    }
    return rows.join("/") + " " + turn.value + " " + (rights.filter(b => b.checked).map(b => b.value).join("") || "-")
      + " " + enPassant + " " + counters.join(" ");
  }
  launch.onclick = () => {
    previous = input.value;
    const fen = input.value.trim().replace(/\s+/g, " ") || state.chess.fen();
    const probe = new Chess();
    if (!probe.load(fen)) {
      importer.querySelector("[role=status]").textContent = "FEN invalide. Corrige-la ou utilise la position actuelle.";
      return;
    }
    const fields = fen.split(" ");
    squares = {};
    probe.board().forEach((row, r) => row.forEach((p, f) => {
      if (p) squares[String.fromCharCode(97 + f) + (8 - r)] = p.color + p.type.toUpperCase();
    }));
    turn.value = fields[1];
    rights.forEach(b => { b.checked = fields[2].includes(b.value); });
    enPassant = fields[3];
    counters = fields.slice(4, 6);
    history = [];
    historyIndex = -1;
    record();
    status.textContent = "";
    drawPalette();
    drawGrid();
    importer.close();
    editor.showModal();
  };
  editor.querySelector("[data-clear]").onclick = () => {
    squares = {};
    rights.forEach(b => { b.checked = false; });
    enPassant = "-";
    counters = ["0", "1"];
    record();
    drawGrid();
  };
  function back() {
    editor.close();
    importer.showModal();
    input.value = previous;
  }
  editor.querySelector("[data-back]").onclick = back;
  turn.addEventListener("change", () => { enPassant = "-"; record(); });
  rights.forEach(b => b.addEventListener("change", record));
  editor.addEventListener("cancel", (event) => { event.preventDefault(); back(); });
  editor.querySelector("form").onsubmit = (event) => {
    event.preventDefault();
    const fen = fenFromEditor();
    const values = Object.values(squares);
    if (values.filter(p => p === "wK").length !== 1 || values.filter(p => p === "bK").length !== 1 ||
        Object.entries(squares).some(([square, p]) => p[1] === "P" && /[18]$/.test(square))) {
      status.textContent = "Place exactement un roi de chaque couleur et aucun pion sur la première ou la dernière rangée.";
      return;
    }
    const required = { K: ["e1", "wK", "h1", "wR"], Q: ["e1", "wK", "a1", "wR"],
      k: ["e8", "bK", "h8", "bR"], q: ["e8", "bK", "a8", "bR"] };
    if (rights.some(b => {
      const [kingSquare, king, rookSquare, rook] = required[b.value];
      return b.checked && (squares[kingSquare] !== king || squares[rookSquare] !== rook);
    })) {
      status.textContent = "Les droits de roque exigent le roi et la tour sur leurs cases de départ.";
      return;
    }
    if (!new Chess().load(fen)) {
      status.textContent = "Position invalide. Vérifie les deux rois, les pions et les droits de roque.";
      return;
    }
    if (window.SupaChessLoadFen?.(fen)) editor.close();
    else status.textContent = "Impossible de charger cette position.";
  };
})();

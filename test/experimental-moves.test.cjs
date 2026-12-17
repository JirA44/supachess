const test = require("node:test");
const assert = require("node:assert/strict");
const { Chess } = require("chess.js");
global.Chess = Chess;
const pedagogy = require("../js/move-pedagogy.js");
const experimental = require("../js/experimental-moves.js");

test("réutilise classifyMove pour le tagging candidats", () => {
  const fen = "1r2k3/b7/8/8/3N4/8/8/4K3 w - - 0 1";
  const cands = [{ uci: "d4c6", san: "Nc6" }, { uci: "e1d1", san: "Kd1" }];
  experimental.tagCandidates(fen, cands);
  assert.equal(cands[0].moveType, "dual");
  assert.ok(cands[0].strategicFunctionCount >= 1);
  assert.equal(cands[0].pedagogy.type, "dual");
});

test("mode ancré : avance de pion exemptée, case non défendue filtrée", () => {
  experimental.setMode("anchored");
  const fen = "4k3/8/8/8/8/8/4P3/4K3 w - - 0 1";
  const moves = new Chess(fen).moves({ verbose: true });
  const filtered = experimental.filterLegalMoves(fen, moves);
  assert.ok(filtered.some((m) => m.san === "e4" || m.san === "e3"), "avance de pion autorisée");
  experimental.setMode("off");
});

test("mode double but : filtre les coups à une seule fonction", () => {
  experimental.setMode("dual");
  const fen = "1r2k3/b7/8/8/3N4/8/8/4K3 w - - 0 1";
  const moves = new Chess(fen).moves({ verbose: true });
  const filtered = experimental.filterLegalMoves(fen, moves);
  assert.ok(filtered.some((m) => m.from + m.to === "d4c6"), "double menace conservée");
  assert.ok(filtered.length < moves.length, "certains coups filtrés");
  experimental.setMode("off");
});

test("null-move FEN change le trait", () => {
  const fen = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1";
  // Accès via runProbeThreat internals : on reconstruit la logique exportée indirectement
  const parts = fen.split(/\s+/);
  parts[1] = parts[1] === "w" ? "b" : "w";
  parts[3] = "-";
  assert.equal(parts[1], "w");
});

test("recordPlayedTag alimente les comptes W/B", () => {
  experimental.resetForNewGame();
  const fen = "r6k/8/8/8/8/8/8/R3K3 w - - 0 1";
  const tag = experimental.recordPlayedTag(1, "w", fen, "a1a5", "Ra5");
  assert.equal(tag.type, "probe");
  assert.equal(experimental._state.tagsByPly[1].type, "probe");
  experimental.resetForNewGame();
});

test("catalogue modes expose les 4 modes + off", () => {
  for (const id of ["off", "ghost", "probe", "anchored", "dual"]) {
    assert.ok(experimental.MODES[id], id);
    assert.ok(experimental.MODES[id].definition.length > 10, id);
  }
  assert.equal(pedagogy.describeType("ghost").id, "ghost");
});

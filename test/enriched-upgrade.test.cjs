const test = require("node:test");
const assert = require("node:assert/strict");
const { Chess } = require("chess.js");
global.Chess = Chess;

const pedagogy = require("../js/move-pedagogy.js");

test("catalogue expose les 7 familles", () => {
  for (const id of ["dual", "ghost", "anchored", "probe", "forced", "tactical", "missed"]) {
    const entry = pedagogy.describeType(id);
    assert.ok(entry, id);
    assert.ok(entry.label.length > 2, id);
    assert.ok(entry.question.length > 5, id);
    assert.ok(entry.example && entry.example.length > 5, id);
  }
  assert.deepEqual(pedagogy.TYPE_IDS.slice().sort(), [
    "anchored", "dual", "forced", "ghost", "missed", "probe", "tactical",
  ].sort());
});

test("classifyMoveAllTags : forced quand un seul coup légal", () => {
  // Roi blanc en a1, dame noire en b2, tour noire en a2 → seul Kb1? 
  // Position : blancs en échec, une seule parade.
  // Roi e1, dame adverse e2 échec — seul Rf1/Rd1/Kd1/Kf1 selon setup.
  // Plus simple : roi a1, pièce adverse contrôle tout sauf b1.
  const fen = "k7/8/8/8/8/8/1q6/K7 w - - 0 1";
  const legal = new Chess(fen).moves({ verbose: true });
  assert.equal(legal.length, 1, "fixture doit n'avoir qu'un coup légal");
  const uci = legal[0].from + legal[0].to + (legal[0].promotion || "");
  const pack = pedagogy.classifyMoveAllTags({ fenBefore: fen, uci });
  assert.ok(pack.allTypes.includes("forced"), pack.allTypes);
  assert.equal(pack.primary.type, "forced");
});

test("classifyMoveAllTags : tactical sur prise non défendue", () => {
  // Tour noire a8 non défendue, tour blanche a1 peut prendre
  const fen = "r6k/8/8/8/8/8/8/R3K3 w - - 0 1";
  const pack = pedagogy.classifyMoveAllTags({ fenBefore: fen, uci: "a1a8" });
  assert.ok(pack.allTypes.includes("tactical"), pack.allTypes);
  assert.equal(pack.tags.find((t) => t.type === "tactical").signals.hanging, true);
});

test("classifyMoveAllTags : missed quand bestUci a un motif et lossCp≥30", () => {
  // Jouer e2e4 calme alors que le meilleur (simulé) est une double menace
  const fen = "1r2k3/b7/8/8/3N4/8/4P3/4K3 w - - 0 1";
  const pack = pedagogy.classifyMoveAllTags({
    fenBefore: fen,
    uci: "e2e4",
    bestUci: "d4c6",
    bestSan: "Nc6",
    lossCp: 80,
  });
  assert.ok(pack.allTypes.includes("missed"), pack.allTypes);
  assert.equal(pack.tags.find((t) => t.type === "missed").signals.bestUci, "d4c6");
});

test("compat classifyMove conserve dual / ghost / anchored / probe", () => {
  assert.equal(pedagogy.classifyMove({ fenBefore: "1r2k3/b7/8/8/3N4/8/8/4K3 w - - 0 1", uci: "d4c6" }).type, "dual");
  assert.equal(pedagogy.classifyMove({ fenBefore: "3k1r1R/8/8/3N4/8/8/8/4K3 w - - 0 1", uci: "d5f4" }).type, "ghost");
  assert.equal(pedagogy.classifyMove({ fenBefore: "7k/8/8/8/r3N3/8/8/1B1K4 w - - 0 1", uci: "b1d3" }).type, "anchored");
  assert.equal(pedagogy.classifyMove({ fenBefore: "r6k/8/8/8/8/8/8/R3K3 w - - 0 1", uci: "a1a5" }).type, "probe");
});

test("enriched PGN : NAG + site + tags sans inventer de coups", () => {
  const pgnMod = require("../js/enriched-pgn.js");
  const chess = new Chess();
  chess.move("e4");
  chess.move("e5");
  const fakeState = {
    chess,
    userColor: "w",
    positionFenHistory: [
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      chess.fen(), // after both? rebuild properly
    ],
    moveGradeHistory: [
      { ply: 1, color: "w", category: "best", lossCp: 0 },
      { ply: 2, color: "b", category: "inaccuracy", lossCp: 40, bestSan: "c5" },
    ],
    evalHistory: [{ cp: 20 }, { cp: -10 }],
  };
  // Rebuild fen history accurately
  const c2 = new Chess();
  fakeState.positionFenHistory = [c2.fen()];
  c2.move("e4");
  fakeState.positionFenHistory.push(c2.fen());
  c2.move("e5");
  fakeState.positionFenHistory.push(c2.fen());

  global.state = fakeState;
  global.window = global;
  global.Chess = Chess;
  // Re-require experimental stub empty
  global.SupaChessExperimentalMoves = {
    getTagForPly: () => null,
  };

  const pgn = pgnMod.buildEnrichedPgnString({ state: fakeState, playerName: "Hugop" });
  assert.ok(pgn.includes('Site "https://jira44.github.io/supachess/"'), pgn);
  assert.ok(pgn.includes("1. e4"), pgn);
  assert.ok(pgn.includes("$1") || pgn.includes("[%eval"), pgn);
  assert.ok(pgn.includes("$6"), "inaccuracy → $6 : " + pgn);
  assert.ok(pgn.includes("Meilleur : c5") || pgn.includes("c5"), pgn);
});

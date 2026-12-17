const test=require("node:test");
const assert=require("node:assert/strict");
const { Chess } = require("chess.js");
global.Chess = Chess;
const redemption=require("../js/redemption-challenge.js");

const PGN="[Event \"Test\"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 1/2-1/2\n";
const GAMES=[{
  id:"g1",
  date:"2026-12-16T10:00:00.000Z",
  pgn:PGN,
  moveGrades:[
    {ply:1,color:"w",category:"good",lossCp:12},
    {ply:3,color:"w",category:"very-good",lossCp:5},
    {ply:5,color:"w",category:"blunder",lossCp:250},
    {ply:6,color:"b",category:"ok",lossCp:25}
  ]
}];

test("PGN : demi-coups rejoués avec la position avant chaque coup",()=>{
  const moves=redemption.parsePgnMoves(PGN);
  assert.equal(moves.length,6);
  assert.equal(moves[0].san,"e4");
  assert.equal(moves[0].uci,"e2e4");
  assert.equal(moves[4].san,"Bb5");
  assert.equal(moves[4].uci,"f1b5");
  assert.match(moves[4].fenBefore,/ w /);
});

test("défi : la faute réelle est transformée en position rejouable",()=>{
  const built=redemption.buildChallenges(GAMES);
  assert.equal(built.challenges.length,1);
  const challenge=built.challenges[0];
  assert.equal(challenge.ply,5);
  assert.equal(challenge.san,"Bb5");
  assert.equal(challenge.category,"blunder");
  assert.equal(challenge.lossCp,250);
  const replay=new Chess(challenge.fenBefore);
  const played=replay.move("Bb5");
  assert.ok(played,"la position doit rester jouable");
});

test("défi : les demi-coups sans erreur ne deviennent pas des défis",()=>{
  const built=redemption.buildChallenges([{id:"g2",pgn:PGN,moveGrades:[{ply:1,color:"w",category:"good",lossCp:10}]}]);
  assert.equal(built.challenges.length,0);
  assert.equal(built.considered,0);
});

test("défi : au plus trois défis, du plus coûteux au moins coûteux",()=>{
  const grades=[1,3,5].map((ply)=>({ply,color:"w",category:"blunder",lossCp:ply*100}));
  const built=redemption.buildChallenges([{id:"g3",pgn:PGN,moveGrades:grades}]);
  assert.equal(built.challenges.length,3);
  assert.equal(built.challenges[0].ply,5);
  assert.equal(built.challenges[0].lossCp,500);
});

test("progression : six demi-coups de qualité valident le défi",()=>{
  const three=[{category:"good"},{category:"best"},{category:"ok"}];
  const report=redemption.evaluateProgress(three);
  assert.equal(report.good,2);
  assert.equal(report.required,6);
  assert.equal(report.remaining,4);
  assert.equal(report.success,false);
  const six=[{category:"good"},{category:"good"},{category:"good"},{category:"good"},{category:"good"},{category:"best"}];
  const done=redemption.evaluateProgress(six);
  assert.equal(done.good,6);
  assert.equal(done.success,true);
  assert.equal(done.remaining,0);
});

test("stockage des parties : JSON corrompu ne casse rien",()=>{
  const good={getItem:key=>key==="supachess_games"?JSON.stringify(GAMES):null};
  assert.equal(redemption.loadSavedGames(good).length,1);
  const bad={getItem:()=>"{cassé"};
  assert.deepEqual(redemption.loadSavedGames(bad),[]);
  assert.deepEqual(redemption.loadSavedGames(null),[]);
});

test("description du défi en français",()=>{
  const built=redemption.buildChallenges(GAMES);
  const text=redemption.describeChallenge(built.challenges[0]);
  assert.match(text,/Défi/);
  assert.match(text,/Blancs/);
  assert.match(text,/6 demi-coups/);
});

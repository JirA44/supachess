const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");

function fixture() {
  const app = fs.readFileSync(path.join(__dirname, "../js/app.js"), "utf8");
  const source = app.slice(app.indexOf("function playedMovesForPosition("), app.indexOf("function renderBoard()"));
  const state = {
    positionFenHistory: ["start","a","b","c"],
    moveGradeHistory: [
      {ply:1,color:"w",playedUci:"e2e4",fenBefore:"start",category:"good"},
      {ply:2,color:"b",playedUci:"d7d5",fenBefore:"a",category:"best"},
      {ply:3,color:"w",playedUci:"g1f3",fenBefore:"b",category:"error"}
    ]
  };
  state.chess = {fen:()=>state.positionFenHistory.at(-1), turn:()=>"b"};
  const ctx = vm.createContext({state,reviewState:{},boardUI:{},isLiveMoveAnalysisUiVisible:()=>true,
    moveGrade:(_loss,_brilliant,_best,category)=>category});
  vm.runInContext(source,ctx);
  ctx.badges=()=>ctx.playedMovesForPosition(state.chess);
  return ctx;
}
test("a reply keeps the opponent's badge, undo restores the prior pair",()=>{
  const {state,badges}=fixture();
  assert.equal(badges().w.to,"f3");
  assert.equal(badges().b.to,"d5");
  state.positionFenHistory.pop();
  assert.equal(badges().w.to,"e4");
  assert.equal(badges().b.to,"d5");
  state.positionFenHistory.pop();
  assert.equal(badges().b,undefined);
  state.positionFenHistory.pop();
  assert.deepEqual(Object.keys(badges()),[]);
});
test("a late grade cannot replace the next move of the same side or leak through the aid lock",()=>{
  const ctx=fixture();
  ctx.state.moveGradeHistory[0].category="best";
  assert.equal(ctx.badges().w.grade,"error");
  ctx.isLiveMoveAnalysisUiVisible=()=>false;
  assert.deepEqual(Object.keys(ctx.badges()),[]);
});
test("replay uses the selected plies only",()=>{
  const ctx=fixture();
  ctx.state.replayIdx=2;
  ctx.reviewState={returnState:{},fens:["start","a","c"],moves:[{color:"w",to:"a3"},{color:"b",to:"h6"}],
    grades:[{category:"ok"},{category:"best"}]};
  assert.equal(ctx.badges().w.to,"a3");
  assert.equal(ctx.badges().b.to,"h6");
});

const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
test("diagnostic selects complete unaided history independently of post-move grades", () => {
  const window = { firebase: { auth: () => ({currentUser:{uid:"me"}}) } };
  vm.runInNewContext(fs.readFileSync(require.resolve("../js/profile.js"),"utf8"),{window,document:{}});
  const base = {userColor:"b",result:"0-1",trainingAidsUsed:false,accountUid:"me"};
  const games = Array.from({length:47},(_,id)=>({...base,id}));
  games.push(games[0], ...[
    {result:"*"}, {stopped:true}, {accountUid:"other"}, {trainingAidsUsed:true},
    {trainingAidsUsed:undefined}, {selfPlayMode:"supa-vs-supa"},
    {moveGrades:[{color:"b",noTrainingAids:false}]}, {pgn:'[SupaChessTrainingAidsUsed "true"]'}
  ].map((g,i)=>({...base,id:"excluded-"+i,...g})));
  assert.equal(window.SupaProfiles.diagnosticGames(games).length,47);
  games.push({...base,id:"old",trainingAidsUsed:undefined,pgn:'[SupaChessTrainingAidsUsed "false"]'},
    {...base,id:"rated",moveGrades:[{color:"b",category:"best"}]});
  assert.equal(window.SupaProfiles.diagnosticGames(games).length,49);
});

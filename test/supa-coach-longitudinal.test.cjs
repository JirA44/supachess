"use strict";
const test=require("node:test");const assert=require("node:assert/strict");
const store=new Map();global.localStorage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
require("../js/supaCoachLongitudinal.js");
require("../js/supaCoachQuality.js");
test("longitudinal coach accepts only completed Stockfish games and deduplicates",()=>{
 const base={id:"g1",pgn:"1. e4 e5",result:"1-0",engineName:"Stockfish 19",userColor:"w",accuracyW:82,accuracyB:70,stats:{moves:40,top1:22},moveGrades:[{category:"blunder"},{category:"blunder"}]};
 assert.equal(SupaCoachLongitudinal.recordGame(base).recorded,true);
 assert.equal(SupaCoachLongitudinal.recordGame(base).recorded,false);
 assert.equal(SupaCoachLongitudinal.getReport().games,1);
 assert.equal(SupaCoachLongitudinal.recordGame({...base,id:"self",selfPlayMode:"self-play"}).recorded,false);
});
test("100-game memory is bounded and exposes progress and themes",()=>{
 for(let i=2;i<=110;i++)SupaCoachLongitudinal.recordGame({id:"g"+i,pgn:"1. d4 d5",result:"1/2-1/2",engineName:"Stockfish 19",userColor:"w",accuracyW:70+i%20,moveGrades:[{category:"blunder"}]});
 const r=SupaCoachLongitudinal.getReport();assert.equal(r.games,100);assert.equal(r.progress,100);assert.ok(r.recurringThemes.some(x=>x.theme==="blunder"));
});
test("quality validator catches duplicate IDs and invalid results",()=>{
 assert.equal(SupaCoachQuality.validateGameStore([{id:"a",result:"1-0"},{id:"a",result:"WIN"}]).ok,false);
 assert.equal(SupaCoachQuality.validateGameStore([{id:"a",result:"1-0"}]).ok,true);
});

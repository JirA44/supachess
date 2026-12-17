const test=require("node:test");
const assert=require("node:assert/strict");
const radar=require("../js/competence-radar.js");

function entries(count,overrides){
  const list=[];
  for(let i=0;i<count;i+=1){
    list.push(Object.assign({ply:i+1,color:i%2?"b":"w",category:"good",lossCp:20},overrides||{}));
  }
  return list;
}

test("sans historique suffisant, aucune note de radar n'est inventée",()=>{
  const result=radar.computeRadar(entries(4));
  assert.equal(result.status,"INSUFFICIENT_DATA");
  assert.equal(result.total,null);
  assert.equal(result.axes.length,5);
  for(const axis of result.axes)assert.equal(axis.value,null,axis.key);
  assert.match(result.message,/Données insuffisantes/);
});

test("les demi-coups non notés sont ignorés",()=>{
  const mixed=entries(10).concat(entries(5,{category:"unrated"}));
  const result=radar.computeRadar(mixed);
  assert.equal(result.sampleSize,10);
  assert.equal(result.status,"OK");
});

test("précision : plus la perte moyenne est faible, plus l'axe est haut",()=>{
  const good=radar.computeRadar(entries(10,{lossCp:10,category:"best"}));
  const bad=radar.computeRadar(entries(10,{lossCp:120,category:"inaccuracy"}));
  const precisionGood=good.axes.find(axis=>axis.key==="precision");
  const precisionBad=bad.axes.find(axis=>axis.key==="precision");
  assert.ok(precisionGood.value>precisionBad.value);
  assert.match(precisionGood.detail,/cp perdus/);
});

test("tactique : les erreurs et gaffes font baisser l'axe",()=>{
  const clean=radar.computeRadar(entries(12,{category:"good",lossCp:15}));
  const faulty=radar.computeRadar(entries(12,{category:"blunder",lossCp:300}));
  const tacticsClean=clean.axes.find(axis=>axis.key==="tactics");
  const tacticsFaulty=faulty.axes.find(axis=>axis.key==="tactics");
  assert.ok(tacticsClean.value>tacticsFaulty.value);
  assert.match(tacticsFaulty.detail,/12\/12/);
});

test("choix : la part de coups de qualité pilote l'axe",()=>{
  const result=radar.computeRadar(entries(10,{category:"best",lossCp:5}));
  const choices=result.axes.find(axis=>axis.key==="choices");
  assert.equal(choices.value,100);
  assert.match(choices.detail,/10\/10/);
});

test("progression : une baisse de perte moyenne fait monter l'axe",()=>{
  const improving=entries(10).map((entry,index)=>({...entry,lossCp:index<5?100:20,category:"good"}));
  const worsening=entries(10).map((entry,index)=>({...entry,lossCp:index<5?20:100,category:"good"}));
  const up=radar.computeRadar(improving).axes.find(axis=>axis.key==="progress");
  const down=radar.computeRadar(worsening).axes.find(axis=>axis.key==="progress");
  assert.ok(up.value>down.value);
  assert.match(up.detail,/cp puis/);
});

test("géométrie : cinq axes et un polygone cohérent",()=>{
  const result=radar.computeRadar(entries(10,{category:"best",lossCp:5}));
  const geometry=radar.buildRadarGeometry(result,{size:260,padding:36});
  assert.equal(geometry.points.length,5);
  assert.ok(geometry.polygon.length>0);
  for(const point of geometry.points){
    assert.ok(point.axis.x>=0&&point.axis.x<=260);
    assert.ok(point.point);
    assert.ok(point.value>=0&&point.value<=100);
  }
});

test("collectEntries agrège les notes de plusieurs parties",()=>{
  const games=[{id:"a",moveGrades:[{ply:1,category:"good",lossCp:10}]},{id:"b",moveGrades:[{ply:1,category:"blunder",lossCp:400}]}];
  const collected=radar.collectEntries(games);
  assert.equal(collected.length,2);
  assert.equal(collected[0].gameId,"a");
  assert.equal(radar.collectEntries(null).length,0);
});

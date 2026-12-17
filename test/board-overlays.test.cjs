const test=require("node:test");
const assert=require("node:assert/strict");
const { Chess } = require("chess.js");
global.Chess = Chess;
const overlays=require("../js/board-overlays.js");

test("géométrie : inversion de l'échiquier prise en compte",()=>{
  assert.deepEqual(overlays.squareToPoint("a1",false),{x:50,y:750});
  assert.deepEqual(overlays.squareToPoint("a1",true),{x:750,y:50});
  assert.deepEqual(overlays.squareToPoint("h8",false),{x:750,y:50});
  assert.deepEqual(overlays.squareToPoint("h8",true),{x:50,y:750});
  assert.deepEqual(overlays.squareToRect("a1",false),{x:0,y:700,width:100,height:100});
  assert.equal(overlays.squareToPoint("z9",false),null);
});

test("détection de pièce en prise (attaqués > défendus)",()=>{
  const chess=new Chess("k7/8/8/8/3Q3r/8/8/4K3 w - - 0 1");
  const hanging=overlays.detectHanging(chess,"w");
  const queen=hanging.find(item=>item.square==="d4");
  assert.ok(queen,"la dame d4 doit être signalée");
  assert.deepEqual(queen.attackers,["h4"]);
  assert.deepEqual(queen.defenders,[]);
  assert.equal(queen.value,9);
});

test("clouage absolu détecté par l'axe de la pièce épinglée",()=>{
  const chess=new Chess("4r2k/4N3/8/8/8/8/8/4K3 w - - 0 1");
  const pins=overlays.detectPins(chess,"w");
  const pin=pins.find(item=>item.pinned==="e7");
  assert.ok(pin,"le cavalier e7 est cloué");
  assert.equal(pin.pinner,"e8");
  assert.equal(pin.target,"e1");
  assert.equal(pin.absolute,true);
});

test("aucun clouage signalé quand la ligne est libre",()=>{
  const chess=new Chess("4r2k/8/8/8/8/8/8/4K3 w - - 0 1");
  assert.equal(overlays.detectPins(chess,"w").length,0);
});

test("menaces adverses : la pièce visée et son attaquant",()=>{
  const chess=new Chess("k7/8/8/8/3Q3r/8/8/4K3 w - - 0 1");
  const threats=overlays.detectThreats(chess,"w");
  const threat=threats.find(item=>item.to==="d4");
  assert.ok(threat);
  assert.equal(threat.from,"h4");
  assert.equal(threat.value,9);
});

test("ruptures de pions : double pion bloqué et pion de 4e",()=>{
  const chess=new Chess("4k3/8/8/8/8/8/4P3/4K3 w - - 0 1");
  const breaks=overlays.detectPawnBreaks(chess,"w");
  assert.ok(breaks.some(item=>item.from==="e2"&&item.to==="e4"&&item.kind==="double-push"));
  const second=new Chess("4k3/8/8/8/4P3/8/8/4K3 w - - 0 1");
  assert.ok(overlays.detectPawnBreaks(second,"w").some(item=>item.from==="e4"&&item.to==="e5"&&item.kind==="advance"));
});

test("fourchette : le coup légal qui touche deux pièces est détecté",()=>{
  const chess=new Chess("1r2k3/b7/8/8/3N4/8/8/4K3 w - - 0 1");
  const forks=overlays.detectForks(chess,"w");
  const fork=forks.find(item=>item.to==="c6");
  assert.ok(fork,"le coup Nc6 doit être signalé");
  const squares=fork.targets.map(target=>target.square).sort();
  assert.deepEqual(squares,["a7","b8"]);
});

test("computeOverlays renvoie les cinq familles de signaux",()=>{
  const chess=new Chess("1r2k3/b7/8/8/3N4/8/8/4K3 w - - 0 1");
  const result=overlays.computeOverlays(chess,{color:"w"});
  assert.equal(result.color,"w");
  for(const key of ["hanging","pins","threats","pawnBreaks","forks"])assert.ok(Array.isArray(result[key]),key);
});

test("le rendu SVG est indisponible sans racine DOM (mode node)",()=>{
  assert.equal(overlays.createOverlayRenderer(null),null);
  assert.equal(overlays.SVG_NS,"http://www.w3.org/2000/svg");
  assert.deepEqual(overlays.LAYERS,["bestMove","threats","hanging","pins","pawnBreaks"]);
});

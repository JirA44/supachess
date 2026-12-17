const test=require("node:test");
const assert=require("node:assert/strict");
const { Chess } = require("chess.js");
global.Chess = Chess;
const pedagogy=require("../js/move-pedagogy.js");

test("double menace : la pièce jouée attaque deux pièces de valeur",()=>{
  const result=pedagogy.classifyMove({fenBefore:"1r2k3/b7/8/8/3N4/8/8/4K3 w - - 0 1",uci:"d4c6"});
  assert.equal(result.type,"dual");
  assert.equal(result.confidence,"confirmed");
  const squares=result.signals.targets.map(target=>target.square).sort();
  assert.deepEqual(squares,["a7","b8"]);
  assert.ok(result.caveat.includes("défense"));
});

test("coup fantôme : case attaquée mais aucune prise adverse légale",()=>{
  const result=pedagogy.classifyMove({fenBefore:"3k1r1R/8/8/3N4/8/8/8/4K3 w - - 0 1",uci:"d5f4"});
  assert.equal(result.type,"ghost");
  assert.deepEqual(result.signals.legalRecaptures,[]);
  assert.ok(result.signals.geometricAttackers.includes("f8"));
});

test("coup ancré : la pièce jouée protège une pièce menacée",()=>{
  const result=pedagogy.classifyMove({fenBefore:"7k/8/8/8/r3N3/8/8/1B1K4 w - - 0 1",uci:"b1d3"});
  assert.equal(result.type,"anchored");
  assert.equal(result.signals.protectedSquare,"e4");
  assert.deepEqual(result.signals.enemyAttackers,["a4"]);
  assert.equal(result.signals.anchoredBy,"d3");
});

test("coup de sonde : coup calme qui attaque une pièce adverse",()=>{
  const result=pedagogy.classifyMove({fenBefore:"r6k/8/8/8/8/8/8/R3K3 w - - 0 1",uci:"a1a5"});
  assert.equal(result.type,"probe");
  assert.equal(result.signals.target.square,"a8");
  assert.equal(result.signals.target.value,5);
});

test("un coup sans motif pédagogique ne force aucune étiquette",()=>{
  const result=pedagogy.classifyMove({fenBefore:"4k3/8/8/8/8/8/4P3/4K3 w - - 0 1",uci:"e2e4"});
  assert.equal(result.type,null);
  assert.equal(result.status,"NO_SPECIFIC_PATTERN");
});

test("entrées invalides traitées sans exception",()=>{
  assert.equal(pedagogy.classifyMove({}).status,"INVALID_INPUT");
  assert.equal(pedagogy.classifyMove({fenBefore:"4k3/8/8/8/8/8/8/4K3 w - - 0 1",uci:"z9z9"}).status,"INVALID_INPUT");
  assert.equal(pedagogy.classifyMove({fenBefore:"4k3/8/8/8/8/8/8/4K3 w - - 0 1",uci:"e2e5"}).status,"INVALID_MOVE");
});

test("le catalogue expose les sept familles avec question et piège",()=>{
  for(const id of ["dual","ghost","anchored","probe","forced","tactical","missed"]){
    const entry=pedagogy.describeType(id);
    assert.ok(entry,id);
    assert.ok(entry.label.length>2,id);
    assert.ok(entry.question.length>5,id);
    assert.ok(entry.pitfall.length>5,id);
    assert.ok(Array.isArray(entry.signals)&&entry.signals.length>0,id);
  }
  assert.equal(pedagogy.describeType("inconnu"),null);
});

test("attachToGrade persiste moveTypes et pedagogyPrimary sur le grade",()=>{
  const grade={ply:1,color:"w",category:"best",lossCp:0,bestMove:true};
  const pack=pedagogy.attachToGrade(grade,{
    fenBefore:"1r2k3/b7/8/8/3N4/8/8/4K3 w - - 0 1",
    uci:"d4c6",
    san:"Nc6",
  });
  assert.equal(pack.type,"dual");
  assert.equal(grade.pedagogyPrimary,"dual");
  assert.ok(grade.moveTypes.includes("dual"));
  assert.equal(grade.playedUci,"d4c6");
  assert.ok(Array.isArray(grade.pedagogyTags)&&grade.pedagogyTags.length>=1);
});

test("buildDisplayChips combine meilleur coup et type pédagogique",()=>{
  const grade={
    ply:1,color:"w",category:"best",bestMove:true,lossCp:0,
    pedagogyTags:[{type:"anchored",label:"⚓ Coup ancré",detail:"Protège e4"}],
  };
  const chips=pedagogy.buildDisplayChips(grade,null);
  assert.ok(chips.some((c)=>c.id==="best"));
  assert.ok(chips.some((c)=>c.id==="anchored"));
  assert.ok(chips.length>=2);
});

const test=require("node:test");
const assert=require("node:assert/strict");
const themes=require("../js/board-themes.js");

test("catalogue expose les thèmes à dégradés et un défaut cyber",()=>{
  assert.equal(themes.DEFAULT_THEME,"cyber");
  for(const id of ["cyber","emerald","nebula","amber","ocean","lava","rose"])assert.ok(themes.themeById(id),id);
  assert.equal(themes.sanitizeThemeId("inconnu"),"cyber");
  assert.equal(themes.sanitizeThemeId("green"),"green");
  assert.equal(themes.sanitizeThemeId("gray"),"amber");
  assert.equal(themes.themeById("gray")?.id,"amber");
});

test("chaque thème définit couleurs et dégradés (aucun plateau plat)",()=>{
  for(const theme of themes.THEMES){
    assert.match(theme.light,/^#[0-9a-f]{6}$/i,theme.id);
    assert.match(theme.dark,/^#[0-9a-f]{6}$/i,theme.id);
    const gradients=themes.themeGradients(theme);
    assert.match(gradients.light,/^linear-gradient\(/,theme.id);
    assert.match(gradients.dark,/^linear-gradient\(/,theme.id);
    assert.notEqual(gradients.light,gradients.dark,theme.id);
  }
});

test("les dégradés ne contiennent aucun gris neutre",()=>{
  for(const theme of themes.THEMES){
    assert.equal(themes.isNearGreyHex(theme.light),false,theme.id+" light");
    assert.equal(themes.isNearGreyHex(theme.dark),false,theme.id+" dark");
  }
  assert.equal(themes.THEMES.some((t)=>t.id==="gray"),false);
});

test("stockage : clé primaire, repli legacy, écriture",()=>{
  const data=new Map();
  const storage={getItem:key=>(data.has(key)?data.get(key):null),setItem:(key,value)=>data.set(key,value)};
  assert.equal(themes.readStoredThemeId(storage),"cyber");
  data.set("supachess-board-appearance-v1",JSON.stringify({board:"wood"}));
  assert.equal(themes.readStoredThemeId(storage),"wood");
  assert.equal(themes.writeStoredThemeId(storage,"nebula"),"nebula");
  assert.equal(data.get("supachess_board_theme"),"nebula");
  assert.equal(themes.readStoredThemeId(storage),"nebula");
  assert.equal(themes.writeStoredThemeId(storage,"inconnu"),"cyber");
  assert.equal(themes.writeStoredThemeId(storage,"gray"),"amber");
});

test("applyTheme écrit data-board-theme et les variables CSS",()=>{
  const props={};
  const root={dataset:{},style:{setProperty:(name,value)=>{props[name]=value;}}};
  assert.equal(themes.applyTheme(root,"emerald"),"emerald");
  assert.equal(root.dataset.boardTheme,"emerald");
  assert.equal(props["--sq-light"],themes.themeById("emerald").light);
  assert.match(props["--sq-light-gradient"],/^linear-gradient\(/);
  assert.match(props["--sq-dark-gradient"],/^linear-gradient\(/);
});

test("un stockage corrompu ne casse pas la lecture",()=>{
  const storage={getItem:()=>"{pas du json",setItem:()=>{}};
  assert.equal(themes.readStoredThemeId(storage),"cyber");
});

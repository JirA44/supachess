const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");

function readFile(name) {
  return fs.readFileSync(path.join(ROOT, name), "utf8");
}

function parseRules(css) {
  const rules = [];
  let index = 0;
  while (index < css.length) {
    const open = css.indexOf("{", index);
    if (open === -1) break;
    const prelude = css.slice(index, open).trim();
    let depth = 1;
    let cursor = open + 1;
    while (cursor < css.length && depth > 0) {
      if (css[cursor] === "{") depth += 1;
      else if (css[cursor] === "}") depth -= 1;
      cursor += 1;
    }
    const body = css.slice(open + 1, cursor - 1);
    if (prelude.startsWith("@media") || prelude.startsWith("@supports")) rules.push(...parseRules(body));
    else if (!prelude.startsWith("@")) rules.push({ selector: prelude, body });
    index = cursor;
  }
  return rules;
}

function compact(value) {
  return value.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, "");
}

const HTML = readFile("book-lessons.html");
const CSS = readFile(path.join("css", "book-lessons.css"));
const JS = readFile(path.join("js", "book-lessons.js"));
const RULES = parseRules(CSS);

function ruleWith(selectorFragment, declarations) {
  return RULES.find((rule) => {
    if (!rule.selector.includes(selectorFragment)) return false;
    const body = compact(rule.body);
    return declarations.every((declaration) => body.includes(compact(declaration)));
  });
}

test("book-lessons.html charge la feuille de style des leçons", () => {
  const hrefs = [...HTML.matchAll(/<link[^>]+rel=["']stylesheet["'][^>]+href=["']([^"']+)["']/g)].map((match) => match[1]);
  assert.ok(hrefs.some((href) => href.startsWith("css/book-lessons.css")),
    `css/book-lessons.css doit être chargé par book-lessons.html (${hrefs.join(", ")})`);
});

test("le rappel ne peut plus être peint par un pseudo-élément sur le plateau", () => {
  assert.doesNotMatch(CSS, /::after[^}]*Réponds/, "le CSS ne doit plus peindre le rappel en pseudo-élément");
  assert.doesNotMatch(CSS, /Réponds d[’']abord à la question/, "le texte du rappel doit vivre dans le HTML, pas dans le CSS");
  const stageRule = RULES.find((rule) => rule.selector.includes(".lesson-board-stage") && rule.body.includes("::after"));
  assert.equal(stageRule, undefined, "aucune règle .lesson-board-stage::after ne doit subsister");
});

test("le rappel est un élément réel du flux, masqué tant que le plateau est libre", () => {
  assert.match(HTML, /<p class="lesson-board-hint" id="lesson-board-hint" hidden>Réponds d[’']abord à la question<\/p>/,
    "le HTML doit contenir l'élément réel du rappel");
  assert.ok(ruleWith(".lesson-board-hint", ["pointer-events: none"]),
    "le rappel doit exister dans le CSS chargé");
  const hintRule = RULES.find((rule) => rule.selector.includes(".lesson-board-hint") && !rule.selector.includes("[hidden]"));
  assert.doesNotMatch(compact(hintRule ? hintRule.body : ""), /position:absolute/,
    "le rappel ne doit pas être positionné en absolu au-dessus du plateau");
  assert.match(JS, /hint\.hidden\s*=\s*!locked/, "le verrouillage du plateau doit piloter l'affichage du rappel");
});

test("la colonne gauche est un flux vertical qui tient dans la fenêtre", () => {
  assert.ok(ruleWith(".lesson-board-column", ["display: flex", "flex-direction: column", "gap: 12px"]),
    "la colonne gauche doit être un flux flex vertical avec des espacements réguliers");
  assert.ok(ruleWith(".lesson-board-column", ["position: sticky", "top: 12px"]),
    "la colonne gauche doit rester collante en desktop");
  assert.ok(ruleWith(".lesson-board-stage", ["max-width: calc(100vh - 248px)"]),
    "le plateau doit être borné par la hauteur disponible pour que la barre d'action reste visible");
});

test("la question du quiz reste collante et jamais rognée par le bord de la fenêtre", () => {
  assert.ok(ruleWith(".lesson-principle", ["position: sticky", "top: 0", "z-index: 2", "background: inherit"]),
    "le bloc question + choix doit rester collant en haut de la fenêtre");
});

test("l'ouverture directe d'une leçon amène l'atelier à l'écran", () => {
  assert.match(JS, /lesson-workspace[\s\S]{0,120}scrollIntoView/, "l'ouverture d'une leçon doit défiler vers l'atelier");
});

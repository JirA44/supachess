const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");

function readFile(name) {
  return fs.readFileSync(path.join(ROOT, name), "utf8");
}

function loadedStylesheets() {
  const index = readFile("index.html");
  const hrefs = [...index.matchAll(/<link[^>]+rel=["']stylesheet["'][^>]+href=["']([^"']+)["']/g)].map((match) => match[1]);
  return hrefs.map((href) => {
    const file = href.split("?")[0].split("#")[0];
    return { href, file, css: readFile(file) };
  });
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

const STYLESHEETS = loadedStylesheets();
const RULES = STYLESHEETS.flatMap((sheet) => parseRules(sheet.css).map((rule) => ({ ...rule, href: sheet.href })));

function ruleWith(selectorFragment, declarations) {
  return RULES.find((rule) => {
    if (!rule.selector.includes(selectorFragment)) return false;
    const body = compact(rule.body);
    return declarations.every((declaration) => body.includes(compact(declaration)));
  });
}

test("index.html charge bien les feuilles de style inspectées", () => {
  const files = STYLESHEETS.map((sheet) => sheet.file);
  assert.ok(files.includes("css/style.css"), "css/style.css doit être chargé par index.html");
  assert.ok(files.includes("css/chesscom-pro-theme.css"), "css/chesscom-pro-theme.css doit être chargé par index.html");
});

test("le plateau chargé impose minmax(0, 1fr) en colonnes et en lignes", () => {
  const board = ruleWith(".board", [
    "display: grid",
    "grid-template-columns: repeat(8, minmax(0, 1fr))",
    "grid-template-rows: repeat(8, minmax(0, 1fr))",
    "aspect-ratio: 1 / 1",
  ]);
  assert.ok(board, `la grille du plateau doit utiliser minmax(0, 1fr) en lignes et colonnes dans le CSS chargé (${STYLESHEETS.map((sheet) => sheet.href).join(", ")})`);
});

test("chaque case est bornée : 100 % de largeur et hauteur, min 0, débordement caché", () => {
  const square = ruleWith(".sq", [
    "position: relative",
    "width: 100%",
    "height: 100%",
    "min-width: 0",
    "min-height: 0",
    "overflow: hidden",
    "box-sizing: border-box",
  ]);
  assert.ok(square, "les cases doivent être bornées dans le CSS chargé");
});

test("le plateau chargé utilise --sc-board-max (défaut large ~900 px, borne par son conteneur)", () => {
  const board = ruleWith(".board", [
    "aspect-ratio: 1 / 1",
    "width: 100%",
    "max-width: var(--sc-board-max, 900px)",
    "margin: 0 auto",
  ]);
  assert.ok(board, "le plateau doit utiliser --sc-board-max (défaut large) sans dépasser son conteneur");
});

test("les pièces sont absolues et bornées à 74 % de leur case", () => {
  const piece = ruleWith(".sq .piece", [
    "position: absolute",
    "width: 74%",
    "height: 74%",
    "pointer-events: none",
  ]);
  assert.ok(piece, "les pièces doivent être absolues et bornées à 74 % dans le CSS chargé");
});

test("aucune feuille chargée ne remet la pièce en flux", () => {
  const offenders = RULES.filter((rule) => rule.selector.includes(".piece")
    && /(position:(relative|static))/.test(compact(rule.body))
    && !rule.selector.includes("is-drag-piece"));
  assert.deepEqual(offenders.map((rule) => `${rule.href} :: ${rule.selector}`), [],
    "aucune règle ne doit replacer la pièce en position relative ou static");
});

test("la pastille d'évaluation est absolue et bornée à la case", () => {
  const preview = ruleWith(".sq .preview-move-bubble", [
    "position: absolute",
    "max-width: calc(100% - 4px)",
  ]);
  assert.ok(preview, "la pastille d'évaluation doit rester dans sa case");
});

test("les repères restent hors des cases : rails uniquement", () => {
  const board = readFile(path.join("js", "board.js"));
  assert.match(board, /_coordinateRails/);
  assert.match(board, /_ensureRailLabels/);
  assert.match(board, /_syncCoordinates/);
  const style = readFile(path.join("css", "style.css"));
  assert.match(style, /\.sq \.coord\s*\{[^}]*position:\s*absolute/);
});

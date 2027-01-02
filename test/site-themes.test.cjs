const test = require("node:test");
const assert = require("node:assert/strict");
const themes = require("../js/site-themes.js");

test("catalogue site : thèmes historiques et palettes du site, défaut midnight", () => {
  assert.equal(themes.DEFAULT_THEME, "midnight");
  assert.equal(themes.THEMES.length, 11);
  for (const id of ["midnight", "nebula", "emerald", "lava", "ocean", "plasma", "royal", "aurora", "snow", "sky", "navy"]) {
    assert.ok(themes.themeById(id), id);
  }
  assert.equal(themes.sanitizeThemeId("inconnu"), "midnight");
  assert.equal(themes.sanitizeThemeId("lava"), "lava");
});

test("chaque thème SITE a un pack de variables chrome distinct", () => {
  const backgrounds = new Set();
  for (const theme of themes.THEMES) {
    assert.ok(theme.vars["--grad-fond-global"], theme.id + " fond");
    assert.ok(theme.vars["--grad-carte"], theme.id + " carte");
    assert.ok(theme.vars["--accent-site"], theme.id + " accent");
    assert.ok(theme.vars["--bordure-vif"], theme.id + " bordure");
    assert.match(theme.vars["--grad-fond-global"], /gradient/i, theme.id);
    assert.match(theme.vars["--grad-carte"], /gradient/i, theme.id);
    backgrounds.add(theme.vars["--grad-fond-global"]);
    assert.equal(theme.swatch.length, 3, theme.id);
    for (const hex of theme.swatch) {
      assert.match(hex, /^#[0-9a-f]{6}$/i, theme.id + " " + hex);
      if (hex !== "#ffffff") assert.equal(themes.isNearGreyHex(hex), false, theme.id + " swatch gris " + hex);
    }
  }
  assert.equal(backgrounds.size, themes.THEMES.length, "fonds SITE doivent être distincts");
});

test("stockage site thème : clé primaire + legacy appearance.site", () => {
  const data = new Map();
  const storage = {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, value),
  };
  assert.equal(themes.readStoredThemeId(storage), "midnight");
  data.set("supachess-board-appearance-v1", JSON.stringify({ site: "nebula" }));
  assert.equal(themes.readStoredThemeId(storage), "nebula");
  assert.equal(themes.writeStoredThemeId(storage, "royal"), "royal");
  assert.equal(data.get("supachess_site_theme"), "royal");
  assert.equal(themes.readStoredThemeId(storage), "royal");
  assert.equal(themes.writeStoredThemeId(storage, "???"), "midnight");
});

test("applyTheme écrit data-site-theme et les variables CSS", () => {
  const props = {};
  const root = {
    dataset: {},
    style: { setProperty: (name, value) => { props[name] = value; } },
  };
  assert.equal(themes.applyTheme(root, "emerald"), "emerald");
  assert.equal(root.dataset.siteTheme, "emerald");
  assert.match(props["--grad-fond-global"], /065f46/);
  assert.match(props["--grad-carte"], /gradient/i);
  assert.equal(props["--accent-site"], themes.themeById("emerald").vars["--accent-site"]);
});

test("site et board ne partagent pas la même clé de stockage", () => {
  assert.notEqual(themes.STORAGE_KEY, "supachess_board_theme");
  assert.equal(themes.STORAGE_KEY, "supachess_site_theme");
});

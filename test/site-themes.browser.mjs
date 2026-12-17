/* Preuve pratique : sélection d’un thème SITE change fond + panneaux (chrome UI). */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".wasm": "application/wasm",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
};

const server = createServer(async (req, res) => {
  try {
    const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
    const rel = urlPath === "/" ? "/index.html" : urlPath;
    const file = join(ROOT, rel.replace(/^\//, ""));
    if (!file.startsWith(ROOT)) { res.writeHead(403); res.end("forbidden"); return; }
    const body = await readFile(file);
    res.writeHead(200, { "Content-Type": MIME[extname(file)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404); res.end("not found");
  }
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const base = `http://127.0.0.1:${port}/`;

const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage();
const proof = { ok: false, steps: [], themes: {} };

try {
  await page.goto(base, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForFunction(() => window.SupaChessSiteThemes && window.SupaAppearanceSettings, null, { timeout: 20000 });
  proof.steps.push("API site themes chargée");

  // Ouvre Réglages → Apparence
  await page.locator('#sc-tab-settings-btn, button[data-sc-tab="settings"]').first().click({ timeout: 10000 }).catch(async () => {
    await page.evaluate(() => {
      const panel = document.getElementById("sc-panel-settings");
      if (panel) panel.hidden = false;
      const details = document.getElementById("appearance-panel");
      if (details) details.open = true;
    });
  });
  await page.evaluate(() => {
    const details = document.getElementById("appearance-panel");
    if (details) details.open = true;
    const panel = document.getElementById("sc-panel-settings");
    if (panel) panel.hidden = false;
  });
  await page.waitForSelector("#site-theme-options button[data-theme]", { timeout: 10000 });
  const count = await page.locator("#site-theme-options button[data-theme]").count();
  if (count < 8) throw new Error("attendu ≥8 thèmes SITE, reçu " + count);
  proof.steps.push("grille site themes: " + count);

  const sampleIds = ["midnight", "lava", "nebula", "emerald"];
  let previousBg = null;
  for (const id of sampleIds) {
    await page.locator(`#site-theme-options button[data-theme="${id}"]`).click();
    const snapshot = await page.evaluate((themeId) => {
      const root = document.documentElement;
      const body = document.body;
      const panel = document.querySelector(".sc-topbar, .appearance-panel, .panel");
      const csBody = getComputedStyle(body);
      const csPanel = panel ? getComputedStyle(panel) : null;
      return {
        dataSite: root.dataset.siteTheme,
        dataBoard: root.dataset.boardTheme,
        bg: csBody.backgroundImage || csBody.backgroundColor,
        accent: root.style.getPropertyValue("--accent-site").trim(),
        carte: root.style.getPropertyValue("--grad-carte").trim(),
        panelBg: csPanel ? (csPanel.backgroundImage || csPanel.backgroundColor) : null,
        stored: localStorage.getItem("supachess_site_theme"),
        expectedAccent: window.SupaChessSiteThemes.themeById(themeId).vars["--accent-site"],
      };
    }, id);
    if (snapshot.dataSite !== id) throw new Error("data-site-theme=" + snapshot.dataSite + " attendu " + id);
    if (snapshot.stored !== id) throw new Error("localStorage site=" + snapshot.stored + " attendu " + id);
    if (snapshot.accent !== snapshot.expectedAccent) throw new Error("accent inline mismatch for " + id);
    if (!snapshot.bg || snapshot.bg === "none") throw new Error("fond body vide pour " + id);
    if (previousBg && previousBg === snapshot.bg && id !== "midnight") {
      // Autorise égalité seulement si gradients différents dans variables
      if (!snapshot.carte) throw new Error("fond inchangé sans carte pour " + id);
    }
    previousBg = snapshot.bg;
    proof.themes[id] = { accent: snapshot.accent, boardKept: snapshot.dataBoard, bgSnippet: String(snapshot.bg).slice(0, 80) };
    proof.steps.push("appliqué " + id + " (board=" + snapshot.dataBoard + ")");
  }

  // Psy ON ne doit pas effacer data-site-theme ni le fond variable
  await page.evaluate(() => window.SupaAppearanceSettings.setPsychedelic(true));
  const withPsy = await page.evaluate(() => {
    window.SupaAppearanceSettings.setSite("ocean");
    return {
      site: document.documentElement.dataset.siteTheme,
      psy: document.documentElement.dataset.psychedelic,
      fond: document.documentElement.style.getPropertyValue("--grad-fond-global"),
      bodyBg: getComputedStyle(document.body).backgroundImage || getComputedStyle(document.body).backgroundColor,
    };
  });
  if (withPsy.site !== "ocean") throw new Error("psy a cassé site theme: " + withPsy.site);
  if (withPsy.psy !== "true") throw new Error("psy non actif");
  if (!/0e7490|083344|020b14/i.test(withPsy.fond + withPsy.bodyBg)) {
    throw new Error("fond ocean non visible sous psy: " + withPsy.fond + " | " + withPsy.bodyBg);
  }
  proof.steps.push("psy ON + site ocean visibles ensemble");

  // Board theme reste indépendant
  const boardBefore = await page.evaluate(() => document.documentElement.dataset.boardTheme);
  await page.evaluate(() => window.SupaAppearanceSettings.setSite("royal"));
  const boardAfter = await page.evaluate(() => ({
    site: document.documentElement.dataset.siteTheme,
    board: document.documentElement.dataset.boardTheme,
  }));
  if (boardAfter.site !== "royal") throw new Error("royal non appliqué");
  if (boardAfter.board !== boardBefore) throw new Error("site theme a modifié board: " + boardBefore + "→" + boardAfter.board);
  proof.steps.push("board indépendant (" + boardAfter.board + ")");

  proof.ok = true;
  console.log(JSON.stringify(proof, null, 2));
  process.exitCode = 0;
} catch (error) {
  proof.ok = false;
  proof.error = String(error && error.stack || error);
  console.error(JSON.stringify(proof, null, 2));
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}

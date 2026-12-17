/* Preuve pratique : toggle pré-partie, verrou après 1er coup, unlock new game. */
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

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
const proof = { ok: false, steps: [] };

try {
  await page.goto(base, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForSelector("#btn-toggle-live-analysis", { timeout: 15000 });
  proof.steps.push("bouton visible");

  const initial = await page.locator("#btn-toggle-live-analysis").innerText();
  if (!/Activée \(ON\)/.test(initial)) throw new Error("état initial attendu ON, reçu: " + initial);
  proof.steps.push("état initial ON");

  await page.locator("#btn-toggle-live-analysis").click();
  const off = await page.locator("#btn-toggle-live-analysis").innerText();
  if (!/Désactivée \(OFF\)/.test(off)) throw new Error("bascule OFF échouée: " + off);
  proof.steps.push("bascule OFF avant partie");

  await page.locator("#btn-toggle-live-analysis").click();
  const onAgain = await page.locator("#btn-toggle-live-analysis").innerText();
  if (!/Activée \(ON\)/.test(onAgain)) throw new Error("retour ON échoué: " + onAgain);
  proof.steps.push("retour ON avant partie");

  // Simule un 1er demi-coup via l’API publique du contrôleur
  await page.evaluate(() => window.SupaLiveAnalysis.syncFromPly(1, { gameOver: false }));
  const locked = await page.locator("#btn-toggle-live-analysis").innerText();
  const disabled = await page.locator("#btn-toggle-live-analysis").isDisabled();
  if (!disabled || !/Verrouillée/.test(locked)) throw new Error("verrouillage attendu, reçu: " + locked);
  proof.steps.push("verrouillé après ply>=1");

  await page.locator("#btn-toggle-live-analysis").click({ force: true }).catch(() => {});
  const stillOn = await page.evaluate(() => window.SupaLiveAnalysis.isEnabled);
  if (stillOn !== true) throw new Error("le clic forcé a modifié l’état verrouillé");
  proof.steps.push("clic ignoré quand verrouillé");

  await page.evaluate(() => window.SupaLiveAnalysis.unlockForNewGame());
  const unlocked = await page.locator("#btn-toggle-live-analysis").isDisabled();
  if (unlocked) throw new Error("déverrouillage new game échoué");
  proof.steps.push("déverrouillé après nouvelle partie");

  // Mode OFF + silence : panneau masqué en cours, révélé en fin
  await page.locator("#btn-toggle-live-analysis").click();
  await page.evaluate(() => window.SupaLiveAnalysis.syncFromPly(2, { gameOver: false }));
  const deferred = await page.evaluate(() => {
    const panel = document.getElementById("move-grade-panel");
    return panel && panel.hidden === true && panel.classList.contains("live-analysis-deferred");
  });
  if (!deferred) throw new Error("panneau non différé en OFF pendant la partie");
  proof.steps.push("OFF : panneau différé pendant la partie");

  await page.evaluate(() => window.SupaLiveAnalysis.syncFromPly(2, { gameOver: true }));
  const revealed = await page.evaluate(() => {
    const panel = document.getElementById("move-grade-panel");
    return panel && panel.hidden === false;
  });
  if (!revealed) throw new Error("panneau non révélé en fin de partie");
  proof.steps.push("OFF : panneau révélé en fin de partie");

  proof.ok = true;
} catch (error) {
  proof.error = String(error && error.stack || error);
} finally {
  await browser.close();
  server.close();
}

const out = JSON.stringify(proof, null, 2);
console.log(out);
if (!proof.ok) process.exit(1);

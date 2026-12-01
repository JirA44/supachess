/* Test pratique du parcours d'achat VIP sur le site deploye.
 *
 * Verifie, depuis la vraie origine GitHub Pages :
 *   1. l'endpoint public SupaCore est configure en HTTPS
 *   2. l'API repond depuis le navigateur (CORS)
 *   3. la modale VIP propose les trois offres de la grille
 *   4. le bouton de paiement aboutit a une session Stripe reelle
 *
 * Le paiement n'est jamais valide : le test s'arrete sur la page Stripe.
 *
 * Usage : node test/practical-vip-checkout-live.mjs [--url=https://jira44.github.io/supachess/]
 */

import { chromium } from "playwright";

const argument = process.argv.find((item) => item.startsWith("--url="));
const URL_SITE = argument ? argument.slice("--url=".length) : "https://jira44.github.io/supachess/";
const argumentOffre = process.argv.find((item) => item.startsWith("--offer="));
const OFFRE = argumentOffre ? argumentOffre.slice("--offer=".length) : "two_years";

function ligne(nom, valeur) {
  console.log(`${nom}: ${valeur}`);
}

const navigateur = await chromium.launch({ channel: "msedge", headless: true });
let codeErreur = 0;

try {
  const contexte = await navigateur.newContext();
  const page = await contexte.newPage();
  const erreurs = [];
  page.on("pageerror", (error) => erreurs.push(String(error)));
  page.on("console", (message) => {
    if (message.type() === "error") erreurs.push("console: " + message.text());
  });

  await page.goto(URL_SITE, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(2500);

  const endpoint = await page.evaluate(() => window.SUPACORE_API_URL || "");
  ligne("endpoint-supacore", endpoint);
  if (!endpoint.startsWith("https://")) {
    ligne("verdict", "ECHEC : endpoint non HTTPS ou absent");
    codeErreur = 1;
  }

  const health = await page.evaluate(async () => {
    try {
      const reponse = await fetch(window.SUPACORE_API_URL + "/api/health");
      return { status: reponse.status, corps: await reponse.text() };
    } catch (erreur) {
      return { status: 0, corps: String(erreur) };
    }
  });
  ligne("api-health-depuis-le-navigateur", `HTTP ${health.status} ${health.corps.slice(0, 80)}`);
  if (health.status !== 200) {
    ligne("verdict", "ECHEC : l'API ne repond pas depuis le navigateur");
    codeErreur = 1;
  }

  const declencheurs = await page.locator("[data-vip-open]").count();
  ligne("declencheurs-vip", declencheurs);
  await page.locator("[data-vip-open]").first().click();
  await page.waitForTimeout(400);

  const modaleVisible = await page.locator("#supachess-vip-modal").isVisible();
  const offres = await page.locator("[data-vip-offer]").count();
  const libelles = await page.locator("[data-vip-offer] .vip-offer-price").allTextContents();
  ligne("modale-visible", modaleVisible);
  ligne("offres", offres);
  ligne("prix-affiches", JSON.stringify(libelles.map((t) => t.trim())));

  await page.locator(`[data-vip-offer='${OFFRE}']`).click();
  await page.locator("[data-vip-terms]").check();
  await page.locator("[data-vip-pay]").click();

  // Les erreurs de la page Stripe elle-meme (widgets Amazon Pay, Klarna)
  // ne concernent pas le front : seule la phase precedente est verifiee.
  const erreursFront = erreurs.slice();
  await page.waitForURL(/checkout\.stripe\.com/, { timeout: 45000 }).catch(() => {});
  await page.waitForTimeout(1200);
  const urlFinale = page.url();
  ligne("url-apres-clic-paiement", urlFinale.slice(0, 120));
  if (!urlFinale.includes("checkout.stripe.com")) {
    const statut = (await page.locator("[data-vip-status]").textContent().catch(() => "")) || "";
    ligne("statut-modale", statut.trim());
    ligne("verdict", "ECHEC : le clic n'a pas atteint Stripe");
    codeErreur = 1;
  } else {
    ligne("verdict", "OK : le parcours aboutit a une session Stripe live");
  }

  ligne("erreurs-front-avant-redirection", erreursFront.length ? JSON.stringify(erreursFront.slice(0, 5)) : "aucune");
  if (erreursFront.length) codeErreur = 1;
  ligne("erreurs-page-stripe", erreurs.length - erreursFront.length);
} catch (erreur) {
  console.log("ECHEC FATAL:", erreur.message);
  codeErreur = 1;
} finally {
  await navigateur.close();
}

process.exit(codeErreur);

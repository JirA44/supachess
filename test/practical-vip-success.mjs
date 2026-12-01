/* Test pratique de la page de confirmation post-paiement.
 *
 * 1. active un VIP pour un uid de test (webhook signe, meme chemin que Stripe)
 * 2. ouvre la page /vip/success.html avec cet uid dans le stockage local
 * 3. verifie que la page annonce l'activation et propose le retour
 *
 * Usage : node test/practical-vip-success.mjs [--url=https://jira44.github.io/supachess/]
 */

import { chromium } from "playwright";
import crypto from "node:crypto";
import fs from "node:fs";

const argument = process.argv.find((item) => item.startsWith("--url="));
const URL_SITE = argument ? argument.slice("--url=".length) : "https://jira44.github.io/supachess/";
const UID_TEST = "web_harness_success";
const ENV_BACKEND = "D:\\Code\\supacore-backend\\.env";

function lireEnvSource() {
  const valeurs = {};
  for (const ligne of fs.readFileSync(ENV_BACKEND, "utf8").split(/\r?\n/)) {
    const propre = ligne.trim();
    if (!propre || propre.startsWith("#") || !propre.includes("=")) continue;
    const index = propre.indexOf("=");
    valeurs[propre.slice(0, index).trim()] = propre.slice(index + 1).trim();
  }
  return valeurs;
}

const secret = lireEnvSource().STRIPE_WEBHOOK_SECRET;
if (!secret) {
  console.log("ECHEC : STRIPE_WEBHOOK_SECRET absent");
  process.exit(2);
}

const corps = JSON.stringify({
  id: "evt_harness_success",
  type: "checkout.session.completed",
  created: Math.floor(Date.now() / 1000),
  data: {
    object: {
      id: "cs_harness_success",
      amount_total: 14900,
      currency: "eur",
      payment_status: "paid",
      metadata: {
        uid: UID_TEST,
        projectId: "supachess",
        tier: "ALL_ACCESS_VIP",
        planId: "vip_5years",
      },
    },
  },
});
const horodatage = Math.floor(Date.now() / 1000);
const signature = crypto.createHmac("sha256", secret).update(`${horodatage}.${corps}`).digest("hex");

const endpoint = fs.readFileSync("D:\\Code\\web\\supachess\\js\\supacore-endpoint.js", "utf8")
  .match(/SUPACORE_API_URL\s*=\s*"([^"]+)"/)[1];

const reponseWebhook = await fetch(`${endpoint}/api/webhooks/stripe`, {
  method: "POST",
  headers: { "Content-Type": "application/json", "stripe-signature": `t=${horodatage},v1=${signature}` },
  body: corps,
});
console.log("webhook:", reponseWebhook.status, JSON.stringify(await reponseWebhook.json()).slice(0, 120));

const navigateur = await chromium.launch({ channel: "msedge", headless: true });
let codeErreur = 0;
try {
  const contexte = await navigateur.newContext();
  await contexte.addInitScript((uid) => {
    window.localStorage.setItem("supacore_uid", uid);
  }, UID_TEST);
  const page = await contexte.newPage();
  const erreurs = [];
  page.on("pageerror", (error) => erreurs.push(String(error)));

  await page.goto(`${URL_SITE}vip/success.html`, { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(4000);

  const statut = ((await page.locator("#vip-success-status").textContent()) || "").trim();
  const detail = ((await page.locator("#vip-success-detail").textContent()) || "").trim();
  const lien = await page.locator("#vip-success-back").getAttribute("href");
  console.log("statut:", statut);
  console.log("detail:", detail);
  console.log("lien-retour:", lien);

  if (!statut.includes("actif")) {
    console.log("ECHEC : la page n announce pas l'activation");
    codeErreur = 1;
  }
  if (!lien || !lien.includes("index.html")) {
    console.log("ECHEC : lien de retour absent");
    codeErreur = 1;
  }
  console.log("erreurs-page:", erreurs.length ? JSON.stringify(erreurs.slice(0, 3)) : "aucune");
  if (erreurs.length) codeErreur = 1;
  console.log("verdict:", codeErreur === 0 ? "OK" : "ECHEC");
} catch (erreur) {
  console.log("ECHEC FATAL:", erreur.message);
  codeErreur = 1;
} finally {
  await navigateur.close();
}
process.exit(codeErreur);

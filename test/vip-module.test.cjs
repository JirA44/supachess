const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.join(__dirname, "..");
const CONFIG_SOURCE = fs.readFileSync(path.join(ROOT, "js", "vip-config.js"), "utf8");
const MANAGER_SOURCE = fs.readFileSync(path.join(ROOT, "js", "vip-manager.js"), "utf8");
const ENDPOINT_SOURCE = fs.readFileSync(path.join(ROOT, "js", "supacore-endpoint.js"), "utf8");

function readPage(name) {
  return fs.readFileSync(path.join(ROOT, name), "utf8");
}

test("la configuration VIP propose deux formules sans acces a vie", () => {
  const sandbox = { window: {} };
  vm.runInNewContext(CONFIG_SOURCE, sandbox);
  const config = sandbox.window.SupaVipConfig;
  assert.ok(config, "SupaVipConfig doit être exposé");
  assert.equal(config.offers.length, 2);
  assert.deepEqual(Array.from(config.offers, (offer) => offer.id), ["monthly", "five_years"]);
  assert.equal(config.offers[0].price, "4,99 € / mois");
  assert.equal(config.offers[1].price, "149 € / 5 ans");
  assert.deepEqual(Array.from(config.offers, (offer) => offer.plan), ["vip_monthly", "vip_5years"]);
  assert.doesNotMatch(CONFIG_SOURCE, /à vie|a vie/i, "aucune formule a vie ne doit etre proposee");
  ["monthly", "five_years"].forEach((id) => {
    const url = config.checkout[id];
    assert.equal(url, "", "le lien de paiement " + id + " doit rester vide : un Payment Link ne transporte pas l'uid, l VIP ne serait jamais attribue");
  });
  const plans = Array.from(config.offers, (offer) => offer.plan);
  assert.equal(new Set(plans).size, 2, "les deux offres doivent pointer vers deux plans distincts");
});

test("la configuration VIP documente les liens Stripe canoniques et leurs montants", () => {
  const sandbox = { window: {} };
  vm.runInNewContext(CONFIG_SOURCE, sandbox);
  const config = sandbox.window.SupaVipConfig;
  const liens = config.stripeLinks || {};
  assert.equal(liens.vip_monthly.url, "https://buy.stripe.com/3cIeVf2AUgpddYJeeS6sw00");
  assert.equal(liens.vip_monthly.amountEur, 4.99);
  assert.equal(liens.vip_monthly.recurring, true);
  assert.equal(liens.vip_5years.url, "https://buy.stripe.com/14A7sN2AU4GvbQB7Qu6sw03");
  assert.equal(liens.vip_5years.amountEur, 149);
  assert.equal(liens.vip_5years.recurring, false);
  assert.equal(config.retiredCheckout.yearly, "https://buy.stripe.com/7sYeVfcbugpdf2N0o26sw01");
  assert.equal(config.retiredCheckout.lifetime, "https://buy.stripe.com/8x28wRdfyb4T4o9fiW6sw02");
  assert.ok(!("monthly" in config.retiredCheckout), "le lien mensuel n'est plus une formule retiree");
});

test("le gestionnaire VIP passe par SupaCore avec l'uid quand aucun lien statique n'est configure", () => {
  assert.match(MANAGER_SOURCE, /window\.SupaCore\.checkout\(/);
  assert.match(MANAGER_SOURCE, /SupaCore\.setUid\(/);
  assert.match(MANAGER_SOURCE, /offre\.plan/, "l offre selectionnee doit fournir son plan a SupaCore");
  assert.match(MANAGER_SOURCE, /SupaCore\.checkout\(plan, "stripe"\)/, "le plan de l offre doit etre transmis a SupaCore");
  const sandbox = { window: {} };
  vm.runInNewContext(CONFIG_SOURCE, sandbox);
  const config = sandbox.window.SupaVipConfig;
  const offre = config.offers.find((item) => item.id === "five_years");
  assert.equal(offre.plan, "vip_5years", "le plan du passage 5 ans doit etre resolu pour l'API");
});

test("l'endpoint SupaCore public est configure en HTTPS avant le SDK", () => {
  const sandbox = { window: {} };
  vm.runInNewContext(ENDPOINT_SOURCE, sandbox);
  const url = sandbox.window.SUPACORE_API_URL;
  assert.ok(url, "SUPACORE_API_URL doit etre defini");
  assert.match(url, /^https:\/\//, "l'API doit etre appelée en HTTPS");
  assert.equal(sandbox.window.SUPACORE_PROJECT_ID, "supachess");
  const index = readPage("index.html");
  assert.match(index, /js\/supacore-endpoint\.js/);
  const positionEndpoint = index.indexOf("js/supacore-endpoint.js");
  const positionSdk = index.indexOf("js/supacore-sdk.js");
  assert.ok(positionEndpoint > -1 && positionSdk > -1, "les deux scripts doivent etre presents");
  assert.ok(positionEndpoint < positionSdk, "l'endpoint doit etre charge avant le SDK SupaCore");
});

test("une page de confirmation existe pour le retour apres paiement", () => {
  const page = readPage(path.join("vip", "success.html"));
  assert.match(page, /id="vip-success-status"/, "la page doit afficher un statut");
  assert.match(page, /js\/supacore-endpoint\.js/, "la page doit charger l'endpoint public");
  assert.match(page, /js\/vip-success\.js/, "la page doit charger la logique de confirmation");
  const logique = fs.readFileSync(path.join(ROOT, "js", "vip-success.js"), "utf8");
  assert.match(logique, /\/api\/me/, "la page doit interroger SupaCore pour le statut VIP");
  assert.match(logique, /x-user-id/, "la page doit envoyer l'uid qui a porte le paiement");
});

test("le gestionnaire VIP rafraichit le statut depuis le serveur", () => {
  assert.match(MANAGER_SOURCE, /refreshFromServer\(\)/, "un rafraichissement serveur doit exister");
  assert.match(MANAGER_SOURCE, /window\.SupaCore\.me\(/, "le gestionnaire doit interroger SupaCore");
  assert.match(MANAGER_SOURCE, /visibilitychange/, "le retour de l'onglet doit rafraichir le statut");
  assert.match(MANAGER_SOURCE, /#vip/, "le fragment #vip doit ouvrir la modale d'offre");
});

test("le gestionnaire VIP lit le statut sans écrire et n'ouvre aucun paiement sans lien", () => {
  assert.match(MANAGER_SOURCE, /db\.collection\("users"\)\.doc\(user\.uid\)\.get\(\)/);
  assert.doesNotMatch(MANAGER_SOURCE, /\.set\(|\.update\(|\.add\(/, "le navigateur ne doit jamais écrire le statut VIP");
  assert.match(MANAGER_SOURCE, /window\.isUserVip/);
  assert.match(MANAGER_SOURCE, /user-is-vip/);
});

test("les fonctions avancées protégées sont balisées dans le HTML", () => {
  const index = readPage("index.html");
  assert.match(index, /data-setting="detailedMetrics"[^>]*data-vip-required="detailed-metrics"/);
  assert.match(index, /data-setting="showArrows"[^>]*data-vip-required="engine-arrows"/);
  const champion = readPage("champion-metrics.html");
  assert.match(champion, /data-vip-required="champion-metrics"/);
  assert.match(index, /js\/vip-config\.js/);
  assert.match(index, /js\/vip-manager\.js/);
  assert.match(champion, /js\/vip-manager\.js/);
});

test("les mentions légales signalent les parties à compléter", () => {
  const legal = readPage("mentions-legales.html");
  assert.match(legal, /\[A COMPLETER/);
  assert.match(legal, /Conditions générales de vente/);
  assert.match(legal, /RGPD/);
  assert.match(legal, /4,99 € \/ mois/);
  assert.match(legal, /149 € \/ 5 ans/);
  assert.doesNotMatch(legal, /à vie|a vie/i, "aucune formule a vie ne doit figurer dans les mentions legales");
});

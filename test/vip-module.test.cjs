const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.join(__dirname, "..");
const CONFIG_SOURCE = fs.readFileSync(path.join(ROOT, "js", "vip-config.js"), "utf8");
const MANAGER_SOURCE = fs.readFileSync(path.join(ROOT, "js", "vip-manager.js"), "utf8");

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
  assert.equal(config.offers[0].price, "14,90 € / mois");
  assert.equal(config.offers[1].price, "249 € / 5 ans");
  assert.deepEqual(Array.from(config.offers, (offer) => offer.plan), ["vip_monthly", "vip_5years"]);
  assert.doesNotMatch(CONFIG_SOURCE, /à vie|a vie/i, "aucune formule a vie ne doit etre proposee");
  ["monthly", "five_years"].forEach((id) => {
    const url = config.checkout[id];
    assert.equal(url, "", "le lien de paiement " + id + " doit rester vide tant que le montant Stripe n'est pas recree");
  });
  const plans = Array.from(config.offers, (offer) => offer.plan);
  assert.equal(new Set(plans).size, 2, "les deux offres doivent pointer vers deux plans distincts");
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
  assert.match(legal, /14,90 € \/ mois/);
  assert.match(legal, /249 € \/ 5 ans/);
  assert.doesNotMatch(legal, /à vie|a vie/i, "aucune formule a vie ne doit figurer dans les mentions legales");
});

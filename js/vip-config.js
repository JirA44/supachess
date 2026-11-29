/* Configuration VIP SupaChess.
 *
 * Grille tarifaire verrouillee le 29/11/2026 : aucune formule perpetuelle.
 *   - Pass Mensuel (par projet) : 14,90 EUR / mois, plan "vip_monthly".
 *   - Pass VIP 5 Ans (All-Access) : 249 EUR pour 5 ans, renouvelable, plan "vip_5years".
 * Les anciens Payment Links Stripe (4,99 / 34,99 / 60 EUR formule retiree) sont
 * conserves dans retiredCheckout pour suppression propre dans le Dashboard :
 * leurs montants ne correspondent plus a la grille affichee.
 * L'encaissement passe par SupaCore-Rust (POST /api/billing/create-checkout),
 * qui gere Stripe (carte) et NOWPayments (USDC). Tant que les liens de
 * paiement unitaire ne sont pas re-crees aux nouveaux montants, checkout reste
 * vide : l'interface affiche alors "paiement bientot disponible" au lieu
 * d'annoncer un prix qui ne serait pas honore.
 */
(function () {
  "use strict";

  window.SupaVipConfig = {
    checkout: {
      monthly: "",
      five_years: "",
      portal: "",
    },
    retiredCheckout: {
      monthly: "https://buy.stripe.com/3cIeVf2AUgpddYJeeS6sw00",
      yearly: "https://buy.stripe.com/7sYeVfcbugpdf2N0o26sw01",
      lifetime: "https://buy.stripe.com/8x28wRdfyb4T4o9fiW6sw02",
    },
    offers: [
      { id: "monthly", plan: "vip_monthly", label: "Pass Mensuel SupaChess", price: "14,90 € / mois", priceValue: 14.9, period: "mois", badge: "Sans engagement" },
      { id: "five_years", plan: "vip_5years", label: "Pass VIP 5 Ans (All-Access)", price: "249 € / 5 ans", priceValue: 249, period: "5 ans", badge: "Renouvelable" },
    ],
    features: {
      "champion-metrics": { label: "Analyse de corpus PGN (précision et ACPL)" },
      "detailed-metrics": { label: "Métriques détaillées par demi-coup" },
      "engine-arrows": { label: "Flèches du moteur toujours affichées" },
    },
    legalUrl: "mentions-legales.html",
    supportNote: "SupaChess reste gratuit pour les fonctions essentielles : jeu, revue de partie, leçons et classement.",
  };
})();

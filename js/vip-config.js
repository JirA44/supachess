/* Configuration VIP SupaChess.
 *
 * Grille tarifaire revisee le 01/12/2026 : aucune formule perpetuelle, aucun
 * engagement de 5 ans.
 *   - Pass Mensuel : 4,99 EUR / mois, plan "vip_monthly" (renouvellement mensuel).
 *   - Pass 1 An    : 39,90 EUR / an, plan "vip_1year" (365 jours).
 *   - Pass 2 Ans   : 59 EUR / 2 ans, plan "vip_2years" (730 jours, All-Access).
 * Les trois prix Stripe live existent (4,99 EUR recurrent, 39,90 EUR et 59 EUR
 * uniques) et sont references dans stripeLinks.
 *
 * Checkout : il passe par SupaCore (POST /api/billing/create-checkout), jamais
 * par un Payment Link direct. Un Payment Link ne transporte pas l'uid de
 * l'utilisateur dans les metadonnees : le webhook Stripe ne saurait pas a qui
 * attribuer le VIP, et l'argent serait encaisse sans livraison. Les liens
 * statiques restent donc vides, ce qui force le chemin SupaCore.
 *
 * Les Payment Links de la grille retiree (pass cinq ans a 149 EUR, 34,99 EUR
 * par an et 60 EUR une fois) sont archives dans le Dashboard Stripe et consignes dans
 * retiredCheckout : leurs montants ne correspondent plus a la grille affichee.
 */
(function () {
  "use strict";

  window.SupaVipConfig = {
    checkout: {
      monthly: "",
      one_year: "",
      two_years: "",
      portal: "",
    },
    stripeLinks: {
      vip_monthly: {
        url: "https://buy.stripe.com/3cIeVf2AUgpddYJeeS6sw00",
        amountEur: 4.99,
        recurring: true,
        note: "reference Stripe du prix 4,99 EUR / mois ; a ne pas ouvrir directement (pas d'uid)",
      },
      vip_1year: {
        url: "https://buy.stripe.com/9B6fZjfnGgpdf2N4Ei6sw04",
        amountEur: 39.9,
        recurring: false,
        note: "reference Stripe du prix 39,90 EUR / 1 an ; a ne pas ouvrir directement (pas d'uid)",
      },
      vip_2years: {
        url: "https://buy.stripe.com/28EcN78Zigpd5sd5Im6sw05",
        amountEur: 59,
        recurring: false,
        note: "reference Stripe du prix 59 EUR / 2 ans ; a ne pas ouvrir directement (pas d'uid)",
      },
    },
    retiredCheckout: {
      yearly: "https://buy.stripe.com/7sYeVfcbugpdf2N0o26sw01",
      lifetime: "https://buy.stripe.com/8x28wRdfyb4T4o9fiW6sw02",
      five_years: "https://buy.stripe.com/14A7sN2AU4GvbQB7Qu6sw03",
    },
    offers: [
      { id: "monthly", plan: "vip_monthly", label: "Pass Mensuel SupaChess", price: "4,99 € / mois", priceValue: 4.99, period: "mois", badge: "Sans engagement" },
      { id: "one_year", plan: "vip_1year", label: "Pass VIP 1 An", price: "39,90 € / an", priceValue: 39.9, period: "an", badge: "Recommandé" },
      { id: "two_years", plan: "vip_2years", label: "Pass VIP 2 Ans (All-Access)", price: "59 € / 2 ans", priceValue: 59, period: "2 ans", badge: "Tous les projets" },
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

/* Configuration VIP SupaChess.
 *
 * Grille tarifaire verrouillee le 30/11/2026 : aucune formule perpetuelle.
 *   - Pass Mensuel (par projet) : 4,99 EUR / mois, plan "vip_monthly".
 *   - Pass VIP 5 Ans (All-Access) : 149 EUR pour 5 ans, renouvelable, plan "vip_5years".
 * Les deux prix Stripe live existent (4,99 EUR recurrent et 149 EUR unique) et
 * sont references dans stripeLinks.
 *
 * Checkout : il passe par SupaCore (POST /api/billing/create-checkout), jamais
 * par un Payment Link direct. Un Payment Link ne transporte pas l'uid de
 * l'utilisateur dans les metadonnees : le webhook Stripe ne saurait pas a qui
 * attribuer le VIP, et l'argent serait encaisse sans livraison. Les liens
 * statiques restent donc vides, ce qui force le chemin SupaCore.
 *
 * Les Payment Links de la grille retiree (34,99 EUR / an et 60 EUR une fois)
 * sont conserves dans retiredCheckout pour suppression propre dans le
 * Dashboard : leurs montants ne correspondent plus a la grille affichee.
 */
(function () {
  "use strict";

  window.SupaVipConfig = {
    checkout: {
      monthly: "",
      five_years: "",
      portal: "",
    },
    stripeLinks: {
      vip_monthly: {
        url: "https://buy.stripe.com/3cIeVf2AUgpddYJeeS6sw00",
        amountEur: 4.99,
        recurring: true,
        note: "reference Stripe du prix 4,99 EUR / mois ; a ne pas ouvrir directement (pas d'uid)",
      },
      vip_5years: {
        url: "https://buy.stripe.com/14A7sN2AU4GvbQB7Qu6sw03",
        amountEur: 149,
        recurring: false,
        note: "reference Stripe du prix 149 EUR / 5 ans ; a ne pas ouvrir directement (pas d'uid)",
      },
    },
    retiredCheckout: {
      yearly: "https://buy.stripe.com/7sYeVfcbugpdf2N0o26sw01",
      lifetime: "https://buy.stripe.com/8x28wRdfyb4T4o9fiW6sw02",
    },
    offers: [
      { id: "monthly", plan: "vip_monthly", label: "Pass Mensuel SupaChess", price: "4,99 € / mois", priceValue: 4.99, period: "mois", badge: "Sans engagement" },
      { id: "five_years", plan: "vip_5years", label: "Pass VIP 5 Ans (All-Access)", price: "149 € / 5 ans", priceValue: 149, period: "5 ans", badge: "Renouvelable" },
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

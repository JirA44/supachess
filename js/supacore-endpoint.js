/* Endpoint public du noyau SupaCore (genere).
 *
 * Ce fichier est ecrit par scripts/generer-supacore-endpoint.js a chaque
 * redemarrage du tunnel cloudflared : l'URL trycloudflare est ephemere et
 * change quand le tunnel est relance. Ne pas editer a la main.
 *
 * Le checkout passe par cette URL : c'est elle qui porte l'uid de
 * l'utilisateur dans les metadonnees Stripe, donc c'est elle qui permet au
 * webhook d'attribuer le VIP apres paiement.
 */
(function () {
  "use strict";

  window.SUPACORE_API_URL = "https://insight-assumes-downloading-loads.trycloudflare.com";
  window.SUPACORE_PROJECT_ID = "supachess";
})();

/* Confirmation de paiement VIP SupaChess.
 *
 * Apres un paiement reussi, Stripe renvoie l'utilisateur sur cette page. Le
 * webhook peut mettre quelques secondes a aboutir : on interroge donc
 * SupaCore (/api/me) plusieurs fois jusqu'a ce que le VIP apparaisse.
 *
 * L'uid est celui qui a porte le paiement (SupaCore le place dans les
 * metadonnees Stripe) : c'est donc le bon document a interroger.
 */
(function () {
  "use strict";

  const elementStatut = document.getElementById("vip-success-status");
  const elementDetail = document.getElementById("vip-success-detail");
  const elementRetour = document.getElementById("vip-success-back");
  const elementReessai = document.getElementById("vip-success-retry");

  const DELAI_ENTRE_SONDAGES = 3000;
  const SONDAGES_MAX = 20;

  function uid() {
    try {
      return window.localStorage.getItem("supacore_uid") || "";
    } catch (_erreur) {
      return "";
    }
  }

  function ecrire(message, detail) {
    if (elementStatut) elementStatut.textContent = message;
    if (elementDetail) elementDetail.textContent = detail || "";
  }

  function formaterDate(valeur) {
    if (!valeur) return "";
    const date = new Date(valeur);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });
  }

  async function sonder() {
    const identifiant = uid();
    if (!identifiant) {
      ecrire(
        "Session de paiement non reconnue.",
        "Le compte n'etait pas connecte au moment de l'achat. Reconnecte-toi pour retrouver ton acces VIP."
      );
      return;
    }
    const reponse = await fetch(window.SUPACORE_API_URL + "/api/me", {
      headers: {
        "Content-Type": "application/json",
        "x-user-id": identifiant,
        "x-project-id": window.SUPACORE_PROJECT_ID || "supachess",
      },
    });
    if (!reponse.ok) throw new Error("HTTP " + reponse.status);
    return reponse.json();
  }

  async function boucle() {
    for (let tentative = 1; tentative <= SONDAGES_MAX; tentative += 1) {
      try {
        const donnees = await sonder();
        if (donnees && donnees.isVip) {
          const expiration = formaterDate(donnees.expiresAt);
          ecrire(
            "Ton acces VIP est actif.",
            expiration
              ? "Acces valide jusqu'au " + expiration + ". Retourne a l'echiquier, toutes les fonctions sont deverrouillees."
              : "Toutes les fonctions VIP sont deverrouillees. Retourne a l'echiquier."
          );
          if (elementReessai) elementReessai.hidden = true;
          return;
        }
        ecrire(
          "Paiement confirme, activation en cours...",
          "Le serveur finalise ton acces. Cette page se rafraichit toute seule."
        );
      } catch (_erreur) {
        ecrire(
          "Verification en cours...",
          "Le service de paiement est momentanement injoignable. Cette page se rafraichit toute seule."
        );
      }
      await new Promise((resoudre) => setTimeout(resoudre, DELAI_ENTRE_SONDAGES));
    }
    ecrire(
      "Activation toujours en cours.",
      "Si ton paiement a bien ete valide, ton acces sera actif dans quelques minutes. Recharge la page pour verifier."
    );
    if (elementReessai) elementReessai.hidden = false;
  }

  if (elementRetour) {
    elementRetour.setAttribute("href", "../index.html#vip");
  }
  if (elementReessai) {
    elementReessai.addEventListener("click", () => {
      boucle();
    });
  }
  boucle();
})();

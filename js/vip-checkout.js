(function () {
  "use strict";

  const PLAN = "vip_2years";
  const config = window.SupaVipConfig || { checkout: {}, offers: [] };
  const button = document.getElementById("btn-vip-best");
  const status = document.getElementById("vip-checkout-status");

  function currentOffer() {
    const offers = Array.prototype.slice.call(config.offers || []);
    for (let index = 0; index < offers.length; index += 1) {
      if (offers[index].plan === PLAN || offers[index].id === "two_years") return offers[index];
    }
    return null;
  }

  function checkoutLink() {
    const checkout = config.checkout || {};
    return checkout[PLAN] || checkout.two_years || checkout.vip_2years || "";
  }

  function setStatus(text) {
    if (status) status.textContent = text;
  }

  function shortPrice() {
    const offer = currentOffer();
    const price = offer && offer.price ? String(offer.price) : "";
    if (!price) return "";
    return price.replace(/\s*\/\s*(2\s*ans|an|mois)\s*$/i, "").trim();
  }

  function syncLabel() {
    if (!button) return;
    const amount = shortPrice();
    const label = amount ? "🏆 Pass VIP 2 Ans (" + amount + ")" : "🏆 Pass VIP 2 Ans";
    if (button.textContent !== label) button.textContent = label;
    button.setAttribute("title", amount
      ? "Pass VIP 2 ans (" + amount + ") : accès complet à SupaChess et aux autres projets SupaCore."
      : "Pass VIP 2 ans : accès complet à SupaChess et aux autres projets SupaCore.");
  }

  function ensureUid() {
    if (!window.SupaCore || typeof window.SupaCore.setUid !== "function") return;
    if (window.SupaCore.userId()) return;
    const accounts = window.SupaAccounts;
    const user = accounts && accounts.auth ? accounts.auth.currentUser : null;
    if (user && user.uid) {
      window.SupaCore.setUid(user.uid);
      return;
    }
    window.SupaCore.setUid("web_" + Math.random().toString(36).slice(2, 10));
  }

  async function startCheckout() {
    if (!button) return;
    const previousVip = window.isUserVip === true;
    const link = checkoutLink();
    if (link) {
      window.open(link, "_blank", "noopener");
      setStatus("Paiement ouvert dans un nouvel onglet.");
      return;
    }
    if (!window.SupaCore || typeof window.SupaCore.checkout !== "function") {
      setStatus("Paiement bientôt disponible");
      return;
    }
    ensureUid();
    button.disabled = true;
    setStatus("Ouverture du paiement en cours…");
    try {
      const result = await window.SupaCore.checkout(PLAN, "stripe");
      button.disabled = false;
      if (previousVip) window.isUserVip = true;
      if (result && result.url) {
        setStatus("Redirection vers le paiement…");
        return;
      }
      if (result && result.sandbox) {
        setStatus("Mode sandbox : accès VIP actif pour cette session.");
        return;
      }
      setStatus("Paiement bientôt disponible");
    } catch (_error) {
      button.disabled = false;
      if (previousVip) window.isUserVip = true;
      setStatus("Paiement bientôt disponible");
    }
  }

  syncLabel();

  if (button) button.addEventListener("click", startCheckout);

  window.SupachessVipCheckout = {
    start: startCheckout,
    syncLabel: syncLabel
  };
})();

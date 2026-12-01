/* Navigation par demi-coup de SupaChess.
 *
 * Expose `window.SupaNav` :
 *   - stepBackward()  demi-coup précédent
 *   - stepForward()   demi-coup suivant
 *   - goToStart()     retour à la position de départ
 *   - goToEnd()       position finale
 *   - flipBoard()     retourner l'échiquier
 *   - showHint()      demander un indice
 *
 * La barre de navigation reste visible sous l'échiquier et pilote la
 * position courante de la relecture. Hors relecture, revenir en arrière
 * ouvre la relecture de la partie en cours (même chemin que la navigation
 * par qualité de coup), sans jamais détruire la partie.
 *
 * Raccourcis clavier globaux : ArrowLeft / ArrowRight (demi-coup précédent /
 * suivant), ArrowUp ou Home (début), ArrowDown ou End (fin), F (retourner
 * l'échiquier), H (indice). Les champs de saisie (PGN, FEN, formulaires) ne
 * sont jamais interceptés.
 */
(function (root) {
  "use strict";

  const doc = root.document;
  if (!doc) return;

  const EDITABLE = /^(INPUT|TEXTAREA|SELECT)$/;

  function estEditable(target) {
    if (!target) return false;
    if (target.isContentEditable) return true;
    const tag = String(target.tagName || "").toUpperCase();
    if (EDITABLE.test(tag)) return true;
    return typeof target.closest === "function" && Boolean(target.closest("[contenteditable='true']"));
  }

  function appState() {
    try {
      return typeof state !== "undefined" && state ? state : null;
    } catch (error) {
      return null;
    }
  }

  function appReviewState() {
    try {
      return typeof reviewState !== "undefined" && reviewState ? reviewState : null;
    } catch (error) {
      return null;
    }
  }

  function enRelecture() {
    const review = appReviewState();
    return Boolean(review && review.returnState);
  }

  function analyseEnCours() {
    const review = appReviewState();
    return Boolean(review && review.running);
  }

  function plyCourant() {
    if (enRelecture()) {
      const st = appState();
      const idx = Number(st && st.replayIdx);
      if (Number.isFinite(idx)) return idx;
    }
    const st = appState();
    if (st && st.chess && typeof st.chess.history === "function") return st.chess.history().length;
    const historique = root.SupaReplayHistory;
    if (historique && Number.isFinite(Number(historique.currentPly))) return Number(historique.currentPly);
    return 0;
  }

  function nbDemiCoups() {
    if (enRelecture()) {
      const review = appReviewState();
      if (review && Array.isArray(review.fens) && review.fens.length) return review.fens.length - 1;
      if (review && Array.isArray(review.moves)) return review.moves.length;
    }
    const st = appState();
    if (st && st.chess && typeof st.chess.history === "function") return st.chess.history().length;
    return 0;
  }

  function rafraichirBarre() {
    const courant = plyCourant();
    const total = nbDemiCoups();
    const relecture = enRelecture();
    const definir = (id, actif) => {
      const bouton = doc.getElementById(id);
      if (!bouton) return;
      bouton.disabled = !actif;
      const position = bouton.parentElement && bouton.parentElement.querySelector("[data-nav-ply]");
      if (position) position.textContent = total ? String(courant) + " / " + String(total) : "—";
    };
    definir("btn-nav-start", total > 0 && courant > 0);
    definir("btn-nav-prev", total > 0 && courant > 0);
    definir("btn-nav-next", relecture && total > 0 && courant < total);
    definir("btn-nav-end", relecture && total > 0 && courant < total);
    const aide = doc.querySelector("[data-nav-help]");
    if (aide) {
      aide.textContent = relecture
        ? "← → demi-coup · ↑/Début · ↓/Fin · F retourner · H indice"
        : "← → demi-coup · F retourner · H indice — « Rejouer cette partie » pour la relecture complète";
    }
  }

  let dernierEtat = "";
  function rafraichirSiChange() {
    const clef = String(plyCourant()) + "/" + String(nbDemiCoups()) + "/" + String(enRelecture());
    if (clef === dernierEtat) return;
    dernierEtat = clef;
    rafraichirBarre();
  }

  function allerAPly(ply) {
    const total = nbDemiCoups();
    const cible = Math.max(0, Math.min(ply, total));
    if (!enRelecture()) {
      if (typeof prepareCurrentGameReplay !== "function") return false;
      if (!prepareCurrentGameReplay()) return false;
      if (typeof setStatus === "function") {
        setStatus("Relecture ouverte sur la partie en cours. « Quitter la relecture » ramène à la partie.");
      }
    }
    if (typeof replayGoto !== "function") return false;
    Promise.resolve(replayGoto(cible))
      .then(() => rafraichirBarre())
      .catch((error) => console.error("Navigation impossible :", error));
    rafraichirBarre();
    return true;
  }

  const SupaNav = {
    stepBackward() {
      allerAPly(plyCourant() - 1);
    },
    stepForward() {
      allerAPly(plyCourant() + 1);
    },
    goToStart() {
      allerAPly(0);
    },
    goToEnd() {
      allerAPly(nbDemiCoups());
    },
    flipBoard() {
      const bouton = doc.getElementById("btn-flip-board");
      if (bouton && typeof bouton.click === "function") bouton.click();
    },
    showHint() {
      const bouton = doc.getElementById("btn-hint") || doc.getElementById("btn-best-move");
      if (bouton && typeof bouton.click === "function" && !bouton.disabled) bouton.click();
    },
    refresh: rafraichirBarre,
  };

  root.SupaNav = SupaNav;

  function installerBarre() {
    const barre = doc.getElementById("nav-ply-bar");
    if (!barre) return;
    const lier = (id, action) => {
      const bouton = doc.getElementById(id);
      if (!bouton) return;
      bouton.addEventListener("click", (event) => {
        event.preventDefault();
        SupaNav[action]();
      });
    };
    lier("btn-nav-start", "goToStart");
    lier("btn-nav-prev", "stepBackward");
    lier("btn-nav-next", "stepForward");
    lier("btn-nav-end", "goToEnd");
    rafraichirBarre();
  }

  function surTouche(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (estEditable(event.target)) return;
    if (analyseEnCours()) return;
    const touche = event.key;
    let action = "";
    if (touche === "ArrowLeft") action = "stepBackward";
    else if (touche === "ArrowRight") action = "stepForward";
    else if (touche === "ArrowUp" || touche === "Home") action = "goToStart";
    else if (touche === "ArrowDown" || touche === "End") action = "goToEnd";
    else if (touche === "f" || touche === "F") action = "flipBoard";
    else if (touche === "h" || touche === "H") action = "showHint";
    if (!action) return;
    // La relecture gere deja ses propres fleches : on ne fait pas double.
    if (enRelecture() && (touche === "ArrowLeft" || touche === "ArrowRight")) return;
    event.preventDefault();
    SupaNav[action]();
  }

  doc.addEventListener("keydown", surTouche, true);
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", installerBarre);
  else installerBarre();

  // La position courante change a chaque coup joue : on se hooke sur le rendu
  // global de l'application pour mettre la barre a jour sans dupliquer la
  // logique de rafraichissement ailleurs.
  const renduOriginal = root.renderAll;
  if (typeof renduOriginal === "function") {
    root.renderAll = function (...args) {
      const resultat = renduOriginal.apply(this, args);
      rafraichirSiChange();
      return resultat;
    };
  }

  const barreReplay = doc.getElementById("replay-bar");
  if (barreReplay && typeof root.MutationObserver === "function") {
    new root.MutationObserver(() => rafraichirSiChange()).observe(barreReplay, { attributes: true, attributeFilter: ["class"] });
  }
})(window);

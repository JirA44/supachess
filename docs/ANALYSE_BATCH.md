# Analyses rapides (onglet Analyser)

Dans **Analyser → Parties**, deux actions locales lancent Stockfish dans le navigateur :

1. **Analyser ma dernière partie jouée** — prend la partie terminée la plus récente (`supachess_games`), charge son PGN et lance la revue complète.
2. **Analyser toutes les parties non analysées** — file séquentielle des parties terminées sans analyse `version: 1` dans `supachess_reviewed_pgns` (lien par `sourceGameId` ou PGN normalisé). Affiche la progression **N/M** et propose **Annuler l’analyse en cours**.

## États vides

- Aucune partie terminée → message clair, rien n’est lancé.
- Tout déjà analysé → message « déjà analysé », rien n’est relancé.

## Limites

- Stockage **local** (cet appareil) : pas de synchro cloud des analyses.
- Auth Firebase optionnelle : le filtre « non analysées » regarde l’historique local, pas un compte distant.
- Quota `localStorage` : si l’enregistrement échoue, l’analyse peut quand même s’afficher mais l’historique ne se met pas à jour.
- Offline : OK (Stockfish WASM local) ; le bilan coach réseau (`localhost:8778`) reste en fallback local.
- Ne modifie pas les aides-par-type, le diagnostic ni le PvP.

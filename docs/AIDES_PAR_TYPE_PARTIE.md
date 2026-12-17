# Aides selon le type de partie

Les aides **pré-coup** (coaching d’interception, bulles candidates, points chauds/froids, flèches moteur, calques pédagogiques, sonde, barre d’évaluation) faussent le résultat quand la partie doit rester **fair / mesurée**.

Ce n’est pas un interrupteur « anti-triche » global : c’est une **matrice par type de partie**.

Le **prémove** (file de 2–3 coups pendant le tour adverse) n’est **pas** une aide d’analyse : il reste disponible en PvP, vs IA et diagnostic. Voir `docs/PREMOVE.md`.

## Matrice (plateau principal)

| Type | Aides pré-coup | Analyse après demi-coup joué | Missclick |
| --- | --- | --- | --- |
| Diagnostic de niveau | OFF | OK | **1** / partie |
| Vs autre joueur (humain / PvP local 2J) | OFF | OK après le coup joué | 0 |
| Vs moteur sans aide (classé / mesuré) | OFF | OFF (calcul silencieux pour la revue de fin) | 0 |
| Contre soi-même | OFF | OFF live | 0 |
| Supa contre Supa | OFF (sauf barre d’éval spectateur) | OK (notes) | 0 |
| Saisie manuelle | OFF | OFF live | 0 |
| Vs moteur loisir / entraînement | ON possible | OK | 1 |
| Revue / analyse libre | ON | OK | — |
| Exercice de correction | ON | OK | — |
| Puzzle / tactique classée | OFF | OFF | 0 |
| Leçon pédagogique | ON | OK | — |

## API

Fichier : `js/game-type-aids.js`

- `resolveCurrentGameType()` — type courant
- `aidsPolicyForGameType(type)` — politique complète
- `aidsAllowedForGameType(type)` / `preMoveAidsAllowed()` — aides pré-coup
- `postMoveAnalysisAllowed()` — feedback après le demi-coup
- `isFairPlayMode()` — mode fair / mesuré
- `getMissclickLimit()` — limite d’annulation

## Inventaire des modes code

- `state.gameMode` : `vs-engine` · `self-play` · `supa-vs-supa` · `vs-human` (PvP local 2 joueurs même écran ; aliases `human` / `pvp` / `online` résolus vers `vs_human` dans la matrice — **pas** de matchmaking réseau)
- Surcouches : diagnostic localStorage · `unassistedGame` · mode manuel (`sel-elo=manual`) · revue · correction
- Classement chrono (`classic1m`…`classic10m`) : parties **sans aides** uniquement

## Niveau Stockfish en partie

Une fois la partie démarrée (`phase` ≠ `init` / `gameover`), `#sel-elo` et `#sel-engine` sont **verrouillés** (`syncOpponentLevelLock`). Aucun changement mid-game ; le réglage redevient libre à la fin ou pour une nouvelle partie.

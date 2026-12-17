# PvP local · 2 joueurs (même écran)

## Pourquoi

Permettre une partie **vs autre joueur humain** sans inventer un réseau online. Le type de partie `vs_human` de la matrice d’aides (`js/game-type-aids.js`) exige des **aides pré-coup OFF** (fair-play).

## Comment l’utiliser

1. Ouvrir l’onglet **Jouer**.
2. Cliquer **Vs joueur (local 2J)**.
3. Les Blancs jouent en premier ; l’échiquier **pivote** à chaque tour pour que le camp au trait soit en bas.
4. Pas de moteur, pas de sélection Elo (masquée / N/A).
5. Missclick : **0** annulation. Analyse après demi-coup joué : autorisée par la matrice.
6. **Prémoves** : le camp qui n’est pas au trait peut enfiler jusqu’à **3** coups (skill, pas aide). Voir `docs/PREMOVE.md`.

## Différence avec « Jouer contre soi-même »

| | Vs joueur (local 2J) | Contre soi-même |
| --- | --- | --- |
| Type matrice | `vs_human` | `self_play` |
| Intention | Deux personnes, même écran | Un joueur, deux camps |
| Flip auto | Oui (camp au trait en bas) | Non |
| Elo moteur | Masqué | Mode manuel |

## Hors périmètre

- Pas de matchmaking, pas de rooms, pas de sync réseau.
- Les aliases `online` / `pvp` dans `resolveCurrentGameType` mappent la **politique d’aides** seulement ; aucun transport réseau n’est branché.

## API

- `SupaChessStartHumanVsHuman()` — démarre une partie
- `SupaChessIsVsHumanMode()` — `true` si `state.gameMode === "vs-human"`
- Bouton `#btn-vs-human`

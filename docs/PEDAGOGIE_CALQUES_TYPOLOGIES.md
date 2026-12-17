# Pédagogie SupaChess — thèmes, calques, typologies, radar, défi de rédemption

Ce document décrit les fonctions pédagogiques ajoutées au jeu (`index.html`).
Toutes les valeurs affichées sont **calculées à partir de la position réelle** :
aucun score, aucune typologie et aucun classement n'est codé en dur.

## 1. Thèmes d'échiquier à dégradés (`js/board-themes.js`)

- 11 thèmes (cyber, émeraude, nébuleuse + 8 thèmes historiques) sont proposés
  dans l'onglet **Apparence** et dans le sélecteur rapide « Thème rapide ».
- Chaque thème définit deux couleurs (cases claires / sombres) et deux
  **dégradés déterministes** (`linear-gradient` 135°, premier ton éclairci,
  dernier ton assombri). Les cases ne sont jamais plates.
- La sélection est persistée dans `localStorage` sous la clé
  `supachess_board_theme`, avec repli sur la clé historique
  `supachess-board-appearance-v1` (champ `board`) : les joueurs déjà
  installés conservent leur thème.
- Variables CSS appliquées sur `:root` : `--sq-light`, `--sq-dark`,
  `--sq-light-gradient`, `--sq-dark-gradient`.
- Tests : `test/board-themes.test.cjs` (6 contrôles).

## 2. Calques pédagogiques (`js/board-overlays.js`)

Bouton **« Calques pédagogiques »** (sous l'échiquier) : superpose des
signaux **géométriquement vérifiables** sur la position courante.

| Calque | Signal | Détection |
|---|---|---|
| `bestMove` | meilleure flèche moteur | 1re ligne MultiPV du moteur (si disponible) |
| `threats` | flèches pointillées | coups légaux de l'adversaire qui capturent une pièce de valeur ≥ 3 |
| `hanging` | case cerclée | pièce de valeur ≥ 3 attaquée et non défendue |
| `pins` | flèche cyan | pièce clouée sur une pièce de valeur supérieure |
| `pawnBreaks` | case verte | avancée de pion isolée ou double pas |

- Recalcul limité à un changement de position (et 250 ms minimum) : pas de
  surcharge de rendu.
- La couche SVG est vide tant que le bouton est sur `OFF`.

Tests : `test/board-overlays.test.cjs` (9 contrôles) + test navigateur
`test/pedagogy-browser.mjs`.

## 3b. Modes expérimentaux interactifs (`js/experimental-moves.js`) — 2026-12-17

Hugop a validé le paquet complet (« oui » / « oui tout »). Les modes s’appuient sur `classifyMove` existant (pas de second Worker) :

| Mode | Comportement | Flèche |
|---|---|---|
| Fantôme (`ghost`) | Avant commit : prédire la case de riposte adverse, puis confirmer | Bleue pointillée |
| Sonde (`probe`) | Bouton 1×/partie : null-move Stockfish → menace | Rouge |
| Ancré (`anchored`) | Filtre : case d’arrivée défendue (avances de pion exemptées) | — |
| Double but (`dual`) | Filtre : ≥2 fonctions stratégiques ou typologie `dual` | — |

UI : pastilles sous **Mode de jeu**, légende près des qualités, stats W/B près des notes, badges candidats, coach quand tagué. Tagging SF dans `buildCandidates` + coups joués.

## 3. Typologies de coups (`js/move-pedagogy.js`) — 7 familles (2026-12-17)

Après chaque demi-coup **joué** (analyse post-coup), des badges apparaissent sous
l’échiquier (`#move-type-badge`) : qualité (★ meilleur coup, etc.) **et** types
pédagogiques, éventuellement **plusieurs en même temps** (ex. meilleur + ancré).

| Type | Signification | Condition de détection |
|---|---|---|
| `forced` | Coup forcé | exactement **1** coup légal avant le demi-coup |
| `dual` | Double menace | la pièce jouée attaque ≥ 2 pièces de valeur ≥ 3, ou donne échec en attaquant une pièce de valeur ≥ 3 |
| `tactical` | Coup tactique | prise d'une pièce ≥ 3 **non défendue**, ou prise avec échec |
| `ghost` | Coup fantôme | la case d'arrivée est attaquée mais **aucune prise adverse n'est légale** |
| `anchored` | Coup ancré | la pièce jouée défend une pièce de son camp qui est attaquée |
| `probe` | Sonde | la pièce jouée attaque une case sans prise ni gain immédiat |
| `missed` | Coup manqué | `lossCp ≥ 30` vs MultiPV **et** le meilleur coup porte un motif pédagogique |

### Où c’est calculé

| Moment | Module | Persistance |
|---|---|---|
| **Pendant la partie** | `recordMoveGrade` (`app.js`) → `attachToGrade` + badge live | `state.moveGradeHistory` → `games.js` (`moveGrades`) |
| **Après la partie** | `reviewRun` (`review.js`) sur chaque demi-coup Stockfish | `reviewState.moveGrades` + historique d’analyse |

### Option UI

- Préférence **« Types de coups après chaque demi-coup »** (`showMoveTypes`, défaut ON)
  dans *Analyse* (`js/analysis-settings.js`).
- Respecte la matrice **post-coup** (`SupaChessPostMoveAnalysisAllowed`) : en diagnostic /
  PvP fair, l’affichage **après** le coup reste possible ; les aides **pré-coup** restent OFF.
- API : `classifyMove` / `classifyMoveAllTags` / `attachToGrade` / `buildDisplayChips`.
- Infobulle : survol / focus (`role=tooltip`), `Échap` pour fermer.
- Historique enrichi : `#supa-history-feed` (`js/enriched-history.js`).
- PGN enrichi : bouton ⬇ PGN (`js/enriched-pgn.js`) — NAG + `[%eval]` + tags.

Tests : `test/move-pedagogy.test.cjs` + `test/enriched-upgrade.test.cjs`.

## 4. Radar de compétence (`js/competence-radar.js`)

- 5 axes : précision, gestion de la défense, Decision tactique,
  conversions de fin de partie, discipline de coups.
- Source : demi-coups notés dans les parties enregistrées
  (`localStorage`, clé `supachess_games`) + partie en cours.
- **Moins de 8 demi-coups notés** → le radar affiche « Données
  insuffisantes » au lieu d'un chiffre.
- Refresh : bouton « Actualiser le radar ».

Tests : `test/competence-radar.test.cjs` (8 contrôles).

## 5. Défi de Rédemption (`js/redemption-challenge.js`)

- Reprend les **3 pires erreurs notées** des parties enregistrées et
  recharge la position exacte (FEN avant le demi-coup).
- Objectif par erreur : **6 demi-coups de qualité** (coups marqués
  « bon », « excellent », « coup de artistry ») avant de passer au défi
  suivant.
- Le Bouclier Anti-Gaffe est activé pendant le défi.
- Aucune erreur notée disponible → message explicite, aucun défi inventé.

Tests : `test/redemption-challenge.test.cjs` (7 contrôles).

## 6. Sons (`js/sounds.js`)

- Le contexte audio n'est créé qu'**au premier geste utilisateur**
  (`pointerdown` / `click`) : aucun avertissement navigateur hors interaction.
- Motif `blunder` ajouté pour les erreurs notées, en plus de
  `move`, `capture`, `check`, `gameStart`, `gameEnd`.
- Bouton de coupure du son toujours disponible.

## 7. Vérifications

```bash
npm test                        # 257 contrôles automatisés (node:test)
npm run test:pedagogy-browser   # contrôle pratique dans Edge (Playwright)
```

Le contrôle navigateur vérifie : 0 erreur console bloquante, thème par
défaut et changement de thème persisté, dégradés réellement appliqués,
activation/désactivation des calques (signaux dessinés puis effacés),
ouverture du radar et du défi, badge de typologie + infobulle au survol.

## Limites

- Les calques et typologies sont **géométriques** : ils ne disent pas si un
  coup est bon dans le contexte d'une stratégie.
- Le radar exige au moins 8 demi-coups notés ; en dessous, il affiche
  volontairement « données insuffisantes ».
- Le Défi de Rédemption ne s'appuie que sur les parties **locales** du
  joueur : rien n'est envoyé à un serveur.

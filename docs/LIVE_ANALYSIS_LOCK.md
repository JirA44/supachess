# Analyse IA après chaque coup (verrou pré-partie)

## Pourquoi

Permet de jouer avec ou sans retour IA **live** après chaque demi-coup, sans pouvoir changer d’avis en cours de partie (équité / immersion).

## Comportement

| Moment | Bouton | Effet |
|--------|--------|--------|
| Avant le 1er demi-coup (`ply === 0`) | Libre ON/OFF | Choix enregistré localement |
| Dès `ply >= 1` | Verrouillé 🔒 | Impossible de basculer |
| Nouvelle partie / Recommencer | Déverrouillé | Nouveau choix possible |
| Fin de partie | Toujours verrouillé jusqu’à reset | Panneau de notes révélé |

## Mode OFF (silence)

- **UI live masquée** : bulles `#move-feedback`, notes sur la dernière case, panneau `#move-grade-panel` pendant la partie, panneau coach sur perte.
- **Calcul conservé** : `recordMoveGrade` / accuracy continuent en arrière-plan (`moveGradeHistory`).
- **À la fin** : le panneau de qualité des coups réapparaît **et** `#supa-deep-coach-output` affiche le **bilan silencieux** (top 3 moments + bouton « Aller au coup » via `prepareCurrentGameReplay` / `replayGoto`).

Différent de **« Jouer une partie sans aide »**, qui coupe aussi bulles candidates, flèches, coach, barre d’éval, etc.

## Fichiers

- `js/live-analysis-lock.js` — contrôleur `window.SupaLiveAnalysis`
- `js/silent-post-game-review.js` — `window.SupaSilentPostGame` (SilentPostGameRecorder)
- `index.html` — bloc sous « Aides visuelles » + `#supa-deep-coach-output` dans le panneau Analyse
- `css/style.css` — styles (dégradé bleu nuit → cyan, verrou sans gris, bilan post-partie)
- `js/app.js` — `isLiveMoveAnalysisUiVisible` + `syncLiveAnalysisLockFromGame` + reset recorder

## API

```js
SupaLiveAnalysis.isEnabled
SupaLiveAnalysis.isLocked
SupaLiveAnalysis.shouldAnalyzeCurrentMove() // préférence choisie
SupaLiveAnalysis.shouldShowLiveUi({ gameOver })
SupaLiveAnalysis.lockForOngoingGame()
SupaLiveAnalysis.unlockForNewGame()
SupaLiveAnalysis.syncFromPly(ply, { gameOver })

SupaSilentPostGame.resetForNewGame()
SupaSilentPostGame.isSilentMode()
SupaSilentPostGame.collectTurningPoints(3)
SupaSilentPostGame.reveal({ reason, message })
```

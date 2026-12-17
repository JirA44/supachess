# SupaChess — no-grey, thèmes SITE + échiquier, coach, Elo, radar

## Thèmes SITE (chrome UI) — clarification Hugop 17/12/2026

**Cause** : Apparence ne gérait que l’échiquier / pièces / psychédélique. `supachess-no-grey.css` figait un seul look chrome via `!important`, donc « plusieurs thèmes » semblaient cassés ou inexistants pour le look de page.

**Correctif** :
- Catalogue SITE (`js/site-themes.js`) : midnight, nebula, emerald, lava, ocean, plasma, royal, aurora
- `data-site-theme` + variables `--grad-fond-global`, `--grad-carte`, `--accent-site`, …
- UI « Thème du site » dans Apparence (`#site-theme-options`, `#sel-site-theme`)
- `css/site-themes.css` + no-grey consommant les variables (plus de couleurs chrome figées)
- Psychédélique = overlay cases uniquement ; le fond SITE reste visible
- Stockage séparé : `supachess_site_theme` ≠ `supachess_board_theme`

## Thèmes d’échiquier (fix)

**Cause** : le mode psychédélique (ON par défaut) recouvrait les cases via `::before`, donc changer de thème semblait « ne rien faire ».

**Correctif** :
- Sélection d’un thème → psychédélique coupé automatiquement
- Alias `gray`/`grey` → `amber` (zéro gris)
- Catalogue étendu : cyber, émeraude, nébuleuse, vert, bleu, bois, indigo ardoise, violet, ambre, sable, minuit, océan, lave, rose
- Hint UI `#board-theme-visibility-hint`
- `<select>` reconstruit à chaque rendu

## Anti-gris

- `css/supachess-no-grey.css` + `css/site-themes.css` (variables thématiques)
- `js/purge-inline-greys.js` convertit les fonds gris détectés
- Légende pastilles : accent SITE (plus « Gris »)

## Coach stratégique

- `js/supaCoachBrain.js` — mauvais fou, pièce surchargée, colonnes ouvertes, roi au centre, impulsivité, indices 1/3→3/3
- `js/coachBrainConnector.js` — branchement DOM + chrono
- Panneau `#supa-brain-panel` dans `index.html`
- Appels depuis `app.js` après évaluation de coup

## Elo adaptatif + Profil radar

- `js/adaptiveEloManager.js` — ajuste `sel-elo` après chaque partie
- `js/profileRadarStorage.js` — radar 5 axes, badges, export JSON

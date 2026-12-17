# Profil · progression · architecture d’information — SupaChess

Document FR synchronisé avec le code du **17/12/2026**.

## Objectif

Clarifier **où** vit chaque bloc UI, et faire démarrer le parcours de progression **depuis le Profil**, à partir de **données locales réelles** uniquement (pas de métriques inventées).

## Architecture d’information

| Contexte | Contenu attendu |
|---|---|
| **Pendant la partie** | Pendules, feedback de coup, précision live, calques pédagogiques, coach / anti-gaffe, aides opt-in |
| **Profil** | Prochaines étapes, radar de compétence, badges, export/import, stats d’apprentissage, diagnostic |
| **S’entraîner** | Routine 45 min, défi de rédemption, liens leçons / puzzles |
| **Analyser** | Parties, PGN, Elo adaptatif, import/export technique |
| **Apparence & réglages** | Thèmes site / échiquier / pièces, préférences d’analyse |

## Décisions de placement (keep / move / remove)

| Bloc | Décision | Emplacement |
|---|---|---|
| Radar de compétence | **MOVE** | Profil (retiré sous échiquier + doublon Analyse) |
| Badges / export profil | **MOVE** | Profil |
| Défi de rédemption (bouton) | **MOVE** | Onglet S’entraîner (+ CTA profil) |
| Panneau rédemption (exécution) | **KEEP** | DOM près du plateau (besoin de l’échiquier), caché hors défi |
| Calques pédagogiques | **KEEP** | Sous le plateau (aide de jeu) |
| Notes / précision live | **KEEP** | Sous le plateau |
| Pendules | **KEEP** | Zone de jeu |
| Coach stratégique / anti-gaffe | **KEEP** | Pendant la partie |
| Routine du jour | **KEEP** | Onglet S’entraîner |
| Apparence / thèmes | **KEEP** | Apparence & réglages |
| Elo adaptatif | **KEEP** (nettoyé) | Onglet Analyser (sans radar) |
| Doublon coach brain (ids dupliqués) | **REMOVE** | Retiré du panneau coach |
| Prochaines étapes | **ADD** | En tête du Profil |

## Calcul des recommandations (`js/progression-path.js`)

Priorité (premier signal réel gagne) :

1. Diagnostic manquant / incomplet  
2. Routine du jour non terminée  
3. Défis de rédemption (erreurs notées dans `supachess_games`)  
4. Axe radar faible (`SupaChessCompetenceRadar`, seuil &lt; 55, données suffisantes)  
5. Parties terminées sans analyse  
6. Leçons commencées non validées / première leçon  
7. Partie lente à jouer (si aucune ≥ 10 min)

Maximum **3 cartes**. Sans signal : message honnête + lien diagnostic.

## Liens profonds

- `index.html?start-diagnostic=1` — diagnostic  
- `index.html?open-routine=1` — routine  
- `index.html?open-redemption=1` — rédemption  

## Tests

- `node --test test/progression-path.test.cjs`  
- Vérification navigateur : Profil → Prochaines étapes + radar ; sous plateau sans radar.

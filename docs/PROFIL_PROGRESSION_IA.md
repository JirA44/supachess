# Profil · progression · architecture d’information — SupaChess

Document FR synchronisé avec le code du **17/12/2026** (checkpoint Reprendre + études de motifs + boucle play/analyse).

## Objectif

Clarifier **où** vit chaque bloc UI, et faire démarrer le parcours de progression **depuis le Profil**, à partir de **données locales réelles** uniquement (pas de métriques inventées). Un CTA **Reprendre** restaure le point exact laissé en pause. La barre du haut affiche aussi **↩ Reprendre** dès qu’un checkpoint existe.

## Architecture d’information

| Contexte | Contenu attendu |
|---|---|
| **Pendant la partie** | Pendules, feedback de coup, précision live, calques pédagogiques, coach / anti-gaffe, aides opt-in |
| **Profil** | **Reprendre** (checkpoint), prochaines étapes, **études de motifs** (progress/thème), radar, badges, export/import, stats d’apprentissage, diagnostic |
| **Topbar** | **↩ Reprendre** → href du checkpoint (guest ou uid) |
| **S’entraîner** | Routine 45 min, défis de rédemption, liens leçons / puzzles / thèmes tactiques |
| **Analyser** | Parties, PGN, Elo adaptatif, import/export technique |
| **Apparence & réglages** | Thèmes site / échiquier / pièces, préférences d’analyse |
| **TRAINING_TACTICS** (supachess-web) | Études par motif ; deep-link `?theme=&puzzle=&resume=1` ; écrit `lastTheme` / `lastPuzzleId` / `themeProgress` |

## Checkpoint (`supachess-progression-checkpoint-v1`)

Stockage local par identité :

- `guest` — profil appareil
- `uid:<firebaseUid>` — compte Firebase/VIP s’il est connecté (pas Auth0)

Schéma (v1) :

```json
{
  "guest": {
    "v": 1,
    "identityKey": "guest",
    "kind": "routine|diagnostic|curriculum|tactics|redemption|…",
    "id": "routine",
    "title": "Continuer la routine du jour",
    "evidence": "Étape en cours : Puzzles · 1/3…",
    "href": "index.html?open-routine=1&routine-step=woodpecker#daily-routine-panel",
    "cta": "Reprendre la routine",
    "detail": { "stepId": "woodpecker" },
    "updatedAt": "ISO",
    "source": "signal|explicit"
  }
}
```

Mis à jour quand :

1. le profil calcule les next-steps ;
2. la routine `persist()` ;
3. une **partie terminée** est enregistrée (`games.js`) ;
4. une **analyse** est sauvegardée (`review.js`) ;
5. TRAINING_TACTICS change de thème/puzzle (même origine `jira44.github.io` → localStorage partagé).

## Études de motifs (`themeProgress`)

Écrites par TRAINING_TACTICS dans `chessnova_training_tactics.themeProgress` :

```json
{
  "fork": { "solved": 1, "total": 12, "nextPuzzleId": "knight-fork-B" }
}
```

Le profil affiche uniquement les thèmes **ouverts, en cours ou terminés** avec des totaux **réels** (jamais inventés). La reprise mid-pack ignore un `lastPuzzleId` déjà résolu et préfère `nextPuzzleId`.

## Calcul des recommandations (`js/progression-path.js`)

Priorité (premier signal réel gagne) :

1. Diagnostic manquant / incomplet  
2. Routine du jour non terminée (deep-link `routine-step`)  
3. Pack motif tactique inachevé (`chessnova_training_tactics.lastTheme` + progress)  
4. Défis de rédemption (erreurs notées)  
5. Étude tactique si axe radar Tactique &lt; 55 **ou** ≥ 5 erreurs/gaffes notées (pas de score inventé)  
6. Autre axe radar faible  
7. Parties terminées sans analyse  
8. Leçons commencées non validées / première leçon  
9. Partie lente à jouer (si aucune ≥ 10 min)

Maximum **4 cartes** + bannière **Reprendre** + bloc **Études de motifs**. Sans signal : message honnête + lien diagnostic.

## Liens profonds

- `index.html?start-diagnostic=1` — diagnostic  
- `index.html?open-routine=1&routine-step=woodpecker` — routine à l’étape exacte  
- `index.html?open-redemption=1` — rédemption  
- `book-lessons.html?lesson=<id>` — leçon  
- `https://jira44.github.io/supachess-web/TRAINING_TACTICS.html?theme=fork&puzzle=<id>&resume=1` — motif + puzzle mid-pack  

## Clés localStorage utilisées

| Clé | Rôle |
|---|---|
| `supachess-progression-checkpoint-v1` | Checkpoint Reprendre par identité |
| `supachess-level-diagnostic` | Diagnostic N/10 — type matrice « diagnostic » (aides pré-coup OFF ; 1 missclick ; post-coup OK) · `docs/AIDES_PAR_TYPE_PARTIE.md` |
| `supachess-daily-routine-v1` | Routine du jour |
| `supachess-book-lessons-v1` | Leçons |
| `supachess_games` / `supachess_reviewed_pgns` | Parties / analyses |
| `chessnova_training_tactics` | Packs motifs (`lastTheme`, `lastPuzzleId`, `themeProgress`, `completedCategories`) |
| `supachess_tactics_v2` | IDs puzzles résolus |

## Tests

- `node --test test/progression-path.test.cjs`  
- Vérification navigateur : topbar **↩ Reprendre** ; Profil guest → bannière + motifs ; mid-routine / mid-diagnostic / mid-lesson / mid-tactics ; play/analyse → checkpoint rafraîchi.

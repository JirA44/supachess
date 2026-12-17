# Profil · progression · architecture d’information — SupaChess

Document FR synchronisé avec le code du **17/12/2026** (checkpoint Reprendre + thèmes tactiques).

## Objectif

Clarifier **où** vit chaque bloc UI, et faire démarrer le parcours de progression **depuis le Profil**, à partir de **données locales réelles** uniquement (pas de métriques inventées). Un CTA **Reprendre** restaure le point exact laissé en pause.

## Architecture d’information

| Contexte | Contenu attendu |
|---|---|
| **Pendant la partie** | Pendules, feedback de coup, précision live, calques pédagogiques, coach / anti-gaffe, aides opt-in |
| **Profil** | **Reprendre** (checkpoint), prochaines étapes, radar, badges, export/import, stats d’apprentissage, diagnostic |
| **S’entraîner** | Routine 45 min, défi de rédemption, liens leçons / puzzles / thèmes tactiques |
| **Analyser** | Parties, PGN, Elo adaptatif, import/export technique |
| **Apparence & réglages** | Thèmes site / échiquier / pièces, préférences d’analyse |
| **TRAINING_TACTICS** (supachess-web) | Études par motif ; deep-link `?theme=&puzzle=` ; écrit `lastTheme` / `lastPuzzleId` |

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

Mis à jour quand le profil calcule les next-steps, quand la routine `persist()`, et quand TRAINING_TACTICS change de thème/puzzle (même origine `jira44.github.io` → localStorage partagé).

## Calcul des recommandations (`js/progression-path.js`)

Priorité (premier signal réel gagne) :

1. Diagnostic manquant / incomplet  
2. Routine du jour non terminée (deep-link `routine-step`)  
3. Pack motif tactique inachevé (`chessnova_training_tactics.lastTheme`)  
4. Défis de rédemption (erreurs notées)  
5. Étude tactique si axe radar Tactique &lt; 55 **ou** ≥ 5 erreurs/gaffes notées (pas de score inventé)  
6. Autre axe radar faible  
7. Parties terminées sans analyse  
8. Leçons commencées non validées / première leçon  
9. Partie lente à jouer (si aucune ≥ 10 min)

Maximum **4 cartes** + bannière **Reprendre** (checkpoint). Sans signal : message honnête + lien diagnostic.

## Liens profonds

- `index.html?start-diagnostic=1` — diagnostic  
- `index.html?open-routine=1&routine-step=woodpecker` — routine à l’étape exacte  
- `index.html?open-redemption=1` — rédemption  
- `book-lessons.html?lesson=<id>` — leçon  
- `https://jira44.github.io/supachess-web/TRAINING_TACTICS.html?theme=fork&puzzle=<id>` — motif + puzzle  

## Clés localStorage utilisées

| Clé | Rôle |
|---|---|
| `supachess-progression-checkpoint-v1` | Checkpoint Reprendre par identité |
| `supachess-level-diagnostic` | Diagnostic N/10 |
| `supachess-daily-routine-v1` | Routine du jour |
| `supachess-book-lessons-v1` | Leçons |
| `supachess_games` / `supachess_reviewed_pgns` | Parties / analyses |
| `chessnova_training_tactics` | Packs motifs (`lastTheme`, `lastPuzzleId`, `completedCategories`) |
| `supachess_tactics_v2` | IDs puzzles résolus |

## Tests

- `node --test test/progression-path.test.cjs`  
- Vérification navigateur : Profil → **Reprendre** + Prochaines étapes ; mid-routine / mid-diagnostic / mid-lesson / mid-tactics.

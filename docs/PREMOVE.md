# Prémoves (file 2–3 coups)

## Pourquoi

Le **prémove** est une compétence de jeu (comme sur Lichess / Chess.com) : enfiler 2 à 3 coups à l’avance pendant le tour adverse. Ce n’est **pas** une aide d’analyse (bulles, hotspots, flèches, coaching, barre d’éval).

Les modes fair (PvP local, diagnostic, sans aide) gardent donc les aides pré-coup **OFF**, tout en autorisant la file de prémoves.

## Modes couverts

| Mode | Prémove |
| --- | --- |
| Vs moteur (`vs-engine`), y compris diagnostic / sans aide | Oui — pendant `engineThinking` / `analyzing` |
| PvP local 2J (`vs-human`) | Oui — le camp qui n’est pas au trait peut enfiler |
| Contre soi-même / Supa vs Supa / revue | Non (hors « vraie partie » joueur) |

**Diagnostic** : autorisé (skill mesurable, ne fausse pas le niveau comme une bulle candidat).

## Règles

- Cap : **3** prémoves par couleur (`SupaChessPremoveQueue.CAP`).
- Projection optimiste : chaque prémove suivant suppose que les précédents de la file ont réussi (sans réponse adverse).
- À chaque début de tour de la couleur : exécuter le **premier** prémove s’il est encore légal ; sinon **vider** la file de cette couleur.
- Un seul prémove exécuté par demi-coup (l’adversaire joue entre deux).
- Exécution **sans** interception coach / bouclier anti-gaffe.
- Clic droit sur l’échiquier : annuler toute la file.
- Nouvelle partie / abandon / stop / missclick undo : file vidée.

## Feedback UI

- Cases `premove-from` / `premove-to` (surbrillance cyan).
- Points `premove-hint` sur les destinations pendant la sélection (affordance d’interaction, pas une note Stockfish).
- Message de statut : `Prémove n/3 enfilé…`.

## API

- Module : `js/premove-queue.js` → `window.SupaChessPremoveQueue`
- `SupaChessClearPremoves(color?)` / `SupaChessPremoveSize(color?)`

# Historique du site — pied de page

## Pourquoi

En bas du coach SupaChess, il manquait la date de création, le nombre de mises à jour et le temps moyen entre deux mises à jour.

## À quoi ça sert

Afficher trois chiffres vérifiables, sans inventer de date ni de compteur.

## Sources

| Affiché | Source |
| --- | --- |
| Date de création | Premier commit GitHub `main` : `4ce45da` du 12 juin 2026, message *feat: SupaChess coach - SF18 MultiPV, interception, coach supa* |
| Nombre de MAJ | Nombre de commits git sur GitHub `main` (le JSON est régénéré à chaque publication) |
| Moyenne de temps / MAJ | Durée entre le premier et le dernier commit, divisée par (nombre de commits − 1) |

Le dépôt GitHub a été créé le 16 mars 2026. Aucun commit antérieur au 12 juin 2026 n’est conservé : la date affichée est celle du premier commit, pas une date reconstituée.

## Utilisation

Le bloc est injecté par `js/site-lifecycle.js` dans le pied de page des pages principales (`index.html`, leçons, classements, sans échiquier, champions, mentions légales).

Régénérer les chiffres avant publication :

```bash
python scripts/write_site_lifecycle.py --pending 1
```

## Limites

- Un commit git compte comme une mise à jour enregistrée.
- Si le JSON est absent, le pied de page dit que les données sont indisponibles.
- Contraste cyan / bleu nuit, sans gris.
- Le texte du pied de page est affiché à 16 px (méthode 15 px) pour rester lisible.

## Tests

```bash
node --test test/site-lifecycle.test.cjs
```

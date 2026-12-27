# Contraste et lisibilité des thèmes SITE — coach

## Pourquoi

La barre du coach affichait des boutons à environ 12,5 px, illisibles sur plusieurs thèmes.

## À quoi ça sert

Les libellés de la barre et du pied de page suivent les tokens du thème, à 16 px.

## Utilisation

`css/site-themes.css` et `css/chesscom-pro-theme.css` sont chargés par `index.html`. Le sélecteur Apparence du hub enregistre `supachess_site_theme`, repris par le coach.

## Limites

Les pastilles d’évaluation très compactes du plateau peuvent rester plus petites que la navigation.

## Tests

```bash
node --test test/site-theme-contrast.test.cjs
```

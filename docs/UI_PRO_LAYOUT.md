# Interface « Pro » (échiquier + onglets) — SupaChess

Document de référence de la refonte de l'ergonomie de `index.html`, réalisée le 29/11/2026.
Version du document : 1.0 — synchronisé avec le code et les tests du même jour.

## 1. Pourquoi ce changement

La page de jeu empilait verticalement toutes les fonctions (jouer, routine, analyse, réglages).
Chaque action utile demandait un défilement long, et l'écran principal laissait une grande zone vide
pendant que le moteur WASM se chargeait.

Objectifs retenus :

1. **Échiquier roi** : l'échiquier occupe la colonne de gauche, au maximum de la place disponible.
2. **Réglages à portée d'oncle** : les options (apparence, tablebase, explications, préférences
   d'analyse) sont regroupées dans un panneau latéral à onglets, jamais dispersées dans la page.
3. **Échiquier jouable immédiatement** : l'échiquier s'affiche à l'ouverture, avant la fin du
   chargement du moteur ; le moteur se prépare en arrière-plan et l'indique clairement.
4. **Aucune perte de fonction** : tous les identifiants (`id`) existants sont conservés, les modules
   JavaScript existants continuent de cibler les mêmes éléments.

## 2. Structure de la page

```
body.supachess-pro-layout            hauteur 100vh, overflow hidden, flex column
├── header.sc-topbar                  52px : marque, navigation, état moteur, badge VIP
├── main.sc-workspace                 grille 2 colonnes : minmax(0,1fr) + 410px
│   ├── section.sc-board-stage         colonne échiquier (défilement interne si besoin)
│   │   ├── .sc-status-line            état de la partie
│   │   ├── .sc-board-wrapper          grille : échiquier + barre d'évaluation 22px
│   │   ├── .sc-player-bar             pendules Blancs / Noirs
│   │   └── .sc-utility-bar × 2        actions de partie + bouclier + cadences
│   └── aside.sc-sidebar               410px : onglets + contenu
│       ├── .sc-tabs  role="tablist"  Jouer · Routine 45m · Analyse & PGN · Réglages & Effets
│       └── .sc-tab-content            panneaux role="tabpanel"
└── footer.site-footer                 liens, compteurs, version, navigation secondaire
```

Tailles : le dessus de l'échiquier vaut `min(100%, calc(100vh - 330px))` : l'échiquier grandit
avec la fenêtre sans jamais pousser les boutons d'action hors de l'écran. En dessous de 960 px,
la grille passe sur une colonne, la page redevient défilante et l'échiquier prend 88 % de la largeur.

## 3. Thème

`css/chesscom-pro-theme.css` est chargé **après** `css/style.css` : il surcharge le thème existant
sans le supprimer, ce qui garde le mode psychédélique de `js/appearance.js` sur l'échiquier.

| Variable | Valeur | Usage |
| --- | --- | --- |
| `--bg-app` | `#161512` | fond de l'application |
| `--bg-panel` | `#21201d` | barre haute, pied de page, panneaux |
| `--bg-card` | `#2a2926` | cartes et contrôles |
| `--border-subtle` | `#383632` | séparateurs |
| `--text-main` | `#f3f3f2` | texte principal |
| `--text-muted` | `#9e9c98` | texte secondaire |
| `--accent-green` | `#81b64c` | accent principal (onglet actif, action principale) |
| `--accent-green-hover` | `#95cc5c` | survol de l'accent |
| `--accent-gold` | `#f59e0b` | VIP, routine du jour |
| `--danger-red` | `#e04f4f` | actions destructrices |

Le mode psychédélique activé par défaut dans `js/appearance.js` forçait un fond violet sur `body`
(règle `:root[data-psychedelic="true"] body`, plus spécifique). La règle
`:root[data-psychedelic="true"] body.supachess-pro-layout` rétablit le fond ardoise : les effets
psychédéliques restent sur l'échiquier, pas sur l'application.

## 4. Les quatre onglets

| Onglet | Contenu |
| --- | --- |
| Jouer (par défaut) | Jouer maintenant, Routine du Jour, Pass VIP, mode de jeu, aides visuelles, adversaire |
| Routine 45m | panneau de la routine du jour (3 étapes de 15 min), bouclier anti-gaffe |
| Analyse & PGN | qualité à cette position, import PGN, historique, statistiques de session |
| Réglages & Effets | apparence (mode psychédélique), préférences d'analyse, finales tablebase, légendes |

Le panneau « Réglages & Effets » porte les liens d'ancre historiques `#appearance-panel` et
`#analysis-preferences` : `js/ui-shell.js` ouvre l'onglet correspondant et déplie le bon bloc
lorsque l'ancre est présente au chargement.

## 5. Accessibilité des onglets

- `role="tablist"` sur la barre, `role="tab"` sur les boutons, `role="tabpanel"` sur les panneaux.
- `aria-selected="true"` sur l'onglet actif, `aria-controls` / `aria-labelledby` réciproques.
- `tabindex` tournant (roving) : `0` sur l'onglet actif, `-1` sur les autres.
- Clavier : `←` / `→` changent d'onglet, `Home` / `End` vont au premier / dernier, avec déplacement
  du focus sur le nouvel onglet.
- Les panneaux inactifs portent l'attribut `hidden` (donc `display:none`), ce qui les retire de la
  lecture par un lecteur d'écran.
- L'indicateur de moteur est un `role="progressbar"` avec `aria-valuenow` mis à jour par l'événement
  `supachess:engine-ready`.

## 6. Moteur et état de chargement

`js/app.js` termine par `renderBoard(); init();` : l'échiquier est peint immédiatement, `init()`
charge ensuite le moteur WASM de façon asynchrone. L'indicateur de progression passe de 10 % à
100 % à l'événement `supachess:engine-ready` ; au-delà de 15 s, il passe en 45 % et le libellé
annonce une « préparation lente (l'échiquier reste jouable) ».

## 7. Bouton VIP

`js/supacore-sdk.js` (projet `supachess`) est chargé puis `js/vip-checkout.js` branche le bouton
`#btn-vip-5years` :

1. si un lien de paiement est configuré dans `js/vip-config.js`, il est ouvert dans un nouvel onglet ;
2. sinon `SupaCore.checkout("vip_5years", "stripe")` est appelé ;
3. en l'absence de service SupaCore joignable ou de lien, l'interface affiche
   « Paiement bientôt disponible » — jamais de message d'erreur, jamais de paiement inventé.

Le libellé du bouton est synchronisé avec le prix de la configuration (actuellement 249 € / 5 ans).

## 8. Tests

```bash
npm test                        # 201 contrôles (node:test), dont 9 sur le shell d'interface
npm run test:routine-browser    # 7 contrôles Playwright : routine, bouclier, cadences, persistance
npm run test:board-no-overlap   # 6 tailles Playwright : atelier des leçons (plateau, actions, question)
```

Le fichier `test/ui-shell-tabs.test.cjs` verrouille : ordre de chargement des feuilles de style,
variables du thème, grille de disposition, présence et attributs ARIA des quatre onglets, gestion
clavier, `role="progressbar"`, rendu de l'échiquier avant `init()`, checkout VIP, et présence des
réglages psychédéliques et tablebase dans l'onglet « Réglages & Effets ».

## 9. Atelier des leçons (`book-lessons.html`)

Mise en page corrigée le 30/11/2026, après mesure sur la page live en 1440 × 900, 1280 × 720 et
375 × 812 :

- Le rappel « Réponds d'abord à la question » n'est plus peint par un pseudo-élément `::after` en
  `position:absolute` au-dessus du plateau (7 070 px² de recouvrement mesurés en 1440 × 900).
  C'est un élément réel `.lesson-board-hint`, dans le flux, visible uniquement quand le plateau est
  verrouillé (`lockLessonBoard()` dans `js/book-lessons.js`).
- La colonne gauche est un flux `flex` vertical (`gap: 12px`) et le plateau est borné par
  `max-width: calc(100vh - 248px)` sur desktop : la barre d'actions (Indice, Recommencer…) reste
  entièrement visible, y compris en 1280 × 720 où 37,38 px étaient rognés.
- La question du quiz (`legend#lesson-question` dans `.lesson-principle`) est épinglée en haut de la
  fenêtre (`position: sticky; top: 0`) : elle ne peut plus être coupée par le bord supérieur quand
  on descend la page.
- L'ouverture directe d'une leçon (`book-lessons.html?lesson=<id>`, notamment depuis la routine du
  jour) amène l'atelier dans la fenêtre au lieu de laisser l'utilisateur au sommet d'un catalogue de
  plus de 40 000 px.

Contrôles associés : `test/board-no-overlap.test.cjs` (6 contrôles contractuels CSS/HTML/JS) et
`test/board-no-overlap.browser.mjs` (mesure Playwright : plateau carré, 0 px² d'intersection
plateau/contrôles, barre d'actions entière dans la fenêtre, question jamais rognée, aucune erreur
console inattendue).

## 10. Limites connues

- Le chargement du moteur WASM dépend du navigateur et du cache ; sur une connexion lente, l'échiquier
  reste jouable mais l'adversaire n'est pas disponible immédiatement.
- La taille de l'échiquier est bornée par la hauteur de la fenêtre (`calc(100vh - 330px)`) : sur un
  écran très bas, la colonne de gauche défile légèrement.
- Le checkout VIP dépend du service SupaCore local (`127.0.0.1:8787` par défaut) ; sans service,
  l'interface affiche « Paiement bientôt disponible ».
- La refonte porte sur `index.html` : les autres pages conservent la feuille `css/style.css` seule.
- Les écrans 1024 × 768 et 1280 × 800 demandent un léger défilement interne de la colonne de gauche
  (23 à 86 px) : les boutons d'action restent visibles.
- Sur `book-lessons.html`, le plateau de l'atelier est borné par `calc(100vh - 248px)` : sur une
  fenêtre plus basse qu'environ 600 px, la barre d'actions peut de nouveau être rognée.
- Sur `book-lessons.html`, le bloc question + choix reste collé en haut de la fenêtre : sur les
  écrans bas, il recouvre une partie du contenu de la carte pendant le défilement. Il est
  masquable par le défilement de la page (il se détache dès que la fin de la carte est atteinte).
- Le plateau de l'atelier et la question du quiz ne sont jamais superposés horizontalement (colonnes
  distinctes), mais la carte de droite défile sous le bloc collé : le focus clavier reste visible
  grâce au fond opaque (`background: inherit`).

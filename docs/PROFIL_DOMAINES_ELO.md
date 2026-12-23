# Profil joueur — Elo par domaine

Voir aussi le hub : `PROFIL_JOUEUR.html`.

Le bouton **Profil** du coach affiche en tête l’aperçu Elo (ouvertures, tactique, stratégie, finales, coups brillants) et l’évolution des % de types de coups. Le radar reste dans ce panneau.

Données : `supachess_games`, Elo adaptatif, puzzle, estimations `stockfishRatingEstimate`. Moins de 8 coups notés dans un domaine = données insuffisantes.

Détail : `js/profile-domain-stats.js`.

`PROFIL_JOUEUR.html` sur le site coach redirige vers le hub. L’audit anti-gris ne recolore pas `#profile-domain-overview`, pour garder le contraste de l’aperçu.

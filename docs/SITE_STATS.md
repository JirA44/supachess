# Statistiques site (footer SupaChess)

## Pourquoi « 32 » n’était pas fiable

L’ancien compteur `unique_visitors` créait un document Firestore `visitors/v_<hash>` à partir d’une empreinte faible :

`userAgent + résolution écran + fuseau + langue`

Chaque mise à jour Chrome, autre navigateur, agent de test ou bot produisait un **nouvel** ID → inflation (ex. 32 « visiteurs » pour ~2 IP réelles). Ce n’était **ni** des IP uniques, **ni** des personnes.

`sessionStorage` (`cn_visit_tracked`) ne protégeait que le double-comptage **dans un même onglet/session**, pas la stabilité de l’identité.

## Métrique actuelle (honnête)

| Affichage | Champ Firestore | Définition |
|-----------|-----------------|------------|
| **Comptes inscrits** | `registered_users` | Comptes Auth avec marqueur d’inscription (inchangé) |
| **Appareils distincts (navigateur)** | `unique_devices` | Profils navigateur ayant un `localStorage.supachess_device_id` (UUID 32 hex) stable |

- **Pas un décompte d’IP** : GitHub Pages + SDK client Firestore ne voient pas l’IP du visiteur.
- Onglets / reloads / cache-bust de deploy : même appareil si le même profil navigateur garde le localStorage.
- Mode privé / storage bloqué : pas d’incrément « unique » (évite les ID éphémères).
- Bots évidents (`navigator.webdriver`, UA bot/crawl/…) : ignorés.
- L’ancien champ `unique_visitors` reste en lecture seule historique ; les clients ne l’incrémentent plus.

## Fichiers

- `js/site-stats.js` — footer https://jira44.github.io/supachess/
- Hub : `supachess-web/shared/community.js` (+ bundle versionné) — même compteur partagé `site_stats/counters`
- Règles : `firestore.rules` (champ `unique_devices` autorisé en incrément)

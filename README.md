# SupaChess — Chess analysis and learning

[![Live site](https://img.shields.io/badge/live-supachess-4fd964?style=flat-square&logo=github)](https://jira44.github.io/supachess/)
[![Tests](https://img.shields.io/badge/tests-npm%20test-8a8f98?style=flat-square)](https://github.com/JirA44/supachess/actions)
[![License: ISC](https://img.shields.io/badge/license-ISC-9aa0b8?style=flat-square)](LICENSE)
[![Engine](https://img.shields.io/badge/engine-Stockfish%2019%20(WASM)-c58f6b?style=flat-square)](vendor/)

**Live site:** <https://jira44.github.io/supachess/>

## What is it for, and why use it?

SupaChess is a static chess site that helps a player understand a finished game and turn recurring mistakes into focused practice. A local Stockfish evaluation tells you how a position changed; the teaching layer explains *why* a move lost centipowns and links the position back to the board.

Everything runs in the browser: games, reviews, lessons and corpus analysis are computed locally with chess.js and a WebAssembly Stockfish build. No game data is uploaded to a server.

## Modules

| Page | Module | What it does |
| --- | --- | --- |
| [`index.html`](index.html) | Play & review | Play against Stockfish, review a game move by move, inspect centipawn losses and build a correction queue. |
| [`book-lessons.html`](book-lessons.html) | Academy | Guided lessons: recall the principle, find the move, verify the engine line, unlock the exercise. |
| [`noboardchess.html`](noboardchess.html) | Blind chess | Play without a board: write your moves, track the piece inventory, hear the score, compare with Stockfish. |
| [`champion-metrics.html`](champion-metrics.html) | Champion metrics | Measure accuracy and ACPL on your own PGN corpus, group results by time control, compare published reference points. |
| [`leaderboards.html`](leaderboards.html) | Leaderboards | Internal Elo per game mode, cached locally with an offline fallback to local engine standings. |
| [`learn-moves.html`](learn-moves.html) / [`learn-progressive.html`](learn-progressive.html) | Redirects | Legacy learning pages; redirect to `book-lessons.html` (kept for bookmarks). |

## Play page layout (Pro)

The play page (`index.html`) was reorganised on 29/11/2026 into a two-column "Pro" layout: the board
and its evaluation bar on the left, a 410 px tabbed sidebar on the right. The four tabs are
**Jouer**, **Routine 45m**, **Analyser** and **Apparence & réglages** (appearance, tablebase
finals, explanation legends, analysis preferences). Under **Analyser → Parties**, quick actions
analyse the last finished game or batch every unfinished review (see
[`docs/ANALYSE_BATCH.md`](docs/ANALYSE_BATCH.md)). The board is painted immediately while the
Stockfish WASM engine loads in the background, and the top bar shows the engine preparation
progress. Tabs follow the ARIA tab pattern (roving tabindex, arrow/Home/End navigation) and the
board size follows the window height so the action buttons never fall out of screen.

The theme is a slate and emerald palette loaded after `css/style.css` in
`css/chesscom-pro-theme.css`; the psychedelic board effect is unchanged and now lives in the
settings tab. The full French documentation is in
[`docs/UI_PRO_LAYOUT.md`](docs/UI_PRO_LAYOUT.md).

## Lesson workshop layout (book-lessons.html)

The lesson workshop (`book-lessons.html`) was fixed on 30/11/2026 after measuring the live page in
1440 × 900, 1280 × 720 and 375 × 812:

- The "Réponds d'abord à la question" reminder is no longer painted by an absolutely positioned
  `::after` pseudo-element on top of the board (7 070 px² of overlap measured at 1440 × 900). It is
  now a real `.lesson-board-hint` element in the flow, shown only while the board is locked.
- The left column is a vertical flex flow and the board is bounded by the window height, so the
  action bar (Indice, Recommencer…) is never cut off — 37.38 px were clipped at 1280 × 720.
- The quiz question is pinned to the top of the window, so scrolling the long lesson card can no
  longer cut it off.
- Opening a lesson directly (`book-lessons.html?lesson=<id>`, as the daily routine does) now brings
  the workshop into view instead of leaving the reader at the top of a 40 000 px catalogue.

```bash
npm run test:board-no-overlap   # Playwright measurement of the workshop in six viewport sizes
```

## Half-move navigation (keyboard-nav.js)

Added on 30/11/2026. A navigation group (`⏮ Start`, `◀ Previous`, `▶ Next`, `⏭ End` plus the
`current / total` counter) sits in the utility bar under the board, between “Undo” and “Flip”. It
walks a finished game backwards without destroying it: outside replay, “Previous” and “Start” open
the replay of the current game (the same path as the move-grade navigation) and the replay is left
with “Quitter la relecture”.

Keyboard: `←` / `→` previous and next half-move, `↑` / `Home` first position, `↓` / `End` last
position, `F` flip the board, `H` ask for a hint. The shortcuts never fire inside a text field and
are disabled while an engine analysis is running. In replay mode `←` and `→` stay owned by
`js/review.js` so the board is never driven twice.

Board size is user-selectable in Apparence (compact / normal / **large** default / max), persisted
as `boardSize` in `supachess-board-appearance-v1`. CSS uses `--sc-board-max` (900 px for large) and
`--sc-board-vh-chrome`; the board stays bounded by its container so the lesson workshop layout
stays intact. Pieces remain at 74 % of their square. Full French documentation: [`docs/UI_PRO_LAYOUT.md`](docs/UI_PRO_LAYOUT.md).

```bash
npm run test:nav-bar            # Playwright: navigation bar, enlarged board, keyboard and button paths
```

## Daily routine and anti-blunder shield

Two training tools live on the play page (`index.html`), both computed and stored locally:

- **Routine du Jour (45 min)** — three 15-minute steps (one curriculum lesson picked from the date, a fixed lot of 50 tactical puzzles, then a slow game against Stockfish at 10+5 or 15+10 that is analysed for its two worst moments). A local streak counts consecutive completed days and resets as soon as one day is missed. See [`docs/ROUTINE_DU_JOUR.md`](docs/ROUTINE_DU_JOUR.md) for the full French documentation.
- **Bouclier Anti-Gaffe** — off by default. When enabled on a training game, it blocks a move that leaves one of your pieces attacked and undefended, or that allows mate in one, and shows a short *Échecs / Prises / Menaces* reminder. The geometric check ignores pinned pieces, so it is a teaching aid, not a proof. Games that use it are tagged "with aids" and never feed the leaderboards.

The clock settings also gained a Fischer increment (none, +5 s, +10 s) added after each move played.

```bash
npm test                        # 212 automated checks (node:test)
npm run test:routine-browser    # Playwright check of the routine panel and the shield in a real game
```

## Pedagogy: board themes, overlays, move types, competence radar

Five browser modules add teaching aids to the play page; every displayed value is computed from the real position, nothing is hard-coded.

- **Gradient board themes** (`js/board-themes.js`) — 11 themes, each with a deterministic gradient per square colour, persisted in `localStorage` (`supachess_board_theme`, with a fallback to the legacy key).
- **Teaching overlays** (`js/board-overlays.js`) — the *Calques pédagogiques* button draws the engine best move, opponent threats, hanging pieces, pins and pawn breaks as SVG on the board. Recomputed only on position change.
- **Move typologies** (`js/move-pedagogy.js`) — after each graded half-move, a badge names the demonstrated pattern (double threat, ghost move, anchored defence, probe) with the measured proof; an accessible tooltip opens on hover and keyboard focus.
- **Competence radar** (`js/competence-radar.js`) — five axes computed from the player's stored graded half-moves; below 8 samples it explicitly reports *insufficient data* instead of a score.
- **Défi de Rédemption** (`js/redemption-challenge.js`) — replays the three worst graded mistakes from the FEN before the move and asks for 6 quality half-moves each.

See [`docs/PEDAGOGIE_CALQUES_TYPOLOGIES.md`](docs/PEDAGOGIE_CALQUES_TYPOLOGIES.md) for the full French documentation (detection rules, data sources, limits).

```bash
npm test                        # 257 automated checks (node:test)
npm run test:pedagogy-browser   # practical check in Edge (Playwright): themes, overlays, badge, tooltip, panels
```

## Local Supa coach server

`supa_coach_server.py` provides the optional local AI coach on `127.0.0.1:8778`. It prefers a free OpenRouter model and falls back to the installed Ollama model `qwen3.5:4b`. The model configuration is resolved in this order:

1. `SUPA_COACH_MODELS_CONFIG`, an explicit JSON path;
2. `D:\Temp\mammouth\config\models_config.json`, `D:\Code\supa\models_config.json`, then a configuration beside the server;
3. a minimal local fallback containing only a verified `:free` model ID, never an API key.

The API key stays in `OPENROUTER_API_KEY` (environment or `D:\Code\supa\.env`). Repeated configuration, routing and HTTP access messages are throttled in the console and written to a rotating log under `D:\Temp\mammouth\logs`. Run `serve.bat` to start both the static site and the hidden coach process.

```bash
python -m unittest discover -s tests -p "test_supa_coach_server.py" -v
python -m ruff check supa_coach_server.py tests/test_supa_coach_server.py
```

French operating notes: [`docs/COACH_LOCAL.md`](docs/COACH_LOCAL.md).

## Getting started

```bash
npm install       # chess.js and Playwright (browser download can be skipped)
npm test          # 180 automated checks (node:test)
npm run test:lessons-alignment   # lesson QCM / expected-move alignment
```

Serve the folder with any static server, for example:

```bash
npx serve .
```

## Repository layout

- `index.html`, `book-lessons.html`, `noboardchess.html`, `champion-metrics.html`, `leaderboards.html`, `learn-*.html` — static pages.
- `js/` — browser modules (board, engine wrapper, lessons, review, profile, leaderboards).
- `css/` — stylesheets.
- `vendor/` — pinned chess.js and Stockfish WebAssembly builds.
- `test/` and `tests/` — automated checks (`node --test` plus Playwright specs).
- `scripts/` — maintenance scripts (lesson alignment, asset builds).
- `docs/` — project documentation.
- `sitemap.xml`, `robots.txt` — deployment metadata for GitHub Pages.
- Footer lifecycle (`js/site-lifecycle.js`, [`docs/SITE_LIFECYCLE.md`](docs/SITE_LIFECYCLE.md)) — creation date, git update count, average time between updates.
- Theme contrast (`css/site-themes.css`, [`docs/THEME_CONTRAST.md`](docs/THEME_CONTRAST.md)) — readable 16 px labels on every site theme.

## Limits and honesty rules

- Engine analysis depends on the Stockfish version, the search depth and the time per position; it is never a proof of playing strength.
- Internal Elo values are indicative SupaChess ratings, **not** FIDE ratings. Accuracy and ACPL have no official conversion to Elo.
- Published reference tables state their own sample, method and limits on the page.
- The site is French-first; engine lessons accept French notation (C, F, T, D, R) and always display international notation.

## License

ISC. See the repository metadata for details.

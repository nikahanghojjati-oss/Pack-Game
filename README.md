# Pack Game

A FIFA 17-inspired player-pack guessing game. The first playable mode is local two-player: Nik and Daniel share one device and race to identify players from progressive clues.

## Current release status

- **Stage 1 — FIFA 17 roster foundation:** complete.
- **Stage 2 — item catalogue and card artwork:** accepted for the first playable release. Nik approved the existing 27 original SVG campaign designs; visual redesign is deferred.
- **Stage 3 — Two Player Local:** automated Node regression tests and the Chromium full first-to-three browser match passed; Firefox and WebKit browser checks also passed in [PR #32](https://github.com/nikahanghojjati-oss/Pack-Game/pull/32). The playtest build is ready for Nik and Daniel. Their manual hardware-WebGL, pointer, keyboard, and full local-match acceptance is the remaining gate.
- **Next:** One Player Game starts only after Two Player Local is accepted. Firebase Two Player Online and persistent leaderboard saving follow later.

See [docs/ROADMAP.md](docs/ROADMAP.md) for the concise stage-by-stage roadmap, [MASTERPLAN.md](MASTERPLAN.md) for the detailed implementation record, and [the Stage 3 manual acceptance checklist](docs/STAGE3_MANUAL_ACCEPTANCE.md).

**Playtest build:** [Launch Pack Game](https://nikahanghojjati-oss.github.io/Pack-Game/)

Only **Two Player Offline** is playable in this build. The One Player Game and Two Player Online menu entries are planned modes, not completed features. Nik and Daniel's manual hardware-WebGL and local-match acceptance is still pending.

## Run locally

Requires Node.js 22+. Python is not needed for the game itself.

1. Build the compact game data file: `npm run build:game-pool`.
2. Start a static web server from the repository root, for example: `python -m http.server 8000`.
3. Open `http://localhost:8000`.

The game loads the FIFA 17 item archive, roster-derived clue fields, campaign-to-template map, approved card templates, and cached flag/crest artwork.

## Tests

Latest browser acceptance also checks that the Guess buttons remain unobstructed by autocomplete and the 3D canvas during a real click.

- `npm test` runs JavaScript syntax checks and the Node regression suite.
- `node tests/browser-smoke.mjs` runs the Chromium browser match smoke test when Playwright and its browser are installed.
- CI runs the browser smoke test in Chromium, Firefox and WebKit.

## Locked Two Player Local rules

- Exactly two named local players share one screen.
- The playable draw pool contains every distinct Gold/Special FIFA 17 FUT item version rated **75 OVR or higher**. Bronze, Silver and items rated 74 or below are excluded from play.
- Every exact FUT item version remains a separate possible draw; do not deduplicate different versions by footballer.
- Each set contains 10 player cards. A match ends when one player wins three sets.
- Each card has six progressive reveal stages worth **6, 5, 4, 3, 2 and 1 points**:
  1. Overall rating + position + one random stat.
  2. Nationality + a second random stat.
  3. Third random stat.
  4. Fourth random stat.
  5. Fifth random stat + club badge.
  6. Final random stat.
- Each player receives **three guess chips per card**. Multiple guesses on the same clue are allowed. A player may spend all three chips on one clue or distribute them across clues. Every incorrect guess consumes one chip.
- The first correct guess wins the current clue's points and ends that card. A player who has used all three chips cannot guess again on that card, but the opponent can continue.
- The next clue appears when the 15-second timer expires or both players have spent all three chips. The full card is revealed after the sixth clue if nobody guesses correctly.
- PAC, SHO, PAS, DRI, DEF and PHY are shuffled independently for every outfield card, with each stat appearing once. Goalkeepers use their six goalkeeper attributes in the randomized stat positions.
- A set winner is determined by total points across its 10 cards (maximum 60). A tied set awards neither player a set win.
- Player portraits are out of scope for the first release. Revealed cards use the approved campaign artwork, a neutral silhouette, actual flags/club marks where available, and exact item data.

## Main menu and leaderboard

The main menu has four options: One Player Game, Two Player Offline, Two Player Online, and Leaderboard. Only Two Player Offline is playable in this release. The leaderboard sections are ordered left-to-right: **Two Player Online**, **One Player Game**, **Two Player Offline**. Persistent rankings are not yet connected.

## Project boundaries

All Pack Game work belongs in this repository. The separate FIFA17 Career Mode Showdown repository is read-only and must not be modified.

# Pack Game

A local two-player FIFA 17 player-pack guessing game for Nik and Daniel.

## Current development status

- Stage 1: pinned FIFA 17 roster foundation.
- Stage 2: complete FUT item catalogue and card artwork. Nik approved the existing 27 original SVG campaign designs for the first playable release; visual redesign is deferred.
- Stage 3: the six-stage local two-player game, 3D stadium presentation, roster-backed autocomplete and first-to-three set format are in the Stage 3 release candidate. Automated and manual acceptance remain in progress.
- Online Firebase multiplayer is a later phase, after the local game is stable.

## Run locally

Requires Node.js 22+ and Python is not needed for the game itself.

1. Build the compact all-tier data file: `npm run build:game-pool`.
2. Start a static web server from the repository root, for example: `python -m http.server 8000`.
3. Open `http://localhost:8000`.

The game loads the exact item archive, the pinned FIFA 17 roster-derived clue fields, the campaign-to-template map, the current 27 card templates, and cached flag/crest artwork.

## Tests

`npm test` runs JavaScript syntax checks and the Node test suite.

## Locked gameplay rules

- Bronze: 45–64 OVR; Silver: 65–74; Gold: 75+.
- Every exact FUT item version is a separate possible draw; no deduplication by footballer.
- Each set contains 10 player cards; each card has six progressive reveal stages worth 6 down to 1.
- Stage 1: overall + position + one random stat. Stage 2: nationality + a second random stat. Stages 3 and 4: one new stat each. Stage 5: fifth stat + club badge. Stage 6: final stat.
- The six face stats (PAC/SHO/PAS/DRI/DEF/PHY) are shuffled independently for every card and each appears exactly once; values remain the actual FIFA 17 stats.
- Each player receives three guess chips per card. Multiple guesses on the same clue are allowed, including spending all three chips there. Players may also spread their guesses across clues. Each wrong guess spends one chip; the first correct answer wins that clue's points. If both players exhaust all three chips without a correct answer, the next clue is revealed.
- Set winner is the player with the most points across its 10 cards (maximum 60). A tied set awards neither player a set win.
- The match ends as soon as one player wins three sets.
- Goalkeepers use their six goalkeeper stats in the six randomized stat positions.
- Player portraits are out of scope. Revealed cards use a neutral silhouette, actual flags/club marks where available, and exact item data.

## Project boundaries

All Pack Game work belongs in this repository. The separate FIFA17 Career Mode Showdown repository is read-only and must not be modified.

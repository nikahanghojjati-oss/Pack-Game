# Pack Game

A local two-player FIFA 17 player-pack guessing game for Nik and Daniel, with planned solo and online modes.

## Current development status

- Stage 1: FIFA 17 roster and source-data foundation complete.
- Stage 2: card artwork and identity assets technically accepted; Nik approved the current 27 original SVG campaign designs for the first playable release. Visual redesign is deferred.
- Stage 3: six-stage local two-player gameplay, first-to-three set format, and FIFA 17-inspired 3D stadium/card reveal are implemented on `main`. Final visual refinement, active pull-request review, and manual two-person acceptance remain.
- Stage 4: One Player Game — pending.
- Stage 5: Firebase Two Player Online — pending.
- Stage 6: persistent leaderboards — pending. Required tab order: Two Player Online, One Player Game, Two Player Offline.
- Stage 7: final device/browser acceptance and release — pending.

See the [current project roadmap](docs/ROADMAP.md) for detailed status, active pull requests, acceptance boundaries and next execution order.

## Run locally

Requires Node.js 22+; Python is not needed for the game itself.

1. Build the compact game data file: `npm run build:game-pool`.
2. Start a static web server from the repository root, for example: `python -m http.server 8000`.
3. Open `http://localhost:8000`.

The game loads the FIFA 17 item archive, roster-derived clue fields, campaign-to-template map, current card templates, and cached flag/crest artwork.

## Tests

`npm test` runs JavaScript syntax checks and the Node test suite. Browser smoke tests are part of the repository's CI workflows.

## Locked first-release gameplay rules

- The playable draw pool contains Gold and Special FIFA 17 FUT item versions rated **75 OVR and above**. Items rated 74 and below remain in the full catalogue for provenance/audit but are not eligible for play in this release.
- Every exact FUT item version is a separate possible draw; do not deduplicate by footballer.
- Each set contains 10 player cards; each card has six progressive reveal stages worth 6, 5, 4, 3, 2 and 1 points.
- Stage 1: overall rating + position + one random stat. Stage 2: nationality + a second random stat. Stages 3 and 4: one new stat each. Stage 5: fifth stat + club badge. Stage 6: final stat.
- PAC, SHO, PAS, DRI, DEF and PHY are shuffled independently for every card and each appears exactly once; values remain the actual FIFA 17 stats. Goalkeepers use their six goalkeeper attributes in those randomized stat positions.
- Both players can submit one guess per stage. The first correct answer wins that stage's points. A wrong guess locks only that player's input for the current stage; if both miss, the next stage is revealed.
- A set is worth up to 60 points. A tied set awards neither player a set win. The match ends when one player wins three sets.
- Player portraits are out of scope for the first release. Revealed cards use the approved campaign artwork, a neutral silhouette, actual flags/club marks where available, and exact item data.

## Project boundaries

All Pack Game work belongs in this repository. The separate FIFA17 Career Mode Showdown repository is read-only and must not be modified.

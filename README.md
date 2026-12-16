# Pack Game

A local two-player FIFA 17 player-pack guessing game for Nik and Daniel.

## Current development status

- Stage 1: FIFA 17 roster and source-data foundation complete.
- Stage 2: card artwork and identity assets technically accepted; Nik approved the current 27 original SVG campaign designs for the first playable release. Visual redesign is deferred.
- Stage 3: six-stage local two-player gameplay, 3D stadium/card reveal, roster-backed autocomplete, first-to-three set format and the three-column leaderboard layout are in the release candidate. Final automated/browser verification and manual two-person acceptance remain open.
- Stage 4: One Player Game — pending.
- Stage 5: Firebase Two Player Online — pending.
- Stage 6: persistent leaderboards — pending. Required left-to-right column order: Two Player Online, One Player Game, Two Player Offline.
- Stage 7: final device/browser acceptance and release — pending.

See [docs/ROADMAP.md](docs/ROADMAP.md) for detailed status and acceptance order. The final human playtest is recorded in [docs/STAGE3_MANUAL_ACCEPTANCE.md](docs/STAGE3_MANUAL_ACCEPTANCE.md).

## Run locally

Requires Node.js 22+; Python is not needed for the game itself.

1. Build the compact game data file: `npm run build:game-pool`.
2. Start a static web server from the repository root, for example: `python -m http.server 8000`.
3. Open `http://localhost:8000`.

The game loads the exact item archive, the pinned FIFA 17 roster-derived clue fields, the campaign-to-template map, the current 27 card templates, and cached flag/crest artwork.

## Tests

`npm test` runs JavaScript syntax checks and the Node test suite. The Stage 3 GitHub Actions workflow also runs the full local-match browser smoke test in Chromium, Firefox and WebKit.

## Locked first-release gameplay rules

- The playable draw pool contains Gold and Special FIFA 17 FUT item versions rated **75 OVR and above**. Items rated 74 and below remain in the full catalogue for provenance/audit but are not eligible for play in this release.
- Every exact FUT item version is a separate possible draw; no deduplication by footballer.
- Each set contains 10 player cards; each card has six progressive reveal stages worth 6 down to 1.
- Stage 1: overall + position + one random stat. Stage 2: nationality + a second random stat. Stages 3 and 4: one new stat each. Stage 5: fifth stat + club badge. Stage 6: final stat.
- PAC, SHO, PAS, DRI, DEF and PHY are shuffled independently for every card and each appears exactly once; values remain the actual FIFA 17 stats.
- Each player receives **three guess chips per card**. Multiple guesses on the same clue are allowed, including spending all three chips there. Players may also spread guesses across clues. Every incorrect guess spends one chip; the first correct answer wins the current clue's points and ends that card. If one player runs out, the opponent may continue. If both players exhaust all three chips without a correct answer, the next clue opens; the 15-second clue timer also advances clues independently.
- Set winner is the player with the most points across its 10 cards (maximum 60). A tied set awards neither player a set win.
- The match ends as soon as one player wins three sets.
- Goalkeepers use their six goalkeeper stats in the six randomized stat positions.
- Player portraits are out of scope for the first release. Revealed cards use the approved campaign artwork, a neutral silhouette, actual flags/club marks where available, and exact item data.

## Project boundaries

All Pack Game work belongs in this repository. The separate FIFA17 Career Mode Showdown repository is read-only and must not be modified.

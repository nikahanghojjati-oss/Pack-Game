# Pack Game

A local two-player FIFA 17 player-pack guessing game for Nik and Daniel.

## Current development status

- Stage 1: pinned FIFA 17 roster foundation.
- Stage 2: complete FUT item catalogue and card artwork. Nik approved the existing 27 original SVG campaign designs for the first playable release; visual redesign is deferred.
- Stage 3: merged 3D stadium presentation, timed six-stage local gameplay, two guess chips per player per card, and first-to-three set format. Automated Node tests pass. Cross-browser WebGL validation and manual two-person acceptance are still in progress.
- Next: complete Chromium, Firefox, and WebKit validation; verify the published build; then conduct Nik/Daniel local acceptance. Online Firebase multiplayer follows once the local release is accepted.

## Run locally

Requires Node.js 22+ and Python is not needed for the game itself.

1. Build the compact all-tier data file: `npm run build:game-pool`.
2. Start a static web server from the repository root, for example: `python -m http.server 8000`.
3. Open `http://localhost:8000`.

The game filters the exact FIFA 17 item archive to eligible Gold and Special versions rated 75+, then loads pinned clue fields, the campaign-to-template map, the approved 27 card templates, and cached flag/crest artwork.

## Tests

`npm test` runs JavaScript syntax checks and the Node test suite.

## Locked gameplay rules

- **Playable pool: Gold and Special FIFA 17 item versions rated 75–99 only.** Bronze, Silver, and every player item rated 74 or below are excluded from gameplay. The complete source catalogue is retained for audit only.
- Every exact FUT item version is a separate possible draw; no deduplication by footballer.
- Each set contains 10 player cards; each card has six progressive reveal stages worth 6 down to 1.
- Stage 1: overall + position + one random stat. Stage 2: nationality + a second random stat. Stages 3 and 4: one new stat each. Stage 5: fifth stat + club badge. Stage 6: final stat.
- The six face stats (PAC/SHO/PAS/DRI/DEF/PHY) are shuffled independently for every card and each appears exactly once; values remain the actual FIFA 17 stats.
- Both players can submit one guess per clue. The first correct answer wins that card's points; if both miss, the next clue is revealed.
- Set winner is the player with the most points across its 10 cards (maximum 60). A tied set awards neither player a set win.
- The match ends as soon as one player wins three sets.
- Goalkeepers use their six goalkeeper stats in the six randomized stat positions.
- Player portraits are out of scope. Revealed cards use a neutral silhouette, actual flags/club marks where available, and exact item data.

## Project boundaries

All Pack Game work belongs in this repository. The separate FIFA17 Career Mode Showdown repository is read-only and must not be modified.

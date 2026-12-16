# Stage 2 artwork approval and Stage 3 start

**Date:** 2026-12-16  
**Repository:** `nikahanghojjati-oss/Pack-Game`

## Owner decision

Nik approved the existing 27 original FIFA 17-inspired SVG campaign designs for use in the first playable version. This approval applies to the current artwork as it exists in Pack Game. Do not block Stage 2 closure or Stage 3 development on new ImageGen artwork.

- Use the existing 27 card templates.
- Populate them with exact FIFA 17 FUT item data, a neutral generic silhouette, the actual nationality flag and club/team mark, and the correct six outfield or goalkeeper stats.
- Player portraits remain explicitly out of scope.
- Defer new image-generated artwork or visual redesign until after the game is playable; it can be treated as a later art upgrade.
- Keep the current 27 designs as the active card artwork. Do not mix in older or alternative card template sets.

## Stage 2 final verification

The source archive and Gold candidate catalogue have already passed their recorded extraction, reconciliation, identity coverage, campaign mapping and data validation gates.

A fresh main-branch render was triggered after the owner decision:
- Workflow: https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49687409817
- Artifact: `fifa17-card-identity-previews`
- Artifact ID: `16949831734`
- Render steps completed for all blank templates and populated campaign samples; upload step completed successfully.
- The artifact includes the current 27 blank card previews, 22 populated Gold campaign samples, contact sheets and identity acquisition report.

The Stage 2 closeout is complete. The all-tier game pool build and main-branch validation workflows passed. The 102 unresolved secondary-source Kagafy rows remain explicitly unresolved; they are not used to invent or delete exact item versions. Some exact source items (notably Icons) have no domestic club; the game data builder labels this truthfully rather than inventing a club.

## Stage 3 has started

The first Stage 3 implementation is committed on `main`:

- `src/game-engine.mjs`: local match state, exact tier filtering, unique item-version selection, ten clue stages, alternating player guesses, 10-to-1 scoring, answer reveal and match result.
- `src/app.js`, `index.html`, `styles.css`: first browser UI with Nik/Daniel defaults, tier/round setup, pack opening, clue display, guessing, scoreboard and populated card reveal.
- `tests/game-engine.test.mjs`: engine tests for clue order, scoring, turns, duplicate draws, tier boundaries and goalkeeper stats.
- `scripts/build-fifa17-game-pool.mjs`: compact all-tier game pool builder, preserving all 18,780 exact item versions and enriching age/name/club/league/nation from the pinned roster where available.

The all-tier data build is complete and verified. The first real-browser full-match test passed on 2026-12-16: it loaded the full item pool, completed five Gold rounds, verified alternating guesses and scoring (final 20–29 result), loaded the populated card's background/flag/crest images, and successfully started Bronze and Silver matches. See [workflow run 49688499758](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49688499758). The game remains an early Stage 3 alpha rather than a fully polished release. Remaining work includes a complete multi-round match test, improving the pack-opening/reveal interaction, responsive/accessibility polish and static deployment. Firebase online multiplayer remains a later phase.

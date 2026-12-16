# Pack Game Roadmap

**Status date:** 16 December 2026  
**Repository:** `nikahanghojjati-oss/Pack-Game`  
**Scope:** Independent Pack Game project. The FIFA17 Career Mode Showdown repository remains read-only and must not be modified.

## Current release direction

The first playable release is a **Gold + Special FIFA 17 item guessing game**. The runtime draw pool contains exact FUT item versions rated **75 OVR and above**. The complete FIFA 17 catalogue remains available for provenance and audit; items rated 74 and below are not eligible for this release.

## Stage status

| Stage | Status | Notes |
|---|---|---|
| 1. Foundation and source data | Complete | Pinned FIFA 17 roster, item catalogue, loaders, audit and validation foundation. |
| 2. FIFA 17 card artwork and identity assets | Technically complete; artwork direction approved by Nik | Existing 27 original SVG campaign designs retained for the first release. Visual redesign is deferred. The 75+ identity-art acceptance follow-up is tracked in PR #10. |
| 3. Local two-player gameplay and 3D presentation | Core implemented; final visual/acceptance work open | Six-stage randomized stat reveals, 10-card sets, first-to-three match, simultaneous player guesses, three flexible guess chips per player per card, 3D stadium/card reveal, timed progression, scoring and browser smoke coverage. |
| 4. One-player game | Not started | Add a solo mode and opponent/AI behavior using the same gameplay engine. |
| 5. Two-player online | Not started | Firebase-backed private sessions, synchronization, reconnect/recovery, authoritative scoring and end-to-end two-device testing. |
| 6. Leaderboards | Three-column layout implemented; persistence and ranking pending | Required left-to-right order: Two Player Online, One Player Game, Two Player Offline. Implement persistence and ranking once the relevant modes are available. |
| 7. Final acceptance and release | Pending | Full regression, manual Nik/Daniel playtest, device/browser checks, accessibility, performance and release checklist. |

## Locked local gameplay rules

- Each set contains 10 player cards.
- Each card has six reveal stages worth 6, 5, 4, 3, 2 and 1 points.
- Stage 1 reveals overall rating, position and one randomly selected stat.
- Stage 2 reveals nationality and a second randomly selected stat.
- Stages 3 and 4 reveal one new stat each.
- Stage 5 reveals the fifth stat and the club badge.
- Stage 6 reveals the final remaining stat.
- PAC, SHO, PAS, DRI, DEF and PHY are shuffled independently for every card; each appears exactly once and retains its actual FIFA 17 value. Goalkeepers use their six goalkeeper attributes in the randomized stat positions.
- Each player has three guess chips per card. Multiple guesses on the same clue are allowed; all three may be spent there or distributed across clues. Every incorrect guess consumes one chip. The first correct answer wins the current clue's points and ends the card. If one player exhausts all chips, the opponent may continue. If both players exhaust all three chips without a correct answer, the next clue opens; the 15-second timer also advances clues independently.
- A set is worth up to 60 points. A tied set awards neither player a set win. The first player to win three sets wins the match.
- Each exact FUT item version remains a distinct possible draw. The playable pool is Gold and Special items rated 75+ only; no deduplication by footballer.
- Player portraits are out of scope for the first release. Use the approved campaign artwork, neutral player silhouette, flags and club marks.

## Active pull requests / immediate work

- **PR #19 — Stage 3 final acceptance: three flexible guess chips, visual clarity, main menu and player autocomplete:** open; branch reconciliation and fresh verification pending. Includes sharper WebGL/card rendering, the detailed stadium-bowl model, the four requested menu destinations, three visible leaderboard columns, and name autocomplete in both local guess fields using the full 17,597-player roster while restricting suggestions to eligible playable players (plus eligible Icons/Legends). Real-browser verification of stadium-model loading is still required.
- **PR #11 — Chromium stadium/card blur correction (carried into PR #19):** open. Removes the broad backdrop blur affecting the WebGL scene; browser smoke matrix is being rerun.
- **PR #10 — Gold 75+ identity-art acceptance:** open. Aligns artwork acceptance with the playable pool; reports 4,044 playable item versions, 296 club crests and 91 nationality flags, with the acquisition/validation workflow passing.
- **PR #5 — stat-tray inset visual fix:** open. Requires regenerated preview and visual acceptance.
- **PR #4 — Stage 2 visual acceptance follow-up:** open draft. Technical acceptance evidence is recorded; retain the explicit human artwork approval boundary and do not infer further approval beyond Nik's stated approval of the current artwork direction.
- **PR #9 — previous roadmap wording:** open. This roadmap supersedes its earlier next-phase summary once reviewed/merged.

## Next execution order

1. Reconcile PR #19 with the latest `main` documentation without losing its stadium asset or gameplay changes; then complete the fresh Node and browser verification, especially stadium loading, visual sharpness, menu navigation, the three-column leaderboard layout, and autocomplete keyboard/pointer behavior.
2. Finish PR #11 blur regression verification and PR #10 identity-art acceptance; resolve or explicitly defer the stat-tray visual check in PR #5.
3. Run the full local two-player acceptance checklist: all six clues, randomized stat uniqueness, goalkeeper stats, three flexible guess chips, scoring, 10 cards per set, tied sets, first-to-three, restart/replay and invalid setup recovery.
4. Conduct the manual two-person Nik/Daniel playtest using `docs/STAGE3_MANUAL_ACCEPTANCE.md`; record findings and resolve blocking issues before calling local multiplayer release-ready.
5. Build One Player Game on the shared engine.
6. Implement Firebase Two Player Online with private room creation/join, synchronized state, reconnect/recovery and server-authoritative results; test on two separate devices/networks.
7. Implement persistent leaderboards in the required order: online two-player, one-player, offline two-player.
8. Complete cross-browser/device, accessibility, performance and release checks; then publish the first playable release.

## Acceptance boundaries and constraints

- Automated tests and browser smoke tests do not replace the manual Nik/Daniel acceptance session.
- WebKit CI is Safari-engine coverage, not proof of testing on a physical iPhone, iPad or Mac.
- Do not describe one-player AI, Firebase online play or persistent leaderboard storage as complete until implemented and tested.
- All changes for this game belong only in this Pack Game repository. The separate FIFA17 Career Mode Showdown repository must remain untouched.


## Corrected guess-chip rule (15 December 2026)

Each player has **three guess chips per card**, not two. Multiple guesses on the same clue are permitted; all three may be spent on one clue. Players may distribute guesses across the six clues. Incorrect guesses consume one chip. The first correct guess wins the current clue's points. If one player has exhausted all chips, the opponent can continue. When both players have exhausted all three chips, the next clue is revealed (or the card ends after clue six). The 15-second clue timer continues to advance clues independently.

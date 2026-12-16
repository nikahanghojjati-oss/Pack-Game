# Pack Game Roadmap

**Status date:** 16 December 2026  
**Repository:** `nikahanghojjati-oss/Pack-Game`  
**Scope:** Independent Pack Game project. The FIFA17 Career Mode Showdown repository remains read-only and must not be modified.

## Current release direction

The first playable release is a FIFA 17 Gold + Special player-pack guessing game. The runtime draw pool contains every exact FUT item version rated **75 OVR and above**. Different card versions remain separate possible draws; items rated 74 or below are excluded from play.

## Stage status

| Stage | Status | Notes |
|---|---|---|
| 1. FIFA 17 foundation and source data | Complete | Pinned roster, exact item catalogue, data loaders, audits and validation. |
| 2. Card artwork and identity assets | Accepted for first playable release | Nik approved the existing 27 original SVG campaign designs. Portraits remain out of scope; visual redesign is deferred. |
| 3. Two Player Local | Release candidate; final browser/owner acceptance pending | Six-stage clue engine, three flexible guess chips per player/card, 10-card sets, first-to-three match, 3D stadium/card reveal, 15-second progression, autocomplete and leaderboard layout. |
| 4. One Player Game | Not started | Begins only after Two Player Local is accepted. Reuse the shared game engine and clue/scoring rules. |
| 5. Two Player Online | Not started | Firebase-backed private sessions, synchronized state, reconnect/recovery and authoritative scoring. |
| 6. Persistent leaderboards | Not started | Required display order: Two Player Online, One Player Game, Two Player Offline. |
| 7. Final device/browser acceptance and release | Pending | Manual playtest, real-device/browser checks, accessibility, performance and release checklist. |

## Locked Two Player Local gameplay rules

- Two named players share one device.
- Each set contains 10 player cards. A match ends when one player wins three sets.
- Each card has six progressive reveal stages worth 6, 5, 4, 3, 2 and 1 points:
  1. Overall rating + position + one random stat.
  2. Nationality + a second random stat.
  3. Third random stat.
  4. Fourth random stat.
  5. Fifth random stat + club badge.
  6. Final random stat.
- Each player receives **three guess chips per card**. Multiple guesses on the same clue are allowed. A player may spend all three chips on one clue or distribute them across clues. Every incorrect guess spends one chip.
- The first correct guess wins the current clue's points and completes the card. A player who has spent all three chips cannot guess again on that card, but the opponent may continue.
- The next clue appears when the 15-second timer expires or both players have spent all three chips. The full card is revealed after the sixth clue if nobody guesses correctly.
- PAC, SHO, PAS, DRI, DEF and PHY are shuffled independently for each outfield card; each appears exactly once. Goalkeepers use their six goalkeeper attributes in the randomized stat positions.
- A set winner is determined by total points across its 10 cards (maximum 60). A tied set awards neither player a set win.
- Every exact Gold/Special FUT item version rated 75+ remains a distinct possible draw. Bronze, Silver and items rated 74 or below are excluded.
- Player portraits are out of scope for the first release. Use the approved campaign artwork, neutral silhouette, flags and club marks where available.

## Main menu and leaderboard

The main menu contains four destinations: One Player Game, Two Player Offline, Two Player Online and Leaderboard. Only Two Player Offline is playable in this release.

The leaderboard sections must appear left-to-right in this exact order: **Two Player Online**, **One Player Game**, **Two Player Offline**. The three-column layout stacks vertically on mobile. Persistent ranking storage is a later phase.

## Stage 3 acceptance checklist

1. Automated Node regression suite passes, including three guesses on one clue, distributing chips across clues, opponent continuation, timer progression, scoring, goalkeeper attributes, ten-card sets, tied sets and first-to-three.
2. Chromium completes a full first-to-three match with the real 3D stadium/card presentation.
3. Firefox and WebKit complete the six-clue card flow and verify the accessible fallback where WebGL is unavailable.
4. Leaderboard layout and ordering work at desktop and mobile widths; player autocomplete works by pointer and keyboard and does not cover either Guess button.
5. Nik and Daniel complete the manual two-person playtest using [docs/STAGE3_MANUAL_ACCEPTANCE.md](STAGE3_MANUAL_ACCEPTANCE.md).
6. Only after those gates pass is Two Player Local accepted and ready for the playable release.

## Next execution order

1. Finish browser-matrix failures and verify the full Chromium first-to-three match.
2. Prepare the playable Two Player Local build and conduct the manual Nik/Daniel playtest.
3. After Two Player Local acceptance, implement One Player Game.
4. After the local modes are stable, implement Firebase Two Player Online and test on two separate devices/networks.
5. Implement persistent leaderboards in the required order: online two-player, one-player, offline two-player.
6. Complete device/browser, accessibility, performance and release checks.

## Acceptance boundaries

- Automated tests and browser smoke tests do not replace the manual Nik/Daniel acceptance session.
- WebKit CI is Safari-engine coverage, not proof of testing on a physical iPhone, iPad or Mac.
- Do not describe One Player Game, Firebase online play or persistent leaderboard storage as complete until implemented and tested.
- All Pack Game changes belong only in this repository. The separate FIFA17 Career Mode Showdown repository remains untouched.

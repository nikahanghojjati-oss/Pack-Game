# Pack Game Roadmap

**Status date:** 16 December 2026  
**Repository:** `nikahanghojjati-oss/Pack-Game`  
**Scope:** Independent Pack Game project. The separate FIFA17 Career Mode Showdown repository remains read-only.

## Release direction

The first playable release is a FIFA 17 Gold + Special player-pack guessing game. The runtime draw pool contains every distinct Gold/Special FUT item version rated **75 OVR and above**. Bronze, Silver and items rated 74 or below are excluded from play. Different item versions of the same footballer remain separate draws.

## Stage status

| Stage | Status | Notes |
|---|---|---|
| 1. Foundation and source data | Complete | FIFA 17 roster, item archive, loaders and validation foundation. |
| 2. Card artwork and identity assets | Accepted for first playable release | Nik approved the current 27 original campaign designs. Visual redesign is deferred until after gameplay. |
| 3. Two Player Local | Automated CI passed; playtest build ready; owner acceptance pending | Node regression suite and Chromium full first-to-three match passed; Firefox and WebKit browser checks passed. Six clue stages, three flexible guess chips per player per card, 10-card sets, 3D stadium/card presentation, autocomplete and ordered leaderboard sections. Final human Nik/Daniel playtest remains mandatory. |
| 4. One Player Game | Not started | Begin only after Two Player Local is accepted. Reuse the shared gameplay engine. |
| 5. Two Player Online | Not started | Firebase private sessions, synchronization, reconnect/recovery and two-device testing. |
| 6. Persistent leaderboards | Not started | Required order: Two Player Online, One Player Game, Two Player Offline. |
| 7. Final acceptance and release | Pending | Physical device/browser checks, accessibility, performance and release checklist. |

## Locked Two Player Local rules

- Two players share one local screen.
- Each set contains 10 cards. The match ends when one player wins three sets.
- Each card has six progressive clues worth **6, 5, 4, 3, 2 and 1 points**:
  1. Overall rating, position and one random stat.
  2. Nationality and a second random stat.
  3. Third random stat.
  4. Fourth random stat.
  5. Fifth random stat and club badge.
  6. Final random stat.
- Each player receives **three guess chips per card**. Multiple guesses on the same clue are allowed. A player may spend all three on one clue or distribute them across clues. Every incorrect guess consumes one chip.
- A player who exhausts their chips is locked out for that card; the opponent may continue. If both players exhaust all three chips, the next clue opens. The 15-second timer also advances clues.
- The first correct answer wins the current clue's points and ends the card. If nobody guesses correctly by the end of clue six, the full card is revealed.
- PAC, SHO, PAS, DRI, DEF and PHY are randomized once per outfield card and each appears exactly once. Goalkeepers use their six goalkeeper attributes in the randomized stat positions.
- A set is worth up to 60 points. A tied set awards neither player a set win.
- Portraits are out of scope for the first release; use the approved card artwork, neutral silhouette, flags and club marks.

## Stage 3 implementation and acceptance

- Main menu: One Player Game, Two Player Offline, Two Player Online, Leaderboard. Only Two Player Offline is in the current playable scope.
- Leaderboard sections are ordered left-to-right: **Two Player Online**, **One Player Game**, **Two Player Offline**. Persistent ranking data is deferred.
- Both guess fields use roster-backed player autocomplete. Choosing a suggestion fills the field without submitting a guess or spending a chip.
- The 3D presentation uses a stadium bowl, stadium lighting/reflections, pack opening and progressive card reveal. An accessible fallback is available where WebGL is unavailable.
- Node regression tests cover three chips, repeated guesses on one clue, distributing guesses across clues, chip exhaustion, opponent continuation, timers, scoring, goalkeeper attributes, set ties and first-to-three.
- **Automated browser CI passed** on the current candidate: Chromium completed the full first-to-three local match; Firefox and WebKit completed the six-clue flow, autocomplete, card rendering and fallback checks. Headless/software-rendered Chromium uses the accessible fallback to keep the test responsive; hardware WebGL presentation still requires the manual device check. Safari-engine CI is not the same as testing on a physical Apple device.
- Manual acceptance checklist: `docs/STAGE3_MANUAL_ACCEPTANCE.md`. Nik and Daniel must verify visuals, actual pointer/keyboard autocomplete, three-chip behavior, scoring, 10-card sets, ties, match completion and restart. Do not mark Stage 3 accepted before that session.

## Next execution order

1. **Automated CI complete:** Node regression suite, Chromium full match, Firefox and WebKit browser checks all passed.
2. Publish the Two Player Local playtest build and verify the GitHub Pages URL.
3. Nik and Daniel complete the manual acceptance checklist; resolve blocking issues.
4. Mark Stage 3 accepted only after both players approve the local match.
5. Start One Player Game.
6. Implement Firebase Two Player Online and test across separate devices/networks.
7. Implement persistent leaderboards in the required order.
8. Complete final device/browser, accessibility, performance and release checks.

## Boundaries

- Automated tests do not replace the Nik/Daniel playtest.
- Do not describe One Player Game, Firebase online play or persistent leaderboard storage as complete before implementation and testing.
- All Pack Game work belongs only in this repository. The separate FIFA17 Career Mode Showdown repository must not be modified.

# Stage 3 manual acceptance — Nik + Daniel

**Purpose:** final human check of the local two-player playtest build.

**Status:** Ready for Nik + Daniel. Automated Node regression tests, Chromium full-match CI, Firefox and WebKit browser checks have passed. Automated tests do not replace this session.

## Before starting

- [ ] Open the published playtest build in a current desktop browser with hardware WebGL enabled. (Headless Chromium CI intentionally uses the accessible fallback; it does not validate hardware 3D performance.)
- [ ] Confirm the stadium bowl loads and the scene is sharp, correctly lit, and not blurred behind the HUD.
- [ ] Confirm the pack opening, card lift/reveal, clue transitions, and final card reveal animate without jumps.
- [ ] Confirm the main menu opens the local two-player setup.
- [ ] Open Leaderboard and confirm three sections are visible left-to-right: Two Player Online, One Player Game, Two Player Offline.

## Setup and autocomplete

- [ ] Start a match with two different player names.
- [ ] Try blank player names and confirm the setup error is clear and the match does not start.
- [ ] In each guess field, type a partial name and select a suggestion with the pointer.
- [ ] Repeat using Arrow Up/Arrow Down and Enter.
- [ ] Confirm selecting a suggestion fills the field but does not submit a guess or spend a chip.

## Three-chip rule

- [ ] On one clue, have Player 1 enter three incorrect guesses. Confirm each guess spends one chip and Player 1 is then locked out.
- [ ] Confirm Player 2 can still enter guesses and can win the clue with the correct answer.
- [ ] On another card, distribute a player's guesses across different clues. Confirm chips do not refill when the timer reveals the next clue.
- [ ] Confirm a correct guess by either player immediately ends the card and awards the current clue's points.
- [ ] Confirm when both players have exhausted all three chips, the next clue opens; on clue six, the answer is revealed.
- [ ] Confirm the 15-second timer advances clues even when chips remain.

## Clues, scoring, and match format

- [ ] Verify clue values and point values descend 6, 5, 4, 3, 2, 1.
- [ ] Verify the six outfield stats appear exactly once in a randomized order for a card.
- [ ] Draw a goalkeeper and verify the six goalkeeper attributes are shown in those randomized stat positions.
- [ ] Verify the club badge appears with the fifth stat at clue five.
- [ ] Complete a ten-card set and verify the set score and winner.
- [ ] Complete a tied set and verify neither player receives a set win.
- [ ] Complete a match and verify the first player to three set wins is declared the winner.
- [ ] Start a new match and confirm the game resets cleanly.

## Record results

- **Browser/device:**
- **Nik's notes:**
- **Daniel's notes:**
- **Visual issues:**
- **Gameplay issues:**
- **Decision:** Pending / Accepted / Changes required

Do not mark Stage 3 manually accepted until every applicable item above has been checked by both players and any blocking issue has been resolved.

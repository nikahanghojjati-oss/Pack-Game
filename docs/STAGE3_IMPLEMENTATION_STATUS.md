# Stage 3 implementation status

Updated: 2026-12-16

## Implemented on the Stage 3 branch

- Local two-player match setup for two named players.
- Ten player cards per set.
- Ten progressive reveals per card, scored 10 down to 1.
- Reveal order: overall, position, nationality, six stats, club badge.
- Separate simultaneous guess controls for both players.
- One guess per player per clue; first correct answer wins the card's points.
- Automatic clue progression after both players miss.
- Set scoring across ten cards, with a maximum of 100 points.
- First-to-three-set match completion.
- Tied sets award neither player a set win and are followed by another ten-card set.
- Goalkeeper-specific attributes occupy the six stat reveals.
- Existing approved 27 campaign card templates remain in use; artwork redesign is deferred.

## Automated validation

- Node engine and catalogue tests passed on the latest gameplay-rule revision before the browser-test harness correction.
- The first browser run exposed a duplicate click in the test script at a set boundary (the test attempted to click NEXT SET twice). The test flow has been corrected; a fresh browser run is pending.
- The full browser test is designed to play through three complete ten-card sets, verify the first-to-three result, and check Bronze/Silver startup.

## Remaining Stage 3 work

1. Get the updated browser smoke test green.
2. Inspect the browser screenshots and correct any actual UI issues.
3. Run a manual two-person match with Nik and Daniel, including simultaneous guesses, wrong guesses, set boundaries and a complete match.
4. Add robust online multiplayer with Firebase only after the local game is accepted: authoritative scoring/timing, private guesses, reconnect recovery and two-device synchronization.
5. Run final regression tests and publish the Stage 3 acceptance report.

This status does not mark Stage 3 complete. The online phase and manual two-person acceptance are still outstanding.

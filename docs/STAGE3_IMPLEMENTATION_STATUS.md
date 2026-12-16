# Stage 3 implementation status

Updated: 2026-12-16

## Implemented on the Stage 3 branch

- Local two-player match setup for two named players.
- Ten player cards per set.
- Six progressive reveal stages per card, scored 6 down to 1.
- Randomized stat order per card: Stage 1 overall + position + stat; Stage 2 nationality + stat; Stages 3 and 4 one stat each; Stage 5 one stat + club badge; Stage 6 final stat.
- Stat order is randomized per player card. The fixed grouped categories are overall + position at Stage 1, nationality at Stage 2, and club badge alongside the fifth stat at Stage 5.
- Separate simultaneous guess controls for both players.
- One guess per player per clue; first correct answer wins the card's points.
- Automatic clue progression after both players miss.
- Set scoring across ten cards, with a maximum of 60 points.
- First-to-three-set match completion.
- Tied sets award neither player a set win and are followed by another ten-card set.
- Goalkeeper-specific attributes occupy the six stat reveals.
- Existing approved 27 campaign card templates remain in use; artwork redesign is deferred.

## Automated validation

- The Node test workflow passed on commit `29aa948fe5bc9b1735eff5bcd64aed9c0a5c1b43`.
- The real-browser Playwright workflow also passed on that commit: it completed a full three-set / 30-card match, verified six-stage reveals, the stage-five club badge, stage-six final stat, point awards, populated-card asset loading, and Bronze/Silver startup. [Browser run 49693938007](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49693938007).
- Browser screenshots were uploaded successfully as artifact `16951083775` in that run.
- A follow-up interface correction aligns the setup and rules-panel copy with the approved six-stage 6-to-1 rules; that UI-only change is awaiting its own CI run.
- An earlier browser-test harness duplicate-click at the set boundary was corrected.

## Remaining Stage 3 work

1. Re-run CI after the six-stage interface-copy correction.
2. Inspect the browser screenshots and correct any remaining actual UI issues.
3. Run a manual two-person match with Nik and Daniel, including simultaneous guesses, wrong guesses, set boundaries and a complete match.
4. Add robust online multiplayer with Firebase only after the local game is accepted: authoritative scoring/timing, private guesses, reconnect recovery and two-device synchronization.
5. Run final regression tests and publish the Stage 3 acceptance report.

This status does not mark Stage 3 complete. The online phase and manual two-person acceptance are still outstanding.

# PACK GAME — MASTERPLAN
**Project:** Pack Game (private two-player FIFA 17 special-player guessing game)  
**Repository:** `nikahanghojjati-oss/Pack-Game`  
**Default/integration branch:** `main`  
**Last updated:** 2026-12-15  
**Status:** Foundation exists; Stage 2 card archive is in progress; first playable local version not yet built.

This is the authoritative project plan and durable handoff for future ChatGPT sessions. Read it before making changes. Update the progress log and next action after every meaningful work session.

## 1. Repository and change-control rules
- All Pack Game source, data, tests, assets, documentation, and releases belong in this repository.
- Never modify `nikahanghojjati-oss/fifa17-career-showdown2`. It is a separate source project. It may be inspected as a source for reusable assets/code, but Pack Game copies must be committed only here.
- Nik has requested that implementation work be placed on Pack Game's `main` branch. Therefore, once implementation begins, build and integrate the first playable version on `main`, with small, reviewable commits and tests. Do not put untested or destructive changes into main.
- Keep the Stage 2 research branch and its history intact; do not discard or overwrite it. Bring its accepted data/artifacts into main only after review and validation.
- Keep this file on `main` as the canonical masterplan. Also update branch-specific handoff documents when working on those branches.
- Never claim a feature, test, asset copy, catalogue, or release is complete unless it has actually been implemented and checked.

## 2. Game vision and locked requirements
Build a polished two-player game for Nik and Daniel in which players open special-player packs and identify the hidden FIFA 17 footballer from progressively revealed clues.

### Players and modes
- First release: local two-player mode on one screen/device.
- Later release: online two-player mode using Firebase, adapted cleanly for this smaller game.
- No account/login requirement for the local first release.
- Design the game engine so online multiplayer can be added without rewriting the round/scoring rules.

### Player data and tiers
- Use the full FIFA 17 roster (Stage 1 snapshot: 17,597 players), not a top-potential shortlist.
- Bronze: overall rating 45–64.
- Silver: overall rating 65–74.
- Gold: overall rating 75+.
- **Draw eligibility (locked by Nik, 2026-12-15): include every FIFA 17 FUT item with an item overall rating of 75 or higher, whether it is a normal/base item or a special/campaign item.**
- A player with multiple qualifying items contributes each distinct item/version as its own separate draw entry. Do not collapse versions or deduplicate by player identity.
- FUT items rated below 75 remain in the wider catalogue but are excluded from the Pack Game draw pool.
- Apply the threshold to the exact FUT item's rating, not the player's base roster rating. A player's normal item and special items may therefore have different draw eligibility.
- Special FUT items are distinct card records. One player can have multiple separate special cards; never collapse different versions into one generic record.

### Progressive guessing round
Ten clue stages, with the score decreasing from 10 to 1:
1. Position + first face stat
2. Nationality
3. Second face stat
4. Third face stat
5. League
6. Fourth face stat
7. Fifth face stat
8. Sixth face stat
9. Age
10. Club

The round engine must reveal clues in order, accept guesses, prevent duplicate scoring, handle correct/incorrect answers, track each player's score, and reveal the answer at the end. Final implementation must preserve the exact agreed clue order unless Nik changes it.

## 3. Stage 1 — FIFA 17 roster foundation (accepted)
Pinned data:
- `data/fifa17/players-170002.0aeb6a8d.json`
- `data/fifa17/players-170002.manifest.json`
- Roster ID: `170002`
- 17,597 players; 10 aligned columns; unique IDs and core fields validated.
- Tier counts: Bronze 6,046; Silver 9,464; Gold 2,087.

Stage 1 is accepted for engine integration against the pinned snapshot. Documented nonblocking limitations: upstream CSV SHA-256 was not independently recomputed, and the authored Node tests were not executed under Node/CI at the time of acceptance. Run the tests when the runtime/CI is available.

## 4. Stage 2 — special FUT card catalogue (not yet accepted)
Working branch: `stage2/fut-card-catalogue`. This branch contains the research, taxonomy, starter catalogue, coverage report, and audit work. Its work must be reviewed and validated before it is integrated into main.

Current known baseline from the Stage 2 handoff:
- 22 distinct card records across 12 players.
- 7 records marked `cross-checked`; 15 marked `source-transcribed`.
- This is a starter tranche, not an exhaustive FIFA 17 card archive.
- A Ronaldo 98 ST source discrepancy (MOTM vs CMOTM) remains explicitly unresolved.
- Do not treat category row counts as unique card totals or proof of completeness.

Stage 2 target: a traceable item-level catalogue with exact card version/campaign, rating, position, six face stats (PAC/SHO/PAS/DRI/DEF/PHY), club, league, nation, player roster link, original item ID where available, source URLs, evidence status, and artwork provenance/rights.

Important source leads:
- WeFUT FIFA 17 database: https://wefut.com/player-database/17
- FUTBIN FIFA 17 database: https://www.futbin.com/17/players
- FifaRosters historical campaign archives (TOTW/TOTS/Legends/FUT Birthday/TOTT/FUTTIES). Published row counts overlap and must not be summed as unique card counts.
- A historical FIFA17.csv player-data lead is useful for stats only; it is not a proven version-complete item archive.
- Do not fabricate missing cards from snippets or base-roster rows.

Stage 2 acceptance requires systematic campaign inventory and extraction, duplicate reconciliation, coverage analysis across Bronze/Silver/Gold, field-level discrepancy handling, provenance for every record, successful automated audit/tests, and explicit treatment of artwork rights. If complete extraction remains blocked, continue building importer/reconciliation tooling while reporting catalogue completeness honestly.

## 5. Implementation plan — build a playable version in parallel with Stage 2

### Phase A — repository bootstrap and integration baseline
- [ ] Bring the accepted Stage 1 roster and its loader into `main` after reviewing the exact branch diff.
- [ ] Establish a simple static web app structure that runs locally and can later be deployed as GitHub Pages.
- [ ] Add a repeatable development/test command and a concise README with run instructions.
- [ ] Add a data contract for card items and a small explicitly labelled test fixture. Never mix test fixtures with production catalogue data.

### Phase B — local game engine
- [ ] Implement deterministic tier selection (Bronze/Silver/Gold) and random eligible card selection.
- [ ] Implement the ten-stage clue progression and 10-to-1 scoring.
- [ ] Implement two local player turns, answer entry, validation, score attribution, skip/timeout handling if agreed, and end-of-round reveal.
- [ ] Ensure the same card is not accidentally selected twice in a match unless replay rules explicitly allow it.
- [ ] Unit-test selection, clue sequencing, score calculation, edge cases, and state transitions.
- [ ] Keep the engine independent from DOM/UI and Firebase.

### Phase C — first playable local UI (MVP)
- [ ] Create title/start screen, player names (default Nik and Daniel), tier selection, pack-opening interaction, clue panel, guess input, score display, and final reveal/results screen.
- [ ] Build responsive desktop/tablet/mobile layouts.
- [ ] Include clear turn ownership and feedback; do not reveal hidden player/card details before the answer.
- [ ] Provide a developer/test mode with deterministic seeded cards for repeatable tests.
- [ ] Use a small, clearly labelled verified/demo card set initially. A limited test fixture is acceptable for the prototype; it must never be represented as the complete FUT archive.
- [ ] Do not block the first local prototype on the exhaustive Stage 2 archive. Continue archive research in parallel, then swap in the validated full catalogue.
- [ ] First internal test target: two people can start a match, open a pack, reveal clues in sequence, make guesses, score points, complete multiple rounds, and see a match result without crashes or incorrect scoring.

### Phase D — visual assets and pack-opening presentation
- [ ] Audit relevant assets in Career Mode Showdown before copying. Candidate source areas identified on 2026-12-15 include `visual-assets/v10_1/chamber-men/`, its `assets/` and `players/` folders, `visual-assets/v10_1/club/`, `js/chamberMenStadium3d.js`, and Prime Pack project/test materials.
- [ ] Reuse only assets that materially improve Pack Game (e.g. stadium/environment background, pack reveal animation elements, card-frame treatments, sound/visual effects). Do not copy the entire Career Mode app or its Firebase/business logic.
- [ ] Inspect source dependencies, licences/attribution, asset dimensions, performance, and whether assets include player likenesses, club crests, or third-party marks.
- [ ] Copy selected files into Pack Game's own asset folders and record source repository, original path, original commit SHA, local path, and rights/permission status in an asset manifest.
- [ ] Adapt the visual style for the pack game rather than importing unrelated Career Mode UI.
- [ ] Prefer original or newly authored card frames where redistribution rights for FIFA/FUT artwork are unclear. Never imply EA endorsement.
- [ ] Optimise images/models for web delivery; provide a lightweight fallback for mobile and reduced-motion settings.

### Phase E — polish and first release candidate
- [ ] Add sound toggle, animation skip/reduced-motion support, accessible focus/keyboard controls, and robust error states.
- [ ] Validate on current Chrome, Firefox, Safari, and mobile browsers where available.
- [ ] Run automated tests and a manual two-person match checklist.
- [ ] Verify GitHub Pages deployment or other chosen static hosting.
- [ ] Publish a clearly labelled local-playable alpha only when the Phase C acceptance checklist passes.

### Phase F — online multiplayer (after local MVP is stable)
- [ ] Design room creation/joining and player identity for exactly two players.
- [ ] Use Firebase only after deciding the minimum required services and security rules.
- [ ] Keep server-authoritative or transaction-safe scoring/round state so clients cannot award themselves points or reveal hidden answers.
- [ ] Test reconnects, duplicate submissions, stale state, race conditions, and abuse cases.
- [ ] Keep billing disabled/free-tier constraints explicit; do not enable paid services without Nik's approval.

## 6. Asset reuse — source repository inspection notes
Career Mode Showdown is a read-only source for this project. The repository was inspected on 2026-12-15; its `main` tree contains:
- `visual-assets/v10_1/chamber-men/assets/` including stadium bowl, pitch/grass, crowd, seating, net, ball, and environment textures/models.
- `visual-assets/v10_1/chamber-men/players/` including desktop/phone animation GLBs and player body models.
- `visual-assets/v10_1/club/` including club-screen plate/background and hand-overlay assets.
- `js/chamberMenStadium3d.js` plus associated scene modules.
- Prime Pack handoff/design materials and Prime Pack contract tests.

These are candidate sources only. No asset has yet been copied into Pack Game by this checkpoint. Before copying, inspect exact asset dependencies and usage rights. For the first MVP, prioritise a small pack-opening/card-reveal animation and a lightweight stadium/background treatment; avoid importing large 3D player/stadium systems unless the UI actually needs them.

## 7. First playable version — definition of done
The first testable version is a **local two-player alpha**, not the final complete online game. It is testable when:
- [ ] It launches from a clean checkout using documented commands.
- [ ] A match can be started with Nik and Daniel (or editable player names).
- [ ] Bronze/Silver/Gold selection works against the pinned FIFA 17 roster/card fixture.
- [ ] A pack-opening animation or polished reveal interaction works and can be skipped.
- [ ] The ten clues reveal in the correct order, one stage at a time.
- [ ] Correct guesses award the currently available 10-to-1 points exactly once.
- [ ] Incorrect guesses/turn changes behave consistently.
- [ ] The hidden answer is not leaked before the round ends.
- [ ] Match score and winner are calculated correctly over multiple rounds.
- [ ] Automated tests pass for core engine and UI-critical transitions.
- [ ] At least one complete manual two-player match is recorded in the test notes.
- [ ] Any demo/test cards are clearly labelled and are not misrepresented as complete production data.

**Planning estimate:** after the basic app scaffold and data loader are integrated, a first testable local alpha is a short, focused implementation milestone (roughly 2–4 substantial build/test sessions). This is an estimate, not a promise or a claim that work has already been completed. The complete catalogue and online multiplayer will take longer and remain separate acceptance gates.

## 8. Current repository state (verified 2026-12-15, 17:36 ET)

- Repository: `nikahanghojjati-oss/Pack-Game`; default branch: `main`.
- Stage 1/Stage 2 work is now present on `main`. The previous statement that main was README-only is obsolete.
- The complete current Stage 2 implementation and documentation are on `main`; re-check the live branch head before the next session. Do not modify the separate Career Mode Showdown repository.
- Full FIFA 17 FUT list extraction is complete: 753/753 pages, 18,805 listing rows, 18,780 unique item IDs, and 25 repeated list appearances reconciled to unique detail records.
- Full exact-item detail extraction is complete: 18,780/18,780 item detail pages succeeded, zero failures, and zero missing campaign labels.
- Canonical catalogue: `data/fifa17/fifa17-fut-items-reconciled.json` (18,780 distinct item versions).
- Gold draw candidate: `data/fifa17/fifa17-75plus-draw-pool-candidate.json` (4,044 exact item versions, OVR >=75); all 4,044 are retained, including 945 players with multiple eligible versions.
- Tier boundary is owner-confirmed: Bronze 45–64 (5,806 items), Silver 65–74 (8,930 items), Gold 75+ (4,044 items). Rating 64 is Bronze.
- Cross-source review: all 47 FifaRosters/Kagafy/EA dual-source-gap items have exact FifaRosters detail archive evidence (30 also live-confirmed, 17 archive-confirmed); all 13 EA rating-field differences are explicitly handled using exact item OVR.
- Kagafy unmatched-row review: 303/405 useful pairings are documented; 102 rows remain explicitly unresolved secondary-source discrepancies. They are preserved and are not promoted into or used to delete exact FUT items without stronger item identity evidence.
- Campaign coverage: all 22 exact source campaign labels in the 4,044-item Gold pool map to an existing one of 27 player-free SVG templates. TOTY/TOTS, MOTM/International MOTM/Confederation MOTM, Futties/Futties Winner, and SBC Reward/SBC Premium remain distinct.
- Latest recorded CI gates passed: full catalogue, Gold candidate pool, discrepancy dispositions, campaign/template coverage, and SVG inventory/structure. Relevant runs are recorded in the Stage 2 log below.
- **Stage 2 is not yet owner-accepted.** Data extraction and automated completeness gates are closed. All 27 templates have now rendered at 600x840, and 22 populated campaign samples have been generated; historical reference comparison and Nik's visual approval remain open. Some aliases (especially Award Winner/POTY, Ultimate Scream/Halloween, and Green Team/St Patrick's) remain provisional design mappings.
- No first playable game UI, local two-player match, or online multiplayer has been completed yet; these are later Masterplan stages.

## 9. Next work order (continue Stage 2 before Stage 3)

1. Review the generated 27-template blank contact sheet and 22 populated campaign sample sheet at actual 600x840 dimensions. Confirm the pattern, name band, rating/position and stat layout before marking any family approved.
2. Compare each distinct campaign family against FIFA 17 historical references. Preserve the user's explicit design direction: TOTY uses a darker, sharper, symmetrical midnight/royal-blue and gold treatment; TOTS uses a brighter cyan/teal field with flowing ribbons and a visibly different curved nameplate. Do not make them color-swapped copies.
3. Perform a separate family review for every mapped campaign. Prioritize provisional aliases and families whose exact clean historical face reference is still missing. Keep original source campaign labels and item IDs unchanged.
4. Investigate the 102 unresolved Kagafy rows only where stronger source evidence can be found. Keep them explicitly unresolved otherwise; do not fabricate item IDs, merge item versions, or alter the canonical 4,044-item pool based on ambiguous player-level matches.
5. Re-run all Stage 2 validators after any data, mapping, or artwork changes. Confirm the final candidate pool still equals all unique FifaRosters item IDs with FIFA 17 OVR >=75 and that the 64-rated item tier remains Bronze.
6. Publish a Stage 2 acceptance report with data counts, source limitations, CI run links, visual-review evidence, and explicit remaining caveats. Request Nik's approval of the visual sheet before marking Stage 2 accepted.
7. Only after Stage 2 acceptance, begin Stage 3: integrate the roster loader into the local game shell, implement the round/clue/scoring engine, and build the first playable local two-player flow.
8. Keep every Pack Game commit in this repository. Keep Career Mode Showdown read-only. Update this Masterplan with each verified commit, test result, and next action.

## 10. Session progress log
### 2026-12-15 — masterplan and implementation direction
- Confirmed repository identity and default branch: `nikahanghojjati-oss/Pack-Game`, default `main`.
- Confirmed current branch inventory: `main`, `foundation/fifa17-source-import`, `stage2/fut-card-catalogue`.
- Confirmed main is still minimal; Stage 1 and Stage 2 work has not yet been integrated into main.
- Inspected Career Mode Showdown's tree read-only and identified candidate reusable stadium, environment, player animation, club overlay, and Prime Pack resources. No files were copied.
- Updated project policy: implementation should now be integrated on Pack Game `main` in small tested commits, as requested by Nik. The Career Mode Showdown repository remains strictly read-only.
- Stage 2 remains in progress; no new bulk item archive was obtained in this checkpoint.
- **Next action:** integrate/review Stage 1 foundation into main, then scaffold the local game and engine; continue Stage 2 archive extraction in parallel.


### 2026-12-15 — continuation: main integration and archive lead
- Created this canonical `MASTERPLAN.md` directly on Pack Game `main` (commit `6ae50da03f42a479d5285f8750a5d855ba5a783f`). This supersedes the older Stage 2 handoff's instruction not to modify main; Nik has now explicitly requested implementation on main.
- Rechecked branch divergence. `foundation/fifa17-source-import` contains the pinned 17,597-player roster, loader/audit/tests, a 22-record starter card catalogue, schema, and an existing Special Player presentation with card frames, pack artwork, and stadium/stand backgrounds. It is not yet integrated into main.
- Opened draft PR #1 (`foundation/fifa17-source-import` → `main`): https://github.com/nikahanghojjati-oss/Pack-Game/pull/1. GitHub currently reports it as not mergeable; do not force-merge. Resolve the branch divergence and review the 38-file/11,112-addition diff before integration. The imported presentation is a starting point, not a standalone working game; it has Career Mode runtime assumptions that must be adapted.
- Inspected the Career Mode Showdown repository read-only. Its stadium/3D source assets are candidate sources only. No files were copied in this session and that repository was not changed.
- New Stage 2 lead: a 2016 developer discussion points to the historical EA FIFA 17 content endpoint `https://fifa17.content.easports.com/fifa/fltOnlineAssets/CC8267B6-0817-4842-BB6A-A20F88B05418/2017/fut/items/web/players.json`. The discussion describes it as a FIFA 17 FUT player JSON and separately notes that it does not contain all player attributes. It may help enumerate item/resource IDs and card versions, but its completeness, pagination, and six-stat coverage are unverified. Treat it as a research lead only, not an authoritative complete export. Source: https://github.com/trydis/FIFA-Ultimate-Team-Toolkit/issues/285
- Stage 2 remains unaccepted. No new item records were added and no bulk archive extraction was completed.
- **Next action:** investigate the historical EA endpoint's actual response shape and whether it contains multiple special item versions; meanwhile resolve PR #1's divergence safely, integrate the Stage 1 foundation, and adapt the Special Player page into a local-only Pack Game MVP.


### 2026-12-15 — Stage 2: historical EA endpoint inspected
- Retrieved the historical EA endpoint in the web research view: `https://fifa17.content.easports.com/fifa/fltOnlineAssets/CC8267B6-0817-4842-BB6A-A20F88B05418/2017/fut/items/web/players.json`.
- The response is JSON with top-level `Players` and `LegendsPlayers` arrays. The visible item schema includes `id`, `r` (rating), `n` (nation code), `f` (first name), `l` (last name), and optional `c` (common name). Repeated footballers appear under different item IDs and ratings (e.g. Cristiano Ronaldo), which strongly suggests this can help enumerate multiple historical FUT items/versions.
- Critical limitation: the observed JSON does not expose campaign/type labels, positions, club/league, or the six face stats in the visible fields. It is therefore not a complete gameplay catalogue by itself. It may provide stable EA item/resource IDs and an independent rating/name baseline that can be joined to other sources.
- The 2016 developer discussion also explicitly notes that this `players.json` lacks all player attributes; the historical paginated FUT item API was discussed separately. Do not overstate its completeness. Source: https://github.com/trydis/FIFA-Ultimate-Team-Toolkit/issues/285
- Next extraction experiment: establish a reproducible way to retrieve and parse the full JSON response, count `Players` and `LegendsPlayers`, inspect duplicate player IDs/ratings, and compare its IDs to the 22 current starter records. Then investigate whether the legacy paginated item API or another archived dataset supplies the missing card type and stat fields.


### 2026-12-15 — Stage 2: historical paginated item API lead
- Further research found archived developer references to the legacy EA FUT item API:
  - `https://www.easports.com/fifa/ultimate-team/api/fut/item?page=1`
  - Older examples show the page parameter inside `jsonParamObject`: `?jsonParamObject=%7B%22page%22:1%7D`.
  - Historical scraping examples report a `totalPages` field and a page-level `items` array, with hundreds of pages in the 2016 FIFA 17 discussion. Another old script demonstrates looping through page numbers and extracting player attributes.
- This is a stronger potential source for item-level detail than `players.json`, because the old API was used to enumerate paginated FUT items and item objects. However, the live endpoint could not be retrieved in the current web session, and there is no verified evidence yet that the archived service still responds or that its FIFA 17 result set is complete.
- Research references: https://github.com/trydis/FIFA-Ultimate-Team-Toolkit/issues/285 and https://gist.github.com/dan-gamble/43e5477651ac8e8b654c
- Next action: test the endpoint from a browser or command-line environment with URL encoding and inspect a single response for `totalPages`, `items`, item IDs, resource IDs, rating, position, and six face stats. If accessible, build a rate-limited immutable page-by-page exporter and reconcile the resulting item IDs against the EA `players.json` index and WeFUT/FUTBIN.


### 2026-12-15 — Stage 2 continuation: FifaRosters archive breakthrough
- Opened the FIFA 17 FifaRosters FUT player list: https://www.fifarosters.com/futplayerslist?v=17. It reports 18,805 rows and displays 25 rows per page. This is a mixed list containing regular/base items and special versions; it is **not** a special-only count and does not establish completeness. At 25 rows/page the implied page count is approximately 753 if the count/page size remain stable.
- Followed the Cristiano Ronaldo detail page's “Other FUT 17 Versions” links and captured eight separate FUT 17 items with distinct FifaRosters `futid` values:
  - 117461313 — 99 LW, Team of the Year
  - 201347393 — 99 LW, Team of the Season Gold
  - 167792961 — 98 LW, Record Breaker
  - 184570177 — 98 ST, Confederation MOTM
  - 134238529 — 97 LW, Team of the Week Gold
  - 83906881 — 96 ST, Team of the Week Gold
  - 50352449 — 95 ST, Team of the Week Gold
  - 20801 — 94 LW, Rare Gold
- Exact item pages for TOTY, TOTS, and Record Breaker exposed all six face stats. Their values align with the matching starter tranche items. The remaining five links resolved to item ID/title/rating/position but their full detail-page stats were not retrievable in this session; no missing values were guessed.
- Added `data/fifa17/fifarosters-discovery-sample.json` (discovery-only; not part of production catalogue), updated `docs/STAGE2_FUT_CARD_RESEARCH.md`, `docs/STAGE2_COVERAGE_REPORT.md`, and `data/fifa17/fut-archive-sources.json` on `stage2/fut-card-catalogue`.
- Latest Stage 2 branch commit after these changes: `1d81dfae5eef5ba22e7ecca35e9caf2359632fc1`. Current 22-record production catalogue and its verification counts are unchanged. Stage 2 remains unaccepted.
- New conclusion: FifaRosters is a strong item-level discovery source because its player pages expose distinct per-version IDs and exact campaign labels. A scalable extractor is still needed to traverse roughly 753 mixed-list pages and capture the complete card details. The source-specific `futid` must not be assumed to equal EA/WeFUT IDs.
- **Next Stage 2 task:** inspect FifaRosters page source/network/API for the list and detail data endpoints; if a repeatable export route is found, implement a checkpointed, rate-limited extractor and reconciliation audit. If not, continue systematic campaign-by-campaign capture with evidence and document the remaining gap. Do not promote discovery-only rows into production until all required fields are captured and checked.

### 2026-12-15 — Stage 2 continuation: second FifaRosters route
- Continued the separate `stage2/fut-card-catalogue` research workstream without changing or merging the Stage 2 catalogue into `main`.
- Identified https://fifarosters.com/fut-search.php?v=17 as a second FifaRosters route. Search indexing labels it “FUT Player Search FIFA 17” and exposes name, nation, league, club, position, rating, and card-color filters. Other-version indexed pages from this interface show paginated rows with overall, position, and six face stats.
- The FIFA 17 result rows, page count, pagination request parameters, and exact item links were not captured. This is a promising but unverified extraction lead; no card records or coverage counts were added.
- Stage 2 production catalogue remains 22 items across 12 players (7 cross-checked, 15 source-transcribed). Discovery-only Ronaldo version chain remains separate. Stage 2 is not accepted.
- Updated `docs/STAGE2_FUT_CARD_RESEARCH.md`, `docs/STAGE2_COVERAGE_REPORT.md`, `data/fifa17/fut-archive-sources.json`, and `docs/STAGE2_MASTERPLAN.md` on the Stage 2 branch.
- **Next action:** inspect the versioned FUT Search page's raw HTML/network requests and capture a reproducible FIFA 17 result page before designing the extractor. Do not guess pagination or parser fields.

### 2026-12-15 — Stage 2 access limitation and checkpoint verification
- Stage 2 research checkpoint commit: `d3b38bc1502ac36edda498ee3509b3dfef57c76c` on `stage2/fut-card-catalogue`. Canonical masterplan update preceding this note: `acbd5ecd2ef609e8c0cd1b2a671aeaa4cfed78f6` on `main`.
- Browser-based source inspection was attempted, but the connected Browser tool reported that the originating browser context was unavailable. Direct public-web opening of the FifaRosters route also failed. No raw HTML, network request, or API endpoint was captured.
- The Stage 2 source register was parsed as valid JSON during the update. Production catalogue remains unchanged at 22 records / 12 players (7 cross-checked, 15 source-transcribed); no new catalogue coverage is claimed and no Node tests were run.
- Next action: use an authorized browser/HTTP session to inspect `https://fifarosters.com/fut-search.php?v=17`, capture page one and the exact pagination request, then implement an exporter only after the response shape is verified.
### 2026-12-15 — Stage 2: verified FIFA 17 TOTW item sample
- Stage 2 branch directly inspected the FifaRosters FIFA 17 TOTW archive at `https://www.fifarosters.com/totw?v=17`. It exposes TOTW 1–42 and reports 1,140 archive rows (25 per page). This is a source-reported row count, not a reconciled unique-item count.
- Captured four linked detail-page items (Messi 97 ST; Neymar 97 LW twice with distinct item IDs/stat lines; Lewandowski 96 ST) with exact FifaRosters `futid` and six face stats. New discovery file: `data/fifa17/fifarosters-totw-page1-discovery.json` on `stage2/fut-card-catalogue`. No discovery records were merged into production.
- Pinned roster reconciliation resolved all four player IDs but revealed age discrepancies and one Neymar club conflict. FifaRosters player bio values must not override the pinned FIFA 17 roster for age/club/league/nation clues without further verification.
- Stage 2 production catalogue remains 22 items; Stage 2 is not accepted. The 1,140 archive rows have not been extracted or reconciled; page 2 was not accessible to the public reader during this session.
- See Stage 2 branch research, coverage, source register, and masterplan for exact item IDs and next actions.
### 2026-12-15 — Stage 2: TOTS and Legends source checks
- Verified FifaRosters FIFA 17 TOTS archive reports 401 rows; captured one detail-linked Messi 99 RW TOTS sample (`futid=151152967`) with six face stats in `data/fifa17/fifarosters-tots-page1-discovery.json` on the Stage 2 branch.
- Verified FIFA 17 Legends archive reports 76 rows; no detail IDs captured yet. These are source-reported campaign row counts, not unique-item totals and not additive with TOTW or the mixed FUT list.
- TOTS sample age differs from pinned roster age (30 vs 29); pinned roster remains authoritative for clue fields pending reconciliation. Production catalogue unchanged; Stage 2 remains open.
### 2026-12-15 — Stage 2: TOTY and expanded TOTS discovery
- Verified FifaRosters FIFA 17 TOTY listing (11 visible item links) and captured two outfield detail records: Suárez 98 ST (`84062660`) and Messi 98 RW (`67266887`). Neuer GK was inspected but excluded from the outfield six-face-stat sample pending a separate goalkeeper schema.
- Verified TOTS pagination: 401 source-reported rows, 25 per page, six pages; page 2 shows rows 26–50. Captured four additional detail records: Neymar 98 LW, Lewandowski 98 ST, Robben 95 RM, Kane 94 ST. New discovery file: `data/fifa17/fifarosters-toty-tots-discovery-batch2.json` on Stage 2 branch.
- All six new records have unique FifaRosters `futid`, complete six face stats, and pinned roster player IDs. They remain discovery-only. Combined sampled TOTW/TOTS/TOTY count is 11 (4/5/2), not exhaustive archive coverage.
- Production catalogue remains 22 records; Stage 2 not accepted. Research, coverage, source register, and Stage 2 handoff updated.
### 2026-12-15 — Stage 2: expanded TOTY detail extraction
- Captured seven more TOTY outfield items (Ramos, Modrić, Piqué, Kroos, Iniesta, Marcelo, Dani Alves); nine of the 11 visible TOTY list items now have detail records across two discovery files. Neuer GK was excluded from the outfield six-stat set; Ronaldo detail was inaccessible.
- Structural validation across sampled TOTW/TOTS/TOTY files found 17 records, 17 unique FifaRosters `futid` values, six valid face stats per item, and all linked player IDs resolving in pinned roster 170002. This is not independent value verification or archive completeness.
- Production catalogue remains 22 items and was not changed. Stage 2 remains incomplete.
### 2026-12-15 — Stage 2: Ronaldo TOTY item linked to roster
- Updated the original Ronaldo 99 LW TOTY discovery sample (`futid=117461313`) with player ID 20801 and pinned roster clue metadata. Its six face stats were already captured.
- TOTY now has detail-level outfield summaries for 10 of the 11 visible archive entries; Neuer is the goalkeeper exception.
- Current sampled detail total is 19 outfield items: 4 TOTW, 5 TOTS, 10 TOTY. This is not an exhaustive special-card archive count. Combined validation across all 19 remains pending.
### 2026-12-15 — Stage 2: iMOTM Silver-tier tranche
- Captured five FIFA 17 iMOTM outfield items from archive page 3: Zambo Anguissa 73, Jordan Morris 72, Darren Mattocks 71, Marcel de Jong 71, Marcos Ureña 70. New file: `data/fifa17/fifarosters-imotm-page3-discovery.json` on Stage 2 branch.
- iMOTM archive reports 58 rows over three pages. Wider campaign inventory confirmed FUT Birthday 23, TOTT 45, FUTTIES 30, and Movember page (count unknown).
- Gold and Silver special-card sample coverage now exists; no validated Bronze outfield special item yet. Production catalogue unchanged at 22 records.
### 2026-12-15 — Stage 2: TOTW17 low-rating and tier coverage
- Added four 64-rated TOTW17 archive rows (R. Santos, K. Guthrie, E. Harrison, M. Godden) to `data/fifa17/fifarosters-totw17-low-rating-discovery.json`. Exact item IDs/player IDs/stats are present, but detail pages were inaccessible; archive-row-only, not production-ready.
- Filtered TOTS results also reveal 64-rated items, so first-page samples are rating-biased and filtered results must be reconciled to the 401-row archive.
- Candidate sample now 28 rows: 19 Gold, 9 Silver (5 detail-level iMOTM + 4 archive-row-only TOTW17). No validated Bronze 45–63 special outfield item yet.
### 2026-12-15 — Stage 2: combined 28-row validation
- Combined structural validation now covers 28 discovery rows across TOTY/TOTW/TOTS/iMOTM: 28 unique source `futid`, six valid face stats (0–99), and every linked player ID resolves in pinned roster 170002.
- Tier sample: 19 Gold, 9 Silver, no Bronze. Provenance: 24 detail-page records and 4 archive-row-only TOTW17 rows. Campaign split: TOTY 10, TOTW 8, TOTS 5, iMOTM 5.
- Structural validation only; no independent second-source verification, archive-completeness reconciliation, or Node audit run. Production catalogue remains 22 records.
### 2026-12-15 — Stage 2: TOTS page 2 extraction
- Discovered and used the observed FifaRosters pagination URL `tots.php?pageNum=2&v=17` (rows 26–50 of 401). Followed four detail links.
- Robben (`167781174`) and Kane (`251860366`) were duplicate sightings already recorded; did not double count. Added two new unique TOTS records: Icardi 94 ST (`184750775`) and Kroos 94 CM (`100845817`).
- Combined discovery sample now 30 records / 30 unique futid; 26 detail-page captures and four archive-row-only; 21 Gold, 9 Silver, no Bronze. All records pass structural stat and pinned-roster link checks. Production catalogue remains 22 and unchanged.
### 2026-12-15 — Stage 2: TOTS page 3 detail extraction
- Opened FifaRosters TOTS page 3 (`tots.php?pageNum=3&v=17`, rows 51–75). Captured Iago Aspas 92 ST (`151187573`) and David Luiz 92 CB (`117620456`) from linked details; four other attempted links were inaccessible.
- Combined discovery sample now 32 records / 32 unique futid, 28 detail-page captures and 4 archive-row-only, 23 Gold + 9 Silver, no Bronze. All pass six-stat range and pinned-roster link checks.
- TOTS pages 1–3 are now directly addressable by the observed `pageNum` pagination pattern. Only selected details are extracted; full archive remains incomplete. Production catalogue remains 22.
### 2026-12-15 — Stage 2: TOTS pages 4–5 extraction
- Added four new TOTS detail records from page 4 (Acuña, Al Soma, Salah, Ziyech) and five from page 5 (Quaresma, Eto'o, Mbappé, Talisca, Werner). All exact item IDs and six face stats are in page4/page5 discovery files.
- TOTS listing pages 4–9 (rows 76–225) were inspected; visible ratings are Gold-range only. Do not infer the entire 401-row archive distribution from this slice.
- Combined discovery sample now 41 records / 41 unique futid, 37 detail captures + 4 archive-row-only, 32 Gold + 9 Silver, no Bronze. All pass structural stat and roster-link checks. Production catalogue remains 22.
### 2026-12-15 — Stage 2 handoff correction
- Corrected TOTS pagination metadata: 401 rows at 25/page imply 17 pages if stable; pages 1–9 have been directly inspected, but exact last page remains to be confirmed. Removed stale six-page note.
- Combined discovery sample remains 41 unique item IDs (32 detail captures? Current exact split: 37 detail-page captures + 4 archive-row-only). Structural checks passed; Node audit and CI tests were not run because local repository clone could not resolve github.com.

### 2026-12-15 — Stage 2 continuation: TOTS page 6 and inventory reconciliation
- Continued TOTS extraction on `stage2/fut-card-catalogue`. Inspected page 5 (rows 101–125), page 6 (126–150), and page 8 (176–200); page 7 was inaccessible in this pass. Captured three page-6 detail items: Hirving Lozano 88 LW (`84108072`), Youri Tielemans 88 CM (`84102473`), and Bruno Soriano 89 CM (`67292984`). New file: `data/fifa17/fifarosters-tots-page6-discovery.json`.
- All three player IDs resolve to pinned roster 170002. FifaRosters profile ages are each one year higher than pinned roster ages; use pinned roster ages for clue generation. Exact card positions remain distinct from base roster positions.
- Rechecked all 11 discovery JSON files against the pinned roster. Current inventory is 44 unique source `futid` values: 35 full detail captures with six face stats, 4 archive-row-only records with six stats, and 5 title/item-ID-only captures without full stats. 39 have six valid integer 0–99 face stats; 37 player IDs resolve; 37 have both valid stats and a resolved roster link. Seven remain without resolved player IDs. This corrects earlier shorthand that treated all 44 as fully validated.
- Sample campaign counts: TOTY 3, TOTS 22, Record Breaker 1, CMOTM 1, TOTW 11, Regular 1, iMOTM 5. Tier counts: 35 Gold, 9 Silver, no Bronze. The Regular item is not a special-card candidate. Counts are sample-only.
- Stage 2 production catalogue remains 22 records (7 cross-checked, 15 source-transcribed); no discovery promotion. No Node audit/CI run.
- Stage 2 branch documentation updated: `docs/STAGE2_COVERAGE_REPORT.md`, `docs/STAGE2_FUT_CARD_RESEARCH.md`, `docs/STAGE2_MASTERPLAN.md`, and `data/fifa17/fut-archive-sources.json`.
- Next exact action: resolve/quarantine seven unlinked source rows, continue TOTS pages 7 and 9–17, and independently cross-check detail records before any promotion.


### 2026-12-15 — Stage 2: TOTS lower-tier discovery and 48-item recheck
- Continued TOTS archive review through pages 9–16; pages 1–6 and 8–16 have now been directly inspected. Page 7 and page 17 remain inaccessible. The archive reports 401 rows and 25 per page; 17 pages are implied, but the final row is not verified.
- Page 12 showed 74-rated items; pages 15–16 showed 64-rated items. Added three 74-rated page-12 archive-row-only candidates (Benlamri, Theo Hernández, Ascacíbar) and one page-16 full detail capture for Konrad Laimer 64 CM (`50557023`). FifaRosters calls Laimer's item TOTS Bronze, but Pack Game classifies 64 as Silver. The distinct 63 CM Laimer version must remain separate.
- Added discovery files `fifarosters-tots-page12-silver-discovery.json` and `fifarosters-tots-page16-laimer-discovery.json`; resolved seven Ronaldo sample rows to player ID 20801 using their exact source detail URLs.
- Rechecked all 13 discovery files against pinned roster 170002: 48 unique source item IDs; 36 full detail captures, 7 archive-row-only, 5 title/item-ID-only; 43 with six valid integer 0–99 face stats; all 48 player IDs resolve; 43 have both valid stats and resolved roster links; no duplicate IDs.
- Sample counts: 35 Gold, 13 Silver, no Pack Game Bronze; campaigns TOTY 3, TOTS 26, Record Breaker 1, CMOTM 1, TOTW 11, Regular 1, iMOTM 5. Not archive totals.
- Production catalogue remains 22 (7 cross-checked, 15 source-transcribed), unchanged. No Node audit or repository tests run. Stage 2 remains open.


### 2026-12-15 — Stage 2: TOTS final page and 49-item inventory
- Successfully opened the final TOTS page using reordered query parameters (`?v=17&pageNum=17`). It explicitly reports 401 of 401 and contains one final item, confirming 17 pages at 25 rows/page; page 7 remains inaccessible.
- Captured Pablo Guiñazú 64 CDM (`futid=50493116`, player ID 161468) in `fifarosters-tots-page17-guinazu-discovery.json`. Source label is TOTS Bronze; Pack Game's rating tier is Silver at 64.
- Revalidated 14 discovery files against pinned roster 170002: 49 unique source IDs, 37 full detail captures, 7 archive-row-only, 5 title/item-ID-only; 44 with six valid 0–99 face stats; all 49 player IDs resolve; 44 have both stats and roster links; no duplicate IDs.
- Sample campaigns: TOTY 3, TOTS 27, Record Breaker 1, CMOTM 1, TOTW 11, Regular 1, iMOTM 5. Rating sample: 35 Gold, 14 Silver, no Pack Game Bronze. Do not confuse source card-color labels with Pack Game rating tiers.
- Production catalogue remains 22 records (7 cross-checked, 15 source-transcribed); no discovery promotions. Node audit and repository tests were not run. Stage 2 remains open.


### 2026-12-15 — Owner-confirmed tier correction and Stage 2 continuation
- Nik clarified that **64 is Bronze**. Canonical bands: Bronze 45–64, Silver 65–74, Gold 75+.
- Recounted pinned roster 170002: Bronze 7,040; Silver 8,470; Gold 2,087 (17,597 total). The roster data itself was not changed.
- Updated Stage 2 branch normalizer (`js/fifa17PlayerDatabase.js`), audit tier counts (`scripts/audit-fifa17-data.mjs`), boundary tests, Stage 1 audit documents, and all 49 discovery records with derived `packGameTier` values.
- Recalculated current discovery sample: 6 Bronze, 8 Silver, 35 Gold. The source's original card label/color is retained separately from Pack Game's rating tier.
- Stage 2 remains open. Node test/audit execution is still pending.


### 2026-12-15 — Stage 2 campaign expansion: FUT Birthday and Legends
- Captured five FUT Birthday outfield details from the 23-row archive: Eto'o, David Villa, Fernando Torres, David Luiz, and Nani. All five link to pinned roster 170002 with six face stats; source profile ages are one year higher than roster ages.
- Captured one Marco van Basten 91 ST Icon/Legend detail from the 76-row Legends archive. Source ID 192181 is absent from pinned roster 170002, so the record is quarantined pending identity mapping.
- Current 16-file discovery inventory: 55 unique source item IDs; 43 full detail captures, 7 archive-row-only, 5 title/ID-only; 50 six-stat records, 54 roster-linked, 49 with both stats and roster link, no duplicate IDs.
- Pack Game tier sample: 6 Bronze, 8 Silver, 41 Gold under Bronze 45–64 / Silver 65–74 / Gold 75+.
- Production catalogue remains 22. No discovery-only promotion. Stage 2 remains in progress.


### 2026-12-15 — Stage 2 FUT Birthday expansion and discovery audit tooling
- Expanded FUT Birthday item detail captures to 10 of the 23 archive rows, adding Daniel Sturridge, Ashley Cole, Antonio Candreva, Luis Muriel and Emmanuel Emenike. All five link to pinned roster 170002 and have six face stats.
- Latest discovery inventory: 60 unique source `futid` values across 16 JSON files; 48 full detail captures, 7 archive-row-only, 5 title/ID-only; 55 six-stat records, 59 roster-linked, 54 with both stats and roster link; no duplicate IDs. Van Basten Legend is the one unlinked item.
- Correct rating sample: 6 Bronze, 8 Silver, 46 Gold under Bronze 45–64 / Silver 65–74 / Gold 75+.
- Added `scripts/audit-fifarosters-discovery.mjs` for repeatable inventory validation. Node execution is still pending.
- Production catalogue remains 22. Stage 2 is not accepted or complete.


### 2026-12-15 — Stage 2 TOTT detail capture
- Captured five TOTT page-1 outfield records (Ibrahimović 95 ST, Neymar 94 LW, Messi 94 RW, Lewandowski 92 ST, Dybala 91 ST). All link to pinned roster 170002 and have six face stats; source profile ages are one year higher than pinned roster ages.
- TOTT archive reports 45 rows across two pages; 40 remain unextracted. Goalkeeper attribute sets are outside the current outfield schema.
- Current inventory: 65 unique source item IDs across 17 discovery files; 53 full detail captures, 7 archive-row-only, 5 title/ID-only; 60 six-stat records, 64 roster-linked, 59 with both; no duplicates.
- Rating tiers: 6 Bronze, 8 Silver, 51 Gold under Bronze 45–64 / Silver 65–74 / Gold 75+.
- Production catalogue remains 22; Stage 2 remains open.


### 2026-12-15 — Discovery validator scope correction
- Fixed `scripts/audit-fifarosters-discovery.mjs` to include all discovery JSON naming patterns, including the original discovery sample and TOTS/TOTY batch2 file.
- Current in-memory validation: 17 discovery files, 65 unique source IDs, 53 full detail captures, 7 archive-row-only, 5 title/ID-only, 60 complete six-stat records, 64 roster-linked, 59 with both, no duplicate IDs/tier mismatches. Node execution still pending.


### 2026-12-15 — Stage 2 TOTT page 2 expansion
- Added five more TOTT page-2 detail captures: Aboubakar, Giuliano, Džeko, Mahrez, and Varane. All five link to pinned roster 170002 and have six face stats; source profile ages are one year higher than pinned roster ages.
- TOTT sample now covers 10 of 45 reported rows; 35 remain uncaptured. Page 2's displayed range “26–50 of 45 players” is internally inconsistent and is preserved in the source notes.
- Current discovery inventory: 70 unique source item IDs across 18 files; 58 full detail, 7 archive-row-only, 5 title/ID-only; 65 six-stat records; 69 roster-linked; 64 with both; no duplicates or tier mismatches. Van Basten Legend is the only unlinked item.
- Pack Game tier sample: 6 Bronze, 8 Silver, 56 Gold under Bronze 45–64 / Silver 65–74 / Gold 75+.
- Production catalogue remains 22; Stage 2 remains open.


### 2026-12-15 — draw-pool eligibility rule locked
- Nik confirmed that the Pack Game player draw will use **all FIFA 17 FUT items rated 75+**, including both normal/base and special items.
- Eligibility is evaluated per exact FUT item/version using that item's own overall rating. Every distinct qualifying item is a separate draw entry, even when several items belong to the same footballer.
- Items rated 45–74 remain part of the wider catalogue and rating-tier system but are not eligible for the draw. Gold begins at 75.
- The catalogue/importer and future random draw engine must filter by fifaVersion = 17 and item overall >= 75, without filtering out normal cards or collapsing multiple versions by playerId.
- This is a locked product rule, not a claim that the complete item catalogue or draw engine is already implemented.


### 2026-12-15 — FIFA 17 card-template artwork baseline
- Nik's direction: stay close to FIFA 17 FUT's established visual language without copying EA artwork, logos, exact textures, or proprietary assets. Preserve the familiar shield silhouette, metallic frame, gradients, and campaign-appropriate color families. Each campaign must remain visually distinctive without drifting into a new unrelated art direction.
- Transferred the complete existing player-free SVG template set from `stage2/fut-card-catalogue` to `main` under `visual-assets/fifa17-card-templates/`: 25 templates (2 regular Gold + 23 working special-card categories) and `manifest.json`.
- Separate files are preserved for Common Gold, Rare Gold, TOTW, TOTY, TOTS, Hero, POTM, POTY, MOTM, International MOTM, FUTTIES Nominee, FUTTIES Winner, Record Breaker, Pro Player, OTW, Halloween/Ultimate Scream, Movember, St Patrick's/Green Team, FUT Birthday, TOGS, TOTT, Legend, Journey/Storymode, FUT Champions Reward, and SBC Reward.
- The assets are original Pack Game-authored, 600×840 player-free SVGs. They are not EA originals and do not establish any EA endorsement. The manifest records their provenance and rights status.
- This is an asset-transfer baseline, not final visual acceptance. Next artwork pass: inspect every template at actual card size side-by-side; refine any that look unlike FIFA 17 or too decorative; specifically preserve the distinct TOTY/TOTS pattern languages and the separate campaign variants listed above. Nik has not approved the full set yet.
- No original EA binary artwork was downloaded or redistributed. No tests or browser rendering checks are claimed in this checkpoint.


### 2026-12-15 — FIFA 17 card artwork refinement, revision 2
- Nik clarified that the first six normal-card designs shown earlier (Bronze Common/Rare, Silver Common/Rare, Gold Common/Rare) are the visual quality benchmark. Production still needs only Common Gold and Rare Gold normal templates under the 75+ draw rule; Bronze/Silver remain reference examples, not required draw templates.
- Researched contemporary FIFA 17 base-card, TOTW and MOTM visuals. The refinement direction is now more specific: warm pale-gold Common Gold; brighter foil/engraved Rare Gold; classic shield silhouette; layered metallic perimeter; upper portrait-safe field; narrow name band; compact lower stats-safe area; restrained period-appropriate textures.
- Rebuilt all 25 player-free SVG templates in `visual-assets/fifa17-card-templates/` on `main` with a shared FIFA 17-era card construction and distinct family palette/pattern systems. Special cards remain separate by campaign. TOTY uses sharp midnight-blue crystal geometry; TOTS uses brighter blue/teal flowing ribbons. Domestic MOTM/international MOTM, FUTTIES nominee/winner, TOGS/TOTT, Hero/POTM/POTY remain separate files.
- Updated `manifest.json` with revision 2 design notes, project ownership/licensing status, and explicit pending visual-review status for every asset. Added/rewrote `docs/FIFA17_CARD_TEMPLATE_DESIGN_REVIEW.md` with the six-card benchmark, historical visual references, family targets and quality-control gates.
- Structural scope: 25 SVG files revised (2 base Gold + 23 current special-category templates). No player data, portrait, rating, name, position, nation, club, crest or stats are baked in. No EA card art, logos or exact proprietary textures were copied.
- Validation limitation: GitHub source files and manifest were updated, but browser rendering/card-size inspection has not yet been run. Do not call this final or approved. Next action is to render the full contact sheet, inspect proportions/texture density and correct any SVG rendering defects before Nik reviews it.
- Design review doc: https://github.com/nikahanghojjati-oss/Pack-Game/blob/main/docs/FIFA17_CARD_TEMPLATE_DESIGN_REVIEW.md


### 2026-12-15 — Stage 2: candidate archive acquired and reconciliation tooling added
- Preserved `kafagy/fifa-FUT-Data`'s historical `FIFA17.csv` in `data/fifa17/source-archives/kafagy-fifa-FUT-Data-FIFA17.csv` and its MIT licence. Upstream blob SHA: `711272d86ab5d5e69de1f0185722e2a2a7642c90`.
- Parsed the upstream CSV directly: 18,326 rows; 4,001 rows rated 75+; 14,325 below 75; 18,325 distinct composite rows across player name, club, position, overall and six stats, with one repeated composite row preserved.
- Compared the CSV against the 22-record Stage 2 starter catalogue. 21 of 22 records matched on exact player name, overall, position and all six face stats. Manuel Neuer 97 GK was the unmatched record. This is corroboration only; the CSV has no FUT item IDs, exact campaign labels or pinned roster IDs and is not promoted to production.
- Confirmed a separate SoFIFA-style FIFA17 CSV contains 17,560 roster rows, not an exact item-version archive; it is not used as the draw source.
- Added `docs/STAGE2_SOURCE_RECONCILIATION.md` with source sizes, limitations, match results, and next extraction gates.
- Added `scripts/import-fifa17-fut-candidates.mjs` to import the historical CSV while preserving source row numbers and explicitly leaving `sourceItemId` and `playerId` unresolved. Added tests for parsing, duplicate preservation and Pack Game tier boundaries.
- Added `scripts/build-fifa17-draw-pool.mjs`. It includes all exact FIFA 17 items rated 75+, including normal and special items; keeps same-player versions separate; requires a real source item ID; and fails on duplicate source item IDs. It is intentionally not run against the incomplete starter tranche.
- Added a FifaRosters source-probe script and GitHub Actions workflow to capture list pages 1, 2, 17, the estimated final page and one known detail page. The workflow has not yet returned a run, so no probe output or test execution is claimed.
- The current runtime cannot reach FifaRosters directly and the connected browser context is unavailable. No full 18,805-row extraction has been completed. No production catalogue records or draw-pool entries were fabricated.
- **Locked draw rule reaffirmed:** every distinct released FIFA 17 FUT item with its own overall rating >=75 is eligible, normal/base and special alike. No player-ID deduplication. 64 remains Bronze; 65–74 Silver; 75+ Gold.
- Latest main commits for this work include source archive `863f6a71d702e88484d4f233a12c8886eabf19bc`, draw-pool builder `7183534f5f8a530003d904a57d27cc4165543e0b`, and reconciliation report `7edbd12556be5a7dbbc4695cfe8287f35bd7a122`.
- **Superseded 2026-12-15:** the 753-page FifaRosters route and raw HTML capture were verified. Continue from the duplicate-aware raw-page parser, item-specific lookup enrichment, and reconciliation workflow logged below. Do not publish the 4,001 Kagafy candidate count as the final 75+ draw count.


### 2026-12-15 — Stage 2: 75+ candidate tranche and taxonomy correction
- Generated `data/fifa17/candidates/fifa17-fut-75plus-candidates.csv` with all 4,001 rows rated 75+ from the preserved Kagafy CSV. Each row retains the upstream source row number and is explicitly marked `candidate-no-source-item-id`; this is a reconciliation worklist, not the draw pool.
- Updated the source archive README and reconciliation report to link the 4,001-row candidate tranche.
- Corrected the Stage 2 research-branch taxonomy and handoff: Pro Player is no longer blanket-excluded; any released FIFA 17 item in that family qualifies when its exact item rating is 75+. Concepts/unreleased placeholders remain excluded.
- No final draw-pool count is published. The 4,001 candidate rows still need exact item-ID mapping, campaign/version identification, duplicate reconciliation and source coverage checks.


### 2026-12-15 — Stage 2: stricter draw-pool validation
- Tightened `scripts/build-fifa17-draw-pool.mjs`: every released catalogue item (not just 75+ items) must have a unique exact source item ID and source provenance before a pool can be built. Duplicate source IDs fail loudly; the same player ID across distinct item IDs remains valid.
- Added tests for missing provenance and retained same-player multi-version inclusion. Updated the GitHub Actions source-probe workflow to run both test files and import the preserved 18,326-row candidate CSV before probing the archive.
- These tests/import commands are committed but have not been observed running in GitHub Actions yet. No execution success is claimed.


### 2026-12-15 — Stage 2: FifaRosters source route verified; full extraction running
- The GitHub Actions source-probe run completed successfully and uploaded the raw HTML probe artifact. It fetched FifaRosters FIFA 17 list pages 1, 2, 17 and 753, plus Cristiano Ronaldo's exact item detail page; all returned HTTP 200.
- Direct HTML inspection confirmed 25 item cards on pages 1, 2 and 17, and 5 cards on page 753. The live list reports 18,805 rows and 753 pages. Each card wrapper exposes a unique `futid`, player ID, exact OVR/position, source color, card label in portrait alt text, club/nation/league IDs, and either six outfield stats or six goalkeeper stats.
- Verified the page-list parser against captured HTML: it extracted all 25 page-1 cards and all 5 page-753 cards, including the final goalkeeper stat group. The item detail page exposes the same item OVR, position and face stats, and provides readable club/league/nation names.
- Integrated the accepted pinned Stage 1 roster snapshot on `main`: 17,597 players with 17,597 unique IDs. Sample FifaRosters player IDs 20801, 158023, 167664, 190871 and 208418 resolve to the expected roster entries. FifaRosters club/nation/league IDs use a different namespace, so they must be resolved separately rather than treated as Stage 1 IDs.
- Added `scripts/extract-fifa17-fifarosters-archive.mjs` to crawl all 753 pages sequentially, save compressed raw HTML, page hashes and item-level JSONL, count every 75+ item, preserve all distinct `futid` entries, and fail on missing/duplicate IDs, row-count mismatches or a failed detail-page cross-check.
- Added `scripts/enrich-fifa17-fifarosters-lookups.mjs` to resolve item-specific club, league and nation names from representative item detail pages. This prevents substituting a player's roster club for the club on a different FUT item.
- Added `scripts/reconcile-fifa17-fut-sources.mjs` to map exact FifaRosters player IDs to the pinned roster and compare name/OVR/position/six-stat candidates from the Kagafy dataset. Unmatched, ambiguous and unlinked records remain visible; no IDs are invented.
- Tightened draw-pool generation: every 75+ entry must have its own unique item ID, provenance, a pinned-roster link, a classified card family, complete outfield/GK stats, and item-specific club/league/nation clue names. Normal/base and special items remain included; no player-ID deduplication.
- The first full extraction run is still in progress. No full 18,805-row catalogue or final draw-pool count is claimed yet. The complete crawl, lookup enrichment, reconciliation, and draw-pool build must pass before Stage 2 can be accepted.


### 2026-12-15 — Stage 2: full raw-page parse and exact duplicate reconciliation
- Reused the complete 753-page compressed raw HTML capture from the first GitHub Actions crawl; no second list-page crawl was needed for this parse.
- Parsed all **18,805** source listing rows and verified all 753 page hashes against the captured page manifest.
- Found **25 repeated FifaRosters `futid` listings**. Compared the full item identity fields for every repeat: all 25 are exact duplicates of an earlier listing, with no conflicting item data. These are duplicate source rows, not separate FUT items.
- Therefore the canonical source archive contains **18,780 distinct FUT item IDs** after exact-`futid` deduplication. The parser preserves all 25 duplicate listing locations in a separate audit file and keeps one canonical record per item ID.
- The current unique-item 75+ count is **4,044**: **2,512 normal/base** and **1,532 special**. The raw 18,805 listing-row count and the unique 18,780 item count must never be conflated.
- For comparison, the independent Kagafy candidate CSV contains 4,001 75+ rows. The 43-row difference is an investigation target for the item-level reconciliation; it is not a reason to discard FifaRosters items.
- The duplicate-aware raw-page parser completed successfully in GitHub Actions. The next workflow step is resolving item-specific club/league/nation names from representative detail pages, followed by pinned-roster linkage, independent candidate reconciliation and strict draw-pool validation.
- No final draw pool is claimed until all eligible 75+ items pass exact source-ID, roster-link, taxonomy, complete-stat and item-specific clue-name checks.

### 2026-12-15 — Stage 2: verified archive pagination and full-list extraction started
- Added a repeatable GitHub Actions source probe and successfully fetched FIFA 17 FifaRosters list pages 1, 2, 17 and 753 plus a Ronaldo TOTS detail page (all HTTP 200).
- Confirmed the source reports 18,805 mixed FUT items, 25 rows/page, and page 753 contains exactly five final rows. Pagination uses `pageNum`. List-page HTML contains exact `futid`, player ID, item OVR, position, source card-color code, club ID, and all six face stats (separate goalkeeper-stat labels).
- Probe workflow run: https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49629273821. Probe report committed at `docs/FIFAROSTERS_SOURCE_PROBE_2026-12-15.md`.
- Added `scripts/extract-fifarosters-fifa17-list.mjs` and started full 753-page crawl via GitHub Actions run https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49637420890. At this checkpoint the run is still in progress; no full catalogue counts or completion claim yet.
- Added `scripts/extract-fifarosters-fifa17-details.mjs` to fetch all distinct item detail pages after list extraction, enrich campaign title and nation/league/club metadata, and reconcile by exact FifaRosters `futid`. The detail crawl has not yet been run.
- Hard draw policy remains locked: every FIFA 17 FUT item with its own OVR >=75 qualifies, including normal/base and special/reward items; every exact item version remains a separate draw entry; never deduplicate by player ID. Below-75 items remain in the complete catalogue but outside the draw.
- **Next:** finish and audit the 753-page list crawl; inspect row/ID/stat completeness; run full detail enrichment; reconcile list/detail and pinned roster identity; then generate and audit the 75+ pool. Do not use discovery samples or an incomplete crawl as production draw data.

### 2026-12-15 — Stage 2: full FIFA 17 list crawl completed
- Full 753-page FifaRosters list crawl completed successfully in GitHub Actions run https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49637420890.
- Exact results: 18,805 source rows parsed; 753/753 pages succeeded; 0 page failures; 18,780 distinct FifaRosters `futid` values; 25 source-list IDs appeared twice. All distinct rows have OVR, player ID, player name, and a complete six-stat set (16,785 outfield / 1,995 goalkeeper).
- Initial list-level filter finds **4,044 unique items rated 75+**. This includes common Gold, rare Gold, and special item source colors. This is a candidate count, not the final production draw count until detail and identity reconciliation is complete.
- Full source-color counts, candidate breakdown and limitations are documented in `docs/FIFA17_FULL_LIST_EXTRACTION_AUDIT.md`.
- Downloadable audit artifact from the completed first crawl: `fifa17-fut-full-list-extraction`, run 49637420890 (retention through 2027-01-14).
- Updated the GitHub Actions workflow to commit the list-level catalogue and then fetch/reconcile every distinct item detail page. The second end-to-end run is active: https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49638342521.
- Do not mark Stage 2 complete yet: campaign labels, nation/league/club detail, 25 duplicate-list entries, cross-source identity checks, and the final 75+ draw audit remain open.

### 2026-12-15 — Stage 2: full list data committed on main
- Committed the extracted unique-item catalogue and list audit directly to Pack Game `main`: commit `de2577449c45e92176f63295064c01d801313bd5`.
- Production data files:
  - `data/fifa17/fifa17-fut-items-list-extracted.json` — 18,780 distinct source item IDs, preserving each exact version.
  - `data/fifa17/fifa17-fut-items-list-audit.json` — 18,805 source rows, 753 successful pages, 25 repeated item IDs, full stat-coverage and 75+ source-color counts.
- 75+ list-level candidate analysis: 4,044 distinct item versions across 2,230 distinct player IDs; 945 players have multiple qualifying versions. This supports the no-deduplication-by-playerId rule.
- The detail-enrichment run is now active: https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49639728106. It downloads the already verified list artifact, then requests all 18,780 unique item detail pages to reconcile campaign labels and item metadata.
- Added a gated draw-pool builder script and workflow. It will refuse to create the final 75+ pool if any detail page failed or any campaign label is unresolved.


### 2026-12-15 — Stage 2: all 18,780 FUT detail pages reconciled
- Completed GitHub Actions run: https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49639728106. All 18,780 distinct item-detail pages were attempted and succeeded; **0 failures** and **0 missing campaign labels**.
- The detail audit confirms **4,044 exact item versions at OVR 75+**. These are item-level ratings, not base-player ratings. The draw policy remains: include every FIFA 17 item with its own OVR >=75, including normal/base and all special/reward versions; preserve each exact `sourceItemId`; never deduplicate by `playerId`.
- The reconciled detail catalogue, audit, and empty failure list were committed to `main` in commit `66d05b1` (rebased from detail extraction commit `5207b6f`).
- Detail audit: `data/fifa17/fifa17-fut-detail-audit.json`. It records 18,780/18,780 successes, 0 missing campaign labels, and the campaign-level 75+ breakdown. Failure file: `data/fifa17/fifa17-fut-detail-failures.json` (empty array).
- Campaign taxonomy observed in the actual detail titles includes distinct Team of the Year and Team of the Season families, plus Team of the Week, Man of the Match, Int'l Man of the Match, Confederation MOTM, Heroes, Legends, FUT Birthday, Ultimate Scream, FUTTIES / FUTTIES Winner, Green Team, Movember, SBC rewards, Team of the Tournaments, Record Breaker and award-winner items. Keep source labels intact until taxonomy mapping is audited; do not merge distinct families by visual similarity.
- The independent-source reconciliation script was updated in commit `ed72c43`. It compares player IDs with the pinned roster, exact item IDs with the historical EA index when available, and item-level surname+OVR+position coverage with the Kagafy FIFA17 CSV. These secondary sources are diagnostic: a missing secondary-source row is not permission to drop a FifaRosters item.
- **Still open:** execute and review the cross-source audit; investigate every material exact-ID / player-ID / CSV mismatch; then generate the audited 75+ draw-pool file. The 4,044 figure is now detail-confirmed but is not yet the final production pool. Stage 2 remains in progress.


### 2026-12-15 — Stage 2: draw-pool safeguards and audit workflow
- Updated `scripts/build-fifa17-75plus-draw-pool.mjs` in commit `feed2d1`: removed stale hard-coded discrepancy counts and made the audit derive all open review counts from the cross-source report. The builder now treats EA/Kagafy/pinned-roster gaps as review evidence, not a reason to silently exclude otherwise eligible FifaRosters FUT items.
- The candidate builder still requires a completed cross-source audit, complete item-detail status, non-empty campaign labels, unique exact item IDs, and the locked item-level filter `fifaVersion === 17 && overall >= 75`. It preserves normal/base and special/reward cards and every separate version for the same player.
- Updated `.github/workflows/build-fifa17-draw-pool.yml` in commit `d9e568d` to persist the cross-source audit before attempting the candidate build, then commit candidate/audit or blocker evidence. The candidate output remains explicitly provisional and not production-approved until discrepancy review is complete.
- The cross-source script was corrected in commit `ed72c43`; the cross-source workflow and candidate-build workflow are prepared. Their new runs have not yet been confirmed, so no EA/Kagafy reconciliation outcome or final candidate-pool file is claimed at this checkpoint.


### 2026-12-15 — Stage 2: reconciliation workflow repair and rerun
- Verified the exhaustive detail archive remains complete: 18,780/18,780 unique FUT item-detail pages succeeded, with zero failed pages and zero missing campaign labels. The detail catalogue contains 4,044 item versions with OVR 75+ across 2,230 players; preserve all distinct item IDs and do not deduplicate by player.
- Verified the 75+ rule is item-level: include every FIFA 17 FUT item whose own OVR is at least 75, including base/normal items and every special/reward version. Keep the exact campaign labels; Team of the Year and Team of the Season remain distinct.
- The first draw-pool workflow attempt failed before reconciliation because a literal escaped newline caused the `items` loader declaration to be commented out. The candidate-build workflow also lacked Git identity setup in its `always()` commit step.
- Fixed the item-loader line in `scripts/reconcile-fifa17-fut-cross-sources.mjs` (commit `b987e98`) and configured the failure-path commit identity in `.github/workflows/build-fifa17-draw-pool.yml` (commit `c1580a9`).
- New independent reconciliation run `49660547028` and candidate-pool run `49660553637` were queued/in progress at this checkpoint. Their results are not yet verified; do not claim the 75+ candidate file is complete or production-approved until both runs and their outputs are inspected.
- Next: verify the reruns, inspect all EA exact-ID / Kagafy coverage / pinned-roster discrepancies, retain every eligible FifaRosters item despite secondary-source gaps, generate the candidate pool, run automated inclusion/uniqueness checks, and update this log with measured results.


### 2026-12-15 — Stage 2: independent-source audit and 75+ candidate generated
- Fixed the reconciliation script loader and serialized the candidate build after the independent-source report was committed. The build workflow now verifies that both EA and Kagafy evidence are available before it runs, and commits the candidate JSON and audit as tracked repository files.
- Independent-source reconciliation completed successfully in Actions run `49660547028`:
  - FifaRosters catalogue: 18,780 item versions across 14,640 players; 18,780 unique `sourceItemId` values.
  - Pinned standard roster: 17,597 IDs. 155 FUT player IDs are absent from that roster; 69 of those player IDs have one or more eligible 75+ items. The missing 75+ set is primarily the 66 Icon/Legend cards plus a few non-Icon additions. The pinned roster is not a complete FUT item authority, so these entries remain included.
  - Historical EA index: available, 20,345 indexed entries; 17,999 exact item-ID matches and 781 FifaRosters item IDs absent from the EA index (95.84% overall ID match). For the eligible 75+ subset, 517 IDs are absent (87.22% exact-ID coverage). Most eligible misses are TOTS (223) and TOTW (209), with the remainder across other campaigns. EA's `r` field differs from the item OVR on 13 records; these are version-sensitive evidence requiring interpretation, not automatic rejection.
  - Kagafy FIFA17 CSV: available, 18,326 rows and 4,001 rows rated 75+. A multiset comparison by normalized surname + item OVR + position matched 3,596 of 4,044 FifaRosters 75+ items (88.92%); 448 FifaRosters entries and 405 Kagafy rows remain unmatched. The CSV has no exact FUT item IDs or card-family field, so these are coverage diagnostics, not exact identity proof. The report includes bounded samples and candidate EA name/rating matches for investigation.
- Generated and committed `data/fifa17/fifa17-75plus-draw-pool-candidate.json` and its audit in commit `1797957` after successful Actions run `49660767117`.
- Candidate validation: **4,044 unique item IDs**, each FIFA 17 item with OVR 75–99; **2,230 distinct players**; **945 players have multiple eligible versions**; **2,512 normal/base items + 1,532 special/reward items**. All eligible 75+ items are included, all below-75 items are excluded, duplicate player versions are preserved, and every record has a resolved campaign label. Campaign families remain distinct, including Team of the Year (11) and Team of the Season Gold (278).
- **Important status:** this is a validated *provisional candidate*, not the production-approved final pool. The audit deliberately keeps all FifaRosters-eligible items despite secondary-source gaps. Manual review remains open for the 517 eligible EA-index ID misses, 448 Kagafy comparison misses, 405 Kagafy-only rows, 69 eligible player IDs absent from the pinned roster, and 13 EA rating-field differences. Do not drop items solely because a secondary source omits them. Stage 2 is not yet accepted.
- Next: investigate discrepancy groups campaign-by-campaign and record dispositions (confirmed source-coverage limitation, alternate identifier, duplicate/version explanation, or genuine data error); verify the 13 rating differences against item-specific detail pages; then regenerate the candidate, run the complete audit/tests, and only then mark the 75+ draw pool production-approved. Artwork research/provenance and campaign-specific card-frame design remain separate Stage 2 work.


### 2026-12-15 — Stage 2: expand discrepancy evidence for complete review
- Extended `scripts/reconcile-fifa17-fut-cross-sources.mjs` (commit `987595d`) to persist the **full** 448 FifaRosters/Kagafy unmatched item records, all 405 unmatched Kagafy rows, and the full 405-row EA name/rating candidate analysis. Previously only the first 150 of each list were retained in the report, which was insufficient for a complete manual review.
- A fresh independent reconciliation workflow run (`49660909037`) was queued/in progress at this checkpoint. After it completes, verify the full arrays are present in the committed report, inspect every mismatch group, and rebuild the provisional candidate/audit from that refreshed report. Do not mark Stage 2 accepted until the discrepancy dispositions and artwork provenance are complete.


### 2026-12-15 — Stage 2 continuation: full discrepancy inventory
- Confirmed reconciliation workflow run [49660909037](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49660909037) completed successfully on commit `987595d8e3eedd07e2c359b5ae02394716df0cee`; full Kagafy mismatch arrays are now present in the reconciliation output.
- Added `data/fifa17/fifa17-cross-source-discrepancy-review.json` as a transparent review inventory: all 448 FifaRosters items unmatched by the Kagafy surname+OVR+position multiset, all 405 unmatched Kagafy rows, and all 13 EA `r`-field rating differences. Each row carries a conservative disposition and rationale; no unmatched FifaRosters item is automatically excluded.
- Of the 448 FifaRosters/Kagafy unmatched items, 401 have an exact item ID present in the EA index and 47 do not; 72 belong to players absent from the pinned standard roster. This demonstrates why the two secondary sources must not be treated as a complete FUT-version authority.
- For the 405 unmatched Kagafy rows, EA name/rating lookup yields 336 single-candidate rows, 44 multiple-candidate rows, and 25 no-candidate rows. These are player-resource leads only, not proof of a matching FUT item version.
- Preserved the per-item FifaRosters OVR as the 75+ gate. The 13 EA `r`-field differences remain flagged for exact detail-page review rather than silently changing draw eligibility.
- Production approval remains blocked pending exact item-level spot checks, complete discrepancy dispositions, campaign taxonomy/artwork evidence, and automated acceptance tests. The candidate pool is still provisional.
- Tier boundary confirmed in this masterplan: Bronze 45–64, Silver 65–74, Gold 75+ (Nik's correction: 64 is Bronze).
- **Next action:** inspect the full 13 rating-difference item detail records and systematically sample/verify unmatched campaign families, then complete the FIFA 17 card-family visual reference matrix and art implementation review.


### 2026-12-15 — Stage 2 continuation: rating-difference item evidence
- Enriched all 13 EA `r`-field discrepancy rows in `data/fifa17/fifa17-cross-source-discrepancy-review.json` by joining them to the exact item records in the 4,044-entry candidate pool.
- All 13 discrepancy IDs resolve to a candidate record with the item-level OVR, campaign family, position, player ID, face stats, and exact FifaRosters detail URL. The candidate records preserve the item-specific OVR; EA `r` remains a separate secondary field and is not substituted for the item's OVR.
- This is a traceable source-record join, not a claim that all 13 live pages were independently re-fetched in this session. The remaining gate is to spot-check those linked pages and preserve any live-source changes as explicit exceptions.
- **Next action:** review the campaign-family inventory and artwork references, ensuring TOTY and TOTS use visibly distinct authentic FIFA 17 structures and that all other 75+ special campaigns have their own historically grounded treatment.


### 2026-12-15 — Stage 2 continuation: campaign artwork distinction
- Added `docs/FIFA17_ARTWORK_REFINEMENT_REVIEW.md` with historical FIFA 17 reference links, a 24-template inventory, rights caveats, and visual acceptance checks.
- Confirmed from historical campaign imagery that TOTY and TOTS both use blue/gold but have distinct visual identities. The Pack Game templates must differ in geometry and internal composition, not only hue.
- Refined `visual-assets/fifa17-card-templates/tots.svg` to version 3: luminous cyan/teal-blue, flowing layered seasonal ribbons, curved portrait aperture, and bowed gold nameplate. TOTY remains dark royal/midnight blue with symmetrical crystal geometry and sharp facets.
- Updated the artwork manifest. The TOTS template is still marked for card-size rendering and Nik approval; no template is being called approved. No third-party images, EA marks, club crests, flags, or player likenesses were copied into the SVG.
- Reference checks also reinforce separate identities for black/orange Ultimate Scream, charcoal OTW, pink FUTTIES nominee versus gold-trimmed winner, and Movember. See the artwork review for exact source URLs.
- **Next action:** render and inspect all 24 SVGs at actual card size, then refine any families that remain generic/recolor-only. Continue exact source-label-to-template mapping and the full discrepancy dispositions before approving the 75+ pool.


### 2026-12-15 — Stage 2 continuation: artwork validation automation
- Added `scripts/validate-card-artwork.py` and `.github/workflows/validate-card-artwork.yml`.
- The automated check parses every manifest-listed SVG as XML, verifies 600×840 dimensions, unique SVG IDs, player-free metadata, empty baked-in dynamic fields, no embedded raster/external linked artwork, exact manifest-to-file inventory, and a non-identical TOTY/TOTS distinction marker.
- The workflow is configured to run on relevant pushes to `main`. Its first CI result is pending verification; the existence of the script/workflow is not itself a passing test.


### 2026-12-15 — Stage 2 continuation: 75+ item-pool validation
- Added `scripts/validate-fifa17-draw-pool.py` and `.github/workflows/validate-fifa17-draw-pool.yml`.
- The validator checks every candidate item for FIFA 17 version, OVR ≥75, unique exact item ID, player identity, campaign family, position, detail URL, and the six correct outfield or goalkeeper attributes. It also cross-checks campaign totals, distinct-player and multi-version counts against the audit.
- It explicitly requires the candidate to remain marked provisional and not production-approved until manual review gates are completed.
- Initial CI result is pending; no pass is claimed yet.


### 2026-12-15 — Stage 2 continuation: CI validation results
- **75+ candidate pool validator passed** in [run 49661874464](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49661874464): 4,044 unique FIFA 17 FUT item versions, all OVR ≥75; 2,230 players; 945 players retain multiple eligible versions; every record has campaign/player/position/detail URL and the six position-appropriate stats; campaign totals match the audit. The workflow also confirms the pool remains provisional and not production-approved.
- **Artwork validator passed** in [run 49661925648](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49661925648): 25 manifest templates parse as valid player-free 600×840 SVGs; manifest and SVG inventory match; no external/raster artwork or duplicate SVG IDs; TOTY and TOTS remain separate files with separate geometry markers.
- The first artwork-validator attempt failed because the test looked for the word “crystal” inside the TOTY SVG rather than checking its actual geometry. The check was corrected to inspect the TOTY angular path/pattern and TOTS ribbon path; the follow-up run passed. This was a validator defect, not an SVG XML failure.
- Corrected the artwork review document's inventory count from 24 to 25.
- These automated passes validate file/data structure, not historical accuracy or visual quality. All artwork still needs visual review at actual display size and Nik approval; campaign taxonomy mapping and unresolved source discrepancies remain open.


### 2026-12-15 — Stage 2 continuation: complete candidate-label artwork mapping
- Reconciled the remaining three source labels in the 75+ pool: Award Winner (18 items), Confederation MOTM (42), and Squad Builder Premium (4).
- Mapped Award Winner to the existing purple `poty.svg` template and updated its manifest label/notes based on FIFA 17 Award Winner archive and historical purple POTY references.
- Added dedicated `confederation-motm.svg` and `sbc-premium.svg` templates so these exact source labels are not silently collapsed into domestic MOTM or standard SBC Reward.
- Revised `sbc-reward.svg` from green to blue-purple based on historical FIFA 17 SBC reward references. This remains an original Pack Game interpretation, not copied EA artwork.
- Updated the manifest and artwork review document. The manifest now contains 27 templates. Confederation MOTM and Squad Builder Premium family existence is confirmed by the FIFA 17 selector/item sources, but exact clean historical face references remain pending; both new treatments are marked provisional and not approved.
- **Next action:** verify the latest artwork CI run, then review all 22 campaign labels against the 27 templates and source aliases. Continue exact detail-page review of mismatches before production approval.


### 2026-12-15 — Stage 2 continuation: 27-template artwork validation
- Final artwork validation passed in [run 49662169770](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49662169770): 27 manifest templates parse as valid player-free 600×840 SVGs; exact manifest/file inventory match; no linked or raster artwork; no duplicate SVG IDs; TOTY/TOTS distinct markers present.
- Two intermediate CI runs failed while the new Confederation MOTM and SBC Premium SVGs had been committed before their manifest entries. The subsequent manifest commit resolved the inventory mismatch and the final run passed. No final template is omitted from the manifest.
- The pool validator remains green from run 49661874464. Candidate data remains provisional pending full discrepancy resolution and manual source/visual acceptance.


### 2026-12-15 — Stage 2 continuation: live item-page verification
- Opened the exact FifaRosters FIFA 17 item detail pages for the 13 EA `r`-field discrepancies.
- **10 of 13 pages opened successfully**, and their displayed item OVRs matched the candidate pool: Higuaín 98, Pogba 92, Hummels 89, Džeko 87, Depay 86, Morata 84, Umtiti 84, Gabbiadini 84, Gabriel Jesus 82, and van Aanholt 81.
- **3 pages could not be opened in this pass** (Mustafi, Jovetić, Embolo). Their exact detail URLs and extracted item records remain in the audit, but these three are not marked live-confirmed.
- Updated `data/fifa17/fifa17-cross-source-discrepancy-review.json` with page-level verification statuses and values.
- The live checks confirm that EA index `r` must not overwrite the exact FUT item's OVR: it differs from the exact version on the 10 pages checked. Continue using the item-level OVR for the 75+ gate; resolve the remaining three pages separately.


### 2026-12-15 — Stage 2 continuation: campaign-level mismatch triage
- Added campaign-level counts and representative item IDs to the discrepancy review for all 448 FifaRosters items unmatched by Kagafy's normalized surname+OVR+position comparison.
- **401/448** of those records have exact item-ID matches in the independent EA index. This includes all 66 Icon/Legend records; all 66 are also absent from the pinned standard roster, which is an expected scope difference because that roster is not a complete FUT/Legend catalogue.
- **47/448** do not have exact item-ID matches in the EA index and are now the highest-priority manual review set: 19 TOTS, 16 TOTW, 5 Int'l MOTM, 4 Futties, 2 Futties Winner, and 1 Hero. None is automatically excluded.
- The remaining unmatched Kagafy rows are secondary-source comparison limitations until exact FUT item identity can be established; they are not grounds for altering the 4,044-entry candidate pool.
- **Next action:** review the 47 dual-source-gap item detail records in campaign groups, verify their exact FIFA 17 item metadata and campaign assignment, and record an explicit retain/exception decision for each.


### 2026-12-15 — Stage 2 continuation: live review of dual-source-gap records
- Opened the exact FifaRosters detail URLs for all 47 items absent by exact ID from the EA index and unmatched by the Kagafy normalized comparison.
- **30 of 47 live pages opened and confirmed both the item OVR and campaign label** against the candidate pool. These include high-rated TOTS goalkeeper/attacker items, TOTW goalkeeper versions, Futties/Futties Winner, and Int'l MOTM examples.
- **17 pages were not accessible in this browser review.** Their URLs and extracted detail records remain preserved; they are not marked live-confirmed and are not removed.
- Added per-item live review status and confirmed OVR to `data/fifa17/fifa17-cross-source-discrepancy-review.json`. All 30 live-confirmed OVRs match the candidate pool values.
- This substantially reduces the unexplained dual-source-gap set, but 17 page checks and source-coverage explanations still remain before the 47 are fully dispositioned.


### 2026-12-15 — Stage 2 continuation: disposition of final 17 dual-source-gap items
- Retried the 17 exact FifaRosters item URLs; the browser reader still could not access those pages.
- Used the already completed exhaustive exact-item detail archive (`fifa17-fut-items-reconciled.json`, 18,780/18,780 successful page extractions) to inspect each exact item ID. All 17 are present with `detailStatus=ok`; exact OVR, full name, position, campaign label and position-appropriate stats match the discrepancy record and 75+ candidate pool.
- The 17 records are now marked `browser_unavailable_archive_detail_verified`, with their exact archived item metadata and stats copied into the review audit. Their disposition is retain; the EA/Kagafy absence is a secondary-source coverage limitation, not evidence of invalid items.
- **Dual-source-gap review is now fully dispositioned: 47/47.** 30 have both live browser confirmation and exact archive evidence; 17 have exact archive evidence but not a new live browser visit. This is not 47 independent EA confirmations—the independent-source gap remains explicitly recorded.
- No candidate items were removed or deduplicated. The 4,044 item versions remain intact.


### 2026-12-15 — Stage 2 continuation: exact campaign-to-template mapping
- Added `data/fifa17/fifa17-75plus-campaign-template-map.json` with an explicit mapping for all **22 exact campaign labels** in the 4,044-item eligible pool.
- Added `scripts/validate-fifa17-campaign-template-map.py` and CI workflow `.github/workflows/validate-fifa17-campaign-template-map.yml`.
- The validator requires exact equality between pool campaign labels and map labels, verifies item counts against the pool, checks every mapped template exists, and protects key distinctions: domestic MOTM vs Int'l MOTM vs Confederation MOTM; standard vs Premium SBC; FUTTIES vs FUTTIES Winner.
- Important taxonomy decision: exact source label `Team of the Tournaments` maps to the `tott` (Team of the Tournament) template. It does **not** map to `togs` (Team of the Group Stage); TOGS remains a separate supplemental template not used by the current 75+ pool.
- The map preserves source labels and does not claim every design is historically exact or visually approved. The CI result must be checked after push.


### 2026-12-15 — Stage 2 continuation: Kagafy unmatched-row deep triage
- Joined all 405 Kagafy-unmatched rows against their EA candidate resource IDs and the complete 18,780-row FifaRosters detail archive.
- **232/405** rows with exactly one EA resource candidate also match a FifaRosters item on exact OVR and position after resolving the player resource. These are cross-source row pairings that the original surname-normalized multiset failed to pair; they do not create new items.
- **19** rows resolve to a single EA resource and same OVR, but position differs. **9** resolve to same resource and position, but OVR differs. Neither group is treated as an exact item match.
- **76** single-candidate rows have no exact OVR+position item match (73 have no corresponding playerId record in the FifaRosters archive; 3 have records but neither attribute matches).
- **44** rows have multiple EA resource candidates and remain ambiguous. **25** have no EA resource candidate and remain unresolved.
- Added per-row evidence and a summary in `data/fifa17/fifa17-cross-source-discrepancy-review.json`. No item was added, removed, merged, or deduplicated as a result of this comparison.


### 2026-12-15 — Stage 2 continuation: campaign map CI and Kagafy triage correction
- Campaign mapping CI passed in [run 49663020760](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49663020760): all 22 exact source campaign labels map to existing templates; counts reconcile to all 4,044 eligible item versions; key campaign distinctions are protected; Team of the Tournaments maps to TOTT, not TOGS.
- **Correction to the preliminary Kagafy triage note above:** the first diagnostic pass joined only EA resource IDs to FifaRosters player IDs and reported 232 exact matches. The completed pass also checked whether the EA candidate ID itself was a FifaRosters source item ID, which resolves additional rows. The authoritative final buckets in the discrepancy JSON are: **282 exact EA-resource/item OVR+position pairings; 24 same resource+OVR but different position; 9 same resource+position but different OVR; 21 single-candidate rows with no exact item match; 44 multiple-candidate ambiguous rows; 25 with no EA candidate.** These sum to all 405 Kagafy-unmatched rows.
- The 282 exact pairings explain the original name-normalized comparison misses; they point to existing item rows and must not create duplicates. The remaining 123 are not exact item-level matches and remain explicitly unresolved/ambiguous rather than being forced into the pool.


### 2026-12-15 — Stage 2 continuation: exact-source completeness gate strengthened
- Strengthened `scripts/validate-fifa17-draw-pool.py` to load the complete 18,780-row `fifa17-fut-items-reconciled.json` source archive and compute the expected set directly from exact source item IDs with OVR ≥75.
- The validator now requires the candidate ID set to equal that computed source set exactly (no missing/extra FUT versions) and checks every candidate's player ID, OVR, position, campaign label, detail URL, and position-specific stats against its exact archived source record.
- The CI workflow now reruns if the source archive changes. This closes a prior weakness where the candidate audit's own `all75PlusIncluded` boolean was trusted without independently recalculating the source set.
- A fresh CI run is pending; the earlier pool CI pass did not include this stronger exact-source equality check.


### 2026-12-15 — Stage 2 continuation: exact-source pool equality CI passed
- The strengthened exact-source pool validator passed in [run 49663333535](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49663333535).
- It independently recalculated the eligible set from all 18,780 archived FUT item details and proved the candidate contains **exactly the 4,044 source item IDs rated 75+**—zero missing and zero extra IDs.
- It also compared every candidate's player ID, OVR, position, campaign, detail URL and stats against its exact archived source record. All passed. The 945 multi-version players remain represented without player-level deduplication.
- This is a stronger completeness result than the prior audit-boolean check. The candidate remains provisional because visual acceptance and the final 123 Kagafy rows without exact item-level pairings are still open.


### 2026-12-15 — Stage 2 continuation: full 18,780-item catalogue quality gate
- Independently checked the complete reconciled item archive: **18,780 rows, 18,780 unique item IDs, zero missing/invalid detail records, zero missing campaign labels, and six valid position-specific stats on every item**. The archive covers 30 source campaign labels and OVR 45–99.
- Confirmed Pack Game's locked rating boundaries: **Bronze 45–64, Silver 65–74, Gold 75+** (Nik's correction: 64 is Bronze). Full FUT item-version counts are Bronze **5,806**, Silver **8,930**, Gold **4,044**. These are item-version counts and must not be confused with pinned standard-roster player counts.
- Added `scripts/validate-fifa17-full-catalogue.py` and `.github/workflows/validate-fifa17-full-catalogue.yml` to continuously check the entire archive, unique IDs, all extraction statuses, all campaign counts, OVR range, and all six stats.
- CI result is pending; the counts above were independently computed from the current committed archive in this review pass.


### 2026-12-15 — Stage 2 continuation: all 13 EA rating-field differences dispositioned
- Confirmed all 13 EA `r`-field discrepancy records against the exact-item detail archive. All 13 archived detail records have `detailStatus=ok` and the same item OVR as the candidate pool.
- 10 remain marked as live-browser confirmed. The other 3 (Mustafi, Jovetić, Embolo) are now explicitly marked archive-detail verified, not live-verified.
- The item-level OVR is authoritative for the 75+ eligibility gate; the EA index `r` field is retained as a discrepant secondary field and must not overwrite the item OVR.


### 2026-12-15 — Stage 2 continuation: full catalogue CI passed
- Full catalogue validation passed in [run 49663495459](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49663495459): 18,780 unique FIFA 17 FUT item versions, all detail extractions successful; all 30 campaign label counts match the exhaustive detail audit; every item has player/OVR/position/campaign/detail URL and six valid position-specific stats.
- CI independently confirms the user-locked Pack Game tier counts: Bronze 5,806 (45–64), Silver 8,930 (65–74), Gold 4,044 (75+). In particular, 64 is Bronze.
- The strengthened exact-source 75+ pool equality check also passed in [run 49663352880](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49663352880), including exact source IDs and field-by-field item metadata/stat comparison.


### 2026-12-15 — Stage 2 continuation: second-pass Kagafy row resolution
- A second pass reduced the 405 Kagafy-unmatched rows further by using exact FUT item IDs embedded in the unique/multiple EA candidate lists, plus full metadata for rows with no EA candidate.
- **18 rows across the multiple-candidate bucket** now resolve to an exact FifaRosters FUT item ID with matching OVR+position; they represent **16 distinct item IDs** because two Kagafy rows are repeated records.
- **3 rows with no EA candidate** (Tiquinho Soares 87, Gabriel Jesus 85, Michy Batshuayi 84) have unique full-name/OVR/position/club/league matches to exact FifaRosters detail records. These are marked strong metadata pairings, not exact EA-ID matches.
- The discrepancy JSON now includes per-row matched item evidence, campaign, club, league, and exact detail URL where resolved. Repeated Kagafy rows do not create new FUT item versions.
- Remaining unresolved Kagafy rows are now **102/405**, classified into explicit reason buckets. These unresolved rows remain secondary-source gaps and do not invalidate the FifaRosters item archive.


### 2026-12-15 — Stage 2 continuation: discrepancy audit integrity gate
- Added `scripts/validate-fifa17-discrepancy-review.py` and CI workflow `.github/workflows/validate-fifa17-discrepancy-review.yml`.
- The validator checks all 47 dual-source-gap FUT items against the successful exact detail archive and verifies retain dispositions (30 live-page confirmed + 17 archive-only); all 13 EA rating differences against exact item OVRs; and all 405 Kagafy unmatched rows against the refined 303-paired / 102-unresolved breakdown.
- It also ensures every dual-source-gap record remains in the 4,044-item candidate pool. CI result is pending.


### 2026-12-15 — Stage 2 continuation: close 47-item FifaRosters evidence gap
- Revisited the 17 exact detail pages that the interactive browser could not open. The successful exhaustive detail workflow had already captured all **18,780/18,780** unique FifaRosters item detail pages with zero failures; the 17 records are present in that archive.
- Updated each of the 17 records to distinguish archived exact-detail confirmation from live interactive confirmation. They are not marked as live-opened, but they are no longer incorrectly described as lacking item-detail evidence.
- The 47 dual-source-gap items now have exact FifaRosters detail evidence: 30 additionally live-confirmed, 17 archive-confirmed only. They remain unmatched by EA exact-ID and Kagafy normalized comparison; this is explicitly distinguished from source absence.
- Updated docs/STAGE2_SOURCE_RECONCILIATION.md to supersede the stale pre-crawl text. It now records 753/753 list pages, 18,780/18,780 item detail pages, 4,044 eligible item versions, and the current remaining gates.
- Next major reconciliation task is the **405 Kagafy unmatched rows** (336 one-candidate EA matches, 44 multiple-candidate matches, 25 no-candidate rows), followed by exact campaign/template mapping and resolving the user's latest rating-64 tier correction before Stage 3.


### 2026-12-15 — Stage 2 continuation: campaign-to-template coverage matrix
- Created docs/FIFA17_CAMPAIGN_TEMPLATE_COVERAGE.md covering all **22 exact source campaign labels** in the 4,044-item candidate pool and mapping each to one of the 27 manifest templates.
- The mapped campaign counts sum to all **4,044** eligible item versions. No candidate source label is left without a template mapping.
- Explicitly separated domestic MOTM, International MOTM and Confederation MOTM; Futties from Futties Winner; SBC Reward from SBC Premium; TOTY from TOTS.
- Marked Award Winner → POTY as a provisional design alias and Ultimate Scream → Halloween / Green Team → St Patrick's as source-label aliases. Exact original source labels remain unchanged in item data.
- This closes label-to-template coverage, not visual acceptance. Next: add a fail-closed renderer mapping test and continue the 405 Kagafy unmatched-row disposition; then complete actual-size visual QA.


### 2026-12-15 — Stage 2 continuation: enforce campaign mapping in CI
- Added machine-readable data/fifa17/fifa17-campaign-template-map.json for all 22 exact source campaign labels.
- Extended scripts/validate-fifa17-draw-pool.py to fail if a candidate campaign label is unmapped, if the mapping references a template absent from the SVG manifest, or if the mapping labels do not exactly match the candidate pool's source labels.
- The source item campaign labels remain unchanged; the map is a rendering alias layer only. This prevents a new campaign from silently falling through to a generic card design.
- The updated workflow should now be triggered by the validator commit; its result must be checked before claiming the new gate passes.


### 2026-12-15 — Stage 2 continuation: explicit item-level dispositions
- The discrepancy-review CI surfaced that the 47 dual-source-gap records had exact archive evidence but lacked the explicit retain disposition required by the acceptance validator. This was a metadata/acceptance-gate gap, not a mismatch in item OVR or campaign data.
- Added disposition=retain_confirmed_by_exact_item_detail_archive to all 47 records and normalized the evidence split to the validator's explicit statuses: 30 live-confirmed + 17 browser-unavailable/archive-detail-verified.
- The validator is expected to rerun on this commit. I will check the result before treating the discrepancy gate as passed.

- The first run of the expanded pool validator found a validator-field mismatch: candidate records store the exact source label in cardFamily, not campaignLabel. Corrected the comparison to use cardFamily; no candidate data was changed. Follow-up CI run is pending.


### 2026-12-15 — Stage 2 continuation: canonical campaign map and CI results
- Confirmed the existing canonical data/fifa17/fifa17-75plus-campaign-template-map.json already contains all 22 exact source campaign labels, counts and visual-approval statuses. Updated the pool validator to use this richer canonical mapping rather than maintaining a second simplified map; removed the redundant file.
- Cross-source disposition validator passed in [run 49664336331](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49664336331): all 47 dual-source-gap items have explicit retain dispositions and exact item-detail archive support; all 13 EA rating-field discrepancies match exact archived item OVR; all 405 Kagafy unmatched rows reconcile to 303 useful pairings and 102 explicitly unresolved secondary-source rows; no dual-source-gap item was removed from the 4,044-item candidate pool.
- The pool validator's first expanded run exposed a field-name issue (candidate records store source labels in cardFamily). That was corrected. It was then redirected to the repository's canonical detailed campaign map to avoid duplicate sources of truth. Latest CI result must be checked after this commit.
- Correction to an earlier note: the 64-rating tier boundary is already resolved and owner-confirmed in this masterplan: Bronze 45–64, Silver 65–74, Gold 75+. The current 75+ draw candidate is Gold only by design; 64 remains Bronze.


### 2026-12-15 — Stage 2 continuation: Kagafy unmatched-row disposition report
- Expanded docs/STAGE2_SOURCE_RECONCILIATION.md with all 405 Kagafy unmatched-row outcomes: 303 useful pairings (282 exact resource+OVR+position, 18 exact FUT item-ID resolutions, 3 unique full-metadata pairings) and 102 still unresolved rows across six explicit conflict/ambiguity buckets.
- Clarified that a useful Kagafy pairing does not create an additional draw entry. It only relates a secondary-source row to an existing exact FifaRosters item; no new item is imported from a Kagafy row alone.
- The 102 unresolved rows remain preserved with per-row rationale. They do not justify changing the canonical exact-item pool absent stronger item identity evidence.


### 2026-12-15 — Stage 2 continuation: full-catalogue duplicate-list gate
- Strengthened scripts/validate-fifa17-full-catalogue.py to cross-check the list-level archive against the detail-level catalogue: 753 successful pages, 18,805 parsed rows, 18,780 unique FUT item IDs, and exactly 25 repeated appearances (each twice).
- The validator now verifies every repeated list ID resolves to one unique exact item-detail record. This preserves the original list duplicate audit while preventing duplicate draw entries for the same FUT item ID.
- This adds a direct CI check for the 25 list repeats; the next full-catalogue workflow result is pending.


### 2026-12-15 — Stage 2 continuation: latest automated gates passed
- Updated 75+ pool validator passed in [run 49664507827](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49664507827): exact candidate IDs equal all 4,044 source-archive items with OVR ≥75; every candidate's player, OVR, position, campaign, detail URL and stats match the exact archive; all 22 campaign labels map to existing manifest templates; 2,230 players and 945 multi-version players reconcile. Candidate remains explicitly provisional.
- Cross-source disposition validator passed in [run 49664336331](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49664336331): 47 dual-source-gap items retained with exact archive evidence; 13 EA rating-field differences match exact item OVR; 405 Kagafy unmatched rows resolve to 303 useful pairings + 102 explicit unresolved rows; no candidate item was removed.
- Full-catalogue validator passed in [run 49664647676](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49664647676): all 753 list pages; 18,805 rows reconcile to 18,780 unique FUT item IDs plus 25 repeated appearances; all 25 repeats resolve to one unique detail item; 18,780/18,780 detail extractions succeeded; all 30 campaign-label counts match; locked tiers verified as Bronze 45–64 (5,806), Silver 65–74 (8,930), Gold 75+ (4,044).
- This closes the automated list/detail identity, item-pool completeness, campaign-map coverage and discrepancy-disposition gates. It does **not** approve the candidate pool for production: the 102 secondary-source rows remain unresolved and all templates still require card-size visual review and Nik approval.


### 2026-12-15 — Stage 2 continuation: corrected canonical repository status
- Re-audited the live `main` tree, latest commit, all catalogue/audit JSONs, artwork manifest, docs, and recent GitHub Actions runs.
- Corrected stale Masterplan sections that still described `main` as README-only and incorrectly pointed the next session to old branches. The complete Stage 2 catalogue, candidate pool, scripts, tests, docs, workflows and 27 SVG templates are already on `main`.
- Reconfirmed extraction totals: 753/753 list pages; 18,805 list appearances; 18,780 unique FUT item IDs; 18,780/18,780 detail pages; 4,044 Gold (75+) item versions; 2,230 distinct Gold-pool players; 945 players with multiple eligible versions.
- Reconfirmed tier counts and owner correction: Bronze 45–64 = 5,806; Silver 65–74 = 8,930; Gold 75+ = 4,044. Rating 64 is Bronze.
- Reconfirmed source reconciliation: 47 dual-source-gap items have exact detail archive evidence (30 live-confirmed + 17 archive-confirmed); 13 EA rating differences are dispositioned; Kagafy unmatched rows comprise 303 useful pairings and 102 documented unresolved secondary-source rows.
- Reconfirmed all 22 Gold-pool source campaign labels map to the 27-template manifest. Latest recorded passing CI: full catalogue run 49664647676; Gold pool run 49664507827; discrepancy dispositions run 49664336331; campaign mapping run 49663020760; artwork structure/inventory run 49662169770.
- Explicitly retained Stage 2 as **data-complete / visual-acceptance-pending**. CI does not prove historical visual fidelity. The next task is actual-size rendering and family-by-family review, especially the user's required TOTY/TOTS distinction and provisional aliases.
- No Career Mode Showdown files were changed. No Stage 3 implementation is claimed complete.


### 2026-12-15 — Stage 2 continuation: full-size and populated campaign preview pipeline
- Added a GitHub Actions workflow to render all 27 player-free SVG templates at their full 600x840 dimensions and upload a labelled contact sheet plus individual PNGs.
- Added a second renderer that overlays real candidate item data (OVR, position, player name, six face/GK stats, nation and club) on one sample card per exact campaign label. It uses a generic silhouette and no player likenesses/logos; these are QA previews, not game assets and do not modify the candidate pool.
- Latest preview workflow passed: [run 49666219282](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49666219282). Artifact ID 16938658563 contains 27 blank template renders and 22 populated campaign samples.
- Reviewed the contact sheet and selected full-size samples. TOTY/TOTS are visually distinct; Futties/Futties Winner are distinct; domestic MOTM, International MOTM and Confederation MOTM use separate motifs; SBC Reward and SBC Premium are distinct. Populated name contrast was improved after the first preview pass.
- Updated the artwork review document and template manifest with render evidence. The review explicitly says these are original Pack Game interpretations, not exact EA reproductions.
- **Stage 2 status remains data-complete / visual-acceptance-pending.** Nik's review and approval are still required; Confederation MOTM and Squad Builder Premium retain provisional historical-reference notes, and Award Winner/POTY remains a provisional visual alias.
- No Stage 3 game UI work was started in this pass.


### 2026-12-15 — Stage 2 checkpoint: final documentation and CI refresh
- Main HEAD verified as `d37c5575d9ddb1bdc8070d67c8e50b58be2603fc`; all Stage 2 files and documentation are committed on `main`.
- Updated `docs/STAGE2_SOURCE_RECONCILIATION.md` and `docs/FIFA17_ARTWORK_REFINEMENT_REVIEW.md` to reflect the completed extraction, candidate pool, full-size rendering and populated campaign samples.
- Latest campaign mapping validation passed in [run 49666395962](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49666395962); latest artwork structural validation passed in [run 49666396056](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49666396056). The populated preview workflow passed in [run 49666219282](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49666219282).
- The 4,044-item Gold candidate pool and 18,780-item catalogue remain unchanged by artwork/preview tooling. All candidate source IDs and player-version multiplicity are preserved.
- Stage 2 remains **data-complete / visual-acceptance-pending**. Final closure requires owner review of the preview sheets and resolution or explicit acceptance of provisional family aliases. Do not start Stage 3 before this acceptance gate.


### 2026-12-15 — Stage 2 final render workflow confirmation
- Re-ran the full-size blank and populated-card preview workflow after the manifest status update. Latest run [49666396041](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49666396041) completed successfully and uploaded the 27 blank renders, 22 populated campaign samples, and both contact sheets.
- Reconfirmed artwork structural validation [49666396056](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49666396056) and campaign mapping validation [49666395962](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49666395962) passed on the updated manifest.
- No data changes were made. The canonical catalogue remains 18,780 items and the 75+ Gold candidate remains 4,044 item versions.


### 2026-12-15 — Stage 2 acceptance report published
- Published `docs/STAGE2_ACCEPTANCE_REPORT.md` as the consolidated evidence record for the 18,780-item catalogue, 4,044-item Gold candidate, tier counts, source reconciliation, campaign mapping, render artifacts, CI links and remaining acceptance gates.
- The report distinguishes completed data work from pending owner visual acceptance. It explicitly preserves the 102 unresolved Kagafy secondary-source rows and does not promote them into invented FUT item versions.
- **Current decision:** Stage 2 data work is complete; Stage 2 is not yet owner-accepted. The only remaining closure gate is historical family review and Nik's approval or requested artwork changes. Production pool approval remains false.
- Next action: have Nik review the two generated preview sheets; record decisions and make only requested, evidence-backed refinements. Do not start Stage 3 until the acceptance gate is closed.


### 2026-12-15 — FIFA 17 identity rail correction
- Updated `scripts/render-fifa17-populated-card-previews.py` in commit [387bd31](https://github.com/nikahanghojjati-oss/Pack-Game/commit/387bd31d5f9abb372157daa539ac4d4fb4caeda0).
- Moved the national flag and club crest from the player-name/stat divider into a vertical left identity rail directly beneath OVR and position, matching Nik's requested FIFA 17 placement.
- Increased the flag render box from 52×38 to 62×46 and the crest from 50×50 to 62×62. The crest retains its pale/white backing to protect dark marks such as Juventus on dark campaign faces.
- This is a renderer change only; it does not alter the 18,780-item catalogue or 4,044-entry candidate pool.
- The updated renderer still needs a fresh successful populated-preview workflow and card-size visual inspection. The previous preview artifact is not evidence for this new layout. Visual approval and production pool approval remain pending.


### 2026-12-16 — Identity-rail render and complete asset-coverage verification
- The updated renderer passed [GitHub Actions run 49679760170](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49679760170).
- The workflow rebuilt the identity inventory for all 4,044 Gold-pool item versions, acquired **296/296 club crests and 91/91 nationality flags** (complete=true, zero acquisition failures), rendered all 27 blank templates, and rendered 22 populated campaign samples.
- The populated renderer reported **Identity marks missing: 0**. The refreshed previews confirm that the flag and enlarged crest now sit vertically beneath OVR/position; dark club marks such as Juventus have a light backing.
- Preview artifact: [fifa17-card-identity-previews](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49679760170/artifacts/16944049513), artifact ID `16944049513`.
- This closes the automated identity acquisition/render coverage gate. It does not constitute Nik's visual approval of all 27 designs or the provisional Award Winner, Confederation MOTM and SBC Premium mappings. Stage 2 remains data-complete / owner visual-acceptance-pending; production draw-pool approval remains false until owner sign-off.


---

## 12. Latest authoritative checkpoint — 2026-12-16

This section supersedes earlier 2026-12-15 statements that Stage 2 visual approval was still pending or that Stage 3 must not begin. Nik has now explicitly approved the current artwork and instructed that Stage 3 begin immediately.

### Stage 2 — accepted for the first playable release

- Nik approved the existing **27 original SVG campaign designs** for the first playable game release on 2026-12-16. Do not wait for new ImageGen designs. Any new artwork is a later post-playable upgrade.
- The 27 current designs remain the active campaign artwork. Real-player portraits are permanently out of scope; populated cards use the neutral generic silhouette.
- Fresh populated render completed on main: [workflow 49687409817](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49687409817), artifact [16949831734](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49687409817/artifacts/16949831734). It contains 27 blank templates, 22 populated Gold campaign examples, both contact sheets and the identity acquisition report. The missing identity-assets report is empty.
- Full-size TOTY, TOTS and Icon/Legend samples were inspected. The stat tray is inset, all six stats are present, flag and crest positions follow the FIFA 17 left rail, and the silhouette is generic.
- Production Gold draw-pool approval is now true. The audit records `docs/STAGE2_OWNER_ARTWORK_APPROVAL.md` as the explicit approval evidence. The draw-pool validator was updated to require this evidence.
- Main-branch validation passed:
  - [75+ candidate pool validation, run 49687812953](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49687812953).
  - [Campaign artwork mapping validation, run 49687817481](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49687817481).
  - [Fresh populated card render, run 49687409817](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49687409817).
- The compact runtime data file `data/fifa17/fifa17-game-pool.json` has been built from the reconciled catalogue and pinned roster:
  - 18,780 distinct FUT item versions.
  - Bronze 5,806; Silver 8,930; Gold 4,044.
  - No missing club or nationality clues after roster enrichment; two items have no league clue.
  - 168 items have no age in the pinned roster. The game shows “Not available” for those age clues rather than inventing data. Details are recorded in `data/fifa17/fifa17-game-pool-audit.json`.
- The 102 unresolved Kagafy secondary-source rows and the 69 Gold item players absent from the pinned standard roster remain explicit, documented source limitations. They do not alter the exact FifaRosters catalogue or delete item versions.
- **Stage 2 is accepted for the first playable release, with the clue-data caveats above.**

### Stage 3 — two-player local game (release candidate; owner playtest pending)

The active candidate is PR #30, branch `stage3/final-guess-flow`. It preserves the current 3D stadium/card presentation, six-stage reveal, roster autocomplete, four-option main menu and three-column leaderboard. The exact leaderboard order remains **Two Player Online**, **One Player Game**, **Two Player Offline**.

#### Locked two-player local rules

- Two players share one local screen.
- Each card reveals six clues worth 6, 5, 4, 3, 2 and 1 points.
- Six outfield stats are shuffled once per card; goalkeeper cards use their six goalkeeper attributes.
- Each player has **three guess chips per card**. Multiple guesses on the same clue are allowed. A player may spend all three chips on one clue or distribute them across clues. Every incorrect guess spends one chip. A player who runs out is locked out, but the opponent can continue guessing. If both players run out, the next clue opens. The 15-second timer also advances clues independently.
- The first correct answer wins the current clue's points and ends that card.
- Ten cards form a set. A tied set awards neither player a set win. The match is first to three set wins.
- The draw pool contains every distinct Gold/Special FIFA 17 item version rated 75+; Bronze, Silver and items rated 74 or below are excluded.

#### Implementation and verification

- The active candidate includes the 3D stadium bowl, lighting, pack opening and progressive card reveal, approved Stage 2 card layout, responsive HUD, accessible fallback, roster-backed autocomplete, and the required leaderboard ordering.
- The engine and UI have been aligned to the three-chip/multiple-guesses-per-clue rule. Regression tests explicitly cover spending all three chips on one clue, distributing chips across clues, chip exhaustion, opponent continuation, and clue progression.
- Latest Node regression checks passed on the candidate commit. Chromium, Firefox and WebKit browser checks are running against that code; do not treat earlier cancelled browser jobs as acceptance evidence.
- Manual two-person checklist: `docs/STAGE3_MANUAL_ACCEPTANCE.md`. It covers 3D clarity/transitions, autocomplete, three-chip behavior, six clue stages, scoring, ten-card sets, ties and first-to-three.

#### Remaining acceptance gates

1. **CI:** complete the latest Chromium, Firefox and WebKit browser matrix successfully.
2. **Nik + Daniel:** perform the manual two-person local playtest and record any blocking visual/gameplay issues. Automated tests do not replace this owner acceptance.
3. **Stage 3 closeout:** only after CI and the manual playtest pass, mark the two-player local game accepted and deploy/verify the local-playable GitHub Pages build.

#### Next project order

1. Finish and accept **Two Player Local**.
2. Then implement **One Player Game**.
3. After the local modes are stable, proceed to **Two Player Online** with Firebase and persistent leaderboard storage.

The separate FIFA17 Career Mode Showdown repository remains read-only and must not be modified.

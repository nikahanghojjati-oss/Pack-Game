> **Project-wide policy update (2026-12-15):** The canonical plan is now `/MASTERPLAN.md` on `main`. Nik has explicitly requested that new Pack Game implementation work be integrated on `main`. This supersedes the older "do not modify main" instruction later in this Stage 2 handoff. Keep this Stage 2 branch and its research history intact; do not discard it. Stage 2 remains a parallel workstream and is not accepted until its documented acceptance gates pass. The separate Career Mode Showdown repository remains read-only.

# Pack Game — Stage 2 Masterplan & Continuation Checkpoint

**Last updated:** 2026-12-15  
**Repository:** `nikahanghojjati-oss/Pack-Game`  
**Working branch:** `stage2/fut-card-catalogue`  
**Checkpoint commit adding this masterplan:** `c3a0f951aeb8f500f934fa38e69b94e1a212128b`  
**Status:** IN PROGRESS — Stage 2 is not complete and is not accepted.

> This document is the durable handoff for the next ChatGPT session. Update this file after every meaningful Stage 2 work session. Do not treat a source inventory, starter tranche, or estimated archive count as a complete catalogue.

## 1. Non-negotiable project boundaries

- All Pack Game work belongs in this repository only.
- Do not modify `nikahanghojjati-oss/fifa17-career-showdown2`. It is a separate project and is explicitly out of scope.
- Do not merge into `main`, change `main`, or create a PR unless Nik explicitly asks.
- Continue on `stage2/fut-card-catalogue` unless a deliberate, documented branch change is needed.
- Never invent a FUT card, version, rating, position, face stat, club, league, nation, release campaign, item ID, source, or artwork permission.
- Keep separate special versions of the same footballer as separate card records. Never collapse a player's distinct cards into one generic player entry.
- Keep uncertain/conflicting claims visible with source-level notes; do not silently normalize them.
- Record each completed unit of work, evidence, unresolved issue, and next action in this masterplan before ending a work session.

## 2. Project outcome and Stage 2 definition

The game is a private two-player Nik + Daniel FIFA 17 special-player pack guessing game. It uses the full FIFA 17 player roster (Stage 1), with distinct FIFA Ultimate Team special-card items (Stage 2).

Stage 2 must produce a trustworthy, auditable item-level catalogue of eligible FIFA 17 FUT cards. A card record needs, where available and supported:

- Stable internal card ID and FIFA 17 roster/player ID link.
- Exact card/player display name.
- Campaign/card type and exact version (e.g. TOTW, TOTY, TOTS, MOTM/iMOTM, FUT Birthday, Hero, Legend, SBC/Premium SBC, Record Breaker, etc.).
- Overall rating and item position.
- Six face stats: PAC, SHO, PAS, DRI, DEF, PHY.
- Club, league, and nationality as represented for that item.
- Original item/resource ID when a source exposes it.
- Source URL(s), evidence notes, retrieval date, and verification status.
- Artwork source/reference and rights/usage status before artwork is shipped.

A player may have several eligible special items. Every distinct version remains its own card. Concept cards and non-released concepts are not released items. Pro Player is not blanket-excluded: include every released FIFA 17 FUT item rated 75+ under Nik's locked all-items rule. Exclude only concepts and unreleased placeholders.

## 3. Game rules already established

- Player database: full FIFA 17 roster, approximately 17.6K players (Stage 1 snapshot has 17,597).
- Rating tiers: Bronze 45–64; Silver 65–74; Gold 75+.
- **Locked draw rule (Nik, 2026-12-15): every distinct released FIFA 17 FUT item with its own overall rating >=75 is eligible, including normal/base and special items. Keep multiple versions of one player as separate draw entries; never deduplicate by playerId.**
- Progressive clue round scoring: 10 down to 1. Current agreed clue progression:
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
- Local two-player, one-screen mode is the initial gameplay target. Online Firebase multiplayer is a later phase.

## 4. Stage 1 — accepted foundation

Pinned roster files:
- `data/fifa17/players-170002.0aeb6a8d.json`
- `data/fifa17/players-170002.manifest.json`

Roster facts:
- Roster ID: `170002`
- 17,597 players; 10 aligned columns.
- Unique IDs and core player fields validated.
- Tier counts: Bronze 7,040; Silver 8,470; Gold 2,087.
- Stage 1 was accepted for engine integration against this pinned snapshot.

Known Stage 1 limitations (documented, nonblocking for pinned-snapshot integration):
- Upstream CSV SHA-256 was not independently recomputed.
- Node test suite was authored but not executed under Node/CI.

Stage 1 artifacts include:
- `scripts/audit-fifa17-data.mjs`
- `docs/STAGE1_PLAYER_DATABASE_AUDIT.md`
- `js/fifa17PlayerDatabase.js`
- `tests/fifa17PlayerDatabase.test.cjs`

## 5. Stage 2 — current repository state

Working branch: `stage2/fut-card-catalogue`

Latest known branch head before adding this masterplan:
- `6c8cb939628ebd928c63fb328ed74f17cc9874d1`

Current catalogue:
- `data/fifa17/fut-cards.initial.json`
- 22 distinct card records across 12 players.
- 7 records marked `cross-checked`; 15 marked `source-transcribed`.
- This is a starter tranche only, not an exhaustive FIFA 17 item archive.

Evidence caveats:
- The Ronaldo 98 ST item has a MOTM vs. CMOTM source discrepancy between WeFUT and FUTBIN. It remains source-transcribed and must not be silently normalized.
- Some initially transcribed records were deliberately downgraded to `source-transcribed` until independently corroborated.
- The existence of an entry in a database does not by itself establish artwork rights or permission to redistribute card art.

Existing Stage 2 artifacts:
- `data/fifa17/fut-card-types.json`
- `data/fifa17/fut-archive-sources.json`
- `scripts/audit-fut-card-catalogue.mjs`
- `docs/STAGE2_FUT_CARD_RESEARCH.md`
- `docs/STAGE2_COVERAGE_REPORT.md`
- `docs/STAGE2_ARCHIVE_SCOPE.md`
- `docs/STAGE1_STAGE2_AUDIT.md`

Taxonomy covers regular/base cards, TOTW, TOTY, TOTS, MOTM, International MOTM and Confederation MOTM as distinct types; Hero, Award Winner, POTM and POTY as distinct types; FUTTIES Nominee and Winner separately; TOGS and TOTT separately; plus Record Breaker, OTW, Halloween/Ultimate Scream, Movember, St. Patrick's Day, FUT Birthday, Legend, FUT Champions rewards, SBC/Premium SBC rewards, Journey/Story Mode rewards and Pro Player. Every released item in any family is eligible when its exact item OVR is 75+; only concepts and unreleased placeholders are excluded.

## 6. Archive/source research — current findings

### Primary discovery and cross-check sources

1. **WeFUT FIFA 17 player database**  
   https://wefut.com/player-database/17  
   Exposes FIFA 17 filters for card types and six face stats, plus player, club, league, nation, and other attributes. It is a useful cross-check/source-discovery interface. A complete bulk export has not yet been acquired.

2. **FUTBIN FIFA 17 player database**  
   https://www.futbin.com/17/players  
   Displays versions, ratings, positions, and PAC/SHO/PAS/DRI/DEF/PHY. Useful for independent item-level comparison. A complete bulk export has not yet been acquired.

3. **FifaRosters FIFA 17 archives**  
   - TOTW: https://www.fifarosters.com/totw.php?v=17 — discovery count 1,140 rows, weeks 1–42.
   - TOTS: https://www.fifarosters.com/tots.php?v=17 — discovery count 401 rows.
   - Legends: https://fifarosters.com/legends?v=17 — discovery count 76 rows.
   - FUT Birthday: https://www.fifarosters.com/fut-birthday?v=17 — discovery count 23 rows.
   - TOTT: https://www.fifarosters.com/tott?v=17 — discovery count 45 rows.
   - FUTTIES: https://www.fifarosters.com/futties?v=17 — discovery count 30 rows.
   
   These are archive row counts for discovery, not unique-card counts, and categories can overlap. Do not sum them and claim a total. Counts do not prove full coverage or completeness.

4. **EA campaign announcements**  
   Official EA 2017 news items confirm the existence of campaign releases, including FUT Birthday (23-player squad and three Premium SBC items), Movember, and TOTW examples. Campaign announcements corroborate campaign existence, not every individual card record.

### Newly rechecked leads on 2026-12-15

5. **kafagy/fifa-FUT-Data — FIFA17.csv**  
   https://github.com/kafagy/fifa-FUT-Data/blob/master/FIFA17.csv  
   Search-indexed repository page reports 18,327 CSV lines. This is a useful historical player-data/stat cross-check lead, but the known file does not provide a reliable per-item card-version archive. It must not be treated as the complete Stage 2 card catalogue. It is not a substitute for item-level campaign data.

6. **FUT-DB API documentation**  
   https://api.fut-db.com/api/doc/index.html  
   The currently indexed API describes a JSON REST API for players, prices, clubs, leagues, nations, and card types. The public documentation is for a current FC Ultimate Team database; no evidence was found that it exposes a historical FIFA 17 item archive. Do not assume it contains FIFA 17 records or build the archive around it without verifying historical-version support.

7. **FUTBIN unofficial SDK lead**  
   https://github.com/daojiAnime/futbin-sdk  
   Search-indexed documentation mentions card-version and player endpoints, but it is an unofficial client and the surfaced material does not establish a working FIFA 17 historical archive/export. Treat only as a lead for further technical investigation, not as verified data.

### Archive count caution

The FifaRosters campaign counts above are category discovery counts only. They may overlap, may represent rows rather than unique items, and may not cover all eligible campaign types. No total card count is currently verified. Do not use the number of roster players, CSV rows, archive category rows, or search results as a proxy for total unique FUT items.

## 7. Known blocker and practical access requirements

Previous investigation established that the connected GitHub integration can read and write the Pack Game repository, but it cannot fetch arbitrary external archive HTML or enumerate paginated archive data in bulk. Web search returns useful indexed snippets but not a complete, structured export. Browser tools previously available in Chat mode could inspect existing tabs only; they could not navigate/click through the external archives.

**To complete item-level extraction, obtain one of the following:**
- Work-mode browser access capable of navigating the FifaRosters / WeFUT / FUTBIN archives and saving/exporting structured data; or
- A downloadable CSV/JSON export from a source that demonstrably contains individual FIFA 17 card items and their version metadata; or
- A user-provided export/archive file.

Do not claim that the blocker is resolved unless the actual data is accessible and inspected. If access remains unavailable, continue useful offline work (schema, import pipeline, reconciliation scripts, source matrix, validation tests) but clearly distinguish tooling progress from catalogue coverage progress.

## 8. Remaining work — ordered master plan

### P0 — Secure reproducible archive access
- [ ] Test whether Work-mode browser can navigate and inspect the archive pages, including pagination and individual player/version pages.
- [ ] Identify any publicly downloadable structured FIFA 17 item-level export.
- [ ] Record exact retrieval method, source version/date, and any access/rate limits.
- [ ] Preserve raw source exports under a clearly named, immutable source directory with provenance notes; do not overwrite raw inputs.

### P1 — Define and validate import pipeline
- [ ] Confirm the canonical card schema and stable card ID strategy.
- [ ] Add an importer that converts raw archive exports into normalized card records.
- [ ] Keep original source fields and raw source IDs for traceability.
- [ ] Deduplicate only exact duplicate item records; do not merge distinct versions.
- [ ] Add validation for roster links, campaign taxonomy, rating, position, six face stats, club/league/nation, source URLs, and evidence status.
- [ ] Add conflict reporting when sources disagree rather than choosing an unsupported value.
- [ ] Run the audit script under Node/CI once an execution environment is available.

### P2 — Systematic campaign extraction
- [ ] Build a campaign inventory from every in-scope FIFA 17 campaign in the taxonomy.
- [ ] Extract every eligible individual item from each archive, preserving week/round/release group where relevant.
- [ ] Include multiple versions per player as separate records.
- [ ] Reconcile overlapping categories and duplicate listings.
- [ ] Track per-campaign expected/source-observed/imported/verified counts and explicit gaps.
- [ ] Investigate lower-rated cards and coverage across Bronze/Silver/Gold; do not assume high-profile cards represent full coverage.
- [ ] Keep concepts and unreleased placeholders separately documented; do not blanket-exclude Pro Player items.

### P3 — Independent verification and data quality
- [ ] Independently cross-check each item against a second source where possible.
- [ ] Record discrepancies at field level, including source and reason.
- [ ] Do not promote `source-transcribed` to `cross-checked` without actual corroboration.
- [ ] Validate all six stats against the exact card version, not merely the player's base card.
- [ ] Validate player/club/league/nation links against the pinned Stage 1 roster while preserving historical item-specific club data where transfers make it differ.
- [ ] Check item-level identity collisions and repeated versions.
- [ ] Generate coverage and discrepancy reports.

### P4 — Artwork and rights
- [ ] Identify source and rights/permission status for every artwork family.
- [ ] Do not bundle or redistribute scraped card art unless usage rights permit it.
- [ ] Where rights are unclear, use original game-generated designs or text-only placeholders until resolved.
- [ ] Document attribution/permission and technical asset provenance.

### P5 — Acceptance gate
Stage 2 can be marked accepted only when:
- [ ] All in-scope campaign types have been inventoried.
- [ ] All source-observed item rows have been imported and reconciled, with documented treatment of duplicates and exclusions.
- [ ] Coverage is assessed across all rating tiers and the full FIFA 17 roster, with known gaps explicitly quantified.
- [ ] Every catalogue record passes schema and roster-link validation.
- [ ] Every record has traceable provenance and a defensible evidence status.
- [ ] Conflicting source fields are resolved or remain explicitly flagged and excluded from gameplay where necessary.
- [ ] The audit script and tests run successfully in Node/CI.
- [ ] Artwork rights are resolved or unlicensed artwork is excluded.
- [ ] The final report states what is complete, what is missing, and any remaining limitations.
- [ ] Nik explicitly accepts Stage 2.

## 9. Next-chat exact continuation instructions

When continuing this project in a new chat:

1. Read this file first: `docs/STAGE2_MASTERPLAN.md`.
2. Confirm the current branch head and working tree before editing.
3. Stay on `stage2/fut-card-catalogue`; never modify the Career Mode Showdown repository or Pack Game `main`.
4. Inspect the current catalogue and reports before changing schemas or data.
5. First priority is to test whether Work-mode browser access or a structured historical FIFA 17 card export is now available. Do not ask Nik to repeat the project rules.
6. If access is available, start a small reproducible pilot extraction (one complete campaign/week or a well-defined archive slice), save the raw source, import it, audit it, and update this masterplan with exact counts and evidence.
7. If access is still unavailable, implement/strengthen the importer, reconciliation, and audit pipeline without fabricating catalogue entries. Record the blocker and next access requirement.
8. At the end of every work session, update this file with:
   - date/time;
   - branch and commit SHA;
   - files changed;
   - tests/checks run and exact outcomes;
   - verified catalogue counts by evidence status and campaign (when available);
   - unresolved discrepancies/blockers;
   - one precise next action.

## 10. Work log

### 2026-12-15 — continuation checkpoint
- Reconfirmed the Stage 2 baseline from the prior handoff: 22 starter card records across 12 players; 7 cross-checked and 15 source-transcribed.
- Rechecked public leads: WeFUT FIFA 17 database, FUTBIN FIFA 17 player database, historical `kafagy/fifa-FUT-Data` FIFA17 CSV, current FUT-DB API documentation, and an unofficial FUTBIN SDK.
- No newly verified bulk FIFA 17 item-level card export was established by this research. The historical CSV is a player-data/stat cross-check lead, not a version-complete item archive; the current FUT-DB API's historical FIFA 17 coverage is unverified.
- No new card records were added because search snippets do not establish enough exact item-level facts to create trustworthy records.
- Added and re-fetched this persistent continuation document successfully. File blob SHA: `ad2eda41fd0384cc6a5303013e35c69f347ba77c`. Masterplan commit: `c3a0f951aeb8f500f934fa38e69b94e1a212128b`.
- Inspected the current catalogue JSON, audit script, and coverage report on the working branch. The catalogue remains 22 items / 12 players; the validator checks unique IDs, FIFA version, roster links, taxonomy, ratings, positions, six stats, source presence, and verification status. It does not itself establish archive completeness or artwork rights.
- No Node execution environment or bulk historical archive export was available in this step, so no test-run claim or new card data is recorded.
- Latest masterplan update commit before this log entry: `dc551155108461cc79d15e6a19cbea3bef9073e7`.
- Next action: test Work-mode browser or obtain a structured FIFA 17 card-item export; otherwise build the importer/reconciliation tooling while preserving the evidence boundary.


## 2026-12-15 continuation checkpoint — FifaRosters item chain
- Discovered and inspected the FifaRosters FIFA 17 FUT Players List, which reports 18,805 mixed FUT item rows, 25 per page. This is not a special-only total or a proven complete archive.
- Followed Cristiano Ronaldo's “Other FUT 17 Versions” chain and recorded eight separate item IDs, labels, ratings and positions. Three linked detail pages yielded six face stats; five are still missing full detail-page capture.
- Added discovery-only file: `data/fifa17/fifarosters-discovery-sample.json`.
- Updated research, coverage, and source inventory documents. Production catalogue remains at 22 items; no discovery-only item has been promoted.
- Latest changes on this branch are committed. Continue from the next action in canonical `/MASTERPLAN.md` on `main`: investigate the FifaRosters list/detail underlying data endpoint or a reproducible HTTP export; implement checkpointed pagination and reconciliation if feasible.
- Do not mark Stage 2 complete. The full item archive, complete fields, coverage reconciliation, and artwork provenance remain open.

### 2026-12-15 — Stage 2 continuation: second FifaRosters route
- Rechecked live repository state and confirmed `stage2/fut-card-catalogue` remains the research branch. Production catalogue remains 22 records (7 cross-checked, 15 source-transcribed); no new item records were promoted.
- Found a second FifaRosters route: https://fifarosters.com/fut-search.php?v=17. Public indexing identifies it as “FUT Player Search FIFA 17” and exposes filters for player name, nation, league, club, position, rating, and card color.
- The same search interface's indexed pages for other game versions show paginated player rows containing overall, position, and all six face stats. The FIFA 17 result body, page count, pagination request parameters, and exact `futid` links were not retrievable in this session. This is a promising route to inspect, not a verified export.
- Updated the Stage 2 research report, coverage report, and source register. Coverage counts and the production catalogue are unchanged.
- No extractor or automated tests were added because the actual FIFA 17 request/response shape is still unknown; writing a parser against guessed markup or parameters would be premature.
- **Next exact action:** inspect `fut-search.php?v=17` in a browser/HTTP session; capture the first page's raw response, pagination controls/requests, and one linked detail row. Compare it against the Ronaldo `futid` sample and the starter catalogue. If repeatable, design a checkpointed, rate-limited exporter that saves immutable raw pages before normalization.

### 2026-12-15 — Stage 2 access check and commit verification
- The new Stage 2 research checkpoint was committed on `stage2/fut-card-catalogue` as `d3b38bc1502ac36edda498ee3509b3dfef57c76c`; the corresponding canonical `main` masterplan update was committed as `acbd5ecd2ef609e8c0cd1b2a671aeaa4cfed78f6`.
- Rechecked the source access path. The connected Browser tool could not access the originating browser context in this session, and direct page opening through the public web reader returned an access error for FifaRosters. No page source, XHR request, API endpoint, or raw response was captured.
- Repository checks: fetched the updated source register and parsed it as JSON during the update; fetched the production catalogue and confirmed it remains the same 22-record file. No Node runtime tests were run.
- The new FUT Search route remains a lead only. No data rows, campaign counts, or card records are added from it.
- **Next action:** regain an authorized browser/HTTP capture session and inspect `https://fifarosters.com/fut-search.php?v=17`; capture raw page one and its pagination request before implementing extraction code.
### 2026-12-15 — FifaRosters TOTW archive detail capture
- Directly opened `https://www.fifarosters.com/totw?v=17`: the page identifies FIFA 17, exposes week filters for TOTW 1–42, and reports 1,140 rows with 25 displayed per page. Treat 1,140 as a source-reported row count, not a unique-card count.
- Followed four first-page item links to detail pages and captured four exact item IDs and six face stats: Messi 97 ST (`218261831`), Neymar 97 LW (`251849111`), a second Neymar 97 LW (`151185815`), and Lewandowski 96 ST (`251846785`). Stored in `data/fifa17/fifarosters-totw-page1-discovery.json`; all four remain discovery-only.
- Important: Neymar's two 97 LW TOTW items are distinct `futid` values with different face stats. Do not deduplicate by player/rating/position.
- Cross-checked linked player IDs against pinned roster `170002`: all four player IDs resolve. Found player-bio discrepancies: FifaRosters age vs roster age (Messi 30/29, Neymar 25/24, Lewandowski 29/27); one Neymar detail page says Paris Saint-Germain while the pinned FIFA 17 roster says FC Barcelona, and the page pairs PSG with Spain Primera Division. Use pinned roster fields for player clues unless independently reconciled.
- Updated source register, research report, and coverage report. Production catalogue remains 22 items; no Stage 2 acceptance claim. Page 2 link is visible but its target was inaccessible to the public reader; full archive extraction remains pending.
- **Next exact action:** establish repeatable capture of all TOTW archive pages / weeks and collect unique futid values, then compare against the 1,140 source-reported rows and existing catalogues. Keep immutable raw page captures and discovery batches separate from production.
### 2026-12-15 — TOTS and Legends archive checks
- Verified FifaRosters FIFA 17 TOTS archive at `https://www.fifarosters.com/tots?v=17`: 401 source-reported rows, 25 displayed per page. Captured one detail-linked Messi 99 RW TOTS item (`futid=151152967`) with all six face stats in `data/fifa17/fifarosters-tots-page1-discovery.json`.
- Verified FifaRosters FIFA 17 Legends archive at `https://www.fifarosters.com/legends?v=17`: 76 source-reported rows, 25 displayed per page. No detail item IDs captured yet.
- Messi TOTS detail bio age 30 conflicts with pinned roster age 29; pinned roster remains authoritative for game clue age unless reconciled.
- These counts are campaign archive row counts, not unique items; do not add them to TOTW or mixed-list totals. No new production records promoted.
- Next: systematically capture page rows and linked detail IDs from each archive, beginning with TOTW weeks and TOTS; keep overlaps keyed by source-specific futid.
### 2026-12-15 — TOTY archive and second TOTS batch
- Opened FIFA 17 TOTY archive. It displays 11 item links (Ronaldo, Neuer, Suárez, Messi, Ramos, Modrić, Piqué, Kroos, Iniesta, Marcelo, Dani Alves). Followed Suárez 98 ST (`futid=84062660`) and Messi 98 RW (`67266887`) detail pages; captured all six outfield face stats.
- Inspected Neuer 98 GK detail page but did not add it to the outfield six-stat batch: GK cards expose DIV/HAN/KIC/REF/SPD/POS, which is not the six-stat outfield data contract. If GK items are ever included, define a separate GK stats model.
- Verified TOTS page 1/2 pagination: 401 reported rows, 25 per page, six pages; page 2 represents rows 26–50. Followed detail pages for Neymar 98 LW (`184740247`), Lewandowski 98 ST (`218292353`), Robben 95 RM (`167781174`), and Kane 94 ST (`251860366`).
- Added `data/fifa17/fifarosters-toty-tots-discovery-batch2.json` with six records (2 TOTY, 4 TOTS). All six have unique futid, complete six face stats, and player IDs resolving against pinned roster 170002. Structural check only; no independent verification or production promotion.
- Current sampled discovery across TOTW/TOTS/TOTY is 11 items (4/5/2). This is not exhaustive coverage; production catalogue remains 22 items.
- Updated source register, research report, coverage report, and this Stage 2 masterplan. Next: capture all TOTY outfield detail pages, complete six TOTS pages, then Legends and the 42 TOTW weeks.
### 2026-12-15 — TOTY outfield extraction expanded
- Captured seven additional TOTY detail pages: Ramos (`84041942`), Modrić (`67285867`), Piqué (`50484377`), Kroos (`50514169`), Iniesta (`50331689`), Marcelo (`84062756`), and Dani Alves (`84032610`). Added to `data/fifa17/fifarosters-toty-discovery-batch2.json`.
- Nine of 11 visible TOTY archive items now have outfield details across two batches. Neuer is a GK card with a different stat schema; Ronaldo detail was inaccessible. Archive completeness is not proven.
- Structural validation over 17 sampled TOTW/TOTS/TOTY records: 17 unique `futid` values, each with six integer 0–99 face stats and player ID resolving against pinned roster 170002. Structural check only, not independent value verification.
- Updated archive source register, research report, coverage report, and Stage 2 handoff. Production catalogue remains at 22 records and is unchanged.
### 2026-12-15 — Ronaldo TOTY item linked to pinned roster
- Revisited the original Ronaldo 99 LW TOTY discovery record (`futid=117461313`) in `fifarosters-discovery-sample.json`. It already had all six face stats but lacked explicit playerId/pinned roster fields.
- Added player ID 20801 and pinned roster clue metadata (age 31, positions LW/LM/ST, club ID 460, nation ID 121).
- Corrected TOTY detail coverage: 10 of the 11 visible TOTY archive items have outfield six-stat detail summaries; Neuer is the GK item requiring a different stats schema.
- Current sampled outfield detail count: 19 (4 TOTW + 5 TOTS + 10 TOTY). This is not exhaustive coverage. Run a combined structural validation across all 19 next; prior validation covered 17 rows in three newer files only.


### 2026-12-15 — Combined discovery validation
- Re-fetched all five discovery JSON files plus pinned roster snapshot 170002 and ran a combined in-memory structural check over records carrying six face stats and explicit player IDs.
- Result: 19 outfield discovery records, 19 distinct FifaRosters `futid` values, all six stat keys present, all stat values integer 0–99, and all player IDs resolve in the pinned roster. No duplicate source item IDs were found across these samples.
- All 19 sampled cards rate 75+, so this sample currently exercises only the Gold tier. Bronze/Silver special-card coverage remains unproven and is a required follow-up. This validation did not run the repository's Node audit script and did not independently cross-check every stat against a second provider.
- The 19 items are discovery-only. Production catalogue remains 22 records; no promotion performed.
### 2026-12-15 — iMOTM Silver tranche and campaign inventory
- Verified iMOTM archive reports 58 rows over three pages. Page 3 shows final rows 51–58. Captured five outfield detail items: Zambo Anguissa 73 CM (`67336100`), Jordan Morris 72 ST (`50557683`), Darren Mattocks 71 ST (`50538278`), Marcel de Jong 71 LW (`50496229`), Marcos Ureña 70 ST (`67311760`). Saved in `data/fifa17/fifarosters-imotm-page3-discovery.json`.
- All five new iMOTM items are Silver tier (65–74). Their FifaRosters bio ages differ from pinned roster ages; pinned roster metadata is stored for clue use. De Jong's item position LW differs from his pinned roster position list LB/LM; preserve card position separately.
- Additional archive inventory: FUT Birthday 23 rows; TOTT 45 rows across two pages; FUTTIES 30 rows across two pages; Movember campaign confirmed but no count. TOTT/FUT Birthday/FUTTIES have not had detail IDs captured in this tranche.
- Tier coverage now Gold + Silver. No validated Bronze outfield special item yet. Do not mistake Zambo Anguissa's 58 CM alternate version for an iMOTM item.
- Updated source register, research report, coverage report. Production catalogue remains 22 items; new records remain discovery-only.
### 2026-12-15 — TOTW17 low-rating sample
- Inspected `https://www.fifarosters.com/totw.php?totw=17&v=17`: 23 players, including four 64-rated outfield rows (R. Santos, K. Guthrie, E. Harrison, M. Godden). Captured their source item IDs, linked player IDs, stats, and detail URLs in `data/fifa17/fifarosters-totw17-low-rating-discovery.json`.
- The four linked detail pages were inaccessible; classify these as archive-row-only, not detail-verified. Do not promote to production until details or a second provider confirms them.
- Filtered TOTS result pages show additional 64-rated cards, demonstrating rating-tier bias in the unfiltered first page. Need deduplication against the main 401-row TOTS archive.
- Current candidate discovery sample: 28 outfield rows, 19 Gold + 9 Silver (5 detail-captured iMOTM, 4 archive-row-only TOTW17). No Bronze 45–64 special outfield item validated.
- Production catalogue remains 22 records. Stage 2 remains open.


### 2026-12-15 — Combined 28-row validation
- Re-fetched seven discovery JSON files plus pinned roster snapshot 170002 and ran a combined in-memory check over all records with six face stats and explicit player IDs.
- Result: 28 candidate outfield rows, 28 unique FifaRosters `futid` values, six required stat keys present, all stat values integer 0–99, and all linked player IDs resolve in the pinned roster.
- Tier distribution: 19 Gold (75+) and 9 Silver (65–74); no Bronze (45–64) special outfield record in this sample. Capture provenance: 24 detail-page captures and 4 archive-row-only TOTW17 entries whose detail pages could not be opened.
- Campaign split: 10 TOTY, 8 TOTW, 5 TOTS, 5 iMOTM. Counts refer only to current sampled records, not archive totals.
- This is structural validation, not independent source cross-checking, archive completeness proof, or execution of the repository Node audit. Production catalogue remains 22 records and unchanged.


### 2026-12-15 — TOTS page 2 extraction and deduplication
- Opened `https://www.fifarosters.com/tots.php?pageNum=2&v=17`; confirmed rows 26–50 of the 401-row archive. Followed four item links.
- Robben 95 RM (`167781174`) and Kane 94 ST (`251860366`) already existed in `fifarosters-toty-tots-discovery-batch2.json`; recorded as duplicate sightings, not additional records.
- Added two new detail records: Icardi 94 ST (`184750775`) and Kroos 94 CM (`100845817`) in `data/fifa17/fifarosters-tots-page2-discovery.json`.
- Revalidated eight discovery files against pinned roster 170002: 30 rows, 30 unique futid, six valid 0–99 face stats each, all player IDs resolve. 26 detail captures + 4 archive-row-only; 21 Gold, 9 Silver, no Bronze. Campaign split: TOTY 10, TOTW 8, TOTS 7, iMOTM 5.
- Production catalogue remains 22 records; no promotion. Full TOTS archive extraction and independent cross-check remain open.


### 2026-12-15 — TOTS page 3 detail capture and combined validation
- Opened `https://www.fifarosters.com/tots.php?pageNum=3&v=17` (rows 51–75 of 401). Two linked detail pages succeeded: Iago Aspas 92 ST (`151187573`) and David Luiz 92 CB (`117620456`). Four attempted links returned reader access errors. Saved two new records in `data/fifa17/fifarosters-tots-page3-discovery.json`.
- Combined validation across nine discovery files: 32 records, 32 unique `futid`, all six face stats integer 0–99, all player IDs resolve in pinned roster 170002. 28 detail captures + 4 archive-row-only. Tiers: 23 Gold, 9 Silver, no Bronze. Campaigns: TOTY 10, TOTW 8, TOTS 9, iMOTM 5.
- TOTS pages 1–3 are now directly inspectable via pageNum; only selected linked details have been captured, and several page 3 links were inaccessible. Full archive extraction remains open. Production catalogue remains 22 and unchanged.


### 2026-12-15 — TOTS page 4–5 extraction and 41-item validation
- Page 4 (rows 76–100): added Acuña 90 LM (`100887630`), Al Soma 90 ST (`134441355`), Salah 90 RM (`167981491`), Ziyech 90 CM (`151203614`).
- Page 5 (rows 101–125): added Quaresma 90 RM (`83906855`), Eto'o 90 ST (`151004620`), Mbappé 89 ST (`168003907`), Talisca 89 CAM (`84098603`), Werner 89 ST (`134429916`). Saved in page4/page5 discovery JSONs. Some selected links were inaccessible.
- Opened TOTS listing pages 4–9 (rows 76–225); visible ratings remain Gold (87–91). This is not a full archive rating-distribution analysis.
- Combined validation across 11 discovery files: 41 records / 41 unique futid; all six stats integer 0–99; all roster IDs resolve. 37 detail captures + 4 archive-row-only; 32 Gold, 9 Silver, no Bronze. Campaigns: TOTY 10, TOTW 8, TOTS 18, iMOTM 5.
- Production catalogue remains 22; no discovery-only promotion. Full TOTS archive and independent verification remain open.


### 2026-12-15 — pagination metadata correction and audit execution note
- Corrected the TOTS source-register pagination metadata: 401 reported rows at 25/page imply 17 pages if page size is stable; pages 1–9 have been directly opened in this session. The prior 'six pages' note was stale and has been removed. Exact last page still needs confirmation.
- Structural validation was performed in-memory after fetching the 11 discovery files and pinned roster via GitHub. Node 22 is present in the local container, but a direct clone of the GitHub repository failed because the container could not resolve github.com. Therefore `scripts/audit-fut-card-catalogue.mjs` and repository tests were not executed. Do not claim Node/CI test success.
- Current combined discovery result remains 41 rows / 41 unique futid; 37 detail-page and 4 archive-row-only; 32 Gold, 9 Silver, no Bronze. Production catalogue unchanged at 22.

### 2026-12-15 — TOTS archive continuation: pages 5, 6 and 8
- Opened page 5 (rows 101–125), page 6 (126–150), and page 8 (176–200) of the TOTS archive. Page 7 could not be opened. Observed ratings: page 5 89–90, page 6 88–89, page 8 87. The visible sample remains Gold tier; no claim about full archive rating distribution.
- Captured three page-6 detail records in `data/fifa17/fifarosters-tots-page6-discovery.json`: Hirving Lozano 88 LW (`84108072`, player 221992); Youri Tielemans 88 CM (`84102473`, player 216393); Bruno Soriano 89 CM (`67292984`, player 184120). Each has six face stats and a linked pinned roster row.
- All three FifaRosters bio ages are one year higher than pinned roster ages. Pinned roster ages are retained for game clue data; card positions are preserved separately.
- Discovery inventory now stands at 44 unique source `futid` values by adding these three captures to the previously validated 41. This incremental count has not yet been revalidated across all 12 discovery files; do not report it as a new full structural audit. Estimated evidence split is 40 detail captures + 4 archive-row-only, campaigns TOTY 10, TOTW 8, TOTS 21, iMOTM 5.
- Production catalogue remains 22 records; no discovery-only records promoted. No Node audit/test run in this continuation.
- Next exact action: re-fetch all 12 discovery JSON files plus pinned roster 170002 and run a combined structural check; then continue TOTS pages 7 and 9–17, capture lower-rated Silver/Bronze items, and continue TOTW/campaign extraction.


### 2026-12-15 — combined discovery inventory recheck after TOTS page 6
- Re-fetched all 11 discovery JSON files on `stage2/fut-card-catalogue` and the pinned roster snapshot 170002; parsed the JSON and checked source-ID uniqueness, six-stat shape/range, and roster-ID linkage.
- Inventory: 44 records / 44 unique FifaRosters `futid` values. Evidence status: 35 full detail-page captures with six face stats; 4 archive-row-only records with six face stats; 5 title/item-ID-only captures without full six-stat payload.
- Validation: 39 records have six integer 0–99 face stats; 37 player IDs resolve in pinned roster 170002; 37 records have both six valid stats and a resolved roster link. Seven records still lack a resolved player ID. Two of the 35 full detail captures are among those seven unlinked records. This corrects the too-broad prior shorthand that described all 44 as fully structurally validated.
- Campaign inventory across all 44 source IDs: TOTY 3, TOTS 22, Record Breaker 1, CMOTM 1, TOTW 11, Regular 1, iMOTM 5. The Regular item is not a special card. These counts describe current sample files only.
- Tier inventory across 44 items: 35 Gold, 9 Silver, 0 Bronze. The four Silver archive-row-only TOTW17 items remain lower-confidence than detail captures. No Bronze special-card item has been validated.
- Production catalogue remains 22 records (7 cross-checked, 15 source-transcribed); no discovery-only record promoted. Node audit and CI tests were not run.
- Next action: resolve the seven missing player IDs or explicitly quarantine those rows; then continue TOTS pages 7 and 9–17 and obtain item-level independent cross-checks. Keep the masterplan current.


### 2026-12-15 — TOTS lower-tier discovery and 48-item inventory recheck
- Inspected TOTS pages 9–16 (pages 1–6 and 8–16 have now been directly inspected; page 7 and page 17 remain inaccessible). Page 12 shows 74-rated entries, page 15 shows 64-rated entries, and page 16 shows 64-rated entries.
- Added three page-12 archive-row-only 74-rated TOTS items (Benlamri `50567147`, Theo Hernández `67341520`, Ascacíbar `50563892`) and one full detail-page capture for Konrad Laimer 64 CM (`50557023`) from page 16. Laimer's source label is TOTS Bronze, but Pack Game's rating tier is Silver at 64. A distinct 63 CM Laimer version must remain separate.
- Added/updated discovery files: `fifarosters-tots-page12-silver-discovery.json`, `fifarosters-tots-page16-laimer-discovery.json`. Resolved all seven Ronaldo sample entries to pinned roster player ID 20801 from their exact detail URLs.
- Revalidated all 13 discovery JSON files against pinned roster 170002: 48 records / 48 unique source `futid`; 36 full detail captures, 7 archive-row-only, 5 title/item-ID-only; 43 records have six integer 0–99 face stats; all 48 player IDs resolve; 43 have both six valid stats and a resolved roster link; no duplicate source IDs.
- Sample campaigns: TOTY 3, TOTS 26, Record Breaker 1, CMOTM 1, TOTW 11, Regular 1, iMOTM 5. Rating bands: 35 Gold, 13 Silver, no Pack Game Bronze (45–64). These are discovery sample counts, not archive totals.
- The 401-row TOTS archive implies 17 pages at 25/page, but page 17 could not be opened; final row remains unverified. Page 7 also remains inaccessible.
- Production catalogue remains 22 records (7 cross-checked, 15 source-transcribed). No discovery-only promotion. Node audit and repository tests were not run.
- Next exact action: inspect page 17 with another capture path, then resolve remaining 5 title/ID-only entries with missing stats and independently cross-check the 7 archive-row-only entries before expanding production.


### 2026-12-15 — TOTS page 17 confirmed and final-row detail captured
- Reopened page 17 using reordered query parameters: `https://www.fifarosters.com/tots.php?v=17&pageNum=17`. It explicitly reports 401 of 401 and shows one final row, confirming 17 pages at 25 rows/page with a single last item. Page 7 remains inaccessible.
- Captured Pablo Guiñazú 64 CDM (`futid=50493116`, player 161468) from the final row and linked detail page. Saved in `data/fifa17/fifarosters-tots-page17-guinazu-discovery.json`. FifaRosters labels the card TOTS Bronze; Pack Game's rating band places 64 in Silver. Preserve card-color label and game tier separately.
- Revalidated all 14 discovery files against pinned roster 170002: 49 records / 49 unique source `futid`; 37 full detail captures, 7 archive-row-only, 5 title/item-ID-only; 44 records with six integer 0–99 stats; all 49 player IDs resolve; 44 have both valid stats and resolved player links; no duplicate IDs.
- Sample counts: campaigns TOTY 3, TOTS 27, Record Breaker 1, CMOTM 1, TOTW 11, Regular 1, iMOTM 5; rating bands 35 Gold, 14 Silver, no Pack Game Bronze. Sample-only, not archive totals.
- Production catalogue remains 22 records (7 cross-checked, 15 source-transcribed). No discovery-only promotion. No Node audit or repository tests run.
- Next exact action: resolve the five title/item-ID-only records with missing six-stat payloads and independently cross-check the seven archive-row-only records. Then broaden other campaign coverage and only promote items after evidence review.


### 2026-12-15 — Owner-confirmed rating boundary correction
- Nik clarified that rating 64 is Bronze. Canonical Pack Game bands: Bronze 45–64, Silver 65–74, Gold 75–99.
- Recounted pinned roster 170002: 7,040 Bronze, 8,470 Silver, 2,087 Gold (17,597 total).
- Recalculated the 49-item discovery sample: 6 Bronze, 8 Silver, 35 Gold. All 49 discovery records now include a derived `packGameTier`; original source `cardLabel` is preserved independently.
- Updated the player normalizer, player audit script, boundary tests, Stage 1 audit docs and discovery files. Node tests have not yet been executed; do not claim runtime test success.
- Next: continue Legend/FUT Birthday/TOTT item extraction, preserve non-roster Icon link limitations, and resolve incomplete discovery records.


### 2026-12-15 — FUT Birthday and Legends sample expansion
- Captured five full FUT Birthday detail records (Eto'o, David Villa, Fernando Torres, David Luiz, Nani) from the 23-row archive. All five link to pinned roster 170002 and have six face stats. Their source profile ages are each one year higher than pinned roster ages; use pinned roster clue data.
- Captured one 91 ST Marco van Basten Icon/Legend detail record from the 76-row Legends archive. It has six stats but its source player ID 192181 does not resolve in pinned roster 170002. Quarantine it from game use until an identity/metadata mapping is justified.
- Latest 16-file discovery inventory: 55 unique source item IDs; 43 full detail captures, 7 archive-row-only, 5 title/item-ID-only; 50 six-stat records; 54 roster-linked; 49 with both full stats and a roster link; no duplicate IDs.
- Correct tier sample: 6 Bronze, 8 Silver, 41 Gold using Bronze 45–64, Silver 65–74, Gold 75+.
- Campaign sample: TOTY 3, TOTS 27, Record Breaker 1, CMOTM 1, TOTW 11, Regular 1, iMOTM 5, FUT Birthday 5, Legend 1. Sample only.
- Production catalogue remains 22 records. No new discovery-only records promoted. Stage 2 remains open.


### 2026-12-15 — FUT Birthday expanded to ten detail captures
- Added five more FUT Birthday records: Daniel Sturridge 86 ST (`50503481`), Ashley Cole 86 LB (`50365727`), Antonio Candreva 85 RW (`50504869`), Luis Muriel 84 ST (`84085190`), and Emmanuel Emenike 84 ST (`50531483`). All five resolve to pinned roster 170002 and have six face stats. Four profile ages differ from pinned roster by one year; Emenike matches.
- FUT Birthday sample is now 10 of 23 rows.
- Latest 16-file inventory: 60 unique `futid`, no duplicates; 48 full detail captures, 7 archive-row-only, 5 title/ID-only; 55 complete six-stat records; 59 roster-linked; 54 with both stats and roster link. Van Basten Legend is the one unlinked item.
- Correct rating tiers: 6 Bronze, 8 Silver, 46 Gold under Bronze 45–64 / Silver 65–74 / Gold 75+.
- Added `scripts/audit-fifarosters-discovery.mjs`; it has not yet run under Node.
- Production catalogue remains 22. No discovery promotion.


### 2026-12-15 — Team of the Tournaments detail sample
- Captured five TOTT page-1 outfield detail records: Ibrahimović 95 ST (`151036180`), Neymar 94 LW (`84076951`), Messi 94 RW (`50489671`), Lewandowski 92 ST (`84074625`), Dybala 91 ST (`218314918`). All five resolve to pinned roster 170002 and have six face stats; source ages are one year above pinned roster ages.
- TOTT archive reports 45 rows across two pages; 40 remain unextracted. Goalkeepers use a different attribute schema and are excluded from the six-outfield-stat batch.
- Latest 17-file inventory: 65 unique source IDs; 53 full detail captures, 7 archive-row-only, 5 title/ID-only; 60 six-stat records; 64 roster-linked; 59 with both stats and roster link; no duplicate IDs.
- Pack Game tiers: 6 Bronze, 8 Silver, 51 Gold. Sample campaigns include TOTT 5 and FUT Birthday 10; see coverage report for full sample split.
- Production catalogue remains 22; no discovery promotion.


### Discovery audit script scope correction (2026-12-15)
- The discovery validator's file filter was corrected to include every `fifarosters-*discovery*.json` file, including `fifarosters-discovery-sample.json` and `fifarosters-toty-tots-discovery-batch2.json` (the earlier suffix-only filter would have missed these two files).
- Latest manual combined in-memory validation remains 17 files / 65 unique `futid` values: 53 full detail, 7 archive-row-only, 5 title/ID-only; 60 six-stat records, 64 roster-linked, 59 with both; no duplicate IDs or tier mismatches.
- Node execution remains pending.


### 2026-12-15 — TOTT page 2 and 70-item discovery inventory
- Added five TOTT page-2 details: Aboubakar 86 ST, Giuliano 86 ST, Džeko 86 ST, Mahrez 86 RM, Varane 86 CB. All five resolve to pinned roster 170002 and have six face stats; source ages are one year higher than pinned roster ages.
- TOTT sample is now 10 of 45 rows; 35 remain uncaptured. Page 2 reports “Showing 26–50 of 45 players,” an archive pagination inconsistency retained in notes.
- Revalidated 18 discovery files: 70 unique source IDs; 58 full detail, 7 archive-row-only, 5 title/ID-only; 65 six-stat records; 69 roster-linked; 64 with both stats and roster link; no duplicates or tier mismatches. Van Basten Legend remains the sole unlinked item.
- Correct Pack Game tiers: 6 Bronze, 8 Silver, 56 Gold. Production catalogue remains 22.

### 2026-12-15 — Expanded FIFA 17 campaign taxonomy and artwork catalogue checkpoint

- Added `docs/FIFA17_CAMPAIGN_COVERAGE_MATRIX.md`: expanded the FIFA 17 family inventory using the WeFUT FIFA 17 type filters, FIFAUTeam's FIFA 17 card guide, FifaRosters' FIFA 17 card-style selector, and original EA campaign announcements.
- Explicitly covered the six normal card designs (Rare/Non-Rare Bronze, Silver, Gold) and special families: TOTW, TOTY, TOTS, MOTM, iMOTM, Confederation MOTM, Hero, Award Winner, POTM/POTY, Record Breaker, OTW, Halloween/Ultimate Scream, Movember, St. Patrick's Day, FUT Birthday, FUTTIES nominee/winner, TOTT/Group Stage, Legends, FUT Champions tiers, SBC/Squad Builder/Premium SBC, The Journey/Storymode, and Pro Player.
- Added `data/fifa17/card-artwork-manifest.json`: 6 normal design targets, 23 special-style reference targets, five existing repository image references, required provenance/rights fields, and acquisition/recreation rules.
- Important finding: five existing files named `card_bronze.jpg`, `card_silver.jpg`, `card_gold.jpg`, `card_black.jpg`, and `card_blue.jpg` exist in the Pack Game asset tree, but their role and provenance are not authenticated as original FIFA 17 card-front templates. Do not present them as official card fronts until visually inspected.
- Expanded `data/fifa17/fut-card-types.json` with Confederation MOTM, Squad Builder Reward, FUT Champions tier aliases, and source-label alias guidance. Linked the new documents from `docs/FIFA17_FUT_CARD_CATALOGUE.md`.
- Updated `docs/STAGE2_COVERAGE_REPORT.md` with this checkpoint. Existing counts remain: 22 production starter records and 70 unique discovery source IDs across 18 files. Discovery items remain separate and are not promoted automatically.
- Structural check in this session: taxonomy JSON, artwork manifest JSON, and starter card JSON parse successfully; 24 taxonomy families; 6 normal artwork targets; 23 special design targets; 22 unique starter card IDs; no duplicate starter IDs; no out-of-range overall values.
- Branch head after this checkpoint: `af2f92b2b5137963a47014c21c4cec7631d09143`. Pack-Game `main` remains unchanged at `31420d65c8de1da23f48d77944e8c88ce1060db7`.
- **Still open:** complete bulk extraction and reconciliation of the 18,805-row mixed FUT list; extract remaining TOTW/TOTS/TOTT/Legends/FUT Birthday/FUTTIES/iMOTM and all other supported types; resolve the unlinked Legend; independently cross-check production card metadata; visually inspect existing JPGs; acquire/authenticate original design references or create lawful original template artwork; run Node validators and test full campaign/tier coverage.

### 2026-12-15 — Mixed archive extraction pipeline and schema hardening

- Confirmed the FifaRosters FIFA 17 FUT search exposes explicit Color/type filters for all six normal designs and the major special families, including Green Team, Icon/Legend, MOTM, Hero, TOTY, Record Breaker, iMOTM, FUTTIES/Winner, FUT Champions tiers, Confederation MOTM, Squad Builder Reward/Premium, Journey Reward, OTW, Movember, Ultimate Scream, TOTT, Award Winner, and FUT Birthday. Concept Card is visible but excluded from released-item inventory.
- Confirmed the mixed FIFA 17 FUT list reports 18,805 rows and 25 rows per page. 753 pages is only a mathematical estimate; no full crawl is claimed.
- Added `data/fifa17/fut-archive-extraction-queue.json`, which records source filter labels, known archive counts, sample coverage, and next actions without summing overlapping archives.
- Hardened `data/schemas/fifa17-fut-card.schema.json`: added sourceItemId (source futid, distinct from playerId), campaignDetail, itemVariant, and separate goalkeeperStats.
- Mapped the source label Green Team provisionally to the St. Patrick's Day family while retaining the exact source label for each item.
- Added `scripts/build-fut-card-discovery-index.mjs` to consolidate discovery files by source item ID, retain source provenance, compute Bronze 45–64 / Silver 65–74 / Gold 75+ tiers, and flag conflicting metadata. Generated index remains discovery-only.
- The production catalogue remains 22 records; discovery inventory remains 70 source IDs across 18 files at the last audited checkpoint. No production promotion was performed.
- Next: obtain complete page/filter exports or item-detail links for each type; populate sourceItemId for all items; reconcile campaign archive IDs against the mixed list; extract goalkeeper items using goalkeeperStats; verify lower-rated special cards; inspect artwork assets and collect references.

### 2026-12-15 — FIFA 17 card artwork reference audit

- Identified a historical image of the six FIFA 17 base designs (Non-Rare/Rare Bronze, Silver and Gold) in FIFPlay's article reproducing EA's official reveal.
- Added official/historical visual references for FIFA 17 TOTW, OTW Winter, Movember and FUT Birthday, plus a TOTS reference. URLs and reference-only rights status are in `data/fifa17/card-artwork-manifest.json`.
- Visually opened the five existing local JPGs. `card_bronze.jpg`, `card_silver.jpg`, and `card_gold.jpg` are generic metallic frames; `card_black.jpg` and `card_blue.jpg` are generic special frames. None is an exact match for the FIFA 17 base/special reference set. Their source and reuse rights remain unknown.
- Added `docs/FIFA17_ARTWORK_REFERENCE_AUDIT.md`. Research reference checkpoint is complete; actual clean original/reusable templates are not. Do not describe existing JPGs as original FIFA 17 artwork.

### 2026-12-15 — Continued Stage 2 final checkpoint for this work session

- Added archive extraction queue with 35 exact source filter labels, archive URLs/counts, sample counts and per-campaign next actions.
- Added source-ID discovery index builder. It is committed but has **not been executed** because the current GitHub connector session can inspect/commit repository files but does not provide a Node runtime against the repository checkout.
- Updated item schema to separate source item ID from player ID and separate goalkeeper stats from outfield stats.
- Inspected all five existing card JPGs visually; none is an authenticated exact FIFA 17 original design. Added six historical/official reference links and a visual audit document.
- Structural re-fetch checks passed: all five JSON files parse; 24 card taxonomy families; 35 source filter labels; six artwork reference entries; schema includes sourceItemId and goalkeeperStats; 22 starter card IDs remain unique with no duplicates.
- The 70-item discovery count remains the last audited source-discovery count; no new item rows were added or promoted during this session. The 18,805 mixed-list crawl remains outstanding.
- Latest branch head at end of this session: `ec5e87c5a64e32d8f38f205f84ab53b424fbfd0a`.
- `main` was not modified.


## 2026-12-15 — Pack Game draw eligibility rule confirmed by Nik

- The live draw pool must contain **every FIFA 17 FUT item rated 75 or higher**, including normal/base items and special/campaign items.
- Eligibility is per exact item version using its own overall rating. If a footballer has a normal card and multiple special cards rated 75+, each qualifying item is independently selectable.
- Items rated below 75 remain in the research catalogue but are excluded from the draw pool.
- Keep Pack Game tiers Bronze 45–64, Silver 65–74, Gold 75+. Do not confuse FUT card rarity/campaign labels with Pack Game tiers.
- Implementation requirement: build the draw pool from item records, filter by fifaVersion = 17 and overall >= 75, and do not deduplicate by playerId. A full draw pool must wait until the catalogue extraction/reconciliation is complete.
- This is a rule update only; it does not change the current 22-record production starter count or imply archive completeness.


## 2026-12-15 — card artwork reference catalogue expanded
- Added a visual reference index to `docs/FIFA17_ARTWORK_REFERENCE_AUDIT.md` covering the six normal designs and visual leads for TOTW, OTW, TOTS, Movember, FUT Birthday, Green Team, Ultimate Scream, Team of the Tournaments, FUT Champions, SBC reward, Record Breaker, Hero/POTM/POTY and Legends.
- Added verified/reference-only image entries to `data/fifa17/card-artwork-manifest.json`. No external image is represented as a licensed reusable game asset.
- Important distinction: normal Common/Rare and Bronze/Silver/Gold are separate axes; six normal base designs exist. Special campaigns may have distinct frames, while some reward families share or tier a frame and need closer visual verification.
- Concept cards are excluded from released-player designs. FUT Champions and SBC rewards are catalogued as reward items even though historical guides describe them as non-pack-found.
- Next artwork task: collect clean single-card close-ups for the remaining special families (Hero, MOTM/iMOTM, FUTTIES, Pro Player, Record Breaker, Legend, Journey, FUT Champions and SBC reward), then make a user review sheet before authoring any reusable Pack Game card templates.


### 2026-12-15 — blank FIFA 17 card-template source hunt
- User clarified the actual deliverable: plain/player-free card faces or background source images for every eligible FIFA 17 item, suitable for the pack-opening animation; completed player cards are not acceptable.
- Searched for blank FIFA 17 templates and special-family PSD/PNG sources. Found one generic PNGKey “Blank Fifa 17 Card” candidate (540×810 PNG, 26 KB), but its page explicitly says **not for commercial use** and does not identify which card family it represents. It is not approved for production.
- Reconfirmed the six normal base styles in the FIFPlay/EA reveal image, but that image is a populated presentation image rather than six clean blank files.
- Identified FifaRosters' FIFA 17 selector as a detailed family index: six normal styles plus TOTW/TOTS tiers, Green Team, Icon/Legend, MOTM, Hero, TOTY, Record Breaker, iMOTM, FUTTIES/Winner, Pro Player, FUT Champions tiers, Confederation MOTM, Squad Builder Reward/Premium, Journey Reward, OTW, Movember, Ultimate Scream, TOTT, Award Winner and FUT Birthday. This is a taxonomy/creator lead, not proof of downloadable blank artwork.
- Found FUTWIZ's FIFA17 card generator and a 2016 YouTube video whose description advertises a full FIFA17 PSD template giveaway. No currently accessible, verified, licensed blank PSD pack was located.
- **Conclusion:** this search did not obtain a complete or production-cleared blank template set. Do not ship the PNGKey candidate (non-commercial restriction), do not use populated player cards as blank templates, and do not assume the old PSD giveaway remains available/licensed.
- Next: inspect the creator's original PSD-giveaway links and the FifaRosters/FUTWIZ generator in a real browser for exportable blank layers. For each family, capture direct source, dimensions, blank-vs-populated status and reuse permission. If no lawful originals exist, author original Pack Game card frames inspired by the FIFA17 look.


### 2026-12-15 — owner narrowed production card artwork scope
- Nik confirmed that normal production card templates should include **Common Gold (Non-Rare Gold)** and **Rare Gold** only. Normal Bronze and Silver templates are not needed because the draw pool is 75+.
- All relevant released FIFA 17 special-card design families remain required. The asset set must contain clean player-free backgrounds suitable for dynamic card population and pack-opening animation.
- Proposed production location: visual-assets/fifa17-card-templates/; each asset needs manifest metadata (family, source URL, dimensions, transparency, owner, license/permission, hash and verification status).
- Investigated public repository thomasrye/fut-cards. Its tree contains FIFA15 and FIFA16 card PNGs/CSS, but no FIFA17 asset folder; README states only that it is a FUT card-type/size collection and does not state a license. Reference/technical lead only; do not copy its artwork into production.
- Rechecked Fuji's 2016 FIFA17 PSD giveaway video description: it lists Common/Rare Gold among the included designs plus IF/TOTW, TOTS, TOTY, Record Breaker, FUTTIES, iMOTM, St Patrick's, Euro iMOTM, MOTM, Pro Player and Legend. A current download archive and reuse permission remain unverified.
- PNGKey's generic blank FIFA17 card explicitly says “not for commercial use”; do not add it to production assets.
- No binary artwork files were added in this checkpoint. Artwork acquisition remains open; do not claim completion until clean player-free files are obtained and their reuse basis is documented, or original Pack Game templates are authored.


### 2026-12-15 — expanded FIFA 17 card-design acquisition pass
- Added `docs/FIFA17_CARD_DESIGN_ACQUISITION_LOG.md` with a consolidated checklist of the FIFA 17 base and special/reward families, source leads, rights gates and next actions.
- New evidence: Fuji's verified 2016 video description advertised a full FIFA 17 PSD giveaway and enumerated base common/rare, IF, TOTS, TOTY, Record Breaker, FUTTIES, iMOTM, St Patrick's, MOTM, Pro Player and Legend designs. The video does not establish that a current PSD download exists or that redistribution is permitted.
- FifaRosters' legacy FIFA 17 selector confirms a broad set of styles including TOTW/TOTS tiers, Green Team, Icon/Legend, MOTM, Hero, TOTY, Record Breaker, iMOTM, FUTTIES/Winner, Pro Player, FUT Champions tiers and Confederation MOTM. Its card generator may produce blank renders, but no reuse permission for official card artwork was verified.
- FUTWIZ's FIFA 17 generator is another inspection lead, not a cleared asset source.
- The acquisition log records additional families to verify: OTW, Movember, Ultimate Scream, FUT Birthday, TOTT, Award Winner, Journey reward and SBC reward variants. Some selector labels may share a visual frame; do not assume one unique template per label.
- **No binary card artwork was added in this pass.** The candidate sources are either populated references/generator output or have unverified rights. PNGKey's blank image remains excluded because its page says not for commercial use.
- Required production templates remain Common Gold and Rare Gold plus every confirmed released FIFA 17 special/reward frame, clean and player-free. No normal Bronze/Silver assets are needed.
- Next: investigate Fuji's original PSD giveaway links and permissions; test FifaRosters blank exports privately; if no redistributable originals are available, create original Pack Game SVG/CSS designs and add the actual binary/renderable assets with hashes and provenance.
- All changes remain on `stage2/fut-card-catalogue`; `main` and the original Career Mode Showdown repository are untouched.


### 2026-12-15 — FIFA 17 75+ special-card family register and original artwork added
- Added `docs/FIFA17_SPECIAL_CARD_CATALOGUE_75_PLUS.md`, separating the complete historical special/reward family register from the still-outstanding item-level list of exact player versions rated 75+.
- The register includes TOTW/IF, TOTY, TOTS, POTM, POTY, MOTM, iMOTM, Heroes, FUTTIES nominee/winner, Record Breaker, Pro Player, OTW, Halloween/Ultimate Scream, Movember, St Patrick's/Green Team, FUT Birthday, TOGS, Legends, Storymode/Journey, FUT Champions rewards and SBC rewards.
- Taxonomy notes: historical FIFAUTeam guide groups POTM/POTY within Heroes; MOTM/iMOTM need visual comparison; TOGS and TOTT labels must not be merged without item-level evidence; Concept cards are excluded; FUT Champions/SBC reward items remain eligible under Nik's all-items rule even though they are not pack-found.
- Added 20 original player-free editable SVG card faces in `visual-assets/fifa17-card-templates/`: Common Gold, Rare Gold and 18 special/reward visual groupings, plus `manifest.json`.
- These are original Pack Game designs using broad color associations and generic geometry, not EA files or exact reproductions. All are 600×840 opaque SVGs with no baked-in portrait, OVR, name, position, nationality, club, badge or stats. They are first-pass backgrounds; visual review, animation integration and legal review remain.
- Source evidence: FIFAUTeam's 2016 FIFA 17 player-card guide and reward-card guide, FifaRosters FIFA17 special-card archive, and Fuji's historical 2016 PSD giveaway video description. The advertised giveaway is not treated as permission or a presently available asset source.
- Still outstanding: extract every actual FIFA17 special item/version with OVR >=75, preserve separate entries for a player's multiple cards, and continue searching for clean redistributable original blank art family by family. Original Pack Game SVGs remain the safe fallback where source art is not cleared.
- All commits are on `stage2/fut-card-catalogue`. Do not merge or change `main` without explicit instruction; original Career Mode Showdown repository remains untouched.


### 2026-12-15 — TOTY/TOTS artwork differentiation pass

- Nik reviewed the first original player-free card template set positively and specified that Team of the Year (TOTY) and Team of the Season (TOTS) must not look identical merely because both use blue-family colours.
- Reworked `visual-assets/fifa17-card-templates/toty.svg`: midnight navy/royal-blue base, symmetrical centered starburst, sharp radial/architectural geometry, gold metallic framing.
- Reworked `visual-assets/fifa17-card-templates/tots.svg`: brighter ocean-blue/teal base, flowing seasonal ribbon curves, leaf-like forms and stipple texture. The silhouette and pattern language are intentionally different from TOTY.
- Both remain original Pack Game-authored, player-free 600×840 SVG artwork; no EA artwork or traced card face was copied. No player data is baked into either template.
- Updated the special-card catalogue and artwork manifest with the visual distinction and a standing rule: every campaign must have a recognizable design identity; shared colour families do not justify reusing identical geometry.
- Next: review/refine the remaining special SVGs one by one for distinct visual identities (especially MOTM vs iMOTM, Hero, FUTTIES, Record Breaker, OTW, Halloween, Movember, St Patrick's, FUT Birthday, TOGS/TOTT, Legend, Journey, FUT Champions and SBC); then generate a contact sheet and run SVG structural checks. The exact item-level 75+ archive extraction remains a separate open Stage 2 gate.
- All changes remain on `stage2/fut-card-catalogue`; Pack-Game `main` and the separate Career Mode Showdown repository were not changed.


## 2026-12-15 — Card artwork distinction and additional campaign templates

Nik clarified that Team of the Year and Team of the Season are distinct FIFA 17 campaigns and must not share a look. Reworked the original Pack Game templates accordingly: TOTY is now a sharp midnight-navy/champagne-gold radial and faceted design; TOTS is aqua/teal with organic seasonal ribbons and botanical motifs. They are separate SVG files and separate manifest entries.

Added three additional original player-free designs: International MOTM (copper globe/orbits), TOTT (indigo/cyan stadium-light geometry, distinct from TOGS), and FUTTIES Winner (rose-magenta/gold laurel, distinct from nominee). Updated the artwork manifest and special-card catalogue. No EA binary artwork was copied or claimed as redistributable; continue searching for clean source files with explicit reuse rights, and keep original Pack Game designs as the safe fallback. No player portraits or item fields are baked into any template.

Remaining: visually inspect all templates at card size; identify any further FIFA 17 subfamilies that require separate faces; acquire item-level 75+ campaign data; integrate the templates into the pack/card renderer. All work remains on `stage2/fut-card-catalogue`; the Career Mode Showdown repository remains untouched.


## 2026-12-15 — Artwork direction correction from Nik

Nik rejected the later TOTY/TOTS visual direction as too far removed from FIFA 17. The design rule is now explicit:

- Preserve the classic FIFA 17 FUT player-card silhouette, framing, metallic edge treatment, restrained gradients, and campaign-specific surface patterns.
- Do not invent a new badge system, unrelated decorative language, or redesign the overall card system.
- TOTY and TOTS are separate templates. Their palette can be related, but their surface patterns and detailing must remain distinct.
- Hero, Player of the Month (POTM), and Player of the Year/Season (POTY) are separate template families; do not merge them into a shared Hero artwork file.
- All artwork remains original Pack Game vector work informed by broad FIFA 17 design characteristics. Do not trace, copy, or bundle EA artwork, logos, or proprietary card textures.

### Changes made in response
- Reworked `toty.svg` and `tots.svg` around a common classic FUT-style shield silhouette and metallic frame, with separate restrained blue/gold pattern systems.
- Reworked `hero.svg` as Hero-only artwork.
- Added separate `potm.svg` and `poty.svg`.
- Updated `manifest.json` to reflect the split and new design direction.

### Validation still required
- Render all five files at card size and compare against contemporaneous FIFA 17 references before calling the direction accepted.
- Nik has not yet approved these revisions. Treat them as a corrected iteration, not final sign-off.

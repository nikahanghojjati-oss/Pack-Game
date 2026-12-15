# Stage 2 — FIFA 17 FUT special-card archive research

> **Current Pack Game rating rule (owner-confirmed 2026-12-15): Bronze 45–64, Silver 65–74, Gold 75+. Rating 64 is Bronze. Any earlier dated tier counts or 64-as-Silver notes below are historical snapshots and are superseded by the latest inventory section. Source card colour labels remain separate from Pack Game rating tiers.**


**Status: IN PROGRESS — source taxonomy established; 7 of 22 current records are cross-checked against WeFUT and FUTBIN, and 15 remain source-transcribed.**  
**Branch:** `stage2/fut-card-catalogue`  
**Research snapshot date:** 2026-12-15

## Decision and integrity rules

Stage 2 builds an archive of actual FIFA 17 Ultimate Team player items, not just a list of footballers. Each distinct released item has its own immutable `cardId`. A player can therefore have a regular card, several TOTW in-forms, a TOTY, a TOTS, and campaign/SBC cards without any record overwriting another.

A player identity is linked through the FIFA 17 roster's `playerId`; card-specific position, club, league, nation, rating, six face stats, campaign, platform availability, and release details must come from evidence for that exact item. Do not copy those fields blindly from the base player.

## Evidence reviewed

| Source | What it establishes | Limits |
|---|---|---|
| FUTBIN FIFA 17 player database — https://www.futbin.com/17/players | Historical player table exposes exact card version label, rating, position, and PAC/SHO/PAS/DRI/DEF/PHY. Examples include Ronaldo TOTY/TOTS/RB/CMOTM/TIF and Messi TOTY/TOTS/Hero. | Dynamic archive page; table rows must be captured with item-level evidence and date. |
| WeFUT FIFA 17 database — https://server1.wefut.com/player-database/17 | FIFA 17 archive exposes a Card Type filter and six face-stat fields. The visible type filters include Award Winner, FUT Birthday, FUT Champions Reward, FUTTIES, FUTTIES Winner, Hero, Legend, MOTM, Movember, Non-Rare, Ones to Watch, Premium SBC Reward, Rare, Record Breaker, SBC Reward, St. Patrick's Day, Team of the Season, Team of the Tournaments, Team of the Week, Team of the Year, The Journey Reward, Ultimate Scream, and iMOTM. | Search/filter and item-by-item extraction still required; existence of a filter is not proof of a particular card. |
| EA — FIFA 17 FUT Birthday, 31 March 2017 — https://www.easports.com/fifa/ultimate-team/news/2017/fut-17-birthday | Officially confirms a 23-player FUT Birthday squad with new item type and three separate Premium SBC items. | Does not by itself supply every player's six stats. |
| EA — FIFA 17 Movember, 1 November 2016 — https://www.easports.com/fifa/ultimate-team/news/2016/fut-17-movember | Officially confirms a dedicated Movember special-item campaign and named participants. | Individual card stats still need FUT-specific database evidence. |
| FIFAUTeam — FIFA 17 card categories — https://fifauteam.com/fifa-17-players-cards-guide-colours/ | Historical guide documents FIFA 17 categories and distinctions: TOTW, TOTY, TOTS, POTM/POTY/Hero, MOTM/iMOTM, FUTTIES, Record Breaker, Pro Players, OTW, Halloween, Movember, St Patrick's, FUT Birthday, Group Stage, Legends, FUT Champions, SBC and Journey rewards. | Secondary historical guide; useful for taxonomy and campaign interpretation, not a substitute for exact item records. |
| kafagy/fifa-FUT-Data FIFA17.csv — https://github.com/kafagy/fifa-FUT-Data/blob/master/FIFA17.csv | 18,327-line historical FUT player export with club, league, position, rating, and six face stats. Repository README says its scripts collect data from Futhead and detailed data from FUTBIN. | No card-version column in the CSV. It is a stat cross-check/discovery source only, not an item catalogue or independent source for version labels. Not imported as authoritative card records. |

## FIFA 17 item taxonomy

The canonical research taxonomy is in `data/fifa17/fut-card-types.json`. It includes regular/rare and non-rare cards as well as special categories so the archive can preserve context, while the game can filter to special items.

Important distinctions:
- `TOTW` in-forms are separate records; abbreviations such as IF/SIF/TIF/FIF must be resolved to exact historical labels where possible.
- FUT Birthday squad items and the three Premium SBC items are different items, even for the same player.
- FUTTIES nominee and winner are separate items; the nominee must not be silently upgraded in place.
- Team of the Tournaments / Group Stage, MOTM / iMOTM / domestic cup MOTM, Hero / award-winner, and SBC reward subtypes must remain distinguishable.
- Legends must retain platform restrictions. Pro Player cards are tracked but excluded from the default pool. Concept cards are not released items and are excluded.
- A campaign's existence is not evidence that a particular footballer received a card in that campaign.

## Initial tranche status correction and first cross-checks

`data/fifa17/fut-cards.initial.json` contains 18 records. Their face stats and version labels were initially transcribed from FUTBIN. Because the repository does not yet contain item-level independent corroboration for all 18 records, all 18 have been reclassified as `source-transcribed`. They are not approved as `verified` yet. Seven exact items now have independent item-page cross-checks in WeFUT/FUTBIN: Cristiano Ronaldo TOTY (99 LW), Cristiano Ronaldo TOTS (99 LW), Lionel Messi TOTS (99 RW), and Francesco Totti Premium SBC Reward (96 CF). Their exact WeFUT URLs and supported fields are stored in each card's `dataSources`. These seven are now `cross-checked`; the other 15 remain `source-transcribed`. Existing FUTBIN source links and raw values are preserved.

## Remaining Stage 2 work

1. Capture WeFUT/FUTBIN item-level results by FIFA 17 card type and campaign.
2. Resolve each item to the canonical roster player ID; record unresolved/ambiguous player links separately.
3. Record exact card label, campaign, release window/date where supported, platform, overall, displayed position, club/league/nation and all six face stats.
4. Cross-check every candidate against a second FUT-specific source where available; preserve disagreements rather than silently selecting a value.
5. Add separate records for every distinct item version, including repeated in-forms and nominee/winner pairs.
6. Add source-level retrieval metadata and artwork provenance. No downloaded card art is bundled until redistribution rights are clear.
7. Run catalogue validation and produce a coverage report by card type/campaign and verification status.

## Current honest completion statement

Stage 2 has a researched taxonomy, a source register, and a 22-item starter tranche. Seven records are independently cross-checked against WeFUT/FUTBIN, while 15 remain source-transcribed. It is **not complete**: no exhaustive card count or full campaign-by-campaign archive has yet been established. Do not use this initial tranche as a claim of a complete FIFA 17 special-card pool.

## Newly added distinct items and discrepancy log

- Lionel Messi Hero — 96 CAM, cross-checked against WeFUT and the FUTBIN FIFA 17 version listing.
- Lionel Messi TOTY — 98 RW, cross-checked against WeFUT and FUTBIN.
- Cristiano Ronaldo Record Breaker — 98 LW, cross-checked against WeFUT and FUTBIN.
- Cristiano Ronaldo MOTM — 98 ST, stats cross-match, but WeFUT labels the version MOTM while FUTBIN labels the matching 98 ST version CMOTM. This record remains source-transcribed until the exact historical label is resolved. Do not silently normalize away this discrepancy.


## Expanded archive discovery (2026-12-15)

FifaRosters search-indexed historical archive pages expose the following row counts: TOTW 1,140 (weeks 1–42); TOTS 401; Legends 76; FUT Birthday 23; Team of the Tournaments 45; FUTTIES 30. These are archive row counts, not unique player counts or proof of complete card coverage. The pages and counts are recorded in `data/fifa17/fut-archive-sources.json`.

The FIFA 17 WeFUT database exposes card-type filters for the major special and reward categories. FifaRosters also exposes separate card detail pages with FIFA item IDs in the URL and an “Other FUT 17 Versions” section, which is useful for distinguishing multiple versions belonging to the same player. Example detail page: https://www.fifarosters.com/players?futid=117672259&player=231747&v=17.

### Bulk extraction limitation

The current connected GitHub integration can read and write Pack Game repository content, but it cannot retrieve arbitrary FifaRosters/WeFUT HTML pages or their paginated data directly. The public search index exposes selected result snippets, not a complete export. Therefore it would be unsafe to fabricate the remaining hundreds/thousands of item records from search snippets or from the base FIFA 17 roster. Bulk extraction still requires an accessible archive export or a browser/HTTP extraction session. Until the source rows can be captured and reconciled, the catalogue cannot honestly be marked exhaustive or Stage 2 accepted.


## FifaRosters item-chain experiment (2026-12-15)

A FIFA 17 FUT list page was opened and its player-detail links followed. FifaRosters reports **18,805 rows** in the FIFA 17 FUT player list and displays 25 entries per page. This is a mixed FUT item list (including regular/base items), not a special-only count and not yet a deduplicated count. It gives a useful archive-wide discovery baseline, but it must not be used as the expected number of special cards.

The Cristiano Ronaldo detail page exposes an “Other FUT 17 Versions” chain with eight distinct FIFA 17 items. Their individual FifaRosters item IDs (`futid` query parameter), card labels, ratings, and positions are:
- 117461313 — 99 LW, Team of the Year
- 201347393 — 99 LW, Team of the Season Gold
- 167792961 — 98 LW, Record Breaker
- 184570177 — 98 ST, Confederation MOTM
- 134238529 — 97 LW, Team of the Week Gold
- 83906881 — 96 ST, Team of the Week Gold
- 50352449 — 95 ST, Team of the Week Gold
- 20801 — 94 LW, Rare Gold

The detail pages for TOTY, TOTS, and Record Breaker exposed the six face stats in the card summary. These match the corresponding starter-tranche values where the exact card/version aligns. The other linked pages resolved to their exact title and item ID, but their page bodies did not load fully in this session; their six stats have deliberately not been guessed.

An item-identity discovery sample is saved separately at `data/fifa17/fifarosters-discovery-sample.json`. It is not merged into the production catalogue because five entries still need full field capture and all eight need the complete metadata/provenance treatment. The FifaRosters `futid` is a site identifier; do not assume it equals an EA item ID or WeFUT internal ID.

Key source pages:
- FIFA 17 FUT list: https://www.fifarosters.com/futplayerslist?v=17
- Ronaldo TOTS detail: https://www.fifarosters.com/players?futid=201347393&player=20801&v=17
- Ronaldo TOTY detail: https://www.fifarosters.com/players?futid=117461313&player=20801&v=17
- Ronaldo Record Breaker detail: https://www.fifarosters.com/players?futid=167792961&player=20801&v=17

### Extraction implications and next test

This establishes a practical manual extraction workflow: open a list page, follow each player's item link, capture the unique `futid`, exact label/rating/position, six face stats, player identity, and other versions. However, 18,805 list rows at 25 rows per page imply roughly 753 pages if the row count and page size are stable. Manual browser navigation alone is not a scalable full export. Next investigate the page's underlying data/API or a reproducible HTTP export, then build a parser with checkpointed pagination and duplicate detection. Until then, keep the item chain as a small, evidence-backed sample only.

## FifaRosters FUT Search route investigation (2026-12-15)

A separate FifaRosters route was found in public search indexing: https://fifarosters.com/fut-search.php?v=17. The indexed page identifies itself as **FUT Player Search FIFA 17** and exposes filters for player name, nation, league, club, position, rating, and card color, plus an advanced-filter control. This is distinct from the previously inspected `/futplayerslist?v=17` route.

The same FUT Search interface's indexed result pages for other FIFA/FC versions visibly render paginated player rows with overall, position, and six face stats (PAC/SHO/PAS/DRI/DEF/PHY). However, the search tool did not return a usable FIFA 17 result-page body or its pagination/query parameters in this session. Therefore this is a **promising extraction lead**, not yet a verified FIFA 17 bulk export and not a basis for adding card records. The route may offer a more direct filtered discovery workflow, but we still need to establish how FIFA 17 result pages are requested, whether each row links to an exact `futid`, and how campaign labels are represented.

Next test: obtain the FIFA 17 route in a browser/HTTP session, inspect its page source and pagination requests, and compare a small result slice against the known Ronaldo version chain and the 22-record starter catalogue. Keep all captured rows as raw discovery data until exact item identity and required fields are validated.
## FifaRosters FIFA 17 TOTW archive: detail-level sample (2026-12-15)

The FIFA 17 Team of the Week archive is directly readable at https://www.fifarosters.com/totw?v=17. It explicitly identifies FIFA 17, offers week filters for TOTW 1 through TOTW 42, and reports **1,140 rows**, with 25 displayed on the first page. Each visible item links to a detail page that exposes the exact source-specific `futid`, player identity, card label, rating, position, six face stats, and an `Other FUT 17 Versions` chain. A detail page also exposes player age/nation/league/club metadata. Source references captured in this research: FifaRosters archive page and linked detail pages for Messi, Neymar (two distinct 97 LW TOTW items), and Lewandowski.

Four detail-linked examples were saved to `data/fifa17/fifarosters-totw-page1-discovery.json`: Messi 97 ST (`218261831`), Neymar 97 LW (`251849111`), a second distinct Neymar 97 LW (`151185815`), and Lewandowski 96 ST (`251846785`). These are **discovery-only** records; they have not been merged into `fut-cards.initial.json`. The duplicate-looking Neymar overall/position is a concrete reason to preserve source item IDs and stats rather than deduplicate by player/rating/position.

### Roster reconciliation warning

Comparison with the pinned FIFA 17 roster confirms the linked player IDs for all four records, but the detail-page bio fields are not uniformly reliable for game clues. The FifaRosters ages are Messi 30 vs pinned roster 29, Neymar 25 vs pinned roster 24, and Lewandowski 29 vs pinned roster 27. One Neymar detail page reports Paris Saint-Germain while the pinned FIFA 17 roster links Neymar to FC Barcelona; the page also pairs PSG with Spain Primera Division. Therefore card-level fields (futid, campaign, overall, position, face stats) can be captured from the detail page, but age/club/league/nation clues must be reconciled against the pinned FIFA 17 roster or a separately verified card-era source. Do not copy conflicting FifaRosters bio fields into production.

### Extraction boundary

The 1,140 count is a source-reported archive row count, not a count of unique item IDs and not a total for all special-card campaigns. Only four linked detail pages have been captured in this batch. The page 2 link is visible, but its destination was inaccessible to the public page reader during this session. Next work is to establish reliable page-by-page capture for all 42 TOTW weeks, preserve raw rows, collect each unique futid, and then repeat for other campaign archives. Do not extrapolate completeness from the first page.
## Additional campaign archive checks: TOTS and Legends (2026-12-15)

The FifaRosters FIFA 17 Team of the Season page is directly readable at https://www.fifarosters.com/tots?v=17 and reports 401 rows (25 displayed per page). A first-page Messi 99 RW TOTS item was followed to its detail page and captured as `futid=151152967`, with six face stats 97/99/98/99/45/82. The sample is saved separately in `data/fifa17/fifarosters-tots-page1-discovery.json`. Its detail bio reports age 30 while the pinned FIFA 17 roster says 29; use the pinned roster age for game clues until the discrepancy is resolved.

The FIFA 17 Legends archive is also directly indexed at https://www.fifarosters.com/legends?v=17 and reports 76 rows (25 displayed per page). The visible sample includes Pelé, Beckenbauer, Baresi, Maldini, van Basten, Matthäus, Best, and other Legends. This is a source-reported row count; no detail item IDs have yet been captured from this archive.

Neither the 401 TOTS rows nor 76 Legends rows should be added to the special-card total without deduplication and item-level validation. Both archive counts may overlap with the 18,805 mixed FUT-list rows and with other campaign archives.
## TOTY archive and expanded TOTS detail capture (2026-12-15)

The FIFA 17 TOTY archive at https://www.fifarosters.com/toty?v=17 displays 11 item links: Cristiano Ronaldo, Manuel Neuer, Luis Suárez, Lionel Messi, Sergio Ramos, Luka Modrić, Gerard Piqué, Toni Kroos, Andrés Iniesta, Marcelo, and Dani Alves. Two outfield detail pages were successfully followed: Suárez 98 ST (`futid=84062660`, PAC/SHO/PAS/DRI/DEF/PHY 93/99/92/97/60/93) and Messi 98 RW (`futid=67266887`, 97/99/97/99/45/80). Neuer 98 GK was inspected but not added to the six-outfield-stat discovery batch because goalkeeper cards use DIV/HAN/KIC/REF/SPD/POS rather than PAC/SHO/PAS/DRI/DEF/PHY.

The TOTS archive pagination was verified: page 1 shows rows 1–25 of 401 and links through page 6; page 2 shows rows 26–50 of 401. Four additional detail pages were captured: Neymar 98 LW (`futid=184740247`, 97/98/97/99/48/83), Lewandowski 98 ST (`218292353`, 89/99/93/98/57/97), Robben 95 RM (`167781174`, 94/96/95/98/51/83), and Kane 94 ST (`251860366`, 85/98/94/95/62/96). The exact item URLs and pinned roster identity fields are in `data/fifa17/fifarosters-toty-tots-discovery-batch2.json`.

Together with the earlier Messi 99 RW TOTS record, five TOTS detail items are now sampled. Together with the earlier four TOTW detail items, and these two TOTY outfield items, the discovery files now contain 11 TOTW/TOTS/TOTY items (4 TOTW + 5 TOTS + 2 TOTY). This is a sampled discovery count only; it is not an archive-completion figure and none of these records have been promoted to the production catalogue.

### Validation performed

The new batch contains six distinct FifaRosters `futid` values. Each has an explicit player ID that resolves in the pinned 17,597-player roster, a card-specific rating and position, six integer face stats in the 0–99 range, a campaign label, and a source detail URL. The new batch was checked for duplicate `futid` values and missing required fields before saving. This is a structural and roster-link check, not independent source verification or final catalogue acceptance.

### Next extraction sequence

1. Capture all 11 visible TOTY item detail pages (remaining nine include the goalkeeper record, which needs a separate GK stat model if ever used).
2. Capture all six TOTS pages, preserving raw row and detail-link evidence; use the visible page 2 request pattern as a lead, not an assumption for other campaigns.
3. Capture the Legends archive detail pages and item IDs.
4. Then process the 42 TOTW weeks, with unique `futid` reconciliation across all campaign archives and the 18,805-row mixed FUT list.
## TOTY outfield detail capture expanded (2026-12-15)

Followed seven more TOTY item links and saved them in `data/fifa17/fifarosters-toty-discovery-batch2.json`: Sergio Ramos 96 CB (`84041942`, 85/77/86/87/97/96), Luka Modrić 96 CM (`67285867`, 80/85/96/97/83/80), Piqué 95 CB (`50484377`, 74/75/83/76/95/87), Toni Kroos 95 CM (`50514169`, 60/90/98/88/80/80), Iniesta 95 CM (`50331689`, 80/82/97/97/70/72), Marcelo 93 LB (`84062756`, 90/80/94/94/92/90), and Dani Alves 93 RB (`84032610`, 95/84/90/93/89/82).

Across the two TOTY discovery batches, nine of the 11 visible archive items now have complete outfield card summaries and exact source `futid` values. Neuer is a goalkeeper and requires a separate GK stat schema; Cristiano Ronaldo's linked detail page could not be retrieved in this session. Do not treat the nine captured items as a proof that the 11-item archive is exhaustive.

### Structural validation

Re-fetched the two TOTY discovery batches, the earlier TOTW sample, and pinned roster snapshot `170002`. Across those three campaign samples there are 17 rows and 17 distinct FifaRosters `futid` values. Every row has exactly six integer face stats in 0–99 and a player ID that resolves in the pinned roster. This is a structural/link check only; it does not independently verify every value or establish archive completeness. The production catalogue remains untouched.
## TOTY Ronaldo reconciliation correction (2026-12-15)

The previously captured Ronaldo 99 LW TOTY item (`futid=117461313`) was already present in `data/fifa17/fifarosters-discovery-sample.json` with all six face stats, but that early sample did not yet include its roster player ID. The item is now explicitly linked to pinned roster player `20801` (Cristiano Ronaldo), including pinned roster age 31, positions LW/LM/ST, club ID 460, and nation ID 121. The FifaRosters TOTY archive's 11 visible entries therefore include **10 outfield items with detail-level six-stat summaries** (Ronaldo, Suárez, Messi, Ramos, Modrić, Piqué, Kroos, Iniesta, Marcelo, Dani Alves) plus goalkeeper Neuer. This is stronger coverage of the visible listing, but it does not prove that the archive is complete or that every campaign item has been collected.

Corrected current discovery samples: 4 TOTW + 5 TOTS + 10 TOTY = 19 detail-level outfield items. This is a sampled count across the inspected archive listings, not a complete special-card total. The earlier structural check covered only the three newest files (17 rows); the Ronaldo record has now been roster-linked, but a full 19-record combined validation is the next audit action.
## Additional campaign inventory and Silver-tier discovery (2026-12-15)

Verified further FifaRosters FIFA 17 campaign pages:
- **International Man of the Match (iMOTM):** 58 source-reported rows across three pages. Page 3 shows final rows 51–58; five outfield details captured (73 Zambo Anguissa, 72 Jordan Morris, 71 Darren Mattocks, 71 Marcel de Jong, 70 Marcos Ureña) in `data/fifa17/fifarosters-imotm-page3-discovery.json`. Page 2 includes additional 74-rated players. These five are all Silver tier under Pack Game's 64–74 band.
- **FUT Birthday:** 23 players on one page, with visible ratings 81–90 (Gold only in the displayed list).
- **Team of the Tournaments (TOTT):** 45 rows, two pages, with Group Stage and Knockout Stage filters. Page 1 visible ratings run from 86 to 95.
- **FUTTIES:** 30 rows, two pages. Page 2 rows 26–30 show ratings 75–81; no Silver items in the displayed sample.
- **Movember:** campaign page confirmed, and one detail item found (André Hahn 80 ST, `futid=50543510`); no archive count or full list was captured.

### Tier coverage correction

The earlier 19-item sample was entirely Gold. The new five-record iMOTM sample adds five Silver examples (ratings 70–73). There is still no validated Bronze outfield special item in the captured samples. The iMOTM page's 73 Zambo Anguissa detail also lists a separate 58 CM version in its other-version chain; that lower version is not automatically an iMOTM item and must not be mislabeled as special.

All five iMOTM samples have exact detail URLs and card summaries, but their FifaRosters bio ages conflict with pinned FIFA 17 roster ages. Pinned roster ages are stored and used for game clues. These records remain discovery-only.
## TOTW17 low-rating archive rows (2026-12-15)

The week-specific FIFA 17 TOTW17 page reports 23 players. Its final four outfield rows are all rated 64: R. Santos CB (`futid=67320954`, 73/40/37/45/70/78), K. Guthrie ST (`50536563`, 70/70/56/61/27/50), E. Harrison ST (`50534935`, 84/71/62/70/42/68), and M. Godden ST (`50518805`, 72/72/45/67/32/65). The exact linked detail URLs and pinned roster player IDs are saved in `data/fifa17/fifarosters-totw17-low-rating-discovery.json`.

These four items are **archive-row-only**: the linked detail pages were inaccessible in this session. Do not treat them as detail-page-verified or promote them into production yet. Their 64 ratings sit at the bottom of Pack Game's Silver tier.

A filtered TOTS result set for `leagueid=4` also exposes multiple 64-rated items (Onyekuru, Dimata, Lerager) and 74-rated items. This proves the unfiltered top-rating first page is not representative of all TOTS rating tiers; filtered results need unique-item reconciliation against the 401-row archive before counting.

### Updated sampled tier distribution

Across the current discovery batches there are 28 candidate outfield rows: 19 Gold (75+) and 9 Silver (64–74). Five Silver rows are detail-page captured iMOTM items; four Silver rows are TOTW17 archive-row-only. No Bronze (45–63) special outfield item has been validated.
## Combined discovery validation update (2026-12-15)

After adding the four TOTW17 archive-row-only records, the combined discovery validation now covers 28 candidate outfield rows across seven JSON files. All 28 have unique FifaRosters `futid` values, exactly six required face-stat keys, integer stat values in the 0–99 range, and player IDs resolving in pinned roster 170002.

Tier distribution: 19 Gold (75+) and 9 Silver (64–74); no Bronze (45–63) special outfield item captured. Provenance: 24 detail-page captures, four archive-row-only TOTW17 entries. Campaign split: TOTY 10, TOTW 8, TOTS 5, iMOTM 5. These are discovery sample counts only. No independent second-provider verification, full archive reconciliation, or repository Node audit execution has occurred.
## TOTS page 2 extraction and duplicate reconciliation (2026-12-15)

Opened the observed pagination URL `https://www.fifarosters.com/tots.php?pageNum=2&v=17`; the page explicitly reports rows 26–50 of 401. Four detail links were followed:
- Arjen Robben 95 RM, `futid=167781174`, player 9014, stats 94/96/95/98/51/83.
- Harry Kane 94 ST, `futid=251860366`, player 202126, stats 85/98/94/95/62/96.
- Mauro Icardi 94 ST, `futid=184750775`, player 201399, stats 90/98/85/96/40/90.
- Toni Kroos 94 CM, `futid=100845817`, player 182521, stats 51/88/97/86/78/79.

Robben and Kane were already present in `fifarosters-toty-tots-discovery-batch2.json` with the same exact `futid`; their page-2 sightings are duplicate confirmations, not new card records. To avoid double counting, `fifarosters-tots-page2-discovery.json` retains only the two new unique records (Icardi and Kroos). All four detail pages identify the campaign as Team of the Season Gold. For all four, FifaRosters profile age is one year above the pinned roster age; pinned roster age/club/nation remain the clue source.

### Updated combined discovery validation

Re-fetched eight discovery JSON files and pinned roster snapshot `170002`. The combined sample now has **30 records with 30 unique `futid` values**. All 30 have exactly six required face-stat keys, integer values 0–99, and player IDs resolving in the pinned roster. Capture status: 26 detail-page records, 4 archive-row-only TOTW17 records. Tier split: 21 Gold, 9 Silver, 0 Bronze. Campaign split: 10 TOTY, 8 TOTW, 7 TOTS, 5 iMOTM. This remains structural validation of a sample, not independent second-source verification or full archive completeness. Production catalogue remains 22 records and unchanged.
## TOTS page 3 extraction (2026-12-15)

Opened `https://www.fifarosters.com/tots.php?pageNum=3&v=17`; the archive reports rows 51–75 of 401. Six detail links were attempted. Two were accessible:
- Iago Aspas 92 ST, `futid=151187573`, player 192629, stats 90/95/89/95/45/82.
- David Luiz 92 CB, `futid=117620456`, player 179944, stats 85/80/87/88/95/92.

Saved in `data/fifa17/fifarosters-tots-page3-discovery.json`. Four other attempted links (Bernardo Silva, Kanté, Dost, Gómez) returned reader access errors; no detail records were invented from those failures. FifaRosters profile ages are one year higher than pinned roster ages for both accessible records; pinned roster metadata is used for clue age.

### Updated combined discovery validation

Re-fetched nine discovery JSON files and pinned roster 170002. The sample now contains **32 records with 32 unique source `futid` values**. All 32 have the six required stat keys, integer values 0–99, and player IDs resolving in the pinned roster. 28 are detail-page captures and 4 are archive-row-only TOTW17 records. Tier split: 23 Gold, 9 Silver, 0 Bronze. Campaign split: TOTY 10, TOTW 8, TOTS 9, iMOTM 5. This is structural validation only; source cross-checking and complete archive reconciliation remain open.
## TOTS page 4 and page 5 extraction (2026-12-15)

Continued using the observed `pageNum` route. Page 4 (rows 76–100) yielded four new detail captures saved in `fifarosters-tots-page4-discovery.json`: Marcos Acuña 90 LM (`100887630`), Omar Al Soma 90 ST (`134441355`), Mohamed Salah 90 RM (`167981491`), and Hakim Ziyech 90 CM (`151203614`). Two other selected links were inaccessible.

Page 5 (rows 101–125) yielded five new detail captures saved in `fifarosters-tots-page5-discovery.json`: Ricardo Quaresma 90 RM (`83906855`), Samuel Eto'o 90 ST (`151004620`), Kylian Mbappé 89 ST (`168003907`), Anderson Talisca 89 CAM (`84098603`), and Timo Werner 89 ST (`134429916`). Nélson Semedo's selected detail link was inaccessible.

Listings for pages 4–9 (rows 76–225) were opened; the visible ratings across these pages range from 87 to 91, still Gold under Pack Game's tier bands. This observation does not establish the full 401-row rating distribution.

### Updated combined discovery validation

Re-fetched 11 discovery JSON files and pinned roster 170002. The combined sample now contains **41 records with 41 unique source `futid` values**. All records have the six required stat keys, integer values 0–99, and player IDs resolving in the pinned roster. 37 are detail-page captures and 4 are archive-row-only TOTW17 records. Tier split: 32 Gold, 9 Silver, 0 Bronze. Campaign split: TOTY 10, TOTW 8, TOTS 18, iMOTM 5. This is structural validation only; no independent source cross-check or archive completeness claim. Production catalogue remains 22 and unchanged.

## TOTS archive continuation — pages 5, 6 and 8 (2026-12-15)

Opened page 5 (rows 101–125), page 6 (126–150), and page 8 (176–200) of the 401-row TOTS archive. Page 7 was inaccessible in this pass. Visible page ratings were 89–90, 88–89, and 87 respectively; all observed items are Gold under the project's 75+ threshold. This is only a listing sample and does not establish the archive-wide rating distribution.

Added three page-6 linked detail captures to `data/fifa17/fifarosters-tots-page6-discovery.json`:
- Hirving Lozano — 88 LW, futid `84108072`, player ID `221992`, six face stats captured.
- Youri Tielemans — 88 CM, futid `84102473`, player ID `216393`, six face stats captured.
- Bruno Soriano — 89 CM, futid `67292984`, player ID `184120`, six face stats captured.

All three player IDs resolve against pinned roster 170002. FifaRosters profile ages (21, 20, 33) differ from pinned roster ages (20, 19, 32); use pinned roster ages for game clues. Exact card positions remain independent from the base roster positions. These are discovery-only records pending independent second-source comparison and archive-wide reconciliation. The production catalogue remains 22 records, with no discovery promotion.


## Combined discovery inventory recheck (2026-12-15)

A fresh pass over all 11 discovery JSON files and pinned roster 170002 found 44 unique source `futid` values. They are not all complete records: 35 have full detail-page card summaries and six face stats; 4 are archive-row-only with six stats; 5 have title/item ID but no complete six-stat payload. In total, 39 records have six integer 0–99 face stats, 37 player IDs resolve against the pinned roster, and 37 records have both valid stats and a resolved player link. Seven source rows still lack a resolved player ID. Two of the 35 full detail captures are among the unlinked records. The previously reported 41-row validation count is superseded as the current file inventory; retain the evidence distinctions above.

Current sample campaign counts across 44 IDs: TOTY 3, TOTS 22, Record Breaker 1, CMOTM 1, TOTW 11, Regular 1, iMOTM 5. The Regular item is not a special-card candidate. Tier counts across the sample are 35 Gold, 9 Silver, 0 Bronze. These figures are not archive totals, and no percentage completion can be calculated. Production catalogue remains 22 records, unchanged.


## TOTS lower-rating discovery and inventory update (2026-12-15)

Inspected TOTS pages 9–16 (pages 1–6 and 8–16 now directly inspected; page 7 and page 17 remain inaccessible). Page 12 showed 74-rated items, page 15 showed 64-rated entries, and page 16 showed 64-rated entries. Added three page-12 74-rated archive-row-only captures (Benlamri, Theo Hernández, Ascacíbar) and one page-16 full detail capture for Konrad Laimer 64 CM (`50557023`). Laimer's source card label is Team of the Season Bronze; Pack Game's rating-based tier is Silver at 64. A separate 63 CM Laimer version is visible on the detail page and must remain a separate card item.

The latest inventory across 13 discovery files is 48 unique source `futid` values: 36 full detail captures, 7 archive-row-only captures, and 5 title/item-ID-only captures without complete stats. 43 records have six integer 0–99 face stats; all 48 player IDs now resolve against pinned roster 170002; 43 records have both a complete six-stat payload and resolved roster link. No duplicate `futid` values were found. The seven Cristiano Ronaldo source records in the original sample were linked to roster player ID 20801 based on their exact source detail URLs. Sample campaign counts: TOTY 3, TOTS 26, Record Breaker 1, CMOTM 1, TOTW 11, Regular 1, iMOTM 5. Rating bands: 35 Gold, 13 Silver, no Pack Game Bronze items (45–63). These are sample counts only.

The 401-row archive implies 17 pages at 25 rows/page, but page 17 could not be opened, so the final row remains unverified. Production catalogue remains 22 records and unchanged; no discovery-only records promoted.


## Final TOTS archive page confirmed (2026-12-15)

The alternate URL `https://www.fifarosters.com/tots.php?v=17&pageNum=17` opened the final page and explicitly showed 401 of 401, with one final item: Pablo Guiñazú 64 CDM. Captured his detail record (`futid=50493116`, player ID 161468, six face stats) in `data/fifa17/fifarosters-tots-page17-guinazu-discovery.json`. FifaRosters labels the item Team of the Season Bronze; Pack Game's rating band classifies 64 as Silver. Page 7 remains inaccessible, but the final page and 401-row total are confirmed.

Latest combined inventory across 14 discovery files: 49 unique source `futid` values; 37 full detail captures, 7 archive-row-only captures, 5 title/item-ID-only captures; 44 records with six integer 0–99 face stats; all 49 player IDs resolve against pinned roster 170002; 44 records have both full stats and resolved roster link; no duplicate IDs. Campaign sample: TOTY 3, TOTS 27, Record Breaker 1, CMOTM 1, TOTW 11, Regular 1, iMOTM 5. Pack Game rating tiers: 35 Gold, 14 Silver, no Bronze. FifaRosters' Bronze card-color label at 64 must not be confused with Pack Game's rating-based Bronze threshold (45–63). Production catalogue remains 22 records and unchanged.


## Owner-confirmed rating tier boundary (2026-12-15)

Pack Game's canonical rating bands are Bronze 45–64, Silver 65–74, Gold 75–99. Nik explicitly clarified that 64 is Bronze. This overrides earlier research notes that assigned 64 to Silver. The discovery JSON records now include `packGameTier`, derived from `overall`, while preserving the exact source `cardLabel` separately. Source campaign colour labels must not override Pack Game's own tier rule.


## FUT Birthday and Legend detail captures (2026-12-15)

FifaRosters FUT Birthday archive reports 23 players. Five outfield details captured in `fifarosters-fut-birthday-page1-discovery.json`: Eto'o 90 ST (`100672972`), David Villa 89 ST (`67222286`), Fernando Torres 88 ST (`83935449`), David Luiz 87 CB (`84066024`), Nani 87 LM (`50470716`). All five link to pinned roster 170002 and include six face stats. Detail profile ages are one year higher than pinned roster ages; pinned roster values remain the clue source. Sirigu is a GK listing and uses goalkeeper stats, outside the current outfield schema.

FifaRosters Legends archive reports 76 rows. One detail capture, Marco van Basten 91 ST Icon/Legend (`192181`), is stored in `fifarosters-legends-page1-discovery.json`. The source player ID does not exist in pinned roster 170002. The record is retained for research but quarantined from game use pending a reliable mapping; its page age/nation/league are not approved as game clues.

Across 16 discovery files: 55 unique `futid` values; 43 full detail captures, 7 archive-row-only, 5 title/item-ID-only; 50 records with six integer 0–99 stats; 54 linked to pinned roster; 49 with both full stats and roster link; no duplicate source IDs. Pack Game tiers: 6 Bronze, 8 Silver, 41 Gold. These are sample counts only; production catalogue remains 22.


## FUT Birthday sample expanded to ten detail records (2026-12-15)

Five more linked detail records were added: Daniel Sturridge 86 ST (`50503481`), Ashley Cole 86 LB (`50365727`), Antonio Candreva 85 RW (`50504869`), Luis Muriel 84 ST (`84085190`), and Emmanuel Emenike 84 ST (`50531483`). All five resolve to pinned roster 170002 and have six face stats. Four source profile ages are one year higher than pinned roster ages; Emenike's age matches. Total FUT Birthday sample: 10 of 23 archive rows.

Latest 16-file combined inventory: 60 unique source `futid` values, no duplicates; 48 full detail captures, 7 archive-row-only, 5 title/ID-only; 55 six-stat records; 59 roster-linked; 54 with both six stats and roster link. One Legend item (van Basten) remains unlinked. Pack Game rating tiers: 6 Bronze, 8 Silver, 46 Gold. Campaign counts: TOTY 3, TOTS 27, Record Breaker 1, CMOTM 1, TOTW 11, Regular 1, iMOTM 5, Legend 1, FUT Birthday 10. Sample only; production catalogue remains 22.

Added `scripts/audit-fifarosters-discovery.mjs` for repeatable source-ID, six-stat, roster-link, and Pack Game tier checks. Execution under Node remains pending.


## Team of the Tournaments detail sample (2026-12-15)

Captured five TOTT page-1 outfield detail items: Ibrahimović 95 ST (`151036180`), Neymar 94 LW (`84076951`), Messi 94 RW (`50489671`), Lewandowski 92 ST (`84074625`), and Dybala 91 ST (`218314918`). All five player IDs resolve to pinned roster 170002 and all six face stats are recorded. Source profile ages are one year higher than pinned roster ages; use pinned roster clue metadata. The archive reports 45 rows across two pages; 40 remain unextracted. Goalkeeper listings use separate attributes and are outside the current outfield schema. Discovery file: `fifarosters-tott-page1-discovery.json`.

Current 17-file discovery inventory: 65 unique source `futid` values, no duplicates; 53 full detail captures, 7 archive-row-only, 5 title/ID-only; 60 records with six valid stats; 64 roster-linked; 59 with both six stats and roster link. Pack Game tier sample: 6 Bronze, 8 Silver, 51 Gold. Campaign counts: TOTY 3, TOTS 27, Record Breaker 1, CMOTM 1, TOTW 11, Regular 1, iMOTM 5, Legend 1, FUT Birthday 10, TOTT 5. These are discovery sample counts only; production catalogue remains 22.


## TOTT page 2 captures and latest inventory (2026-12-15)

Added five page-2 detail captures: Aboubakar 86 ST (`84085149`), Giuliano 86 ST (`100848238`), Džeko 86 ST (`84067010`), Mahrez 86 RM (`50536133`), and Varane 86 CB (`50533183`). All five resolve to pinned roster 170002 and have six face stats. Source ages are one year higher than pinned roster ages. TOTT sample is now 10 of 45 rows; 35 remain uncaptured. The page-2 header says “Showing 26–50 of 45 players,” which conflicts with the 45-row archive count; this inconsistency is documented rather than normalized.

Latest 18-file inventory: 70 unique `futid` values, no duplicates; 58 full detail, 7 archive-row-only, 5 title/ID-only; 65 with six valid stats; 69 roster-linked; 64 with both stats and roster link. One Legend record remains unlinked. Pack Game tiers: 6 Bronze, 8 Silver, 56 Gold. Campaign sample counts include TOTT 10 and FUT Birthday 10; see coverage report for full split. Production catalogue remains 22.

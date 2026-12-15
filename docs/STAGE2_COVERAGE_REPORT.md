# Stage 2 — initial catalogue coverage report

> **Current Pack Game rating rule (owner-confirmed 2026-12-15): Bronze 45–64, Silver 65–74, Gold 75+. Rating 64 is Bronze. Any earlier dated tier counts or 64-as-Silver notes below are historical snapshots and are superseded by the latest inventory section. Source card colour labels remain separate from Pack Game rating tiers.**


**Date:** 2026-12-15  
**Branch:** `stage2/fut-card-catalogue`  
**Status:** Initial tranche only; not exhaustive.

## Current record counts

| Measure | Count |
|---|---:|
| Exact card item records | 22 |
| Distinct footballers | 12 |
| Cross-checked against WeFUT and FUTBIN | 7 |
| Source-transcribed; independent item check pending | 15 |
| Verified to two-source standard | 0 |

### Records by source label

| Source label | Records |
|---|---:|
| TOTY | 2 |
| TOTS | 11 |
| TIF | 2 |
| FIF | 2 |
| SIF | 1 |
| Premium SBC | 1 |

Additional exact records added: Messi Hero (96 CAM), Messi TOTY (98 RW), Ronaldo Record Breaker (98 LW), and Ronaldo MOTM/CMOTM (98 ST). The last item's label differs between WeFUT and FUTBIN and remains source-transcribed. These labels reflect only the current 22-record starter tranche. They are not a statement about the relative size or completeness of FIFA 17 campaigns.

## Independent item-page cross-checks

| Footballer | Exact item | Rating / position | WeFUT item page |
|---|---|---:|---|
| Cristiano Ronaldo | Team of the Year | 99 / LW | https://wefut.com/player/17/16682/cristiano-ronaldo |
| Cristiano Ronaldo | Team of the Season | 99 / LW | https://wefut.com/player/17/20645/cristiano-ronaldo |
| Lionel Messi | Team of the Season | 99 / RW | https://wefut.com/player/17/20643/lionel-messi |
| Francesco Totti | Premium SBC Reward | 96 / CF | https://wefut.com/player/17/20836/francesco-totti |

For all four items, the WeFUT pages expose the exact item label, overall, displayed position, six face stats, club, and league. The WeFUT source URLs and supported fields are recorded in the corresponding JSON records.

| Hero | 1 |\n| RB | 1 |\n| MOTM | 1 |\n\n## Not yet measured

- Total FIFA 17 FUT player-item count.
- Count by campaign, TOTW week, or card subtype.
- Coverage of lower-rated Bronze/Silver cards and non-elite players.
- Full Legends/Heroes/Champions/SBC/Promo roster coverage.
- Exact campaign release dates for all items.
- Artwork asset completeness and reuse rights.

Do not calculate or publish a completion percentage until the historical archive's total universe and category scope are independently established.


## Historical archive discovery counts

These are visible archive row counts from FifaRosters, captured as discovery baselines on 2026-12-15. They are **not** the number of unique footballers or confirmed unique cards; do not sum them because campaigns can overlap.

| Archive | Visible rows | Coverage / notes |
|---|---:|---|
| Team of the Week | 1,140 | TOTW 1–42; 25 rows per page |
| Team of the Season | 401 | 25 rows per page |
| Legends | 76 | 25 rows per page |
| FUT Birthday | 23 | Single page |
| Team of the Tournaments | 45 | Group Stage and Knockout Stage; 25 rows per page |
| FUTTIES | 30 | 25 rows per page |
| WeFUT FIFA 17 database | Not established | Filterable database with card-type filters |

Archive pages:
- TOTW: https://www.fifarosters.com/totw.php?v=17
- TOTS: https://www.fifarosters.com/tots.php?v=17
- Legends: https://fifarosters.com/legends?v=17
- FUT Birthday: https://www.fifarosters.com/fut-birthday?v=17
- TOTT: https://www.fifarosters.com/tott?v=17
- FUTTIES: https://www.fifarosters.com/futties?v=17
- WeFUT: https://wefut.com/player-database/17

The discovery counts are recorded in `data/fifa17/fut-archive-sources.json`. They do not establish full catalogue coverage: TOTW, TOTS, and other campaigns may overlap or omit reward-only cards, alternate item variants, platform-specific items, or special subtypes.


## FifaRosters full-list and item-chain discovery (2026-12-15)

FifaRosters currently reports **18,805 FIFA 17 FUT list rows**, with 25 rows displayed per page. This includes regular/base items and special versions; it is not a special-card-only total and does not prove the source contains every released FUT item. The implied page count is approximately 753 if the displayed row count and 25-row page size are stable.

A player detail page for Cristiano Ronaldo exposes eight separate FUT 17 versions with distinct FifaRosters `futid` values (TOTY, TOTS, Record Breaker, Confederation MOTM, three TOTW versions, and Rare Gold). Three exact detail pages exposed all six face stats; five were resolved only to item ID/title/rating/position because their page bodies were not retrievable in this session.

Evidence-backed sample saved separately: `data/fifa17/fifarosters-discovery-sample.json`. These discovery records are not included in the 22-record production starter catalogue and do not change its cross-check counts. The FifaRosters item ID is retained as a source-specific identifier and must not be equated with EA or WeFUT IDs without a validated mapping.

Source list: https://www.fifarosters.com/futplayerslist?v=17  
Example detail chain: https://www.fifarosters.com/players?futid=201347393&player=20801&v=17

## Coverage impact

This is a material improvement in archive discovery: the source exposes a broad paginated FUT item list and item-specific detail pages with version chains. It does **not** yet establish complete special-card coverage, exact totals by card type, or full extraction. Stage 2 remains unaccepted.

## Additional FifaRosters search route (2026-12-15)

A second FifaRosters discovery interface is now identified: https://fifarosters.com/fut-search.php?v=17. Its indexed page is explicitly labelled FIFA 17 FUT Player Search and exposes name, nation, league, club, position, rating, and card-color filters. The same interface on other versioned pages displays paginated rows with overall, position, and six face stats, making it a potentially useful route for systematic extraction. The FIFA 17 result rows, pagination parameters, and exact item links have not yet been captured, so this adds no production records and does not change any coverage count. Treat it as an unverified extraction lead.
## FIFA 17 TOTW detail sample (2026-12-15)

Direct archive page: https://www.fifarosters.com/totw?v=17. It identifies FIFA 17, lists TOTW weeks 1–42, and reports 1,140 archive rows (25 displayed per page). Four first-page item-detail links were captured and saved separately in `data/fifa17/fifarosters-totw-page1-discovery.json`: Messi 97 ST, Neymar 97 LW (two different item IDs and stat lines), and Lewandowski 96 ST. Each has a distinct FifaRosters `futid` and detail-page card summary with six face stats.

This is a **4-item sample**, not 1,140 extracted records. The 1,140 figure is the archive's reported row count and has not been reconciled to unique item IDs. The page 2 link was visible but its destination was inaccessible in this session.

Roster reconciliation found age differences between FifaRosters detail bios and the pinned FIFA 17 roster (Messi 30/29, Neymar 25/24, Lewandowski 29/27). One Neymar detail page also reports PSG while the pinned roster links him to Barcelona, paired with Spain Primera Division. Use the pinned FIFA 17 roster for player identity and clue fields unless a separately verified card-era source resolves the discrepancy. Keep the four samples out of the production catalogue for now.
## TOTS and Legends archive checks (2026-12-15)

FifaRosters FIFA 17 TOTS page reports 401 rows (25 per page); one detail-linked Messi 99 RW TOTS item (`futid=151152967`) with six face stats was saved in `data/fifa17/fifarosters-tots-page1-discovery.json`. Its detail bio age (30) differs from pinned roster age (29).

FifaRosters FIFA 17 Legends page reports 76 rows (25 per page); the first visible page includes the well-known Legends list, but no detail item IDs were captured yet.

These are campaign archive row counts, not unique special-item counts. They are not added together or to the 18,805 mixed FUT list. Both require complete item-ID extraction and overlap reconciliation.
## TOTY and second TOTS detail batch (2026-12-15)

TOTY archive `https://www.fifarosters.com/toty?v=17` displays 11 item links. Two outfield details captured: Suárez 98 ST (`84062660`) and Messi 98 RW (`67266887`). Neuer 98 GK was inspected but excluded from the outfield six-stat batch because the card uses goalkeeper attributes.

TOTS pagination verified: 401 total rows, 25 per page, six pages. Page 2 shows rows 26–50. Four new detail items captured: Neymar 98 LW (`184740247`), Lewandowski 98 ST (`218292353`), Robben 95 RM (`167781174`), and Kane 94 ST (`251860366`). Combined with earlier Messi 99 RW sample, five TOTS details are now captured.

All six new records in `fifarosters-toty-tots-discovery-batch2.json` have unique source `futid`, required six face stats, and player IDs resolving against the pinned FIFA 17 roster. They remain discovery-only. Current sampled discovery count for TOTW/TOTS/TOTY is 11 (4/5/2); it is not exhaustive coverage. Production catalogue remains unchanged.
## TOTY outfield detail coverage update (2026-12-15)

Nine of the 11 visible TOTY listing items now have outfield detail records across the two TOTY discovery batches: Suárez, Messi, Ramos, Modrić, Piqué, Kroos, Iniesta, Marcelo, and Dani Alves. Neuer is a goalkeeper (different six-stat schema); Cristiano Ronaldo detail was inaccessible. Exact `futid` values and stats are stored in the discovery JSON files.

Structural check across sampled TOTW/TOTS/TOTY discovery files: 17 rows, 17 unique `futid` values, all with six integer stats 0–99 and pinned roster player IDs resolving. This is not independent verification or exhaustive archive coverage. Production catalogue remains unchanged.
## TOTY Ronaldo linkage correction (2026-12-15)

The Ronaldo 99 LW TOTY detail (`futid=117461313`) was already captured in the earlier `fifarosters-discovery-sample.json`; it is now linked to pinned roster player ID 20801 and includes roster clue metadata. Ten of the 11 visible TOTY archive items now have outfield six-stat detail summaries; Neuer is the remaining goalkeeper item with a different stat model.

Sampled outfield detail totals are now 19: 4 TOTW + 5 TOTS + 10 TOTY. This is not exhaustive archive coverage or a complete special-item count.
## iMOTM Silver-tier sample and wider campaign inventory (2026-12-15)

FIFA 17 iMOTM archive reports 58 rows over three pages. Page 3 shows final rows 51–58. Five linked outfield details were captured at ratings 73, 72, 71, 71, and 70; saved in `fifarosters-imotm-page3-discovery.json`. All five are Silver tier (64–74). Page 2 also shows 74-rated outfield items.

Other campaign inventory: FUT Birthday 23 rows (visible ratings 81–90); TOTT 45 rows across two pages (page 1 ratings 86–95); FUTTIES 30 rows across two pages (page 2 bottom ratings 75–81); Movember campaign confirmed but total unknown, with one André Hahn 80 ST detail found.

Tier coverage now includes Gold and Silver. No validated Bronze outfield special record has been captured. The iMOTM detail page's other-version chain for Zambo Anguissa includes a 58 CM card, but it is not labelled as iMOTM and must not be assumed special.
## TOTW17 low-rating samples and tier update (2026-12-15)

TOTW17 archive reports 23 players and exposes four 64-rated outfield rows: R. Santos, K. Guthrie, E. Harrison, and M. Godden. Exact `futid`, player ID, six stats, and detail URL are saved in `fifarosters-totw17-low-rating-discovery.json`. Detail pages were inaccessible, so these are archive-row-only and not eligible for production promotion yet.

Filtered TOTS results show additional 64-rated cards (Onyekuru, Dimata, Lerager), demonstrating that page-one unfiltered TOTS results overrepresent high ratings; filtered result IDs must be reconciled against the unfiltered archive.

Current sampled candidate distribution: 28 outfield rows, 19 Gold and 9 Silver (5 detail-page iMOTM + 4 archive-row-only TOTW17). No validated Bronze special outfield record yet.
## Combined 28-row structural check (2026-12-15)

Across seven discovery JSON files, 28 candidate outfield records were checked: 28 unique `futid`, six valid 0–99 face stats each, and all player IDs resolve against pinned roster 170002. 24 are detail-page captures; four TOTW17 rows are archive-row-only.

Sampled tiers: 19 Gold, 9 Silver, zero Bronze. Sample campaign split: TOTY 10, TOTW 8, TOTS 5, iMOTM 5. This is not full archive coverage or independent source verification.
## TOTS page 2 and 30-item validation (2026-12-15)

Opened TOTS archive page 2 (rows 26–50 of 401) and followed four links. Robben (`167781174`) and Kane (`251860366`) were duplicate sightings already recorded in another discovery file; they were not counted twice. Two new detail captures were retained: Icardi 94 ST (`184750775`) and Kroos 94 CM (`100845817`) in `fifarosters-tots-page2-discovery.json`.

Combined sample across eight discovery files: 30 records / 30 unique `futid`; all six face stats valid (integer 0–99); all player IDs resolve in pinned roster 170002. 26 detail-page captures, four archive-row-only. Tiers: 21 Gold, 9 Silver, 0 Bronze. Campaigns: TOTY 10, TOTW 8, TOTS 7, iMOTM 5. Structural validation only; not full archive coverage or independent verification.
## TOTS page 3 and 32-item validation (2026-12-15)

Opened TOTS page 3 (rows 51–75 of 401). Two detail links were accessible: Iago Aspas 92 ST (`151187573`) and David Luiz 92 CB (`117620456`), saved in `fifarosters-tots-page3-discovery.json`. Four other links returned access errors and were not treated as captured records.

Across nine discovery files: 32 records / 32 unique `futid`; all six face stats valid (integer 0–99); all player IDs resolve in pinned roster 170002. 28 detail-page records and 4 archive-row-only. Tiers: 23 Gold, 9 Silver, no Bronze. Campaign split: TOTY 10, TOTW 8, TOTS 9, iMOTM 5. Structural validation only.
## TOTS pages 4–5 and 41-item validation (2026-12-15)

Page 4 (rows 76–100): four new detail records — Acuña (`100887630`), Al Soma (`134441355`), Salah (`167981491`), Ziyech (`151203614`). Page 5 (rows 101–125): five new detail records — Quaresma (`83906855`), Eto'o (`151004620`), Mbappé (`168003907`), Talisca (`84098603`), Werner (`134429916`). Saved in the corresponding page4/page5 discovery JSON files. A small number of attempted detail links were inaccessible and were not recorded as complete items.

Listings through page 9 (rows 201–225) were inspected; visible overall ratings are still 87–99 (Gold). This does not prove the rating distribution of all TOTS rows.

Combined sample across 11 discovery files: 41 records / 41 unique `futid`; six valid 0–99 stats each; all player IDs resolve in pinned roster 170002. 37 detail-page captures, four archive-row-only. Tiers: 32 Gold, 9 Silver, zero Bronze. Campaign split: TOTY 10, TOTW 8, TOTS 18, iMOTM 5. Structural check only.

## TOTS page 5–8 continuation (2026-12-15)

Opened FifaRosters TOTS page 5 (rows 101–125), page 6 (rows 126–150), and page 8 (rows 176–200). Page 7 returned an access error. The visible ratings were 89–90 on page 5, 88–89 on page 6, and 87 on page 8; these observed listings remain Gold under Pack Game's 75+ rule and do not establish the distribution of the full 401-row archive. Page 6 yielded three additional detail-page records—Hirving Lozano 88 LW (`84108072`), Youri Tielemans 88 CM (`84102473`), and Bruno Soriano 89 CM (`67292984`)—stored in `data/fifa17/fifarosters-tots-page6-discovery.json`. All three resolve to pinned roster IDs; each FifaRosters profile age is one year higher than the pinned roster age. They remain discovery-only.

The combined discovery sample increases from 41 to **44 unique FifaRosters item IDs**: 40 detail-page captures and 4 archive-row-only records; campaign counts are TOTY 10, TOTW 8, TOTS 21, iMOTM 5. Structural validation is still pending for the newly expanded full set; these counts are a file-level inventory based on the existing 41-record validation plus three newly captured detail records. The production catalogue remains 22 records and unchanged. No completion percentage is justified.


## Current discovery inventory correction — 2026-12-15

A fresh combined inventory of all 11 discovery JSON files on `stage2/fut-card-catalogue`, including the new page-6 batch, contains **44 unique FifaRosters `futid` values**. This is a broader file inventory than the previously reported 41-row validated subset and should not be confused with 44 complete card records:

| Evidence / linkage status | Count |
|---|---:|
| Full detail-page captures with card summary and six face stats | 35 |
| Archive-row-only records with six face stats; detail unavailable | 4 |
| Detail title/item ID captured, but full six-stat record not captured | 5 |
| Total unique source item IDs | 44 |
| Six-stat records with all six values integer 0–99 | 39 |
| Records whose player ID resolves in pinned roster 170002 | 37 |
| Records with both six valid face stats and a resolved roster link | 37 |
| Records still missing a resolved player ID | 7 |

The 39 records with six valid face stats comprise 35 detail captures and 4 archive-row-only records. Two of the detail captures have no resolved player ID; five title/ID-only records lack the six-stat payload. Therefore the current usable, linked discovery subset is **37 records**, not 44. All 44 source IDs are unique across the 11 files. The earlier 41-row count referred to a different validated subset and should not be reused as the current total. Campaign distribution across all 44 source IDs: TOTY 3, TOTS 22, Record Breaker 1, CMOTM 1, TOTW 11, Regular 1, iMOTM 5. These are sample counts only; the regular item is not part of the special-card pool. No production catalogue records were added.


## TOTS pages 12–16 and latest discovery inventory (2026-12-15)

Pages 9–16 were inspected in this continuation: page 9 rows 201–225, page 10 rows 226–250, page 11 rows 251–275, page 12 rows 276–300, page 13 rows 301–325, page 14 rows 326–350, page 15 rows 351–375, and page 16 rows 376–400. Page 7 and page 17 were inaccessible. Page 12 introduces 74-rated cards; pages 13–14 also show 74s; pages 15–16 include 64-rated items. The 401-row total suggests a 17th page if 25 rows/page is stable, but the final page was not confirmed.

Three 74-rated archive-row-only TOTS entries from page 12 were saved in `data/fifa17/fifarosters-tots-page12-silver-discovery.json`: Djamel Benlamri (`50567147`), Theo Hernández (`67341520`), and Santiago Ascacíbar (`50563892`). Their detail links were inaccessible. One page-16 full detail capture was added for Konrad Laimer 64 CM (`50557023`) in `data/fifa17/fifarosters-tots-page16-laimer-discovery.json`. FifaRosters labels it Team of the Season Bronze, but Pack Game's rating tier for 64 is Silver. The separate 63 CM Laimer version must remain a distinct item.

A fresh 13-file inventory after adding these records and resolving the seven Cristiano Ronaldo source links against player ID 20801:

| Measure | Count |
|---|---:|
| Unique source `futid` values | 48 |
| Full detail-page captures | 36 |
| Archive-row-only captures | 7 |
| Detail title/item-ID-only captures without full stats | 5 |
| Records with six integer 0–99 face stats | 43 |
| Records linked to pinned roster 170002 | 48 |
| Records with both six valid stats and a resolved roster link | 43 |
| Duplicate source item IDs | 0 |

Campaign sample counts: TOTY 3, TOTS 26, Record Breaker 1, CMOTM 1, TOTW 11, Regular 1, iMOTM 5. Tier counts using Pack Game's own rating bands: 35 Gold, 13 Silver, 0 Bronze. The source label “TOTS Bronze” on Laimer's 64-rated card does not change the game's rating-tier rule. These remain sample counts, not archive totals. Production catalogue remains 22 records (7 cross-checked, 15 source-transcribed); no discovery records promoted.

The earlier 44-item inventory section above is superseded by this 48-item recheck. The earlier 41-row validated subset is also superseded. The 5 title/ID-only items still lack full stats, and 7 archive-only items still need item-detail or independent corroboration.


## TOTS final page confirmation and latest inventory (2026-12-15)

The alternate observed URL `https://www.fifarosters.com/tots.php?v=17&pageNum=17` successfully opened the final page. It reports **401 of 401** and shows one final row: Pablo Guiñazú, 64 CDM. His detail page was captured as `data/fifa17/fifarosters-tots-page17-guinazu-discovery.json`, item ID `50493116`, player ID `161468`, with six face stats. The source calls it Team of the Season Bronze; Pack Game's own rating band classifies 64 as Silver. Page 7 remains inaccessible, but the 401-row archive's 17-page pagination is now confirmed.

Latest combined inventory across 14 discovery files:

| Measure | Count |
|---|---:|
| Unique source `futid` values | 49 |
| Full detail-page captures | 37 |
| Archive-row-only captures | 7 |
| Detail title/item-ID-only captures without full stats | 5 |
| Records with six integer 0–99 face stats | 44 |
| Records linked to pinned roster 170002 | 49 |
| Records with both six valid stats and a resolved roster link | 44 |
| Duplicate source item IDs | 0 |

Campaign sample counts: TOTY 3, TOTS 27, Record Breaker 1, CMOTM 1, TOTW 11, Regular 1, iMOTM 5. Rating-band sample: 35 Gold, 14 Silver, 0 Bronze (45–63). Source campaign card-color labels are not the same thing as Pack Game rating tiers: both Laimer and Guiñazú are called TOTS Bronze by FifaRosters but rate 64 and therefore belong to Pack Game's Silver tier. These are sample counts, not archive totals. The production catalogue remains 22 records (7 cross-checked, 15 source-transcribed); no discovery records promoted.

This 49-item inventory supersedes the prior 48-item count.


## Owner-confirmed rating-tier correction (2026-12-15)

Nik clarified that **64 is Bronze**. The canonical Pack Game tiers are now:
- Bronze: 45–64 inclusive
- Silver: 65–74 inclusive
- Gold: 75–99 inclusive

The pinned 17,597-player roster was recounted directly: Bronze 7,040; Silver 8,470; Gold 2,087. In the current 49-item discovery sample, the corrected derived tier counts are **6 Bronze, 8 Silver, 35 Gold**. Six sample records are rated 64 and are now Bronze; do not carry forward the previous 35 Gold / 14 Silver / 0 Bronze tally. The original source `cardLabel` remains unchanged: source card colour and Pack Game rating tier are separate concepts. All 49 discovery items now carry a derived `packGameTier` field based solely on `overall`.


## Legends and FUT Birthday detail continuation (2026-12-15)

### FUT Birthday
The FifaRosters FIFA 17 FUT Birthday archive reports 23 player rows on one page. Five outfield detail pages were captured in `data/fifa17/fifarosters-fut-birthday-page1-discovery.json`:
- Samuel Eto'o — 90 ST, `futid` `100672972`
- David Villa — 89 ST, `futid` `67222286`
- Fernando Torres — 88 ST, `futid` `83935449`
- David Luiz — 87 CB, `futid` `84066024`
- Nani — 87 LM, `futid` `50470716`

All five resolve to pinned roster 170002 and include six face stats. FifaRosters profile ages are one year higher than pinned roster ages; the pinned roster remains the clue source. Nani's item position LM is retained separately from base roster positions. The 85-rated Sirigu GK listing uses goalkeeper attributes and is not part of the current six-outfield-stat capture schema. This is 5 of 23, not full extraction.

### Legends
The 76-row Legends archive was opened. One first-page detail item was captured: Marco van Basten 91 ST Icon/Legend (`futid` `192181`) with six face stats in `data/fifa17/fifarosters-legends-page1-discovery.json`. Its source player ID does not resolve in pinned roster 170002, so it is quarantined from game use until a reliable identity and clue-metadata mapping is found. Several other detail links failed. Do not assume every Legend can map to the career-mode player roster.

### Latest combined discovery inventory
Across 16 discovery JSON files there are 55 unique FifaRosters `futid` values, with no duplicates: 43 full detail captures, 7 archive-row-only records, and 5 title/item-ID-only records. Fifty records have six integer 0–99 face stats; 54 player IDs resolve to pinned roster 170002; 49 records have both complete six-stat data and a resolved roster link. The Legend sample is the single unlinked record. Campaign sample counts: TOTY 3, TOTS 27, Record Breaker 1, CMOTM 1, TOTW 11, Regular 1, iMOTM 5, FUT Birthday 5, Legend 1. Pack Game rating tiers using Bronze 45–64 / Silver 65–74 / Gold 75+: 6 Bronze, 8 Silver, 41 Gold. These are sample counts, not archive totals. Production catalogue remains 22 records, unchanged.


## FUT Birthday expanded to ten captures and inventory recheck (2026-12-15)

Five more FUT Birthday detail records were captured from the same 23-row archive and appended to `data/fifa17/fifarosters-fut-birthday-page1-discovery.json`:
- Daniel Sturridge — 86 ST (`50503481`)
- Ashley Cole — 86 LB (`50365727`)
- Antonio Candreva — 85 RW (`50504869`)
- Luis Muriel — 84 ST (`84085190`)
- Emmanuel Emenike — 84 ST (`50531483`)

All five player IDs resolve against pinned roster 170002 and each item has six face stats. Sturridge, Cole, Candreva and Muriel have FifaRosters profile ages one year higher than pinned roster; Emenike's age matches. Continue using pinned roster metadata for clue fields. FUT Birthday extraction now covers 10 of 23 rows; 13 remain.

A fresh structural recheck across 16 discovery files reports **60 unique source `futid` values** and no duplicates: 48 full detail captures, 7 archive-row-only captures, and 5 title/item-ID-only captures. Fifty-five have six integer 0–99 face stats; 59 player IDs resolve against roster 170002; 54 have both complete six-stat data and a roster link. The single unlinked item is Marco van Basten's Legend card (`192181`). Correct Pack Game tiers are **6 Bronze, 8 Silver, 46 Gold** (Bronze 45–64, Silver 65–74, Gold 75+). Campaign sample counts: TOTY 3, TOTS 27, Record Breaker 1, CMOTM 1, TOTW 11, Regular 1, iMOTM 5, Legend 1, FUT Birthday 10. These are discovery sample counts only. Production catalogue remains 22.

Added repeatable validator `scripts/audit-fifarosters-discovery.mjs`; it checks source-ID uniqueness, rating/tier consistency, six-stat payloads, roster links, and produces a status/campaign summary. It has not yet been executed under Node.


## Team of the Tournaments detail sample (2026-12-15)

The FIFA 17 TOTT archive reports 45 rows across two pages and has Group Stage / Knockout Stage filters. Five page-1 outfield detail records were captured in `data/fifa17/fifarosters-tott-page1-discovery.json`: Zlatan Ibrahimović 95 ST (`151036180`), Neymar 94 LW (`84076951`), Lionel Messi 94 RW (`50489671`), Robert Lewandowski 92 ST (`84074625`), and Paulo Dybala 91 ST (`218314918`). All five resolve to pinned roster 170002 and have six face stats. Their FifaRosters profile ages are each one year higher than pinned roster ages; pinned roster values remain the clue source. This is 5 of 45 rows; 40 remain unextracted. Goalkeeper cards in the archive use separate GK attributes and are outside the current six-outfield-stat schema.

The combined discovery inventory now includes 17 JSON files and **65 unique source `futid` values**, with no duplicates: 53 full detail captures, 7 archive-row-only, 5 title/ID-only. Sixty records have six integer 0–99 face stats; 64 player IDs resolve to pinned roster 170002; 59 records have both full stats and a roster link. Marco van Basten's Legend item is the one unlinked full-detail record. Pack Game tier sample: 6 Bronze, 8 Silver, 51 Gold. Campaign sample: TOTY 3, TOTS 27, Record Breaker 1, CMOTM 1, TOTW 11, Regular 1, iMOTM 5, Legend 1, FUT Birthday 10, Team of the Tournaments 5. Sample-only; production catalogue remains 22.


## TOTT page 2 expansion and latest inventory (2026-12-15)

Five more page-2 outfield detail records were captured in `data/fifa17/fifarosters-tott-page2-discovery.json`: Vincent Aboubakar 86 ST (`84085149`), Giuliano 86 ST (`100848238`), Edin Džeko 86 ST (`84067010`), Riyad Mahrez 86 RM (`50536133`), and Raphaël Varane 86 CB (`50533183`). All five resolve to pinned roster 170002 and include six face stats. Their FifaRosters profile ages are each one year higher than pinned roster ages; pinned roster clue metadata remains authoritative. TOTT sample now covers 10 of 45 rows; 35 remain uncaptured.

Pagination note: the TOTT page-2 header displays “Showing 26–50 of 45 players,” an internal inconsistency with the archive's reported 45-row total. The research preserves this wording and does not infer a larger total.

Latest combined structural inventory across 18 discovery files: **70 unique source `futid` values**, no duplicates; 58 full detail captures, 7 archive-row-only, 5 title/ID-only; 65 records with six integer 0–99 face stats; 69 player IDs resolve to pinned roster 170002; 64 records have both valid six stats and a roster link. Van Basten Legend (`192181`) is the sole unlinked record. Pack Game tiers: **6 Bronze, 8 Silver, 56 Gold**. Campaign sample: TOTY 3, TOTS 27, Record Breaker 1, CMOTM 1, TOTW 11, Regular 1, iMOTM 5, Legend 1, FUT Birthday 10, TOTT 10. Sample-only; production catalogue remains 22.

## Expanded campaign taxonomy and artwork inventory (2026-12-15)

Added `docs/FIFA17_CAMPAIGN_COVERAGE_MATRIX.md` as the consolidated FIFA 17 campaign checklist. It cross-references the FIFA 17 WeFUT card-type filter, FIFAUTeam's FIFA 17 card guide, the FIFA 17 card-style selector, and EA campaign announcements. It separates confirmed FIFA 17 card families from event windows that must not be assumed to have unique player items. It explicitly includes Confederation MOTM, FUT Champions Bronze/Silver/Gold, Squad Builder Reward/Premium SBC, Journey/Storymode, OTW, Ultimate Scream, Movember, St. Patrick's Day, FUT Birthday, FUTTIES nominee/winner, Pro Player, Legends, and all major in-form/team families.

Added `data/fifa17/card-artwork-manifest.json`. The current repository contains five files named `card_bronze.jpg`, `card_silver.jpg`, `card_gold.jpg`, `card_black.jpg`, and `card_blue.jpg` under `visual-assets/v10_1/special-player/assets/`. Their visual roles and provenance have **not** yet been verified as original FIFA 17 player-card fronts. The manifest records them as present but unverified, enumerates the six normal card design targets and the special-style reference targets, and defines asset provenance/reuse fields and a lawful acquisition/recreation plan.

Updated `data/fifa17/fut-card-types.json` to add explicit Confederation MOTM and Squad Builder Reward families, FUT Champions tier labels, and source-label alias guidance. Updated the main catalogue document to link the new matrix and artwork manifest.

**Artwork status remains open:** no clean original EA card-front template files have yet been authenticated or added by this change. The FIFA 17 card-style selector is a reliable style checklist, not proof of source-image ownership or redistribution rights. Existing JPGs must be visually inspected before assigning them to any campaign.

## Mixed archive extraction pipeline checkpoint (2026-12-15)

The FIFA 17 FifaRosters FUT Search selector has been transcribed into the extraction queue. It explicitly distinguishes all six normal designs and the major special card filters, including Green Team, Icon/Legend, MOTM, Hero, TOTY, Record Breaker, iMOTM, FUTTIES and Winner, FUT Champions tiers, Confederation MOTM, Squad Builder Reward/Premium, Journey Reward, OTW, Movember, Ultimate Scream, TOTT, Award Winner and FUT Birthday. Concept Card is excluded as unreleased.

The general list reports 18,805 rows, 25 per page. Approximately 753 pages is arithmetic only, not a completed extraction. Queue file: `data/fifa17/fut-archive-extraction-queue.json`.

The card schema now separates source `futid` (`sourceItemId`) from roster `playerId` and has separate goalkeeper attribute support. A discovery index builder was added; it merges same-source-ID sightings, preserves provenance, computes Pack Game tier, and reports metadata conflicts. No discovery records were promoted to production.

The source selector and row count were independently observed at https://fifarosters.com/fut-search.php?v=17 and https://www.fifarosters.com/futplayerslist?v=17. Remaining work is still substantial: page/filter extraction, source-ID reconciliation, item-detail capture, independent validation, and original/recreated artwork acquisition.

## Artwork reference and local asset audit (2026-12-15)

Identified the six FIFA 17 base designs from FIFPlay's historical image reproducing EA's official reveal, plus visual references for TOTW, OTW Winter, Movember, FUT Birthday and TOTS. See `docs/FIFA17_ARTWORK_REFERENCE_AUDIT.md` and `data/fifa17/card-artwork-manifest.json`.

Visually inspected all five local JPG card frames. Bronze/Silver/Gold are generic metallic frames; Black/Blue are generic special frames. None exactly matches the FIFA 17 base reference. Provenance and reuse rights are unknown. They are not authenticated original EA assets. The visual-reference research is done, but clean reusable templates are not acquired or built.

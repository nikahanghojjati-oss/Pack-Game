# Stage 2 acceptance report — FIFA 17 FUT catalogue and card artwork

**Report date:** 2026-12-16  
**Repository:** `nikahanghojjati-oss/Pack-Game`  
**Branch:** `stage2/fifa17-visual-acceptance-stacked` (follow-up PR #4)  
**Status:** **Stage 2 technical acceptance complete; final visual evidence generated and inspected. Production draw-pool sign-off remains separate.**  
**Production draw-pool approval:** `false` (intentionally not approved before visual sign-off).

## Executive result

Stage 2 has produced a complete exact-item FIFA 17 FUT catalogue from the FifaRosters list/detail archive and a validated 75+ Gold candidate pool. The candidate contains every unique FIFA 17 item in the extracted source with its own OVR of at least 75. Multiple versions of the same footballer remain separate entries.

The automated data gates pass, the corrected blank and populated preview sheets have been regenerated, and the populated samples have been visually inspected for the requested bottom-triangle removal. Nik approved the visual direction before this final regeneration. This report does not describe the artwork as exact EA reproductions.

## 1. Full-list and detail extraction

| Measure | Verified result |
|---|---:|
| FifaRosters source list pages | 753 |
| Pages fetched successfully | 753 / 753 |
| Listing rows parsed | 18,805 |
| Unique exact FUT item IDs | 18,780 |
| Repeated listing appearances | 25 |
| Unique detail pages attempted | 18,780 |
| Detail pages succeeded | 18,780 / 18,780 |
| Detail-page failures | 0 |
| Missing campaign labels | 0 |
| Missing OVR / player ID / player name | 0 |

The 25 repeated listing appearances were reconciled to unique detail records. The canonical catalogue contains one record per distinct exact source item ID; it does not deduplicate by player ID.

Canonical files:
- `data/fifa17/fifa17-fut-items-list-extracted.json`
- `data/fifa17/fifa17-fut-items-reconciled.json`
- `data/fifa17/fifa17-fut-items-list-audit.json`
- `data/fifa17/fifa17-fut-detail-audit.json`

## 2. Tier rules and draw-pool result

The owner-confirmed tier boundary is:

| Tier | OVR range | Catalogue items |
|---|---:|---:|
| Bronze | 45–64 | 5,806 |
| Silver | 65–74 | 8,930 |
| Gold | 75+ | 4,044 |
| **Total** | **45–99** | **18,780** |

**Rating 64 is Bronze.** This rule is locked in the catalogue validator.

The Gold candidate pool contains:
- **4,044** exact FUT item versions.
- **2,230** distinct players.
- **945** players with multiple eligible versions.
- **2,512** normal/base items.
- **1,532** special or reward items.
- Every exact 75+ source item is included; no item below 75 is included.
- No duplicate exact source item ID is present.
- Multiple versions of the same player are deliberately preserved.

Canonical candidate:
- `data/fifa17/fifa17-75plus-draw-pool-candidate.json`
- Audit: `data/fifa17/fifa17-75plus-draw-pool-candidate-audit.json`

The audit remains `status: provisional` and `productionApproved: false` until the visual acceptance gate is closed.

## 3. Gold-pool campaign coverage

All 22 exact source campaign labels in the 4,044-item pool have a mapping to an existing player-free SVG template. Counts are item versions, not player counts.

| Exact source campaign label | Items |
|---|---:|
| Team of the Year | 11 |
| Team of the Week Gold | 758 |
| Icon / Legend | 66 |
| Team of the Season Gold | 278 |
| Man of the Match | 43 |
| Squad Builder Reward | 53 |
| Team of the Tournaments | 43 |
| Confederation MOTM | 42 |
| Record Breaker | 3 |
| Squad Builder Premium | 4 |
| Hero | 13 |
| Award Winner | 18 |
| Rare Gold | 1,036 |
| Ones to Watch | 46 |
| Int'l Man of the Match | 42 |
| Movember | 16 |
| FUT Birthday | 23 |
| Ultimate Scream | 20 |
| Futties Winner | 10 |
| Futties | 30 |
| Green Team | 13 |
| Non Rare Gold | 1,476 |
| **Total** | **4,044** |

Separation rules enforced:
- TOTY and TOTS are separate templates and distinct visual systems.
- Domestic MOTM and International MOTM remain distinct; Confederation MOTM is an event-specific label rendered with the standard MOTM card family, based on the FIFA 17 archive classification.
- Futties nominee and Futties Winner are separate.
- SBC Reward and SBC Premium are separate.
- Exact source campaign labels remain unchanged in the catalogue; template mappings are a rendering layer only.

The current manifest has 27 templates. Five are not currently used by a Gold-pool campaign label and remain available only as future/provisional design assets.

## 4. Independent-source reconciliation

### EA historical item index

- EA index entries: 20,345.
- Exact item-ID matches across the broader FifaRosters catalogue: 17,999 (95.84%).
- Exact item-ID matches among 75+ items: 3,527 / 4,044 (87.22%).
- 517 eligible item IDs are not found in the EA index.
- EA's secondary `r` field differs from the exact item OVR for 13 items. All 13 differences are explicitly reviewed; the exact FifaRosters item-detail OVR remains the draw-eligibility value.

The EA index is a cross-check, not a replacement for the exact item-detail archive. An EA index miss does not automatically invalidate a FUT item.

### Kagafy historical CSV

- CSV rows: 18,326.
- Rating-qualified 75+ rows: 4,001.
- FifaRosters 75+ items: 4,044.
- Normalized surname + item OVR + position multiset matches: 3,596.
- FifaRosters 75+ items unmatched by that comparison: 448.
- Kagafy 75+ rows unmatched by that comparison: 405.
- FifaRosters 75+ normalized-comparison match rate: 88.92%.

The 405 unmatched Kagafy rows were triaged:
- 303 useful pairings to existing FifaRosters items (282 resource/rating/position pairings, 18 exact FUT item-ID resolutions, 3 unique full-metadata pairings).
- 102 remain explicitly unresolved secondary-source rows in six reason buckets.

The 102 are not promoted into new FUT item versions. They have no sufficiently strong exact item identity proof. They are preserved with rationales and do not justify removing any FifaRosters item from the candidate pool.

### Roster coverage exceptions

69 eligible player IDs are absent from the pinned standard-player roster. Those FUT items remain in the catalogue and Gold candidate pool. A standard player roster is not a complete FUT special-item/Legend archive; roster absence is not a deletion rule.

## 5. Artwork and preview evidence

The repository contains **27 original player-free SVG templates**, each 600×840.

Automated preview pipeline:
- `scripts/render-fifa17-card-contact-sheet.py`
- `scripts/render-fifa17-populated-card-previews.py`
- `.github/workflows/render-fifa17-card-contact-sheet.yml`

Latest final acceptance workflow: [run 49681768942](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49681768942). Its artifact contains:
- 27 individual blank-template PNGs.
- One blank-template contact sheet.
- 22 populated campaign samples (one representative item per exact Gold-pool campaign label), with authentic identity flags and club crests.
- One populated sample contact sheet.

Populated samples use actual item OVR, position, player name, face/GK stats, nation flag and club crest, with a neutral generic silhouette. They do not include player likenesses or EA artwork. They are QA previews, not production game assets.

Visual source review findings:
- TOTY uses a darker midnight/royal-blue field, symmetrical angular geometry and gold edgework.
- TOTS uses a brighter cyan/teal field, flowing ribbons, curved portrait aperture and bowed gold nameplate.
- FUTTIES Winner has a stronger gold award/crown treatment than the nominee.
- Domestic MOTM and International MOTM have distinct treatments; Confederation MOTM campaign items use the standard MOTM template.
- SBC Reward and SBC Premium have separate patterns and trims.

These are original Pack Game interpretations informed by historical references, not exact EA reproductions.

## 6. CI evidence

| Gate | Latest relevant successful run |
|---|---|
| Full 18,780-item catalogue, list/detail IDs and tier totals | [49664647676](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49664647676) |
| 4,044-item Gold candidate equals all exact 75+ source IDs | [49664507827](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49664507827) |
| Cross-source discrepancy dispositions | [49664336331](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49664336331) |
| Campaign-to-template mapping | [49666395962](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49666395962) |
| SVG artwork inventory/structure | [49666396056](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49666396056) |
| Blank and populated card preview rendering | [49666396041](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49666396041) |

## 7. Remaining Stage 2 acceptance items

| Item | Status |
|---|---|
| Complete 18,780-item list/detail extraction | Complete |
| Exact item-ID duplicate reconciliation | Complete |
| Gold 75+ pool built and source-equality validated | Complete |
| Bronze/Silver/Gold boundary, including rating 64 | Complete |
| 22 source labels mapped to 27-template manifest | Complete |
| 47 dual-source-gap records supported by exact item-detail archive | Complete |
| 13 EA rating-field differences dispositioned | Complete |
| 405 Kagafy unmatched rows triaged; 102 unresolved retained explicitly | Complete as a documented reconciliation outcome |
| All 27 templates rendered at 600×840 | Complete |
| 22 populated campaign samples rendered | Complete |
| Historical visual comparison for every family | Complete; documented in `docs/STAGE2_HISTORICAL_VISUAL_REVIEW.md` |
| Approved visual direction and requested triangle correction | Complete; regenerated previews visually inspected |
| Production approval of draw pool | Pending |

### Provisional artwork mappings requiring special attention

- Award Winner → POTY is a provisional visual alias.
- Ultimate Scream → Halloween and Green Team → St Patrick's are source-label aliases; original source labels remain preserved.
- Confederation MOTM and Squad Builder Premium are original interpretations; exact clean FIFA 17 frame references remain incomplete.
- Icon / Legend is one combined source label in the extracted item detail data; do not infer a split without exact item evidence.

## 8. Stage 2 exit decision

**Stage 2 technical acceptance is complete. Production draw-pool approval remains false pending Nik's explicit final package sign-off.**

Do not set `productionApproved: true` or start Stage 3 until Nik explicitly signs off on the final Stage 2 package. The 102 unresolved Kagafy rows remain transparently documented; absent stronger exact-item evidence, they must not be converted into invented FUT items or used to discard verified FifaRosters items.


## Follow-up visual acceptance work — 2026-12-15

A separate follow-up branch stacked on the existing Stage 2 text-layout/identity work contains:
- A populated-preview renderer correction replacing the lower bust extension with one continuous rounded torso, eliminating the unwanted triangular gaps below the player silhouette.
- A historical review matrix for all 27 player-free templates.
- A campaign taxonomy correction: Confederation MOTM now uses the standard MOTM design family; the separate confederation-motm concept is unassigned. The map validator enforces this classification.
- Clarified manifest notes for the unassigned Confederation MOTM concept and distinct Premium SBC Reward category.
- A branch-scoped final acceptance workflow for SVG, campaign map, catalogue, draw-pool, discrepancy, blank render, populated render and missing identity-asset checks.

Historical references include EA's FIFA 17 TOTY, TOTS, Ones to Watch, Ultimate Scream, Green Team and TOTW announcements, plus FIFAUTeam MOTM and WeFUT Award Winner/card-type archives. These establish campaign taxonomy and period identity; they do not certify pixel-perfect reproduction.

**Not yet verified:** no corrected preview artifact has been generated from this branch in this session, and no final acceptance test run has been observed. GitHub reported no workflow run for the earlier branch commit; a local clone attempt was blocked by unavailable network resolution. Do not mark artwork accepted or production approved until the new stacked branch workflow passes and the resulting contact sheets are reviewed.


## 9. Final Stage 2 acceptance — 2026-12-16

**Result: all technical acceptance gates passed on the corrected stacked branch.**

- Branch: `stage2/fifa17-visual-acceptance-stacked`
- Tested commit: `6dcc62ffc1de0c02e621aa62609e87af804bc31b`
- GitHub Actions: [Stage 2 final FIFA 17 acceptance — run 49681768942](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49681768942)
- Result: **success** (all 13 workflow steps completed successfully).

### Final test results

| Acceptance check | Result |
|---|---:|
| Player-free SVG templates structurally validated | 27 / 27 — PASS |
| Blank card PNGs rendered | 27 / 27 — PASS |
| Blank template contact sheet | Generated — PASS |
| Catalogue exact item versions | 18,780 — PASS |
| Eligible Gold 75+ item versions | 4,044 — PASS |
| Campaign mappings | 22 / 22 — PASS |
| Draw-pool exact source-ID validation | PASS |
| Cross-source discrepancy dispositions | PASS |
| Nationality flags | 162 / 162 — PASS |
| Club crests / team marks | 612 / 612 — PASS |
| Missing identity assets | **0 — PASS** |
| Populated campaign samples | 22 / 22 — PASS |
| Populated campaign contact sheet | Generated — PASS |

The identity manifest records 18,780 catalogue items, 14,640 unique players, 162 nations, 612 unique teams, 162 verified flags, 612 verified crests/team marks, and an empty missing-assets list. Empoli's period-correct 2013 crest was added as a fallback after the FIFA 17 Sofifa endpoint for team 1746 failed; the asset source identifies the 2013 crest, used through 2020/21.

### Visual inspection — bottom-triangle correction

The final populated contact sheet was opened and visually inspected, including an enlarged card sample. The corrected player placeholder uses one continuous rounded torso; the two unwanted dark triangular gaps are absent. The flat lower edge is rounded, and no black triangular shapes remain at the bottom of the player silhouette in the regenerated campaign samples.

### Final preview evidence

The workflow artifact `stage2-final-card-previews` is attached to run 49681768942 and contains the 27 blank PNGs, 22 populated samples, both contact sheets, and the verified identity assets/manifest. The artifact is retained by GitHub Actions through 2027-01-15.

### Final mapping clarification

Confederation MOTM is mapped to the standard `motm` template; the standalone `confederation-motm` concept remains unassigned and excluded from the 75+ draw-pool rendering path. Domestic MOTM and International MOTM remain separate. SBC Reward and Premium SBC Reward remain separate. Exact source campaign labels are preserved.

### Exit decision

**Technical Stage 2 acceptance: PASS.** All requested extraction, reconciliation, mapping, rendering, identity-asset and automated-test checks passed on the tested branch.

**Production draw-pool approval: still false.** This is intentionally retained until Nik gives explicit final sign-off on the completed Stage 2 package. This is an approval boundary, not a failing technical test.

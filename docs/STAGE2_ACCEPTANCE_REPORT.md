# Stage 2 acceptance report — FIFA 17 FUT catalogue and card artwork

**Report date:** 2026-12-15  
**Repository:** `nikahanghojjati-oss/Pack-Game`  
**Branch:** `main`  
**Status:** **Accepted for the first playable release on 2026-12-16.** Nik approved the current 27 SVG campaign designs and the populated samples. The existing artwork is locked for the first game release; new ImageGen artwork is deferred as a later upgrade.  
**Production draw-pool approval:** `true` (owner-approved 2026-12-16; approval evidence: `docs/STAGE2_OWNER_ARTWORK_APPROVAL.md`).

## Executive result

Stage 2 has produced a complete exact-item FIFA 17 FUT catalogue from the FifaRosters list/detail archive and a validated 75+ Gold candidate pool. The candidate contains every unique FIFA 17 item in the extracted source with its own OVR of at least 75. Multiple versions of the same footballer remain separate entries.

The automated data gates pass. The visual gate is closed for the current artwork: Nik approved the current 27-design set and the fresh populated previews. These are original Pack Game interpretations informed by historical references, not exact EA reproductions. New generated artwork is explicitly deferred until after the game is playable.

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
- Domestic MOTM, International MOTM and Confederation MOTM are separate.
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

Latest successful preview workflow: [run 49679760170](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49679760170). Artifact [16944049513](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49679760170/artifacts/16944049513) contains:
- 27 individual blank-template PNGs.
- One blank-template contact sheet.
- 22 populated campaign samples (one representative item per exact Gold-pool campaign label).
- One populated sample contact sheet.

Populated samples use actual item OVR, position, player name, face/GK stats, nation flag and club crest, with a neutral generic silhouette. The latest run acquired 296/296 club crests and 91/91 nationality flags, then rendered 22 campaign samples with **zero missing identity marks**. Flags and enlarged crests are positioned vertically beneath the OVR/position rail; dark crests receive a light backing. They are QA previews, not production game assets.

Visual source review findings:
- TOTY uses a darker midnight/royal-blue field, symmetrical angular geometry and gold edgework.
- TOTS uses a brighter cyan/teal field, flowing ribbons, curved portrait aperture and bowed gold nameplate.
- FUTTIES Winner has a stronger gold award/crown treatment than the nominee.
- Domestic MOTM, International MOTM and Confederation MOTM have separate motifs.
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
| Blank and populated card preview rendering, 296 crests / 91 flags, zero missing marks | [49679760170](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49679760170) |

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
| 22 populated campaign samples rendered with 296 club crests / 91 flags available and zero missing identity marks | Complete |
| Historical visual comparison and current populated preview review | Complete; owner approved current artwork |
| Nik's approval of the current 27-design set | Complete — 2026-12-16 |
| Production approval of Gold draw pool | Complete — 2026-12-16 |
| Exact-age availability for every item in all tiers | Documented limitation: 168 items have no age in the pinned roster; game shows “Not available” rather than inventing an age |

### Provisional artwork mappings requiring special attention

- Award Winner → POTY is a provisional visual alias.
- Ultimate Scream → Halloween and Green Team → St Patrick's are source-label aliases; original source labels remain preserved.
- Confederation MOTM and Squad Builder Premium are original interpretations; exact clean FIFA 17 frame references remain incomplete.
- Icon / Legend is one combined source label in the extracted item detail data; do not infer a split without exact item evidence.

## 8. Stage 2 exit decision

**Stage 2 data work is complete. Stage 2 as a whole is not yet owner-accepted.**

Do not set `productionApproved: true`, mark templates approved, or start Stage 3 until Nik has reviewed the preview sheets and accepted or requested changes to the visual families and provisional aliases. The 102 unresolved Kagafy rows remain transparently documented; absent stronger exact-item evidence, they must not be converted into invented FUT items or used to discard verified FifaRosters items.


## 8. Owner approval and all-tier game-pool build — 2026-12-16

Nik explicitly approved the current 27 original SVG campaign designs for the first playable release. The 27 current designs remain the only active campaign artwork for this release. The proposed 27 individual ImageGen replacements are deferred until after the game is playable. Player portraits remain out of scope.

Fresh main-branch populated render:
- Workflow: https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49687409817
- Artifact: `fifa17-card-identity-previews` (artifact ID `16949831734`).
- All 27 blank templates and all 22 populated Gold campaign examples rendered.
- The identity acquisition report and `missing-identity-assets.txt` show zero missing flag/crest assets for the rendered sample set.
- Full-size TOTY, TOTS and Icon/Legend samples were inspected. The stat tray is inset, all six stats are visible, identity marks are in the left rail, and the generic silhouette is used instead of a player portrait.

The compact all-tier runtime pool is generated from the reconciled 18,780-item catalogue and pinned roster:
- `data/fifa17/fifa17-game-pool.json`
- 18,780 distinct item versions: Bronze 5,806; Silver 8,930; Gold 4,044.
- Every exact item version remains a separate draw entry.
- No club clues are missing after roster enrichment; no nationality clues are missing.
- Two items still have no league clue in either exact item detail or the pinned roster.
- 168 items have no age in the pinned roster (Bronze 72, Silver 23, Gold 73; the 168 include players not present in that roster). The game displays “Not available” for those age clues rather than fabricating values. Two items have no league clue; all club and nationality clues are present. These limitations are retained in `data/fifa17/fifa17-game-pool-audit.json`.

The 102 unresolved Kagafy secondary-source rows remain explicitly unresolved. They are a documented source limitation, not a reason to invent item versions or remove the exact FifaRosters item IDs.

**Stage 2 is accepted for the first playable release with the above clue-data caveats. Stage 3 local two-player implementation began on main on 2026-12-16.** Online Firebase multiplayer remains later work.

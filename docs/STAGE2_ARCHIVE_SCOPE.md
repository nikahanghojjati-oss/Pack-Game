# Stage 2 archive scope and measurable campaign targets

**Status:** Research targets established; catalogue extraction still in progress.  
**Date:** 2026-12-15

## Public archive coverage signals

The following are currently visible in historical archive sources:

| Campaign/archive | Publicly indexed count | Source | Notes |
|---|---:|---|---|
| FIFA 17 TOTW | 1,140 player-item rows | https://www.fifarosters.com/totw.php?v=17 | Archive lists TOTW 1–42 and paginates 25 rows. This count is player-item rows, not unique players. |
| FIFA 17 TOTS | 401 player-item rows | https://www.fifarosters.com/tots.php?v=17 | Paginated archive; player-item rows may include separate league/team selections. |
| FIFA 17 general FUT database | Not established | https://wefut.com/player-database/17 | Filterable by card type, including campaign and reward categories. |

These figures are discovery baselines, not a complete count of every FIFA 17 special item. We must not add them to produce a grand total without checking overlap and exact item identity.

## Campaign inventory to extract

- Team of the Week: weeks 1–42, including each distinct in-form item.
- Team of the Year.
- Team of the Season: every league/regional squad and Ultimate TOTS item, preserving separate versions.
- Hero / Award Winner / Player of the Month or Year.
- MOTM and iMOTM.
- Record Breaker.
- Ones to Watch.
- Halloween / Ultimate Scream.
- Movember.
- St. Patrick's Day.
- FUT Birthday squad and Premium SBC rewards.
- Team of the Tournaments / Group Stage.
- FUTTIES nominees and winners.
- Legends (platform availability).
- FUT Champions rewards.
- SBC rewards.
- The Journey reward.
- Any other FIFA 17 card type shown in the WeFUT type filter.

## Import requirements

1. Preserve one record per distinct released item, including repeated in-forms.
2. Prefer item-specific source rows/pages over campaign summaries.
3. Capture campaign/week/team and original position when the source provides it.
4. Do not derive a TOTW week from rating or release date.
5. Do not infer unique card identity from player name and overall alone; include card type, position, campaign/week and a source item key where available.
6. Cross-link to the FIFA 17 player roster only when player ID matching is unambiguous.
7. Keep source disagreements visible and prevent them from being marked verified.
8. Do not mark the phase complete until coverage counts reconcile against the source archives and all required data passes validation.

## Important data-quality issue

The public FifaRosters archive exposes a broad TOTW table and TOTS archive. The current starter catalogue is only 22 items and is not representative of full campaign coverage. It must not be used as the production pack pool yet.

## Expanded source-type filter and item-level extraction plan (2026-12-15)

The FifaRosters FIFA 17 FUT Player Search exposes the following exact Color/type filters: Non Rare Bronze/Silver/Gold; Rare Bronze/Silver/Gold; Team of the Week Bronze/Silver/Gold; Team of the Season Bronze/Silver/Gold; Green Team; Icon / Legend; Man of the Match; Hero; Team of the Year; Record Breaker; Int'l Man of the Match; Concept Card; Futties; Futties Winner; Pro Player; FUT Champions Bronze/Silver/Gold; Confederation MOTM; Squad Builder Reward; Squad Builder Premium; The Journey Reward; Ones to Watch; Movember; Ultimate Scream; Team of the Tournaments; Award Winner; FUT Birthday.

Source: https://fifarosters.com/fut-search.php?v=17 (FIFA 17 selector). Concept Card is explicitly excluded from released player items. Green Team is retained as the source label and provisionally mapped to the St. Patrick's Day family pending item-level confirmation.

The mixed FUT list reports 18,805 rows and displays 25 per page. 753 pages is an arithmetic estimate only; no archive-wide crawl has been completed. This mixed list must be classified by source type before it can be used as a special-card inventory.

Added `data/fifa17/fut-archive-extraction-queue.json` with all known archive URLs, source-reported row totals, existing sample counts, next extraction action, source type filters, and rules for deduplication and goalkeeper attributes. Archive counts overlap and must not be summed.

The exact source item key is now represented as `sourceItemId` in the FUT item schema, separate from `playerId`. Goalkeeper attributes have a separate `goalkeeperStats` group (DIV/HAN/KIC/REF/SPD/POS), avoiding misinterpretation as outfield PAC/SHO/PAS/DRI/DEF/PHY. The discovery index builder is `scripts/build-fut-card-discovery-index.mjs`; it consolidates discovery JSON by source `futid`, retains source provenance, computes Pack Game tiers, and flags conflicting metadata. Its generated output remains discovery-only and must not be promoted automatically.

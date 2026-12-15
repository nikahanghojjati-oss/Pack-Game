# FIFA 17 FUT full-list extraction audit

**Run date:** 2026-12-15  
**Source:** https://www.fifarosters.com/futplayerslist?v=17  
**Workflow run:** https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49637420890  
**Artifact:** `fifa17-fut-full-list-extraction` (30-day retention)  
**Extractor commit:** `147f1ca61e5edbc35e30349331cf7c5cfd92f9e5`

## Crawl result

| Measure | Result |
|---|---:|
| Source-reported rows | 18,805 |
| Pages expected | 753 |
| Pages successfully fetched | 753 |
| Pages failed | 0 |
| Rows parsed | 18,805 |
| Distinct FifaRosters `futid` values | 18,780 |
| Repeated source-list item IDs | 25 |
| Distinct outfield items with six stats | 16,785 |
| Distinct goalkeeper items with six GK stats | 1,995 |
| Items missing OVR | 0 |
| Items missing player ID | 0 |
| Items missing player name | 0 |
| Items missing both six-stat sets | 0 |
| Initial unique-item OVR 75+ candidates | 4,044 |

The 25 repeated IDs are duplicate appearances in the list, not 25 additional FUT versions. The extractor retains one record per exact source item ID and never deduplicates by player ID. The detail-page reconciliation must verify these repeated appearances and retain the duplicate audit trail.

Among the 4,044 75+ items, the list contains **2,230 distinct player IDs**; **945 players have multiple qualifying item versions**. This confirms why the draw must preserve each item ID and must not deduplicate by player ID.\n\n## Source color/family counts

Counts below are unique source item IDs from the list. Source colors are preserved verbatim; they are not yet a fully reconciled campaign taxonomy.

| Source color | Unique items |
|---|---:|
| TOTY | 11 |
| TOTW Gold | 758 |
| Legend | 66 |
| TOTS Gold | 278 |
| MOTM | 81 |
| SBC Base | 53 |
| GOTM | 45 |
| Confederation Champions MOTM | 49 |
| Record Breaker | 3 |
| SBC Premium | 4 |
| Purple | 22 |
| Award Winner | 22 |
| Rare Gold | 1,036 |
| Ones to Watch | 46 |
| International MOTM | 58 |
| Movember | 38 |
| FUT Birthday | 23 |
| Halloween | 23 |
| FUTTIES Winner | 10 |
| Pink | 30 |
| Gold | 1,476 |
| St Patrick's | 23 |
| Rare Silver | 2,821 |
| TOTW Silver | 296 |
| Silver | 5,625 |
| TOTS Silver | 94 |
| Rare Bronze | 1,900 |
| TOTW Bronze | 86 |
| TOTS Bronze | 29 |
| Bronze | 3,774 |

## Initial 75+ candidates by source color

The 4,044 candidates are filtered on each exact item's own OVR. They include normal/base Gold cards and special cards. This is a **candidate count from the list crawl**, not the final approved draw-pool count; detail metadata, duplicates, identity links and independent-source checks remain open.

| Source color | OVR 75+ |
|---|---:|
| TOTY | 11 |
| TOTW Gold | 758 |
| Legend | 66 |
| TOTS Gold | 278 |
| MOTM | 43 |
| SBC Base | 53 |
| GOTM | 43 |
| Confederation Champions MOTM | 42 |
| Record Breaker | 3 |
| SBC Premium | 4 |
| Purple | 13 |
| Award Winner | 18 |
| Rare Gold | 1,036 |
| Ones to Watch | 46 |
| International MOTM | 42 |
| Movember | 16 |
| FUT Birthday | 23 |
| Halloween | 20 |
| FUTTIES Winner | 10 |
| Pink | 30 |
| Gold | 1,476 |
| St Patrick's | 13 |

## Limitations and next gate

1. This extraction is a full **list-level** capture, not yet a fully enriched item catalogue.
2. List rows provide item ID, player ID, OVR, position, source color, source club ID, name and six face stats. The goalkeeper stat set is separate and complete.
3. The list does not independently supply all campaign labels, nation, league, or detailed item metadata.
4. Twenty-five IDs occur twice in the source list. They must be checked against their item detail pages and source rows; keep one unique draw entry per exact FUT item ID unless evidence proves the IDs encode separate items (in which case the source identifier model must be revised).
5. The detail crawler must fetch every distinct item page, not just 75+ items, so the below-75 catalogue is also complete.
6. Only after list/detail reconciliation and cross-checking should the production draw file be generated with `fifaVersion === 17 && overall >= 75`.

## Hard draw rule (locked)

- Include every FIFA 17 FUT item whose own OVR is at least 75.
- Include normal/base and special/reward items.
- Preserve multiple exact item versions for the same footballer.
- Never deduplicate by player ID.
- Keep items below 75 in the catalogue but outside the draw.

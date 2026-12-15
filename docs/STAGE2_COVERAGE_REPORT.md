# Stage 2 — initial catalogue coverage report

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

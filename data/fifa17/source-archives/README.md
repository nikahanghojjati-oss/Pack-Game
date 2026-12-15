# FIFA 17 candidate source archive

## Imported source
- Repository: https://github.com/kafagy/fifa-FUT-Data
- File: `FIFA17.csv` on `master`
- Upstream blob SHA: `711272d86ab5d5e69de1f0185722e2a2a7642c90`
- Local file: `data/fifa17/source-archives/kafagy-fifa-FUT-Data-FIFA17.csv`
- License: MIT; see `KAFAGY_SOURCE_LICENSE.txt`
- Upstream README says the project collected FIFA player data from Futhead and Futbin. The CSV's load date is 2018-09-19.

## Measured contents
- 18,326 data rows.
- 4,001 rows have item overall 75 or higher.
- 14,325 rows are below 75.
- 18,325 unique composite rows across name, club, position, overall, and six face stats; one repeated composite row remains preserved.
- Columns: name, club, league, position, tier, rating, six face stats, load date.

## Critical limitations
This is a valuable historical candidate dataset, **not** the final exact-item catalogue:
- It has no FUT item ID / `futid`.
- It has no reliable exact campaign/card-family label.
- It has no pinned FIFA 17 roster player ID.
- It does not distinguish exact duplicate-looking releases beyond their row occurrence.
- It does not include nationality or source-specific item detail pages.
- It is not proven to contain every FIFA 17 FUT item; its 18,326 rows differ from FifaRosters' separately reported 18,805 mixed-list rows.

Do not promote these rows directly into the production catalogue or draw pool. Preserve row order and source line number as candidate provenance, reconcile to item IDs and exact campaign/version evidence, and keep duplicate-looking rows until their identities are resolved.

## Owner's draw rule
After reconciliation, include every distinct released FIFA 17 FUT item whose own overall is **75 or higher**, including normal/base and special items. Do not deduplicate by player ID. This candidate source's 4,001 high-rated rows are not a verified draw-pool count.

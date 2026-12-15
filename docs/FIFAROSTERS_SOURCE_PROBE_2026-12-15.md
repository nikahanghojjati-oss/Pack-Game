# FIFA 17 FifaRosters source probe — 2026-12-15

## Verified access and pagination

A GitHub Actions runner successfully fetched live FifaRosters HTML with HTTP 200 for:
- `/futplayerslist.php?pageNum=1&v=17`
- `/futplayerslist.php?pageNum=2&v=17`
- `/futplayerslist.php?pageNum=17&v=17`
- `/futplayerslist.php?pageNum=753&v=17`
- a Ronaldo item detail page.

The mixed FIFA 17 FUT list reports **18,805 items**, 25 rows per page. Pagination links from page 1, 2, and 17 confirm the `pageNum` parameter. Page 753 returns exactly five rows (ratings 45), confirming the expected final page and 18,805 = 752×25 + 5. This is now a verified source-reported archive size and pagination shape, not merely arithmetic inference.

The list HTML contains 25 distinct `futid` item links on each of pages 1, 2 and 17, and five on page 753. Each visible list row contains rating, player name, position, work rates, skill/weak foot, and six face stats (outfield: PAC/SHO/PAS/DRI/DEF/PHY; goalkeeper: DIV/HAN/KIC/REF/SPD/POS). The detail page title identifies item rating, position, campaign family and FIFA 17; the Ronaldo TOTS sample title is `Cristiano Ronaldo 99 LW | Team of the Season Gold | FIFA 17 | FifaRosters`.

The detail page also contains an “Other FUT 17 Versions” link group. A simple global anchor scan returns duplicates from navigation, current item and alternate-version areas; the production parser must scope links to the correct DOM container and deduplicate by exact `futid`, never by player ID.

## Source probe artifact

GitHub Actions run: https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49629273821
Artifact: `fifarosters-source-probe` (expires 2026-12-22)
Commit: `fcb412aadb0dcd58b0c230ee3b67f29a97d17e4e`

## What this proves — and what it does not

- The list route is reachable from a controlled Node 20 GitHub Actions runner.
- The 753-page pagination is real, and page 753 is the five-row tail.
- All list rows expose six face stats directly, so a first-pass exhaustive list crawl is practical without requesting every detail page.
- Detail pages are needed to resolve campaign/card family and additional item metadata; the full detail crawl and its completeness have not yet been performed.
- No full extraction has yet been committed. This probe is not the 18,805-row catalogue and does not establish final reconciled totals.
- FifaRosters' item IDs (`futid`) are source identifiers. Keep them separate from roster/player IDs.

## Next extraction sequence

1. Implement a checkpointed, polite 753-page list crawler with retry/backoff and immutable raw page snapshots.
2. Parse every card row, enforcing 18,805 expected rows, 18,805 unique `futid` values (if observed; investigate duplicates rather than silently discard), and complete six-stat coverage including a distinct goalkeeper-stat shape.
3. Fetch every unique item detail page at a conservative concurrency/rate; parse campaign title, item version, club/league/nation and item metadata where available.
4. Reconcile list and detail records by `futid`, and link roster identity separately by player ID. Preserve multiple items per player.
5. Cross-check every 75+ item's rating and identity against the independent FIFA17 EA item index and existing source samples; keep unresolved discrepancies flagged, not guessed.
6. Build the 75+ pool from exact FIFA17 item versions, including normal/base and every special/reward family; do not deduplicate by player ID.

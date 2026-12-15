# FIFA 17 FUT source reconciliation — working report

**Updated:** 2026-12-15  
**Repository:** `nikahanghojjati-oss/Pack-Game`  
**Branch:** `main`  
**Status (verified 2026-12-15):** Full source extraction and exact-item catalogue reconciliation are complete. The 4,044-item OVR 75+ Gold draw candidate is built and passes automated source-equality validation. All 27 templates and 22 populated campaign samples now render at 600×840; the pool remains provisional pending historical visual review and owner acceptance. The historical early sections below are retained as an audit trail; later status sections supersede their pre-crawl assumptions.

## 1. Sources and what they contain

| Source | Observed size | Useful fields | Important gaps |
|---|---:|---|---|
| FifaRosters FIFA 17 FUT Players List | 18,805 reported rows; 25/page | Exact FUT item links use `futid`; detail pages can expose exact card label, rating, position and stats | Full page traversal and all detail captures not yet performed |
| `kafagy/fifa-FUT-Data/FIFA17.csv` | 18,326 rows | Name, club, league, position, rating, six face stats | No FUT item ID, exact card/campaign label, or pinned roster ID |
| `iammubix/Fifa-Dataset/FIFA17_official_data.csv` | 17,560 rows | SoFIFA-style player roster attributes and base-player IDs | Player roster dataset, not an exact FUT item-version archive; not suitable as the draw source |

The Kagafy file is preserved at `data/fifa17/source-archives/kafagy-fifa-FUT-Data-FIFA17.csv` with its upstream MIT licence. Its upstream blob SHA is `711272d86ab5d5e69de1f0185722e2a2a7642c90`. Its README describes a historical collection of Futhead/Futbin player data. The source load date in the CSV is 2018-09-19.

## 2. Measured Kagafy candidate rows

- Total rows: **18,326**
- Rows with exact item overall >=75: **4,001**
- Rows below 75: **14,325**
- Unique composite rows across name, club, position, overall and six face stats: **18,325**
- Repeated composite rows retained: **1**

These counts were computed directly from the preserved CSV. The 4,001 high-rated rows are candidates by rating only, not an approved draw pool.

## 3. Comparison against the 22-record starter catalogue

A direct comparison on player name, exact overall, exact position and all six face stats found:
- **21 of 22** starter records have an exact composite match in the Kagafy CSV.
- The remaining starter record is Manuel Neuer 97 GK. The CSV did not produce a matching goalkeeper row for this exact item.
- This is useful corroboration that the Kagafy data contains many of the same high-rated FIFA 17 item-stat rows, but it does not provide exact item IDs or card labels.

No starter record was changed or upgraded solely on the basis of this comparison.

## 4. Reconciliation decision

The Kagafy CSV is a **candidate item/stat source**, not the canonical item identity source. FifaRosters reports 18,805 rows, which is 479 more than the Kagafy CSV. The difference has not been explained and may reflect source scope, duplicate handling, missing records, or archive differences.

Required reconciliation before production:
1. Capture the FifaRosters list pages and all exact item `futid` links.
2. Capture each item detail page or another source that supplies exact campaign/version metadata.
3. Match candidate rows on player name, rating, position, six stats, club and league where those fields are available.
4. Keep ambiguous matches, conflicts, and unmatched records in explicit review queues.
5. Never convert a Kagafy row number or composite key into a fake FUT item ID.
6. Never deduplicate by player ID; keep separate exact FUT item versions.
7. Only after item identity and released-item status are reconciled should a record be eligible for the production catalogue.

## 5. Locked Pack Game draw rule

Every distinct released FIFA 17 FUT item with its own overall rating **75 or higher** must be included:
- normal/base and special/campaign items both qualify;
- each distinct version is its own draw entry;
- do not deduplicate by footballer/player ID;
- items below 75 remain in the catalogue but not in the draw;
- concepts and unreleased placeholders are not released FUT items.

The draw-pool builder is in `scripts/build-fifa17-draw-pool.mjs`. It requires an exact `sourceItemId` and source provenance for every released catalogue item, and fails on duplicate source item IDs instead of silently merging them. It is deliberately not run against the 22-record starter tranche because that tranche is incomplete and does not yet carry a verified source item ID on every item.

## 6. Tooling added on main

- `data/fifa17/candidates/fifa17-fut-75plus-candidates.csv`: 4,001 rating-qualified candidate rows, retaining source row numbers and original fields; not a production draw pool.
- `scripts/import-fifa17-fut-candidates.mjs`: imports the Kagafy CSV while preserving source row numbers and clearly marking the rows as candidates without item IDs.
- `scripts/extract-fifa17-fifarosters-archive.mjs`: sequentially fetches all 753 list pages, preserves compressed raw HTML and page hashes, extracts exact `futid` records, and checks row totals, unique IDs and a detail-page cross-check.
- `scripts/enrich-fifa17-fifarosters-lookups.mjs`: resolves FifaRosters-specific club, league and nation IDs to names through representative exact-item detail pages.
- `scripts/reconcile-fifa17-fut-sources.mjs`: joins FifaRosters item IDs to the pinned 17,597-player roster and compares candidate stats/name data.
- `scripts/build-fifa17-draw-pool.mjs`: builds the 75+ pool only from reconciled exact-item catalogue records with unique IDs, source provenance, pinned-roster links, classified families, complete stats, and item-level clue names.
- `tests/import-fifa17-fut-candidates.test.mjs`: tests tier boundaries, duplicate preservation, missing item IDs, and CSV quoting.
- `tests/fifa17-draw-pool.test.mjs`: tests inclusion of base and special items, same-player multiple versions, the 75 threshold, concept exclusion, and duplicate-ID failure.
- `.github/workflows/probe-fifarosters-source.yml` and `scripts/probe-fifarosters-source.mjs`: source probe to capture page 1, page 2, page 17, the estimated last page, and one known item detail page when GitHub Actions is available.

A GitHub Actions runner successfully fetched the FifaRosters archive pages and a known item detail page. The source probe returned HTTP 200 for pages 1, 2, 17 and 753; each of the first three contained 25 items, and page 753 contained the final 5 items. The detail page exposed the exact campaign label and item-level stats. The 18,805-row total and 753-page pagination are therefore directly verified. The full 18,805-row extraction and its quality gates are complete; see the updated extraction status below.

## 7. Next exact actions

1. Get the source probe workflow running and inspect the raw HTML from its artifact.
2. Confirm the live page count and pagination pattern, item-link selectors, and detail-page field locations.
3. Build a checkpointed, rate-limited crawler that saves immutable raw pages and item details, resumes safely, and logs HTTP failures.
4. Crawl the complete FifaRosters item list, not merely the high-rated pages, so the wider catalogue remains complete.
5. Reconcile all 18,805 reported rows with the 18,326 Kagafy candidates and campaign-specific archives.
6. Produce the canonical exact-item catalogue with evidence statuses and a conflict report.
7. Run the 75+ draw-pool builder against that reconciled catalogue and publish exact counts by base/special family and player/version multiplicity.
8. Only then ask Nik to review the Stage 2 acceptance report.


## 2026-12-15 — full FifaRosters raw archive parse

- Raw source pagination: 18,805 listing rows across 753 pages; all page hashes match the original capture manifest.
- Exact item identity: 18,780 unique `futid` values. There are 25 repeated listing rows; every repeated `futid` was compared across player ID, rating, position, label, color, stats and source IDs, and all 25 repeats are exact copies. Keep one canonical record per `futid`, and preserve duplicate page/row locations in the audit file.
- Current unique 75+ candidate set: 4,044 items, consisting of 2,512 normal/base cards and 1,532 special cards. This is still a source-capture count, not the final accepted draw-pool count.
- The Kagafy candidate CSV contains 4,001 75+ rows, leaving 43 more FifaRosters items to reconcile against the second source. Do not discard these without item-level evidence.
- The first parser pass exposed two truncated card labels for a player whose name begins with Unicode dotted capital I. The label parser now uses a capture regex rather than applying a lowercased-string index to the original Unicode string. The same pass now distinguishes `Int'l Man of the Match` as International MOTM and maps the generic `Futties` label to FUTTIES Nominee; FUTTIES Winner remains separate.
- Item-specific club, league and nation lookup enrichment is in progress. Reconciliation and the final 75+ pool remain gated on exact item IDs, roster linkage, card-family classification, complete exact-version stats, and item-level clue names.


## 8. Updated extraction and reconciliation status (2026-12-15)

The initial status and next-action list above were written before the exhaustive detail crawl finished. They are superseded by the verified results below.

- FifaRosters list crawl: **753/753 pages**, 18,805 rows, 18,780 distinct FUT item IDs, zero failed pages.
- Exact item-detail crawl: **18,780/18,780 distinct item pages succeeded**, zero failed detail pages, and zero missing campaign labels.
- Unique 75+ candidate set: **4,044 distinct FUT item IDs**, 2,230 players; 945 players have multiple eligible item versions. All 4,044 are retained as separate exact item records.
- Kagafy cross-check: 18,326 rows; 4,001 rows rating-qualified at 75+. Its missing item IDs and unmatched composite rows are source-coverage/matching gaps, not automatic reasons to drop exact FifaRosters items.
- EA historical index: 20,345 entries; 17,999 exact item-ID matches across the broader FifaRosters set (95.84%). The EA index r field differs from item-level OVR for 13 records; item-detail OVR is authoritative for the draw threshold.
- For the 448 FifaRosters items unmatched by Kagafy's normalized surname+OVR+position comparison, 401 have exact EA item-ID matches. The remaining 47 were reviewed against the exact records from the successful item-detail archive. Thirty were additionally confirmed in interactive live-page review; 17 browser opens were inaccessible but their archived item detail records exist. These 47 are therefore no longer missing from FifaRosters evidence; they remain unmatched by the two independent comparison sources.
- All 66 Icon/Legend items absent from the pinned standard roster have exact item-ID matches in the EA index; this is a roster-scope exception, not a FUT item omission.

### Remaining reconciliation work

1. Preserve the final Kagafy disposition: 303 useful pairings and 102 unresolved rows, each with a reason bucket. Do not promote ambiguous player-level matches into new FUT item IDs. The 102 unresolved rows remain explicit secondary-source gaps.
2. The 25 repeated source-list appearances are reconciled to unique exact detail records; retain one catalogue/draw entry per distinct FUT item ID and keep the duplicate appearance audit.
3. All 22 Gold-pool source labels now have mappings to the 27-template manifest. Visual review of each family and provisional alias remains open.
4. Tier boundary is resolved and owner-confirmed: Bronze 45–64, Silver 65–74, Gold 75+. Rating 64 is Bronze. The full-catalogue validator checks the resulting counts (5,806 / 8,930 / 4,044).
5. Complete actual-card-size visual QA of all 27 templates, compare against historical FIFA 17 references, and obtain owner approval. CI validates SVG structure/inventory and mapping coverage, not visual authenticity.
6. Run final production-pool acceptance only after visual QA and owner approval. The current 4,044-item file is a validated candidate, not yet a production-approved pool.


## 9. Kagafy unmatched-row deep triage (2026-12-15)

The 405 Kagafy rows that did not have a direct normalized-composite match were reviewed using EA candidate counts, EA resource IDs, FifaRosters player IDs, exact FUT item IDs where available, and full name/OVR/position/club/league metadata. The result is intentionally conservative:

| Disposition class | Rows | Interpretation |
|---|---:|---|
| Single EA candidate with exact resource + OVR + position | 282 | Useful player/item-row pairing to an existing FifaRosters item; does not create another FUT item. |
| Multi-candidate EA rows resolved by exact FUT item ID | 18 | Exact item-ID evidence resolves the ambiguity; 16 distinct FUT item IDs. |
| No EA candidate but unique full-metadata match | 3 | Strong metadata pairing only; not exact FUT item-ID proof. |
| **Useful pairings total** | **303** | These are source-row reconciliations, not additional draw entries. |
| Same resource + rating but position differs | 24 | Unresolved conflict; no automatic match. |
| Same resource + position but rating differs | 9 | Unresolved conflict; do not substitute EA rating fields. |
| Single candidate but no exact item match | 21 | Unresolved. |
| Multiple candidates, still ambiguous | 18 | Unresolved. |
| Multiple candidates, no exact match | 8 | Unresolved. |
| No candidate and no unique full-metadata match | 22 | Unresolved. |
| **Unresolved total** | **102** | Preserved for manual/source-coverage review; no automatic additions or removals. |

The 303 useful pairings do not imply that 303 new FUT item versions should be imported. They explain how Kagafy rows relate to already extracted FifaRosters items. The 102 unresolved rows remain in the discrepancy report with per-row rationale. The canonical FifaRosters detail archive remains the source of exact item identity for the candidate pool.

The discrepancy CI enforces these counts and the 47 dual-source-gap retention policy. A successful run is recorded at https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49664336331.

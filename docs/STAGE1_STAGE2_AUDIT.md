# Stage 1 + 2: FIFA 17 source audit and card-catalogue foundation

**Repository boundary:** All work in this project is confined to `nikahanghojjati-oss/Pack-Game`. The source repository `nikahanghojjati-oss/fifa17-career-showdown2` is read-only; no branch, file, or commit is to be created or changed there.

## Current verified state

- The Pack-Game branch `foundation/fifa17-source-import` exists.
- `docs/FIFA17_FUT_CARD_CATALOGUE.md` exists on that branch and defines a one-record-per-exact-card model, provenance requirements, deduplication rules, and a preliminary (explicitly non-exhaustive) campaign checklist.
- The catalogue document is a research specification, not evidence that the full player dataset, card records, or artwork have been audited or completed.
- The repository metadata reports Pack-Game's default branch as `main`; the working foundation is a separate branch. Do not merge or alter `main` as part of this audit.

## Stage 1 — dataset audit

**Status: not yet verified.** The available repository connector did not provide a tree listing or a way to inspect the imported dataset files in this pass. Therefore the reported 17,597-player count, manifest integrity, file completeness, and source/runtime independence are not certified here.

Required checks before calling Stage 1 complete:

1. Enumerate files on the foundation branch and identify the actual player-data file(s) and manifest.
2. Count unique player IDs and records; compare with the manifest and source baseline.
3. Validate required fields, duplicate IDs, nulls, encoding, and parseability.
4. Confirm every referenced asset exists and record missing/orphaned paths.
5. Inspect imports/runtime references to ensure Pack-Game does not depend on live files or runtime code in Career Mode Showdown 2.
6. Record exact commands, counts, exceptions, and reproducible results.

## Stage 2 — exact FUT item catalogue

**Status: schema and source strategy documented; no historical item tranche is certified yet.**

The catalogue must separate a footballer identity from each exact FUT item. Multiple versions of one footballer remain separate records. For every card item, preserve source URLs, source-retrieval date, supported fields, confidence, and verification status. Do not label a card verified until its overall, position, and six face attributes have been checked against a FIFA 17 FUT-specific source; seek a second source for rare or disputed items.

Artwork is tracked independently from data verification. An online image is not automatically reusable. Store source/provenance and rights status; where redistribution rights are unclear, use an original inspired design rather than bundling the image.

## Immediate execution gate

The next implementation action is to inspect the actual files on `foundation/fifa17-source-import`. Once the dataset and manifest are accessible, produce a machine-readable audit report and begin the first source-backed card tranche. No completeness claim should be made until the counts, validation output, source coverage, and missing-artwork report are available.

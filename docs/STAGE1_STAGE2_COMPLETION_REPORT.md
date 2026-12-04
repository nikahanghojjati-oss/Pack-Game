# Stage 1 + Stage 2 completion report — Pack-Game

**Repository boundary:** All commits and deliverables in this work are in `nikahanghojjati-oss/Pack-Game`, branch `foundation/fifa17-source-import`. The Career Mode Showdown 2 repository was read-only and was not modified.

## Stage 1 — imported player dataset audit

**Result: structural audit passed.**

Audited `data/fifa17/players-170002.0aeb6a8d.json` against `data/fifa17/players-170002.manifest.json` and ran the same checks implemented in `scripts/audit-fifa17-data.mjs`.

- Dataset and manifest player count: **17,597**
- Columns: **10**; each has exactly **17,597** entries
- Unique player IDs: **17,597**; duplicate IDs: **0**
- Blank names: **0**
- Invalid overall ratings (not integer 1–99): **0**
- Blank positions: **0**\n- Initial FUT tranche: **18** records; **18** unique card IDs; all 18 player IDs resolve to the imported player dataset
- Manifest roster version: **170002**; dataset roster version matches
- Manifest source file SHA-256 is recorded as `f2d35920e5cddb28d750924281c4e4095fdc485a5d8358497cd579b1b7b5e03a`.

**Scope note:** This certifies internal structure and manifest consistency of the imported JSON, not a byte-for-byte re-download comparison to the upstream CSV, nor completeness against every FIFA 17 player ever released. The source hash is the manifest's recorded value; this audit did not independently recompute it.

## Stage 2 — FUT card catalogue foundation and first tranche

**Result: schema, reusable validation tooling, and an initial 18-record source-backed tranche committed.**

- Exact card items are separate records; a footballer can have multiple cards.\n- Added a CSV normalization entry point: `scripts/normalize-futbin-export.mjs`. It requires explicit card/player IDs and all six face stats, rejects duplicate card IDs, and preserves source provenance.
- Every item in the tranche has a player ID, card ID, overall, position, six face stats, and FUTBIN source provenance.
- The tranche includes multiple versions for Cristiano Ronaldo, Neymar, Lionel Messi, and Robert Lewandowski.
- The tranche is deliberately labeled **initial and non-exhaustive**. It is not the full FIFA 17 FUT card catalogue.
- Club/league/nation per card, exact campaign/release metadata, and artwork provenance remain blank where not supported by the captured listing. Artwork rights remain `unknown`; no card art was bundled or declared reusable.

### What is and is not complete

The agreed Stage 1 structural audit is complete. Stage 2's data model, normalization/validation entry point, and initial sourced tranche are in place. **The exhaustive historical card archive and complete artwork collection are not complete**: those require collecting and cross-checking the remaining FUT items and tracking rights for each visual asset. This report does not claim otherwise.

### Reproduce the audit

```sh
node scripts/audit-fifa17-data.mjs \
  data/fifa17/players-170002.0aeb6a8d.json \
  data/fifa17/players-170002.manifest.json \
  data/fifa17/fut-cards.initial.json
```

The script exits nonzero on mismatched column counts, duplicate player/card IDs, invalid ratings/stats, blank player names/positions, manifest mismatch, or missing card provenance.

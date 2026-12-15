# Stage 1 — FIFA 17 player database

**Status: ACCEPTED for game-engine integration**  
**Branch:** `foundation/fifa17-source-import`  
**Audit date:** 2026-12-15

## Decision

The imported FIFA 17 roster passes the structural audit and the complete 17,597-record dataset was successfully traversed using the committed normalization contract. Stage 1 is accepted as the player-data foundation for Pack Game.

This acceptance is deliberately scoped: it certifies the committed snapshot's internal structure and ability to normalize into Pack Game's canonical player model. It does not claim that the upstream export is a complete archive of every FIFA 17 database revision or every historical FUT item.

## Dataset and provenance

- File: `data/fifa17/players-170002.0aeb6a8d.json`
- Manifest: `data/fifa17/players-170002.manifest.json`
- Roster identifier: `170002`
- Source URL: https://raw.githubusercontent.com/ifrankandrade/data-visualization/main/datasets/players_17.csv
- Recorded source SHA-256: `f2d35920e5cddb28d750924281c4e4095fdc485a5d8358497cd579b1b7b5e03a`

The same source SHA-256 is recorded in the dataset and manifest. **The upstream CSV was not independently downloaded and re-hashed in this execution**, so byte-for-byte source verification remains an explicit provenance limitation. The committed snapshot and its recorded source identifier are retained unchanged.

## Structural audit

| Check | Result |
|---|---:|
| Player records | 17,597 |
| Parallel data columns | 10 |
| Values in every column | 17,597 |
| Unique player IDs | 17,597 |
| Duplicate player IDs | 0 |
| Blank names | 0 |
| Invalid overall ratings | 0 |
| Invalid potential ratings | 0 |
| Blank positions | 0 |
| Unknown position codes | 0 |
| Invalid club references | 0 |
| Invalid nationality references | 0 |
| Invalid ages | 0 |
| Invalid club-to-league references | 0 |
| Free agents | 224 |
| Clubs / leagues / nationalities | 632 / 36 / 162 |

The nationality lookup contains both `Kyrgyzstan` and `Sudan` as explicit strings (indices 85 and 140); they are not missing lookup values in the committed snapshot.

## Pack Game rating tiers

Tier assignment is based only on the FIFA 17 overall rating, never potential:

| Tier | Overall | Players |
|---|---:|---:|
| Bronze | 45–64 | 7,040 |
| Silver | 65–74 | 8,470 |
| Gold | 75–99 | 2,087 |
| Outside playable tiers | Below 45 | 0 |
| **Total** | | **17,597** |

## Canonical player model

The new `js/fifa17PlayerDatabase.js` module converts the compact parallel-array source into named records with:

- `playerId`, `name`, and optional `fullName`
- `overall`, `potential`, and derived `tier`
- `positions` as an array of position codes
- resolved `nationality`
- `age`
- `club: { name, league }`, or `null` for free agents

The source snapshot is not mutated. Source field `sh` is deliberately not assigned an assumed meaning or used by the game model.

## Validation implementation

- `scripts/audit-fifa17-data.mjs` — repaired and expanded audit; supports player-only audits and optional card-catalogue validation.
- `js/fifa17PlayerDatabase.js` — canonical normalizer and tier function.
- `tests/fifa17PlayerDatabase.test.cjs` — Node built-in test suite covering tier boundaries, field resolution, free agents, duplicate IDs, invalid positions and broken lookup references.

The full source was traversed in the current execution environment against the same normalization invariants: 17,597 records normalized, 17,597 unique IDs, all references valid, and tier counts matched. The committed Node test file has **not** been executed under Node in this session; run it in the repository CI/local Node environment with:

```sh
node --test tests/fifa17PlayerDatabase.test.cjs
node scripts/audit-fifa17-data.mjs \
  data/fifa17/players-170002.0aeb6a8d.json \
  data/fifa17/players-170002.manifest.json
```

## Exit criteria

- [x] Full imported roster retained; no top-300 truncation.
- [x] Stable unique IDs and aligned source columns.
- [x] Required player attributes and lookup references validated.
- [x] Bronze / Silver / Gold counts calculated from overall ratings.
- [x] Canonical normalization module committed.
- [x] Automated Node tests authored.
- [ ] Execute committed Node tests in Node/CI.
- [ ] Independently download and recompute the upstream CSV SHA-256.

The two unchecked items are follow-up verification tasks, not reasons to block building the game against the accepted, versioned snapshot. Any future source refresh must repeat the audit and update the source manifest; do not silently overwrite this snapshot.


### Rating-tier boundary correction (2026-12-15)

Nik confirmed the intended Pack Game rule: **64 is Bronze**. The canonical boundaries are Bronze 45–64, Silver 65–74, Gold 75–99. Recalculated directly from all 17,597 overall ratings in pinned roster 170002: Bronze 7,040; Silver 8,470; Gold 2,087. Exactly 994 roster players have an overall of 64; exactly 1,023 have an overall of 65. The previous Bronze 45–63 / Silver 64–74 counts are superseded. The roster snapshot itself is unchanged.

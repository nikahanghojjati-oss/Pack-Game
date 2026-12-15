# Stage 1 — FIFA 17 player database audit

**Branch:** `foundation/fifa17-source-import`  
**Dataset:** `data/fifa17/players-170002.0aeb6a8d.json`  
**Manifest:** `data/fifa17/players-170002.manifest.json`  
**Audit date:** 2026-12-15

## Result

**Structural validation: PASS.** The imported roster contains 17,597 player records. All 10 parallel data columns contain exactly 17,597 values, all player IDs are unique, and the required name, overall-rating, and position fields are populated.

This is a validation of the committed snapshot and its internal references. It is not proof that the source export contains every player ever present in FIFA 17, nor does it certify every historical FUT special card.

## Source and provenance

The dataset identifies its source as:

- URL: https://raw.githubusercontent.com/ifrankandrade/data-visualization/main/datasets/players_17.csv
- Source SHA-256 recorded in both dataset and manifest: `f2d35920e5cddb28d750924281c4e4095fdc485a5d8358497cd579b1b7b5e03a`
- Roster identifier: `170002`

The manifest reports 17,597 players, 224 free agents, 632 clubs, 36 leagues, and 162 nationalities. It also flags Kyrgyzstan and Sudan as pending nationality-name review.

The source hash is recorded metadata. This audit pass did not independently download the upstream CSV and recompute its SHA-256.

## Reproduced structural checks

| Check | Result |
|---|---:|
| Player records | 17,597 |
| Data columns | 10 |
| Column lengths | All 17,597 |
| Unique player IDs | 17,597 |
| Duplicate player IDs | 0 |
| Blank player names | 0 |
| Invalid overall ratings | 0 |
| Blank positions | 0 |
| Invalid potential ratings | 0 |
| Invalid position codes | 0 |
| Invalid club references | 0 |
| Invalid nationality references | 0 |
| Invalid ages | 0 |
| Invalid club-to-league references | 0 |

### Rating-tier distribution

Using Pack Game's agreed rating bands:

| Tier | FIFA 17 overall | Players |
|---|---:|---:|
| Bronze | 45–63 | 6,046 |
| Silver | 64–74 | 9,464 |
| Gold | 75+ | 2,087 |
| Below Bronze | Under 45 | 0 |
| **Total** | | **17,597** |

These counts are derived from the imported roster's overall-rating column. They are not counts of special FUT cards.

## Data model notes

The source is stored as parallel arrays under `cols`. The audited field mapping is:

| Field | Meaning used by Pack Game |
|---|---|
| `id` | Stable FIFA 17 player ID |
| `n` | Display name |
| `f` | Full name where supplied; zero means unavailable |
| `o` | Overall rating |
| `p` | Potential |
| `pos` | One or more comma-separated positions |
| `c` | Index into `clubs`; `-1` means free agent |
| `na` | Index into `nations` |
| `a` | Age |
| `sh` | Source field retained without relying on it for core game rules |

Club records point to a league index. Nationality and club names are resolved through their corresponding lookup arrays. The game should normalize these into named player objects at load/build time rather than hard-code array indexes in game logic.

## Remaining work before Stage 1 is fully accepted

1. Independently re-download the upstream CSV and recompute the recorded source SHA-256.
2. Confirm the source export's coverage and exact FIFA 17 roster scope; do not describe it as every historical FUT item.
3. Review the two pending nationality labels and any unresolved source-specific naming anomalies.
4. Add a documented normalization contract and tests before the game engine consumes the compact arrays.
5. Keep the original source snapshot immutable; any corrected or enriched dataset must be versioned and traceable.

## Reproduction command

```sh
node scripts/audit-fifa17-data.mjs \
  data/fifa17/players-170002.0aeb6a8d.json \
  data/fifa17/players-170002.manifest.json \
  data/fifa17/fut-cards.initial.json
```

Omit the third argument to audit only the player dataset and manifest.

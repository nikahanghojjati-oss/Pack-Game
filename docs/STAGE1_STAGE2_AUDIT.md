# Stage 1 + Stage 2: FIFA 17 source audit and card-catalogue foundation

**Repository boundary:** All work in this project is confined to `nikahanghojjati-oss/Pack-Game`. The source repository `nikahanghojjati-oss/fifa17-career-showdown2` is read-only and has not been modified.

## Stage 1 — player database

**Status: ACCEPTED for game-engine integration.** See [Stage 1 player database audit](STAGE1_PLAYER_DATABASE_AUDIT.md).

The pinned roster snapshot contains 17,597 players, 10 aligned columns, 17,597 unique IDs, and valid name, rating, position, age, club, nationality, and league references. Pack Game tiers: Bronze 7,040; Silver 8,470; Gold 2,087.

The canonical normalizer and Node test suite are committed. The full dataset was traversed against the normalization invariants, but the committed Node tests still need execution under Node/CI and the upstream CSV SHA-256 still needs independent recomputation. These limitations are documented and do not block integration against the pinned snapshot.

## Stage 2 — FIFA 17 FUT card archive

**Status: IN PROGRESS — taxonomy and source register committed; first tranche partially cross-checked.**

- `data/fifa17/fut-card-types.json` defines the FIFA 17 card taxonomy and verification statuses.
- `data/fifa17/fut-cards.initial.json` contains 22 distinct item records across 12 footballers: 2 TOTY, 11 TOTS, 2 TIF, 2 FIF, 1 SIF, 1 Premium SBC, 1 Hero, 1 Record Breaker, and 1 MOTM/CMOTM label-disputed item.
- Evidence status: 7 cross-checked against exact WeFUT item pages and FUTBIN; 15 remain source-transcribed. One Ronaldo 98 ST item has an unresolved MOTM versus CMOTM label difference and is deliberately not marked cross-checked.
- `docs/STAGE2_FUT_CARD_RESEARCH.md` records source findings, category distinctions, and remaining work.
- `scripts/audit-fut-card-catalogue.mjs` validates card/player links, exact item IDs, card taxonomy, six face stats, provenance, and evidence status.

The WeFUT cross-checks cover Cristiano Ronaldo TOTY and TOTS, Lionel Messi TOTS, and Francesco Totti Premium SBC Reward. The archive remains non-exhaustive. Discovery counts now exist for several FifaRosters campaign pages: TOTW 1,140 rows (weeks 1–42), TOTS 401, Legends 76, FUT Birthday 23, Team of the Tournaments 45, and FUTTIES 30. These are not unique-card counts and may overlap; they are not proof of completeness. Bulk item extraction remains blocked because the connected repository tool cannot retrieve arbitrary paginated WeFUT/FifaRosters HTML or a complete export. Artwork rights remain unresolved.

### Stage 2 integrity rules

- Keep each exact item as its own record; never merge multiple special versions into one player record.
- Do not infer a card type from rating or colour.
- Do not infer the card's club, league, nation, or position from the base roster when item-specific evidence exists.
- A `verified` record requires at least two recorded sources in the catalogue. One-source transcription is not verification.
- Concept cards are not released FUT items. Pro Player items are tracked separately and excluded from the default pool.
- Do not bundle official card artwork without a clear redistribution basis.

## Next authorized sequence

1. Capture and reconcile WeFUT/FUTBIN item-level records for each FIFA 17 card type and campaign.
2. Resolve each exact item to the canonical FIFA 17 roster player ID.
3. Add the full special-card catalogue, including all distinct in-forms, campaign cards, SBC rewards, Legends, and other supported categories.
4. Build the art asset index with rights/reuse status.
5. Run the catalogue audit and publish a campaign/type coverage report.
6. Do not begin shared game-engine integration until the game rules/data contracts are documented.

Stage 1 acceptance does not imply Stage 2 completion. Do not start the game engine using the 18-record starter tranche as though it were the full special-card pool.


### Current Stage 2 exit decision

Stage 2 is **not accepted / not complete**. The 22-card starter tranche and campaign discovery inventory are useful foundations, but the full item-level archive has not been extracted. The project must not use the starter tranche as the complete game pool. Stage 2 exit requires a complete source export or captured archive pages, reconciliation of campaign overlap, player-ID matching, exact card version provenance, six-stat validation, and an independently reviewable coverage report.


### Pack Game tier correction (2026-12-15)

The owner-confirmed rating bands are Bronze 45–64, Silver 65–74, Gold 75–99. Recalculated against pinned roster 170002: 7,040 Bronze, 8,470 Silver, 2,087 Gold. The earlier 45–63 / 64–74 boundary is superseded. Source card colour labels remain a separate field and must not override the Pack Game rating tier.

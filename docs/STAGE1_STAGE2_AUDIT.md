# Stage 1 + Stage 2: FIFA 17 source audit and card-catalogue foundation

**Repository boundary:** All work in this project is confined to `nikahanghojjati-oss/Pack-Game`. The source repository `nikahanghojjati-oss/fifa17-career-showdown2` is read-only and has not been modified.

## Stage 1 — player database

**Status: ACCEPTED for game-engine integration.** See [Stage 1 player database audit](STAGE1_PLAYER_DATABASE_AUDIT.md).

The committed roster snapshot contains 17,597 players, 10 aligned columns, 17,597 unique IDs, and valid name, rating, position, age, club, nationality, and league references. The full dataset was traversed against the canonical normalization invariants. The derived Pack Game tier counts are Bronze 6,046; Silver 9,464; Gold 2,087.

The new `js/fifa17PlayerDatabase.js` module normalizes compact source arrays into named player records. Tests are authored in `tests/fifa17PlayerDatabase.test.cjs`; execute them under Node/CI before release. The upstream CSV's recorded SHA-256 has not yet been independently recomputed, and that limitation is documented. Stage 1 is accepted for integration against the pinned snapshot, not as a claim that every FIFA 17 database revision is represented.

## Stage 2 — FUT special-card catalogue

**Status: FOUNDATION ONLY; NOT COMPLETE.**

- `docs/FIFA17_FUT_CARD_CATALOGUE.md` defines one record per exact FUT item, source provenance, deduplication and verification requirements.
- `data/fifa17/fut-cards.initial.json` contains an initial, non-exhaustive tranche of 18 records.
- The audit script can validate the catalogue's player links, unique card IDs, ratings, face stats, and provenance.
- The full historical FIFA 17 special-card archive, campaign coverage, exact release metadata, and art-rights review remain outstanding.

Do not treat Stage 1 completion as completion of Stage 2. Multiple special versions of the same footballer must remain distinct FUT item records.

## Next authorized sequence

1. Continue Stage 2 research and verification of exact FIFA 17 FUT special items.
2. Do not start the shared game engine until its rules/data contracts are recorded.
3. Keep the original player snapshot immutable; version any later corrections or refreshed roster separately.

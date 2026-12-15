# FIFA 17 FUT Card Catalogue

Status: research specification and source register; not a claim that the catalogue is complete.

## Agreed game rule

A footballer may have multiple independently selectable FIFA 17 Ultimate Team card items:
- the regular/base item;
- multiple distinct special items;
- multiple items within the same campaign when FIFA 17 actually released them as separate items (for example, FUTTIES Nominee and FUTTIES Winner).

Never overwrite one card version with another. Each released item has its own immutable card record and its own rating, displayed position, six face attributes, club, league, nation, design, and provenance.

## Data model

Keep the footballer identity separate from the FUT item identity.

### Player
- `playerId`: stable source/game identifier where available
- `name`
- `dateOfBirth` / age source, if verified
- `nationId`
- `sourceIds`: source-specific player identifiers

### Card item
- `cardId`: unique identifier for this exact item
- `playerId`: relation to the footballer
- `fifaVersion`: `17`
- `cardType`: normalized category
- `cardLabel`: exact historical label where available
- `overall`, `position`
- `pace`, `shooting`, `passing`, `dribbling`, `defending`, `physical`
- `clubId`, `leagueId`, `nationId`: values as shown on this item
- `releaseDate`, `campaign`, `availabilityNotes`
- `artworkAsset`: local asset path or stable asset key
- `artworkSourceUrl`, `artworkSourceName`, `artworkRightsStatus`
- `dataSources`: source URL, source name, retrieval date, fields supported, confidence
- `verificationStatus`: `unverified`, `cross-checked`, or `verified`

A card's displayed position and club must not be inferred from the base player record: special items and transfer items may differ.

## Preliminary FIFA 17 card-type research list

This is a research checklist, not yet a verified exhaustive list:
- Regular: Bronze, Silver, Gold (rare/non-rare variants where applicable)
- In-Form / performance: Team of the Week (TOTW), Ones to Watch (OTW), Man of the Match (MOTM and in-game variants), Record Breaker
- Season/tournament teams: Team of the Year (TOTY), Team of the Season (TOTS), Team of the Group Stage / Team of the Tournaments
- Campaigns/items: FUT Birthday, FUTTIES Nominee, FUTTIES Winner, Ultimate Scream, Movember, St. Patrick's Day, Hero, FUT Champions Reward, Player of the Month/Year, End of an Era, SBC rewards, The Journey reward, and other FIFA 17-only items confirmed by source records
- Transfer-related: record a transfer item only when the item itself is a distinct FUT card; ordinary club updates or SBC loan items must not be mislabeled as special cards.

Do not add later FIFA editions' campaigns (for example, later Road to the Final branding) unless a FIFA 17 source proves the exact item existed in FIFA 17.

## Source strategy

Use multiple independent sources and preserve source-level provenance:
1. EA's archived FIFA 17 announcements and squad pages for official campaign names, squads, and release context.
2. FUTBIN FIFA 17 player database for historical ratings, positions, card versions, and six attributes.
3. SoFIFA FIFA 17 player database for the underlying footballer identity and base attributes; do not treat it as the sole source for FUT special items.
4. WeFUT FIFA 17 database for card-type cross-checking and alternate historical records.
5. FIFA Roster, FUT Battle, FIFPlay, FIFAUTeam and other historical archives as corroboration and discovery sources.
6. Artwork references: record the exact card-design source and provenance for every asset. Finding an image online does not itself grant permission to redistribute it. Prefer assets with a clear reuse basis; otherwise retain source links and create original, clearly inspired non-infringing designs rather than claiming they are official artwork.

## Verification and deduplication rules

- One row per exact released item, not one row per player.
- Deduplicate by exact item identity, not player name or overall rating alone.
- Cross-check overall, position, and all six attributes against at least one historical FUT-specific source; seek a second source for disputed or rare items.
- Keep source disagreements in the record; do not silently choose a value.
- Distinguish a genuine released card from concept art, database placeholder, nominee, loan, SBC reward, or ordinary transfer update.
- Preserve the original source image URL and a local asset key separately.
- Track missing artwork independently from missing card data.
- Generate a completeness report by campaign, source coverage, and verification status before calling the archive complete.

## Primary research references

- EA, FIFA 17 Team of the Group Stage: https://www.easports.com/fifa/ultimate-team/news/2016/team-of-the-group-stage
- EA, FIFA 17 FUTTIES: https://www.easports.com/fifa/ultimate-team/news/2017/futties
- EA, FIFA 17 Ultimate TOTS: https://www.easports.com/fifa/ultimate-team/news/2017/fut-17-tots-ultimate
- FUTBIN FIFA 17 player database: https://www.futbin.com/17/players
- WeFUT FIFA 17 player database: https://server1.wefut.com/player-database/17
- SoFIFA FIFA 17 players: https://sofifa.com/players?type=all&r=170002
- FIFAUTeam FIFA 17 card guide: https://fifauteam.com/fifa-17-players-cards-guide-colours/
- FIFA Roster FIFA 17 database: https://www.fifarosters.com/
- FUT Battle FIFA 17 archive: https://www.futbattle.fr/fut/fifa-17

## Next implementation stages

1. Inspect the imported Pack-Game FIFA 17 player dataset and its manifest.
2. Build a source-ingestion and normalization script for historical FUT item records.
3. Import a first verified tranche (base items plus high-confidence special items), with source provenance.
4. Build the card-art asset index and mark rights/reuse status; do not hotlink or bundle assets without a lawful basis.
5. Run duplicate, missing-field, invalid-rating, and player-link validation.
6. Connect the resulting independent card catalogue to the shared local/online game engine.

All implementation and commits belong in Pack-Game only. Career Mode Showdown 2 is read-only and out of scope.

## Expanded campaign and artwork work (2026-12-15)

The expanded campaign taxonomy and evidence status are maintained in [FIFA17_CAMPAIGN_COVERAGE_MATRIX.md](FIFA17_CAMPAIGN_COVERAGE_MATRIX.md). It separates confirmed FIFA 17 card families from promotional windows that do not automatically imply a unique player card.

The artwork inventory and acquisition plan are maintained in [card-artwork-manifest.json](../data/fifa17/card-artwork-manifest.json). Five existing repository files named card_bronze/silver/gold/black/blue are present, but their visual role and origin have not yet been verified as original FIFA 17 player-card faces. Do not call them original EA card templates until visually inspected and provenance is established.

The FIFA 17 card creator selector lists six normal designs (Rare/Non-Rare Bronze, Silver, Gold) and a broad set of special styles including TOTW/TOTS tiers, TOTY, MOTM, Hero, Record Breaker, iMOTM, CMOTM, FUTTIES/Winner, Pro Player, FUT Champions tiers, Squad Builder Reward/Premium, The Journey, OTW, Movember, Ultimate Scream, TOTT, Award Winner, and FUT Birthday. This is a design-reference index, not proof that every style is a unique visual template or that a clean source file is redistributable.

Current rating rule remains Pack Game Bronze 45–64, Silver 65–74, Gold 75–99 (64 is Bronze). Do not confuse game tier with FIFA card colour labels.

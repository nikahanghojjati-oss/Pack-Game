# FIFA 17 campaign and card-family coverage matrix

**Updated:** 2026-12-15  
**Branch:** `stage2/fut-card-catalogue`  
**Status:** Expanded research taxonomy; not a claim of complete item extraction.

## Governing rules

- A player identity and a FUT card item are separate entities. One player can have many independently selectable items.
- Preserve the exact FIFA 17 source label, source item ID, campaign/week/team, overall, position, six face stats, club, league, nation, and platform/availability when the source provides them.
- Never overwrite a nominee with a winner, an earlier in-form with a later in-form, or a regular item with an upgrade.
- Pack Game rating tiers are owner-defined: **Bronze 45–64, Silver 65–74, Gold 75–99**. Therefore 64 is Bronze. This is independent of EA/FUT card colour labels such as “TOTS Bronze”.
- A campaign event, SBC, reward pack, or kit is not automatically a new player card. Include only a distinct player item evidenced by a FIFA 17 source.
- Do not import FIFA 18+ campaign families into FIFA 17.

## A. Regular and roster variants

| Family | FIFA 17 variants to catalogue | Treatment |
|---|---|---|
| Regular Bronze | Non-Rare Bronze; Rare Bronze | Six base card designs/rarity combinations across all tiers |
| Regular Silver | Non-Rare Silver; Rare Silver | Same |
| Regular Gold | Non-Rare Gold; Rare Gold | Same |
| Winter Upgrade / rating refresh | Distinct upgraded item only where an item-specific source exists | Keep separate from regular item; do not assume every database rating change created a FUT card |
| Transfer / club update | Only a separately issued item | Do not label ordinary squad-data updates as special cards |

## B. FIFA 17 special card families

The following families are supported by the FIFA 17 card guide, FIFA 17-era card creator selector, or the FIFA 17 WeFUT database type filters. “Family confirmed” means the category existed; it does not mean every item has been extracted.

| Family / exact source labels | FIFA 17 evidence and extraction notes | Current evidence status |
|---|---|---|
| Team of the Week (TOTW / IF) | Weekly in-forms; preserve every week and every repeat item for the same player | Archive reports 1,140 rows across TOTW 1–42; sample extraction only |
| Team of the Year (TOTY) | Separate annual squad items | Archive lists 11 items; 10 outfield detail records noted in research |
| Team of the Season (TOTS) | Preserve each league, regional squad, and Ultimate item as separate releases | Archive reports 401 rows; sampled detail extraction only |
| Man of the Match (MOTM) | Domestic/club MOTM items | Type filter and FIFA 17 card guide support the family; item reconciliation open |
| International Man of the Match (iMOTM) | International tournament items | Archive reports 58 rows; sample includes lower-rated items |
| Confederation MOTM (CMOTM) | Confederation-specific MOTM card family | FIFA 17 card creator selector supports it; distinguish from generic MOTM/iMOTM |
| Hero | Purple Hero items; preserve exact award sub-label | WeFUT filter and FIFA 17 guide |
| Award Winner | Exact card type in WeFUT and card creator | Family confirmed; item extraction open |
| Player of the Month (POTM) | Hero/award-related subtype where exact item evidence supports it | FIFA 17 guide; map exact displayed item label |
| Player of the Year (POTY) | Hero/award-related subtype where exact item evidence supports it | FIFA 17 guide; map exact displayed item label |
| Record Breaker (RB) | Individual record-breaking items | Family confirmed; sample includes Ronaldo |
| Ones to Watch (OTW) | FIFA 17 OTW items only; do not import later dynamic versions | FIFA 17 guide and type filter |
| Halloween / Ultimate Scream | Preserve exact source label; do not merge if archive distinguishes labels | Ultimate Scream filter and FIFA 17 guide |
| Movember | Special Movember player items | EA announcement confirms special edition items; 38-player guide/archive claim requires item-level reconciliation |
| St. Patrick's Day | Green special items | WeFUT filter and FIFA 17 guide |
| FUT Birthday | 23-player squad items; preserve each individual item | EA announcement confirms 23-player squad; FifaRosters archive reports 23 rows, 10 detail captures in current research |
| FUTTIES | Nominee and Winner are separate item states/records when both exist | WeFUT filter; FifaRosters archive reports 30 rows |
| Team of the Tournaments (TOTT) | Preserve Group Stage and Knockout Stage / tournament phase | EA Group Stage announcement and archive with 45 rows; 10 detail captures in current research |
| Team of the Group Stage (TOGS / PTGS) | Group-stage naming/abbreviation as recorded by exact source | EA announcement confirms FIFA 17 Group Stage team; map aliases, don't duplicate an identical item |
| Legends / Icon-Legend | FIFA 17 Legends, with platform availability | Archive reports 76 rows; only sample detail extraction; FIFA 17-specific platform restrictions matter |
| FUT Champions Reward | Bronze, Silver, Gold reward card designs/items | FIFA 17 card guide and card creator selector; item inventory open |
| Squad Builder Reward | Standard SBC/Squad Builder reward items | FIFA 17 card creator selector; distinct reward items only |
| Squad Builder Premium / Premium SBC Reward | Premium SBC player items | FIFA 17 FUT Birthday EA announcement confirms three Premium SBC versions; exact items must be itemized |
| SBC Reward | Player items awarded through SBCs | WeFUT type filter and FIFA 17 guide; distinguish player item from kit/pack reward |
| The Journey Reward / Storymode | Alex Hunter reward item | FIFA 17 guide and card creator selector; preserve Journey-choice club context where relevant |
| Pro Player | Professional-player cards | FIFA 17 guide and card creator selector; separate from ordinary public player pool unless game rules enable them |

## C. Alias and classification controls

These labels may refer to the same underlying family or require source-specific separation. Do not create extra card records merely because two sites use different aliases.

- IF is a general in-form description, not necessarily a separate campaign from TOTW.
- TOGS / PTGS / Team of the Group Stage should be reconciled against the exact FIFA 17 item and EA campaign name.
- MOTM, iMOTM, CMOTM, and other tournament MOTM variants must remain distinguishable where FIFA 17 item pages distinguish them.
- Hero, Award Winner, POTM, and POTY are related labels in some historical guides, but retain the exact item label and subtype.
- FUTTIES nominee and winner items must not be collapsed.
- Squad Builder Reward, SBC Reward, Premium SBC, and Premium SBC Reward are source labels, not automatically separate designs or item records.
- Halloween and Ultimate Scream should be mapped as aliases only if the FIFA 17 source proves equivalence for that item.

## D. Campaign/event names that must NOT be assumed to be card families

FUTmas, Black Friday, Cyber Monday, FUT United, Lunar New Year, Community Week, and similar promo windows may contain packs, SBCs, kits, or other rewards. They are **not** included as player-card families without evidence of a unique FIFA 17 player item. Later-edition branding such as Road to the Final, Path to Glory, Flashback, Future Stars, Shapeshifters, and modern Icons must not be backported to FIFA 17.

## E. Source hierarchy

1. EA FIFA 17 announcements and squad lists for official campaign identity and release context.
2. Item-specific FIFA 17 FUT database pages (WeFUT/FUTBIN) for card label, rating, position, six stats, club and league.
3. FifaRosters historical FIFA 17 archive and item detail pages for source item IDs and version chains.
4. FIFAUTeam FIFA 17 card guide for historical family taxonomy.
5. FIFA Roster/FUT Battle and other historical archives for discovery and independent corroboration.

## F. Current extraction baseline (not a completion percentage)

- Production starter catalogue: 22 card records (7 previously cross-checked, 15 source-transcribed); no two-source fully verified records were recorded in the earlier coverage snapshot.
- Discovery inventory: 70 unique FifaRosters `futid` values in 18 discovery files; 58 full detail captures, 7 archive-row-only, 5 title/item-ID-only, as of the latest Stage 2 handoff. These discovery records are not production records.
- Archive row counts (overlapping; never sum): TOTW 1,140; TOTS 401; Legends 76; FUT Birthday 23; TOTT 45; FUTTIES 30; iMOTM 58; TOTY 11; mixed FUT list 18,805. Movember archive count not established.
- Current Pack Game tiers: Bronze 45–64; Silver 65–74; Gold 75–99.

## Primary references

- WeFUT FIFA 17 database and card-type filters: https://server1.wefut.com/player-database/17
- FIFAUTeam FIFA 17 card guide: https://fifauteam.com/fifa-17-players-cards-guide-colours/
- FIFAUTeam FIFA 17 card creator / FIFA 17 design selector: https://fifarosters.com/create-card?example_card=84055801&v=26
- EA FIFA 17 Team of the Group Stage: https://www.easports.com/fifa/ultimate-team/news/2016/team-of-the-group-stage
- EA FIFA 17 Movember: https://www.easports.com/fifa/ultimate-team/news/2016/fut-17-movember
- EA FIFA 17 FUT Birthday: https://www.easports.com/fifa/ultimate-team/news/2017/fut-17-birthday
- EA FIFA 17 Ultimate TOTS: https://www.easports.com/fifa/ultimate-team/news/2017/fut-17-tots-ultimate
- FIFA Roster FIFA 17 archives: https://www.fifarosters.com/futplayerslist?v=17

## Acceptance gate

Stage 2 is not complete until the full FIFA 17 mixed item universe has been extracted or bounded with an explicit source limitation; item IDs and overlaps have been reconciled; campaign counts and lower-rated items have been checked; exact metadata and player links pass validation; all six normal designs and every evidenced special design have an artwork entry; and each asset's provenance/reuse status is explicit. Do not report “complete” based only on this taxonomy.

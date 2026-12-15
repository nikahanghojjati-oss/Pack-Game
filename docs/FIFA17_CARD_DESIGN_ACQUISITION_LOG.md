# FIFA 17 card design acquisition log

**Updated:** 2026-12-15  
**Branch:** `stage2/fut-card-catalogue`  
**Purpose:** Identify every released FIFA 17 FUT card design family, track clean/player-free source acquisition, and prevent unlicensed reference images from being mistaken for production assets.

## Result of this acquisition pass

**No new binary card artwork has been added.** Public sources found in this pass are populated squad/player examples, card-generator interfaces, or old template-giveaway references. None establishes both (a) a clean, player-free FIFA 17 face file and (b) permission to redistribute that file in Pack Game. Do not copy those images into production assets until both conditions are met.

The production asset target remains:
- Common Gold / Non-Rare Gold
- Rare Gold
- Every released FIFA 17 special/reward card family relevant to the 75+ FUT item catalogue
- Clean/player-free card faces, with rating, portrait, name, position, nation, club, badge and face stats supplied dynamically by Pack Game

Normal Bronze and Silver are out of scope for production templates. Pack Game draw tier rule remains Bronze 45–64, Silver 65–74, Gold 75+.

## Newly verified research leads

### 1. Historical full-PSD giveaway

Fuji's verified YouTube channel published a FIFA 17 card-design video on 2016-07-13. Its description explicitly advertised a full FIFA 17 PSD giveaway and listed:
- Non-Rare Bronze, Silver and Gold
- Rare Bronze, Silver and Gold
- Inform Bronze, Silver and Gold
- TOTS Bronze, Silver and Gold
- TOTY, Record Breaker, FUTTIES, iMOTM, St Patrick's Day
- Euro iMOTM, MOTM, Pro Player, Legend and Concept

Source: https://www.youtube.com/watch?v=tnmkJE1tgEs

A second Fuji video repeats the giveaway description:
https://www.youtube.com/watch?v=lRR886SATbk

**Status:** proves a historical PSD pack was advertised, not that a current downloadable archive exists or that its author granted redistribution rights. Concept is not a released player-card family and is excluded. No PSD was acquired.

### 2. FifaRosters FIFA 17 card selector and generator

FifaRosters' legacy creator exposes a FIFA 17 style selector. The search-indexed list includes:
- Non Rare Bronze / Silver / Gold
- Rare Bronze / Silver / Gold
- Team of the Week Bronze / Silver / Gold
- Team of the Season Bronze / Silver / Gold
- Green Team
- Icon / Legend
- Man of the Match
- Hero
- Team of the Year
- Record Breaker
- International Man of the Match
- FUTTIES
- FUTTIES Winner
- Pro Player
- FUT Champions Bronze / Silver / Gold
- Confederation MOTM

Sources:
- https://www.fifarosters.com/create-card?example_card=1238&v=16 (search result includes both FIFA 16 and FIFA 17 selector headings)
- https://www.fifarosters.com/create-card?example_card=215212&v=17
- https://www.fifarosters.com/faq

The current/legacy creator supports downloading a rendered card image and offers controls such as blank card bottom, hiding player name and custom image inputs. This is a possible way to produce clean reference renders, but the public page does not establish that generated official EA designs may be redistributed. A blank render from the creator is not automatically a licensed source asset.

**Status:** strong taxonomy and inspection lead; no clean export downloaded; no redistribution permission established.

### 3. FUTWIZ FIFA 17 generator

https://www.futwiz.com/fifa17/custom-player

The page identifies itself as a FIFA 17 card generator and includes card type selection and image download. It renders completed player-card examples. A clean-background export and reuse permission were not verified.

**Status:** reference/inspection lead only.

### 4. Unusable or non-matching source candidates

- PNGKey generic blank FIFA 17 card: page identifies the image as not for commercial use; not approved for Pack Game.
  https://www.pngkey.com/png/detail/835-8352479_blank-fifa-17-card.png
- `thomasrye/fut-cards`: inspected repository tree had FIFA 15 and FIFA 16 assets but no FIFA 17 asset directory; README does not state an artwork license.
  https://github.com/thomasrye/fut-cards
- `matthewgardner/fut-card-creator`: possible technical lead, but FIFA 17 source provenance and artwork rights have not been established.
  https://github.com/matthewgardner/fut-card-creator

## Consolidated design-family checklist

This is a research checklist, not a claim that every label below uses a unique silhouette. Some names are campaigns, some are item categories, some are tier variants, and some may share a visual frame. Compare actual clean references before making separate templates.

| Family / selector label | Expected handling | Source / verification |
|---|---|---|
| Common Gold / Non-Rare Gold | Required clean base template | FIFA 17 base-card reveal; blank source not acquired |
| Rare Gold | Required clean base template | FIFA 17 base-card reveal; blank source not acquired |
| TOTW / Inform | Special family; bronze/silver/gold labels may be tier variants | Official EA TOTW references; blank source not acquired |
| TOTS | Special family; bronze/silver/gold labels may be tier variants | Official EA TOTS references; blank source not acquired |
| TOTY | Special family | Historical FIFA 17 design overview; clean single-card source needed |
| MOTM | Special family | FifaRosters selector / Fuji overview; clean source needed |
| International MOTM / iMOTM | Confirm whether distinct from MOTM | Fuji overview; clean source needed |
| Confederation MOTM | Confirm distinctness from iMOTM/MOTM | FifaRosters selector; clean source needed |
| Hero | Special family | FIFA 17 card-colour guide; clean source needed |
| Record Breaker | Special family | FIFA 17 Record Breaker guide; clean source needed |
| FUTTIES | Special family | FifaRosters selector and FIFA 17 archive; clean source needed |
| FUTTIES Winner | Determine whether same frame with a variant treatment | FifaRosters selector; clean source needed |
| Pro Player | Special family | Fuji overview / FifaRosters selector; clean source needed |
| Icon / Legend | Special family; verify whether Icon and Legend are the same FIFA 17 visual family | FIFA 17 Legends reference and selector; clean source needed |
| Green Team / St Patrick's Day | Campaign family | Historical FIFA 17 Green Team image; clean source needed |
| Ones to Watch | Campaign family | Official EA OTW reference; clean source needed |
| Movember | Campaign family | Official EA Movember reference; clean source needed |
| Ultimate Scream | Campaign family | Retrospective squad reference only; contemporaneous clean reference needed |
| FUT Birthday | Campaign family | Historical FIFA 17 campaign reference; clean source needed |
| Team of the Tournaments / TOTT | Campaign family | Official EA tournament article; clean source needed |
| FUT Champions Bronze/Silver/Gold | Reward family; likely tier variants | FIFA 17 reward guide; clean source needed |
| Squad Builder Reward / Premium SBC | Reward family; compare whether two labels share a frame | FIFA 17 reward guide / selector; clean source needed |
| Journey Reward | Reward family | FIFA 17 Journey page / selector; clean source needed |
| Award Winner | Confirm exact campaign/card visual and whether separately released | FifaRosters selector; clean source needed |

Exclude Concept Card from production: it is a mock-up, not a released player item.

## Rights and asset acceptance gate

A candidate can enter `visual-assets/fifa17-card-templates/` only when all checks pass:
1. Exact FIFA 17 version and family are verified.
2. It is a clean/player-free card face, not a populated player image or squad montage.
3. Source URL, creator/owner and retrieval date are recorded.
4. Reuse/redistribution permission is explicit and compatible with Pack Game distribution, or the file is an original Pack Game design.
5. Dimensions, format, transparency and SHA-256 are recorded.
6. Visual review confirms no baked-in player, rating, name, position, nation, club, badge or stats.

If EA originals cannot be lawfully redistributed, create original Pack Game designs inspired by broad era-appropriate attributes without tracing or copying EA's exact protected artwork, logos, crests or typography.

## Next concrete actions

1. Investigate Fuji's original giveaway links and contact/permission route; do not infer permission from the giveaway.
2. Test the FifaRosters FIFA 17 creator's blank-card output in a real browser and save only as a private reference until rights are clarified.
3. Obtain clean, single-card references for every checklist family and identify shared frames versus genuinely unique designs.
4. Build original editable Pack Game SVG/CSS faces for the required Gold base cards and every confirmed special frame if no reusable source is cleared.
5. Add each approved binary asset and manifest entry together; then validate file hashes, image dimensions, transparency and blank-field status.

## Source links

- Fuji full-design video: https://www.youtube.com/watch?v=tnmkJE1tgEs
- Fuji second giveaway reference: https://www.youtube.com/watch?v=lRR886SATbk
- FifaRosters FIFA 17 creator: https://www.fifarosters.com/create-card?example_card=215212&v=17
- FifaRosters legacy selector search result: https://www.fifarosters.com/create-card?example_card=1238&v=16
- FifaRosters FAQ: https://www.fifarosters.com/faq
- FUTWIZ FIFA 17 generator: https://www.futwiz.com/fifa17/custom-player
- FIFPlay six base-card reference: https://www.fifplay.com/img/public/fifa-17-ultimate-team-cards-design.jpg
- FIFA 17 card-family guide: https://fifauteam.com/fifa-17-players-cards-guide-colours/
- FIFA 17 reward-card guide: https://fifauteam.com/fifa-17-reward-cards-guide/

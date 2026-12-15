# FIFA 17 card artwork reference audit

**Date:** 2026-12-15  
**Status:** Historical reference images identified; local templates inspected; clean reusable originals not acquired.

## Confirmed base-card reference

FIFPlay's 2016 article states that the image reproduces EA's official FIFA 17 base-item reveal and shows all six base variants:

- Non-Rare Bronze
- Non-Rare Silver
- Non-Rare Gold
- Rare Bronze
- Rare Silver
- Rare Gold

Reference image: https://www.fifplay.com/img/public/fifa-17-ultimate-team-cards-design.jpg  
Article: https://www.fifplay.com/fut-17-cards-design/

The reference makes the FIFA 17 card silhouette and layout identifiable. It is a visual reference, not permission to redistribute the image or extract its artwork.

## Official / historical special-card references

| Family | Reference | What it establishes |
|---|---|---|
| TOTW | https://www.easports.com/fifa/ultimate-team/news/2016/team-of-the-week-1 | EA's FIFA 17 black/gold in-form presentation and multiple rating bands |
| Ones to Watch Winter | https://www.easports.com/uk/fifa/ultimate-team/fut-17-ones-to-watch-winter-edition | FIFA 17 OTW black card face |
| Movember | https://www.easports.com/br/fifa/ultimate-team/news/2016/fut-17-movember | Official Movember campaign presentation |
| FUT Birthday | https://www.easports.com/fifa/ultimate-team/news/2017/fut-17-birthday | FIFA 17 Birthday card treatment |
| TOTS | https://mein-mmo.de/en/fifa-17-tots-rest-of-the-world-the-team-of-the-season%2C161665/ | Blue/gold TOTS and lower-rated versions |

The complete URL and rights metadata is stored in `data/fifa17/card-artwork-manifest.json`.

## Local repository asset inspection

Five existing images under `visual-assets/v10_1/special-player/assets/` were opened and visually inspected:

| Local file | Visual finding | FIFA 17 original match? |
|---|---|---|
| `card_bronze.jpg` | Generic bronze metallic shield frame | No |
| `card_silver.jpg` | Generic silver metallic shield frame | No |
| `card_gold.jpg` | Generic gold metallic shield frame | No |
| `card_black.jpg` | Generic black/gold special shield frame | No |
| `card_blue.jpg` | Generic blue/gold special shield frame | No |

These assets are not exact matches for the FIFA 17 base-card reference. They may be existing Pack Game design assets, but their original source and reuse rights remain unknown. Do not label them official FIFA 17 templates.

## Required artwork deliverables

1. Six plain base templates matching the FIFA 17 base family as closely as permitted, with separate rare/common treatment.
2. One documented design reference per special family; identify when two source labels share the same artwork.
3. Tier-specific variants where the original design visibly changes by Bronze/Silver/Gold.
4. Transparent, clean card frames without player, club, nation, rating or stats baked in.
5. Separate reusable overlays for player portrait, overall, position, badge, flag and six face stats.
6. Provenance and reuse status for every bundled asset.

## Rights and authenticity rules

- EA/FIFPlay images are evidence and visual references, not automatically redistributable source assets.
- A file is “original EA artwork” only when its origin is established.
- If original clean frames cannot be lawfully bundled, create original, clearly identified inspired designs; do not trace protected logos, crests or exact card art.
- Keep reference images outside the production asset directory unless reuse permission is confirmed.

## Stage 2 status

The reference set and local-image audit are complete as a research checkpoint. The actual six clean base templates and the complete special-family template set are not yet acquired or built. Artwork completion remains open.

# FIFA 17 Card Template Design Review

**Branch:** `main`  
**Asset directory:** `visual-assets/fifa17-card-templates/`  
**Design revision:** 2  
**Status:** 25 original player-free SVG templates refined; browser/card-size visual review and Nik approval pending.

## User's visual benchmark

Nik's accepted reference is the first six normal FIFA 17 player-card designs shown earlier:
1. Bronze Common
2. Bronze Rare
3. Silver Common
4. Silver Rare
5. Gold Common
6. Gold Rare

These six establish the desired level of detail and the overall visual language. The production pack currently needs only Common Gold and Rare Gold as normal/base templates because the draw pool is restricted to exact FUT items rated 75+, but the Bronze/Silver cards remain important visual references.

## Historical FIFA 17 reference findings

- EA's FIFA 17 user guide identifies Bronze, Silver and Gold as base player-item tiers, each available as Common or Rare. It also distinguishes special items such as TOTW and Legends. Reference: https://argos-support.co.uk/storage/uploads/5761430_R_D001.pdf
- Contemporary FIFA 17 gold-card examples show the warm pale-gold/champagne face, darker gold edge treatment, portrait field, narrow name strip and compact lower-stat panel. Reference: https://www.redbull.com/it-it/fifa-17-ultimate-team-la-squadra-pi%C3%B9-forte-in-assoluto
- Contemporary FIFA 17 TOTW examples show the near-black In Form field with restrained diagonal striping and contrasting gold/silver item trims. EA's own archived TOTW 4 image: https://media.contentapi.ea.com/content/www-easports/en_US/fifa/ultimate-team/news/2016/team-of-the-week-4/_jcr_content/par/image_1.img.jpg
- FIFA 17 MOTM cards used a distinct orange family. Reference: https://fifauteam.com/fifa-17-man-match-motm-cards/

These references inform broad period-appropriate structure, material, color and pattern choices only. No reference card face, exact proprietary texture, logo, badge or player likeness is copied into Pack Game.

## Locked design language

- Use one coherent FIFA 17-era card construction across the collection: familiar player-item shield silhouette, layered metallic perimeter, upper portrait-safe field, narrow horizontal name band, and lower two-column stats-safe area.
- Normal cards should look like material finishes, not generic dark posters. Common Gold is warm pale champagne gold; Rare Gold is brighter and more reflective with finer diagonal foil engraving.
- Keep the outer frame and internal layout consistent. Make campaigns distinctive through palette, engraved surface pattern and trim—not by inventing unrelated silhouettes.
- Use period-appropriate restrained gradients, bevels, highlights, fine engraving and subtle texture. Avoid modern esports graphics, neon glow, excessive ornament, clip-art symbols, and busy backgrounds.
- TOTY and TOTS must never share a pattern system: TOTY is sharp, symmetrical, midnight-blue crystal geometry; TOTS is brighter blue/teal flowing ribbons and diagonal engraving.
- Keep Hero, POTM and POTY separate; MOTM and International MOTM separate; FUTTIES Nominee and Winner separate; TOGS and TOTT separate pending source reconciliation.
- All files remain player-free: no portrait, OVR, name, position, nation, club, badge/crest, or face stats baked into the SVG.

## Template-by-template visual target

| Template | Target finish / pattern | Status |
|---|---|---|
| Common Gold | Warm pale champagne-gold, quiet brushed grain, understated edge | Revised; visual review pending |
| Rare Gold | Brighter gold foil, stronger bevel, fine diagonal engraving | Revised; visual review pending |
| TOTW | Near-black In Form with diagonal engraving and antique-gold trim | Revised; visual review pending |
| TOTY | Midnight blue, symmetrical sharp crystal geometry, champagne-gold frame | Revised; visual review pending |
| TOTS | Brighter blue/teal, flowing seasonal ribbons, diagonal engraving | Revised; visual review pending |
| Hero | Deep purple satin bands and pale metallic edge | Revised; visual review pending |
| POTM | Plum/purple award field with centered radiating geometry | Revised; taxonomy confirmation pending |
| POTY | Purple/bronze field with paired engraved laurel arcs | Revised; taxonomy confirmation pending |
| MOTM | Orange-red field with angular match-energy shards | Revised; visual review pending |
| International MOTM | Brighter amber/orange with radial international-match burst | Revised; visual review pending |
| FUTTIES Nominee | Rose-magenta with restrained diamond geometry | Revised; visual review pending |
| FUTTIES Winner | Brighter magenta with stronger gold award geometry | Revised; visual review pending |
| Record Breaker | Blue with red/gold accents and radial record burst | Revised; visual review pending |
| Pro Player | Cyan/teal with fine technical grid | Revised; visual review pending |
| Ones to Watch | Charcoal/black with warm gold and rising diagonal split | Revised; visual review pending |
| Halloween / Ultimate Scream | Dark plum/charcoal with muted orange geometric accents | Revised; visual review pending |
| Movember | Dark brown/burgundy with copper herringbone engraving | Revised; visual review pending |
| St Patrick's / Green Team | Deep green with pale green geometric curves | Revised; visual review pending |
| FUT Birthday | Blue/purple with restrained rose-pink and gold confetti accents | Revised; visual review pending |
| TOGS | Deep blue with cool silver trim and restrained starfield | Revised; visual review pending |
| TOTT | Blue/indigo with framed competition/bracket geometry | Revised; taxonomy confirmation pending |
| Legend | Warm ivory/champagne with engraved antique-metal finish | Revised; visual review pending |
| Journey / Story Mode | Navy/teal with subtle road/journey motif | Revised; visual review pending |
| FUT Champions Reward | Deep red/black with formal shield geometry and gold trim | Revised; visual review pending |
| SBC Reward | Green with interlocking geometry and muted metallic trim | Revised; visual review pending |

## Revision 2 work completed

- Rebuilt all 25 SVGs around a consistent shield silhouette and a more deliberate three-zone player-card layout.
- Replaced the previous dark generic Common Gold background with a warm pale-gold base-card finish.
- Made Rare Gold visibly different through brighter reflective gold, diagonal foil engraving and stronger edge contrast.
- Reworked the special families with distinct palette/pattern systems while retaining the shared card construction.
- Kept TOTY and TOTS separate, and maintained separate files for each user-required campaign distinction.
- Updated `manifest.json` with design revision, visual-review status, ownership/licensing notes and a per-template design target.

## Required quality-control pass before approval

1. Render all 25 SVGs in a browser at the same card dimensions and in a contact sheet.
2. Compare Common Gold and Rare Gold directly with the six-card normal-item benchmark.
3. Check silhouette proportions, border thickness, top shoulders, bottom point, portrait-safe area, name strip and stat panel.
4. Inspect at full size and thumbnail size; remove any pattern that becomes noisy or distracts from the player portrait.
5. Confirm all SVGs render without missing references, invalid markup or clipping.
6. Source-level checks were run on all 25 files: 600x840 dimensions, SVG/defs closure, no text elements, and no unresolved texture-pattern references. This is not a substitute for browser rendering.
7. Compare campaign cards side by side; correct any pair that appears interchangeable.
8. Review the full sheet with Nik. Do not change any asset's status to approved before that review.

## Rights and provenance

All current templates are original Pack Game-authored SVGs. They are not official EA assets. No claim of EA permission, endorsement, or legal clearance is made. The manifest records the project ownership and pending legal-review status.
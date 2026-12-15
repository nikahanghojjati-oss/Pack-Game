# FIFA 17 artwork refinement review — Stage 2

**Updated:** 2026-12-15  
**Branch:** `main`  
**Status (2026-12-15):** All 27 blank templates and 22 populated campaign samples have rendered successfully at 600×840. Contact-sheet and selected full-size previews have been inspected. Historical visual acceptance and Nik's approval remain open.

## Key design decision: TOTY and TOTS are separate families

Both FIFA 17 campaigns use blue with metallic gold accents, so color alone is not enough to distinguish them. The source references show distinct campaign artwork and the Pack Game templates must preserve that difference:

- **TOTY:** deep midnight/royal blue, harder symmetrical geometry, crisp crystal/faceted motifs, restrained gold edgework and a formal, high-contrast composition.
- **TOTS:** brighter blue/cyan/teal, flowing layered ribbons and curved seasonal movement, a more luminous field, and a bowed/curved gold nameplate treatment.

The two cards may share the broad FIFA player-card silhouette and common information zones, but their surface pattern, internal framing, energy and silhouette details must remain recognizably different at thumbnail size.

### Reference evidence

| Campaign | Historical reference | Visual observations / what it supports |
|---|---|---|
| TOTY | https://www.millenium.org/news/255283.html | FIFA 17 TOTY presentation uses a dark royal-blue field with sharp geometric motifs and gold accents; the article includes the original FIFA 17 campaign imagery. |
| TOTY | https://www.fifagdl.com/blog/fifa-17-toty-dfc-gk/ | Individual TOTY card examples support the dark blue, gold-edged, faceted treatment. |
| TOTS | https://www.easports.com/hk/fifa/ultimate-team/news/2017/fut-17-tots-ultimate | Official EA FIFA 17 Ultimate TOTS announcement and squad image; confirms the separate TOTS campaign identity and blue/gold presentation. |
| TOTS | https://www.easports.com/fifa/ultimate-team/news/2017/fut-17-tots-epl | Official EA FIFA 17 Premier League TOTS squad image. |
| Ultimate Scream / Halloween | https://www.kicker.de/halloween-event-liefert-neue-fut-karten-663012/artikel | FIFA 17-era Ultimate Scream examples show the dark black/charcoal and orange identity. |
| Ones to Watch | https://mein-mmo.de/fifa-17-fut-ones-to-watch/ | FIFA 17 OTW was a new dynamic live-item family; reference imagery shows a dark charcoal/black treatment with warm accents. |
| FUT Birthday | https://es.besoccer.com/noticia/asi-fueron-los-fut-birthday-en-los-anteriores-fifa-973977 | FIFA 17 FUT Birthday examples support a separate bright, celebratory design rather than a generic gold or TOTS recolor. |
| FUTTIES | https://www.easports.com/fifa/ultimate-team/news/2017/futties | EA confirms pink nominee items and separate boosted Winner items; winner card uses an additional gold-trim distinction. |
| FUTTIES | https://fifauteam.com/fifa-17-futties-cards-guide-fut-pink/ | Historical guide distinguishes pink nominee items from gold-trimmed winner items. |
| Movember | https://www.easports.com/fifa/ultimate-team/news/2016/fut-17-movember | Official EA campaign reference supports a dedicated Movember identity; player-card examples show the moustache motif. |
| Team of the Tournaments / Group Stage | https://www.easports.com/es/fifa/ultimate-team/news/2017/team-of-the-knockout-stage | Official EA FIFA 17 tournament squad imagery supports a bright blue tournament family and a tournament-specific visual identity. |
| General FIFA 17 family taxonomy | https://fifauteam.com/fifa-17-players-cards-guide-colours/ | Historical taxonomy reference for card family color identities, including TOTY, TOTS, MOTM, Hero, Record Breaker, OTW, Halloween, Movember, St Patrick's, FUT Birthday, TOGS and Legend. |

These sources are historical visual references, not permission to copy or redistribute EA artwork, player photos, club crests, national flags, typography, or source images. Pack Game templates remain original-authored interpretations; commercial distribution requires legal review.

## Current Pack Game template inventory

The current `visual-assets/fifa17-card-templates/` manifest contains 27 player-free SVG templates:

- Base: Common Gold, Rare Gold.
- Special/reward: TOTW, TOTY, TOTS, Hero, MOTM, FUTTIES, Record Breaker, Pro Player, OTW, Halloween/Ultimate Scream, Movember, St Patrick's/Green Team, FUT Birthday, TOGS, Legend, Storymode/Journey, FUT Champions, SBC Reward, International MOTM, TOTT, FUTTIES Winner, POTM and POTY.

This is a design-template inventory, not a claim that all 24 labels represent separate released FIFA 17 item families. Alias/subtype review remains governed by the campaign coverage matrix. POTM/POTY and other provisional labels must not be assigned to production items until exact FIFA 17 item evidence supports them.

## Refinement committed in this pass

- Updated `visual-assets/fifa17-card-templates/tots.svg` to design version 3.
- TOTS now uses a luminous cyan/teal-blue field, broad flowing layered ribbons, curved portrait aperture, and bowed gold nameplate treatment.
- TOTY remains the darker midnight/royal-blue template with symmetrical crystal/facet geometry and sharper formal lines.
- Updated `visual-assets/fifa17-card-templates/manifest.json` to describe the distinction and mark TOTS v3 as awaiting card-size render and Nik approval.
- No third-party image, logo, player portrait or copied EA artwork was embedded.

## Remaining visual acceptance work

1. Render every template at actual pack/card display size and compare side-by-side against the FIFA 17 historical references.
2. Verify that each evidenced campaign family has its own recognizable pattern, not merely a hue swap.
3. Check card silhouette, portrait aperture, rating/position hierarchy, name strip, six-stat grid, spacing, edge quality and small-size legibility.
4. Confirm that every manifest family maps to exact source labels without merging distinct item families or inventing unsupported ones.
5. Record Nik's visual approval per template. All templates remain unapproved until that review.
6. Keep all original assets player-free and preserve provenance/rights notes.

## Explicit no-go conditions

- Do not make TOTY and TOTS identical except for color.
- Do not make TOTW, OTW and Ultimate Scream generic black cards with the same pattern.
- Do not merge FUTTIES nominee and Winner treatments; Winner has a distinct gold-trim award treatment.
- Do not use generic gradients as a substitute for campaign-specific geometry.
- Do not claim the artwork is an official EA template or use EA marks as Pack Game branding.


## Additional source-label mapping pass

The complete 75+ candidate pool has three source labels that needed explicit artwork mapping beyond the first template pass:

| Exact source campaign label | Candidate count | Pack Game template mapping | Evidence / status |
|---|---:|---|---|
| Award Winner | 18 | `poty.svg` (manifest label: Award Winner / Player of the Year) | FIFA 17 WeFUT Award Winner archive plus historical purple POTY item reference. Family mapping supported; visual approval pending. |
| Confederation MOTM | 42 | `confederation-motm.svg` | Exact FIFA 17 card type is present in the FifaRosters selector and item pages. A dedicated original tournament-medallion treatment was added, but an exact clean visual reference remains pending. |
| Squad Builder Premium | 4 | `sbc-premium.svg` | Exact FIFA 17 card type is present in the FifaRosters selector. Dedicated original premium SBC treatment added; exact clean historical face reference remains pending. |
| Squad Builder Reward | 53 | `sbc-reward.svg` | Separate selector family; the standard SBC face has been revised from green to blue-purple based on historical FIFA 17 reward-card references. |

References:
- FIFA 17 Award Winner items: https://wefut.com/player/type/17/28
- FIFA 17 selector lists Confederation MOTM, Squad Builder Reward, Squad Builder Premium and Award Winner separately: https://www.fifarosters.com/create-card?example_card=67292762&v=17
- FIFA 17 Confederation MOTM item example: https://fifarosters.com/players?futid=251825904&player=167664&v=17
- Historical FIFA 17 SBC reward colour lead: https://www.79percentclock.com/2015/03/game-fifa-15-ultimate-card-guide.html (older guide; corroboration for the blue-purple reward concept is secondary and must not be treated as a clean template reference).

The added Confederation MOTM and Squad Builder Premium faces are explicitly provisional original interpretations. Their existence as FIFA 17 item types is supported; their exact historical visual treatment is not yet confirmed. Do not present them as exact replicas until a reliable single-card reference is reviewed.


## Full-size template and populated-card preview pass — 2026-12-15

A reproducible preview pipeline is now committed:

- `scripts/render-fifa17-card-contact-sheet.py` renders all 27 player-free SVG templates at their full 600×840 dimensions, checks their root dimensions/XML and creates a labelled contact sheet.
- `scripts/render-fifa17-populated-card-previews.py` selects one highest-rated representative item version for each of the 22 exact campaign labels in the Gold pool, then overlays OVR, position, a neutral generic silhouette, player name, six face stats (or six goalkeeper stats), nation and club. This is a QA fixture only; it does not modify the source catalogue or draw pool and does not use player likenesses or third-party logos.
- Workflow: `.github/workflows/render-fifa17-card-contact-sheet.yml`.
- Latest successful full preview run: https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49666219282 (artifact `fifa17-card-template-previews`, 30-day retention).

### Render review observations

- All 27 templates render at the expected 600×840 size.
- TOTY and TOTS read as different campaign families: TOTY is midnight/royal blue with angular, symmetrical crystal geometry; TOTS is brighter cyan/teal with broad flowing ribbons, a curved portrait aperture and a bowed gold nameplate.
- FUTTIES nominee and FUTTIES Winner remain distinct; the Winner adds a stronger gold award/crown treatment.
- Domestic MOTM, International MOTM and Confederation MOTM use separate pattern systems. Confederation MOTM remains a provisional original interpretation because a clean exact historical card-face reference is still missing.
- SBC Reward and SBC Premium use separate patterns and trims.
- Populated sample cards confirm the dynamic OVR/position, name band, stat grid and nation/club overlays are legible on the inspected samples. The renderer uses a generic silhouette placeholder; real player portraits and final in-game typography/layout are outside this preview pass.
- The preview pass is not a claim that these are exact EA reproductions. All art remains original Pack Game interpretation.

### Still required before Stage 2 artwork acceptance

1. Nik's side-by-side review of the 27-template contact sheet and populated 22-campaign sample sheet.
2. Any requested family-specific refinements, especially where the historical frame reference remains provisional.
3. Final confirmation that the visual family mappings and alias notes are acceptable.

Do not mark any template `approved` or Stage 2 fully accepted until owner review is recorded.


## Owner feedback and typography/layout refinement — 2026-12-15

Nik accepted the overall campaign-card design direction as the foundation and requested refinement specifically to information presentation: stat and text placement, text color/contrast, and font selection. This is not a request to replace the card-family artwork direction.

The populated-preview renderer has been revised on `stage2/text-layout-refinement`:

- OVR and position now use a consistent left-rail alignment, with ink selected from the actual local background luminance.
- Player names use a condensed bold uppercase face, fit to a fixed nameplate width, with adaptive dark/light ink and a restrained outline.
- The previous single-line stat strings have been replaced by a two-column, three-row grid. Stat abbreviations are smaller labels; values have stronger size and weight.
- The stat grid sits on a quiet translucent dark panel with a subtle divider, improving contrast across bright and dark campaign treatments.
- Nation and club remain in a centered, fitted footer line.
- The renderer continues to use a generic silhouette and exact candidate-pool item data for QA only. No catalogue, item identity, or draw-pool records are modified.

The next visual QA pass must render all 22 campaign examples and inspect both the contact sheet and full-size cards. If any campaign has poor contrast or overlap, adjust that specific template's text-safe zone or renderer treatment rather than changing the approved overall design direction. This refinement is awaiting its fresh workflow artifact and Nik's review.


## FIFA 17 nationality and club identity placement — owner direction, 2026-12-15

Nik requested that nationality and club not appear as a text footer. The populated card must use the original FIFA 17 player-card information rail:

- National flag directly below the player position, rendered as a very small image.
- Club crest directly below the flag, also very small.
- Preserve the familiar left-side vertical sequence: overall rating, position, national flag, club crest.
- Remove the nationality/club text footer entirely.

The populated-preview renderer now resolves the nation to its country flag image and the FIFA 17 club ID to its SoFIFA club crest image. The 22 representative campaign previews must be regenerated and checked for correct assets, scale, alignment and contrast. Icon/Legend items have no domestic club in the source data; their crest slot is intentionally left empty rather than inventing a club or substituting an unrelated badge. If a source image cannot be resolved, fail the preview job rather than silently substitute text or a generic icon.

Asset provenance: national flags are loaded at render time from FlagCDN (`flagcdn.com`); FIFA 17 club crests are loaded from the historical SoFIFA FIFA 17 team-image endpoint, with a current SoFIFA CDN fallback. These images are not embedded in the original-authored blank SVG templates. They are not embedded in the original-authored blank SVG templates. Their use is limited to preview/QA pending rights review; commercial distribution requires legal review.

This refinement changes presentation only. It does not alter item identities, source IDs, ratings, card-family mapping or the 75+ draw-pool candidate data.


The first identity-rail render exposed a horizontal stat divider crossing the second stat row. That divider has been removed; the final stat grid keeps the vertical column separator only, leaving all three rows unobstructed.


## Full player-pool identity coverage and contrast — 2026-12-15

Nik requested larger national flags and club crests, and that dark badges must never disappear against dark card art. The renderer now gives dark crests (including Juventus-style black marks) a solid white backing; lighter and multicolour marks receive a pale neutral backing with a light edge. Identity assets are larger and remain in the FIFA 17 left-side order: rating, position, flag, team crest.

A dedicated asset-build step now enumerates every identity represented in the 75+ candidate pool and downloads/verifies the complete image set before any populated sample is rendered. Coverage is now built from the complete reconciled FUT catalogue, not just the 75+ Gold candidate pool: 18,780 item versions, 14,640 distinct player IDs, 162 nationalities, and 612 team IDs. The 612 include all clubs and special teams represented in the complete FUT item catalogue, including Atlanta United (ID 112885), Minnesota United FC (ID 111138), and the FIFA 17 Legends team (ID 112658). Because Legends items have no domestic club crest in FUT, the pipeline creates a clearly identified original Legends-team mark for those Icon items; it is not represented as an official EA crest. No team ID is silently skipped. Any missing flag or crest fails the workflow and is listed in the generated manifest.

The verified local cache and manifest are packaged with the preview artifact so the full set can be audited, not just the 22 representative campaign examples. This changes identity presentation and resolves missing team metadata only; it does not change player ratings, item versions, card-family mapping, or the 75+ selection rule. Rights review is still required before commercial redistribution of third-party club marks and flags.

The first Gold-pool-only asset pass verified 91 flags and 296 of 297 team marks; the only unavailable source image was the Legends team crest (ID 112658). A dedicated original Legends-team mark has now been added for that exceptional non-club case. The next full-catalogue run must verify all 162 flags and 612 team images.

The full-catalogue pass replaces the earlier Gold-only coverage figure. It must complete with 162/162 flags and 612/612 team marks, with zero missing images, before the asset set is accepted for the whole game. The 75+ campaign sample renderer still uses the 22 representative Gold-pool examples; the identity cache itself covers all FIFA 17 FUT items from 45 through 99 OVR, including Bronze and Silver tiers.

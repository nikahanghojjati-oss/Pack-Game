# Stage 2 scope decision and completion checklist — 2026-12-16

**Owner decision:** Real-player portraits are removed from Pack Game. Do not acquire, download, cache, test, render, or require player portraits. Portrait-source research (EA, FUTBIN, SoFIFA) is no longer a Stage 2 dependency. The earlier portrait sample/probe branch is historical research only and must not be merged as a production dependency.

## Required final card composition

Every populated card uses:
- A neutral, consistent player silhouette (not a real player's likeness).
- Exact item overall rating and position.
- Exact player name.
- Correct outfield or goalkeeper stat layout and values.
- Actual nationality flag.
- Actual club crest, enlarged and positioned in the FIFA 17-era identity area.
- A light backing behind dark crests so they remain legible.
- All elements contained within the card boundary; no black bottom-corner triangles or clipped stat tray.

The silhouette is a reusable neutral graphic and must not be mistaken for a missing-portrait placeholder. It must have consistent scale, crop, contrast, and placement across all 27 designs.

## 27 artwork deliverables

Create 27 distinct, high-quality campaign backgrounds. The backgrounds must be individual reusable assets, not only a contact sheet. Each background must:
- Be portrait 600×840 (or a source asset that can be cleanly rendered at that ratio).
- Keep player identity, ratings, text, stats, flags, and crests out of the generated artwork; these are dynamic renderer layers.
- Preserve a consistent safe layout for silhouette, rating/position rail, nameplate, stats, and identity marks.
- Be visually distinct by campaign, grounded in historical FIFA 17 campaign references without copying EA artwork, proprietary textures, or marks.
- Be inspected individually at card size and as a 27-design contact sheet.

## Renderer and visual QA

Render:
1. A 27-card blank-template contact sheet and all 27 individual blank PNGs.
2. Populated examples for all 22 exact campaign labels, using actual catalogue item data and generic silhouette.
3. At least one goalkeeper and one outfield example, plus multiple versions of the same player to prove item-level OVR/campaign data is respected.
4. Enlarged club crests and nationality flags; contrast backing for dark crests.
5. Stat trays and all overlays fully inside the border, no clipped text, missing flags/crests, placeholder portrait requests, or black triangles.

Automated checks must validate all template assets, 27 unique template mappings, all required dynamic fields, all 22 campaign samples, flag/crest availability, card bounds, and exact item-to-template assignment.

## Data acceptance

The previously validated data baseline remains:
- 18,780 unique exact FUT item versions.
- 4,044 exact items rated 75+.
- 2,230 distinct players in the 75+ candidate pool.
- Multiple special versions per player remain separate exact items.
- Exact source campaign labels remain preserved.

Keep production draw-pool approval false until the visual and mapping gates below pass and owner approval is recorded.

## Historical review and final acceptance

For each of the 27 designs, record historical reference comparison, visual distinctions, any alias/provisional mapping, and final decision. Resolve the existing provisional campaign mappings (including Award Winner/POTY, Ultimate Scream/Halloween, Green Team/St Patrick's, Confederation MOTM, Squad Builder Premium, and combined Icon/Legend) using source evidence; do not silently rename exact source labels.

Stage 2 is complete only when:
- 27 individual artwork assets are committed and validated.
- All 22 populated campaign examples pass rendering and identity checks.
- The generic silhouette and complete card composition pass visual QA.
- All catalogue, mapping, identity, and artwork tests pass.
- Historical review and mapping decisions are documented.
- The final acceptance report accurately records evidence and limitations.
- Nik's visual approval is explicitly recorded.

No Stage 3 gameplay implementation starts before Stage 2 acceptance.

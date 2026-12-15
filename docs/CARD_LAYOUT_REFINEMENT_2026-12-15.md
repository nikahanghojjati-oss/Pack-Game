# Card Layout Refinement — 2026-12-15

## Owner direction

- Do not use real player portraits in Pack Game card previews.
- Replace the basic placeholder with a more deliberate, premium generic footballer silhouette/medallion.
- Raise the statistics tray so it stays comfortably inside the card.
- Clip every populated overlay to the card's outer silhouette.
- Keep all six outfield or goalkeeper face stats visible.
- The lower tray may be tapered or shaped to follow the card rather than forced into a rectangle.

## Implementation

Updated `scripts/render-fifa17-populated-card-previews.py` on `main`.

- Replaced the plain head-and-body placeholder with a layered circular medallion, abstract bust, jersey/collar geometry and subtle detailing. It contains no player likeness or portrait.
- Added a shared polygon mask matching the outer card silhouette and composite all populated overlays through it.
- Replaced the previous lower stat text placement with a lifted, tapered five-point tray.
- Reflowed the six stats into a clear two-column, three-row layout with labels and values separately weighted.
- Moved nation/club metadata upward to keep it inside the lower card area.
- The data pool and campaign mappings are unchanged; this is a visual-rendering-only refinement.

## Validation

The existing GitHub Actions workflow `Render FIFA 17 card template contact sheet` completed successfully for renderer commit `6942bc3f58bb58306cac77694b9fd5e2c0f29afe` (run [49674044036](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49674044036)). Both blank-template rendering and populated campaign preview rendering passed; the `fifa17-card-template-previews` artifact was uploaded. The automated render is green, but the owner visual-review checklist below remains open.

## Acceptance checklist

- [ ] Workflow completes successfully and renders every mapped campaign sample.
- [ ] No overlay pixels appear outside the outer card silhouette.
- [ ] All six face stats are visible on every sample, including goalkeeper stat labels.
- [ ] Stat tray and nation/club metadata remain inside the card at the narrow lower taper.
- [ ] Placeholder reads as a designed generic footballer motif, not a portrait or empty placeholder.
- [ ] Owner visually reviews the new contact sheet before artwork is marked accepted.

This change does not grant production approval to the campaign artwork or draw pool.

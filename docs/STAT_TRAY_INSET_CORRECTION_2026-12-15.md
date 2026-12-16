# Stat Tray Inset Correction — 2026-12-15

## Owner direction

The stat-box outline must remain fully inside the card silhouette. It must not touch, cross, or visually merge with the outer card edge.

## Change

- Narrowed the stat tray from x=91..509 to x=120..480.
- Raised and shortened the tapered lower point from y=790 to y=765, leaving a visible margin inside the lower card taper.
- Moved divider and row rules inward with the tray.
- Repositioned all six stat rows to fit within the inset tray.
- Retained the existing card mask as a final safeguard against overlay pixels escaping the card silhouette.

This is a rendering-only change. Player data, campaign mapping, card identity assets, and draw-pool contents are unchanged.

## Visual acceptance

Re-render the blank and populated contact sheets, then inspect representative wide and narrow lower-card silhouettes. Confirm a continuous visible margin between the complete stat-tray outline and the card perimeter on every populated campaign sample. Confirm all six outfield or goalkeeper stats remain legible and inside the tray.

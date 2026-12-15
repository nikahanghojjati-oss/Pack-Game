# FIFA 17 club crests and nationality flags

## Card placement
- Remove the textual `nation • club` line.
- Place the nationality flag and club crest together in the lower identity strip, beneath the six-stat area, following the FIFA 17 card information hierarchy.
- Render the nationality flag as a clean rectangular flag.
- Render the club crest on a pale neutral tile so black/dark crests remain legible on dark card treatments.
- Keep both marks inside the shared card silhouette and preserve their aspect ratios.

## Full coverage target
The source FIFA 17 roster contains 17,597 players, 632 club entries and 162 nationality entries. The identity manifest builder enumerates all clubs and nationalities from that full roster, not only the 75+ draw pool. The pool count is recorded separately so assets can be prioritized by actual draw-pool usage.

## Asset paths
- Club crests: `visual-assets/fifa17-identity/clubs/{slug}.png`
- Nationality flags: `visual-assets/fifa17-identity/nations/{slug}.png`

The renderer reads the real local PNG assets and never substitutes club/nation text or invented marks. Missing files are listed in `artifacts/fifa17-card-previews/missing-identity-assets.txt` after a populated-card render.

## Current implementation status
- [x] Replace text metadata with a dedicated flag/crest identity row.
- [x] Add full-roster inventory generation for 632 clubs and 162 nationalities.
- [x] Add workflow generation of the inventory before card rendering.
- [ ] Acquire and verify all 632 club crests.
- [ ] Acquire and verify all 162 nationality flags.
- [ ] Render and inspect the complete 75+ draw-pool sample set; require zero missing identity assets.

Only verified source artwork should be added. Preserve source attribution and licensing notes alongside the downloaded assets; do not assume that availability on a public CDN grants redistribution rights.

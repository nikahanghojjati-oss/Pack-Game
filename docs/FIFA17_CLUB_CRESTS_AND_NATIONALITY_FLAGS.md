# FIFA 17 club crests and nationality flags

## Card placement
- The old text-only nation/club line is removed.
- The nationality flag and club crest sit together in a dedicated lower identity row, between the player-name band and the six-stat tray.
- The flag is rendered as a rectangular flag; the club crest is kept proportional on a pale tile so dark crests remain visible.
- Both marks are clipped to the shared FIFA 17 card silhouette.
- FUT Icon entries have no real-world club assignment in this pool, so they use a dedicated Icon emblem instead of a fabricated club crest.

## Coverage target
The 75+ draw pool contains 4,044 player versions, 296 real club IDs and 91 nationality labels. All identity assets are keyed by FIFA 17 club ID or normalized nationality name, so multiple special versions of the same player reuse the same identity artwork.

The full source roster contains 17,597 players, 632 club entries and 162 nationality entries. The active pack's identity collection is based on clubs and nationalities actually present in the 75+ draw pool.

## Asset paths
- Club crests: `visual-assets/fifa17-identity/clubs/{fifa17-club-id}.png`
- Nationality flags: `visual-assets/fifa17-identity/nations/{nationality-slug}.png`
- FUT Icon mark: `visual-assets/fifa17-identity/icons/icon-legend.png`

## Sources and attribution
- Club crests are sourced from the public `JoseArroyave/football-logos` SVG collection, with explicit FIFA 17 ID-to-file aliases for naming differences. Its README describes the collection as free to use for personal and commercial projects; club marks remain trademarks of their respective owners, and no club endorsement is implied. Preserve the repository/source attribution.
- Historic/defunct clubs not represented in that collection use a documented SportsLogos.net fallback. The acquisition report records the source for each file; retain the source credit.
- Nationality flags are downloaded from FlagCDN/Flagpedia, whose flag images are public domain and free for commercial and non-commercial use. FIFA-specific nation labels (England, Scotland, Wales and Northern Ireland) use their subdivision flag codes.
- These are identification assets for the Pack Game. No club or federation endorsement is implied. Review rights-holder requirements before any commercial distribution.

## Automated acquisition and verification
Run:
1. `python scripts/build-fifa17-identity-artwork-manifest.py`
2. Clone `https://github.com/JoseArroyave/football-logos` to `/tmp/football-logos`.
3. `python scripts/acquire-fifa17-identity-artwork.py`
4. `python scripts/render-fifa17-card-contact-sheet.py`
5. `python scripts/render-fifa17-populated-card-previews.py`

The acquisition script validates the actual image format, writes an acquisition report, and fails the workflow if any club crest or nationality flag is missing. The populated-card renderer also writes `artifacts/fifa17-card-previews/missing-identity-assets.txt`; this must be empty for visual approval.

## Completion checklist
- [x] Replace text metadata with a dedicated flag/crest identity row.
- [x] Increase flag and crest display size.
- [x] Add full-pool identity inventory and acquisition workflow.
- [ ] Acquire and verify all 296 club crests.
- [ ] Acquire and verify all 91 nationality flags.
- [ ] Render and inspect populated samples; require zero missing identity assets.
\n## Verified delivery\n- Identity artwork commit: `5c09ec0dbaf34d5d0d1f588bd283c8e414027b1f`.\n- Render workflow: [run 49676872753](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49676872753).\n- Preview artifact: `fifa17-card-identity-previews` (artifact ID `16943452749`, expires 2027-01-14).\n- Acquisition result: 296/296 club crests, 91/91 flags, `complete=true`.\n- Populated preview result: 22 campaign samples rendered, `Identity marks missing: 0`.\n
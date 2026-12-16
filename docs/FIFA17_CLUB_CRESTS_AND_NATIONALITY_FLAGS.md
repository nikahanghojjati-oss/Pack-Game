# FIFA 17 club crests and nationality flags

## Coverage target

Pack Game draws cards from the complete FIFA 17 FUT item catalogue, not only the Gold 75+ subset. The identity artwork inventory therefore covers every playable item version across Bronze, Silver, and Gold.

| Inventory | Full playable pool | Gold 75+ subset |
|---|---:|---:|
| FUT item versions | 18,780 | 4,044 |
| Real club crests | 612 | 296 |
| Nationality flags | 162 | 91 |

The dedicated FUT Icon/Legend identity is handled separately with an Icon mark. It is not assigned an invented real-world club crest.

## Sources and acquisition

- **Club crests:** SoFIFA FIFA 17 team-image CDN for the complete FIFA 17 club-ID catalogue; JoseArroyave/football-logos SVG collection and documented historical-logo fallbacks are preferred when a suitable higher-resolution crest exists.
- **Nationality flags:** FlagCDN / Flagpedia, using ISO country codes plus explicit FIFA-name aliases for federations and special territories.
- **Identity mapping:** `data/fifa17/fifa17-identity-artwork-manifest.json`.
- **Acquisition report:** `artifacts/fifa17-identity-acquisition-report.json`.
- **Full-pool validation:** `artifacts/fifa17-identity-validation-report.json`.

## Required acceptance checks

1. Every non-Icon `sourceClubId` in `data/fifa17/fifa17-game-pool.json` has a local PNG at `visual-assets/fifa17-identity/clubs/{sourceClubId}.png`.
2. Every nationality in the playable pool has a local PNG at `visual-assets/fifa17-identity/nations/{slug}.png`.
3. The Icon/Legend mark exists at `visual-assets/fifa17-identity/icons/icon-legend.png`.
4. The acquisition report records zero failed clubs and zero failed flags.
5. Browser smoke reports no 404 responses for files under `visual-assets/fifa17-identity/`.

The inventory must be rebuilt from the all-tier game pool whenever that pool changes. A Gold-only manifest is not sufficient for the live game.

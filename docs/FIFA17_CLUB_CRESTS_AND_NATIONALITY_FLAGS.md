# FIFA 17 club crests and nationality flags

## First-playable-release coverage

The playable draw is restricted to **every FIFA 17 FUT item rated 75+**, including normal Gold and all eligible special versions. Each exact FUT item version remains a separate draw entry.

| Inventory | Playable Gold 75+ pool |
|---|---:|
| FUT item versions | 4,044 |
| Real club crests | 296 |
| Nationality flags | 91 |

Bronze, Silver, and all items rated 74 or below remain in the wider FIFA 17 catalogue for provenance and audit. They are not playable in the first release and do not need runtime identity artwork. The full catalogue is retained at `data/fifa17/fifa17-game-pool.json`.

The dedicated FUT Icon/Legend identity is handled separately with an Icon mark. It is not assigned an invented real-world club crest.

## Sources and acquisition

- **Club crests:** JoseArroyave/football-logos SVG collection and documented historical fallbacks; SoFIFA FIFA 17 team-image CDN and TheSportsDB public badge API are fallback sources when required.
- **Nationality flags:** FlagCDN / Flagpedia, using ISO country codes plus explicit FIFA-name aliases for federations and special territories.
- **Identity mapping:** `data/fifa17/fifa17-identity-artwork-manifest.json`.
- **Acquisition report:** `artifacts/fifa17-identity-acquisition-report.json`.
- **Gold 75+ validation:** `artifacts/fifa17-identity-validation-report.json`.

## Required acceptance checks

1. Every non-Icon `sourceClubId` in `data/fifa17/fifa17-75plus-draw-pool-candidate.json` has a local PNG at `visual-assets/fifa17-identity/clubs/{sourceClubId}.png`.
2. Every nationality in the playable pool has a local PNG at `visual-assets/fifa17-identity/nations/{slug}.png`.
3. The Icon/Legend mark exists at `visual-assets/fifa17-identity/icons/icon-legend.png`.
4. The acquisition report records zero failed clubs and zero failed flags.
5. Browser smoke reports no 404 responses for identity assets used by the Gold 75+ draw.

The identity inventory must be rebuilt from the Gold 75+ draw pool whenever that playable pool changes. The full catalogue remains available for audit, but below-75 assets are not part of first-release acceptance.

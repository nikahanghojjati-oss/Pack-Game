# FIFA 17 Portrait Source Coverage — 2026-12-16

## EA historical CDN probe

The representative sample contains 40 FUT item records covering 21 unique players; 10 players have multiple sampled versions. The EA historical 120x120 headshot probe completed after correcting a repository-root path bug.

**Result: 0/21 valid EA portraits (0% coverage).** The probe did not find a valid PNG for any sampled player. This source is rejected for production acquisition at this endpoint. No bulk portrait download was started.

Even if the endpoint were available, it is keyed by player ID and therefore cannot supply distinct portraits for multiple FUT item versions of the same player.

## FUTBIN and SoFIFA source assessment

- FUTBIN's FIFA 17 database remains publicly indexed and visibly lists multiple card versions per player (for example TOTY, TOTS, TIF, SIF, Hero and Premium SBC). Its historical player-page structure has been documented by the community scraper, which extracts the `player_pic` image alongside club and nation images.
- The public historical scraper is old and its extracted `player_pic` values have not yet been revalidated against the current live site. Treat it as a discovery lead, not verified image coverage.
- SoFIFA CDN image URLs are documented for FIFA player database portraits, but the Pack-Game sample's `playerId` is the FUT/EA player identifier, not a confirmed SoFIFA player ID. Do not construct SoFIFA URLs by substituting that ID without an explicit crosswalk.
- Next source test must resolve a deterministic mapping for each sampled player to a SoFIFA player ID and FUTBIN card-page URL, then probe a small, rate-limited sample and record HTTP status, image dimensions, content type, SHA-256, and whether distinct FUTBIN item versions produce distinct image URLs.

## Acquisition decision

**Do not bulk-download 4,044 portraits.** Proceed only after a small sample demonstrates reliable availability, adequate dimensions/quality, stable identity matching, and version-specific behavior where expected. Respect each source's terms and robots/access rules; prefer documented/licensed assets or user-provided assets if reuse is restricted.

## Related source references

- FUTBIN FIFA 17 player database: https://www.futbin.com/17/players
- Historical FUTBIN scraper reference: https://github.com/kafagy/fifa-FUT-Data/blob/master/futbin.py
- Historical SoFIFA portrait URL pattern discussion: https://opendata.stackexchange.com/questions/12776/sports-apis-for-headshots-and-stats


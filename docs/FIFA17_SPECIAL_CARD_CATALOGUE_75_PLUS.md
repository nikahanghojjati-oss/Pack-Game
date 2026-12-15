# FIFA 17 special-card catalogue — 75+ Pack Game scope

**Updated:** 2026-12-15  
**Branch:** `stage2/fut-card-catalogue`

## Eligibility rule

Pack Game includes every exact FIFA 17 FUT item whose own OVR is **75 or higher**. Eligibility is per item/version, not per footballer. A player with a normal item and several qualifying special versions contributes each qualifying item as its own draw entry. Do not deduplicate by player ID. This file is the design-family register; it is not a complete player/item-level export.

## Historical FIFA 17 special and non-regular families

The 2016 FIFAUTeam FIFA 17 guide explicitly lists the core In Form families and themed/reward cards. FifaRosters' FIFA 17 special-card archive provides an item-level archive lead. A historical Fuji video description also enumerates a PSD pack containing base rare/common, IF, TOTS, TOTY, Record Breaker, FUTTIES, iMOTM, St Patrick's, MOTM, Pro Player, Legend and Concept designs.

| Family | Known design grouping | 75+ inclusion rule | Pack Game template |
|---|---|---|---|
| Team of the Week / In Form (TOTW) | Black | Each item OVR >= 75 | `totw.svg` |
| Team of the Year (TOTY) | Midnight navy/royal blue with a symmetrical starburst and jewel-like gold geometry | Each item OVR >= 75 | `toty.svg` |
| Team of the Season (TOTS) | Brighter ocean blue/teal with flowing seasonal ribbons, leaf-like forms and stipple texture | Each item OVR >= 75 | `tots.svg` |
| Player of the Month (POTM) | Purple; guide groups within Heroes | Each item OVR >= 75 | `hero.svg` pending proof of separate frame |
| Player of the Year (POTY) | Purple; guide groups within Heroes | Each item OVR >= 75 | `hero.svg` pending proof of separate frame |
| Man of the Match (MOTM) | Orange | Each item OVR >= 75 | `motm.svg` |
| International MOTM (iMOTM) | Orange international variant | Each item OVR >= 75 | `motm.svg` pending visual comparison |
| Heroes | Purple | Each item OVR >= 75 | `hero.svg` |
| FUTTIES Nominee | Pink | Each item OVR >= 75 | `futties.svg` |
| FUTTIES Winner | Pink winner/upgrade | Each item OVR >= 75 | `futties.svg` pending winner-frame check |
| Record Breaker | Blue/red | Each item OVR >= 75 | `record-breaker.svg` |
| Pro Player | Cyan; guide describes 95 OVR | Include all eligible items | `pro-player.svg` |
| Ones to Watch (OTW) | Black, dynamic rating | Evaluate each item's stored OVR/version; include >= 75 | `otw.svg` |
| Halloween / Ultimate Scream | Black seasonal family | Include each released qualifying OVR; distinguish temporary boost from permanent item OVR in data | `halloween.svg` |
| Movember | Brown | Each item OVR >= 75 | `movember.svg` |
| St Patrick's Day / Green Team | Green; some versions are colour variants without stat boosts | Include only when the item's OVR >= 75 | `st-patricks.svg` |
| FUT Birthday | Blue themed design | Each item OVR >= 75 | `fut-birthday.svg` |
| Team of the Group Stage (TOGS) | Blue | Each item OVR >= 75 | `togs.svg` |
| Legends | White; FIFA 17 guide says Xbox-exclusive and OVR 86–95 | Include | `legend.svg` |
| Storymode / Journey reward | Black; Alex Hunter item rated 75 | Include at 75 | `storymode.svg` |
| FUT Champions rewards | White, Bronze/Silver/Gold reward tiers | Include each exact item >= 75 | `fut-champions.svg` |
| Squad Building Challenge (SBC) rewards | Blue/purple reward family | Include each exact item >= 75 | `sbc-reward.svg` |

### Important distinctions and unresolved taxonomy

- The guide groups POTM and POTY under Heroes; don't assume they need separate card-face designs.
- MOTM includes domestic/continental and international variants; the guide shows separate examples, so compare exact faces before collapsing them.
- Halloween is the historical seasonal category commonly called Ultimate Scream.
- St Patrick's and Green Team refer to the same campaign family.
- TOGS (Team of the Group Stage) is the label used in the historical guide. TOTT / Team of the Tournaments appears in some archive/selector references. Keep both source labels in the data until item-level evidence confirms whether they refer to the same family or distinct campaigns.
- FUT Champions and SBC rewards are real player-item families but not pack-found. They remain in the catalogue because Nik's rule is all qualifying items, not pack-only.
- Concept cards are excluded: they are squad-planning placeholders, not released player items.
- Normal common/rare Gold are base items, not special campaigns; both have original templates in the asset folder. Normal Bronze/Silver designs are not needed for the current 75+ scope.

## Artwork added in this pass

Directory: `visual-assets/fifa17-card-templates/`

Added 20 original editable SVG faces:
- Common Gold, Rare Gold
- TOTW, TOTY, TOTS
- Hero, POTM, and POTY (separate families)
- MOTM
- FUTTIES
- Record Breaker
- Pro Player
- OTW
- Halloween
- Movember
- St Patrick's / Green Team
- FUT Birthday
- TOGS
- Legend
- Storymode
- FUT Champions reward
- SBC reward

TOTY and TOTS were deliberately redesigned as distinct compositions: TOTY uses a centered, symmetrical starburst and sharp architectural geometry; TOTS uses flowing ribbon curves, seasonal leaf-like shapes and a brighter teal texture. Their blue palettes may remain related, but their silhouettes and pattern language must not be interchangeable.\n\nAll are player-free original Pack Game artwork: no player portrait, OVR, name, position, nationality, club, badge or face stats are baked in. They use broad palette associations and generic geometric motifs, not EA artwork, copied logos, or exact traced card faces. Each SVG is 600×840 with an opaque background. They are editable and suitable as first-pass pack-opening backgrounds; design review and integration into the card renderer are still required.

Machine-readable metadata and source notes: `visual-assets/fifa17-card-templates/manifest.json`.

## Research sources

1. FIFAUTeam, *FIFA 17 Players Cards Guide — Cards Colours and Categories*, 4 Sep 2016: https://fifauteam.com/fifa-17-players-cards-guide-colours/
2. FIFAUTeam, *FIFA 17 Reward Cards Guide*, 26 Aug 2016: https://fifauteam.com/fifa-17-reward-cards-guide/
3. FifaRosters FIFA 17 Special Cards archive: https://www.fifarosters.com/special-cards?v=17
4. Fuji, *FIFA 17 - EVERY FUT SPECIAL CARD! FULL CARD DESIGN!* (2016-07-13; historical PSD giveaway description): https://www.youtube.com/watch?v=tnmkJE1tgEs

## Remaining work

1. Extract the actual FIFA 17 special item rows and their OVRs from the full archive; produce a distinct 75+ item list, not merely this family list.
2. For each family, continue looking for clean original blank art with explicit reuse permission. Only replace an original Pack Game SVG when a lawful clean source is verified.
3. Visually review the 20 SVGs at card size and refine their silhouette, safe areas and animation layering.
4. Build/validate the dynamic renderer so portraits and all player fields are injected at runtime.


## Design separation update — 2026-12-15

Nik clarified that Team of the Year (TOTY) and Team of the Season (TOTS) are different FIFA 17 campaigns and must not look alike merely because both historically use blue-toned palettes. Their Pack Game templates are now deliberately distinct: **TOTY** uses a midnight-navy/champagne-gold sharp radial starburst and faceted medallion; **TOTS** uses aqua/teal organic seasonal ribbons and botanical fan motifs. They do not share SVG artwork.

Additional original player-free templates added:
- `international-motm.svg` — copper-orange globe/orbit treatment, separate from domestic MOTM.
- `tott.svg` — indigo/cyan stadium-light and tournament-pennant treatment, separate from TOGS.
- `futties-winner.svg` — rose-magenta/gold laurel award treatment, separate from FUTTIES nominee.

These are original Pack Game designs, not original EA files. The campaign labels remain separate in the catalogue; exact item-level evidence is still required before normalizing any aliases. The artwork remains 600×840 SVG, with no player or card data baked in.


## Artwork family separation correction — 2026-12-15

Do not map Hero, Player of the Month (POTM), and Player of the Year/Season (POTY) to one shared artwork template. They must remain separately identifiable families in the artwork manifest and rendering layer. TOTY and TOTS are also separate templates even though both use blue/gold visual cues. The current Pack Game SVGs are original interpretations of FIFA 17's broad FUT card language, not official EA artwork. Family taxonomy and item-level card type must remain evidence-led; a shared palette does not imply a shared family.

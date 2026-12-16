# Stage 2 historical visual review and acceptance plan

**Date:** 2026-12-16  
**Branch:** `stage2/fifa17-visual-acceptance-stacked`  
**Scope:** 27 player-free FIFA 17-inspired templates, populated preview renderer, and 75+ campaign mapping.

## Review standard

The historical comparison uses FIFA 17-era EA campaign announcements and contemporaneous FUT archive/category indexes. The target is period-correct silhouette, palette, hierarchy, and campaign identity. These are original Pack Game interpretations, not pixel copies of EA artwork. Exact image-level authenticity cannot be certified from text-only archive descriptions; retain the source links below for visual reference during final owner review.

## Confirmed mapping decisions

| Source campaign label | Template key | Decision |
|---|---|---|
| Team of the Year | `toty` | Keep dedicated midnight/royal-blue crystal family. |
| Team of the Week Gold | `totw` | Keep classic black In-Form family. |
| Icon / Legend | `legend` | Keep Legend family; preserve source label. |
| Team of the Season Gold | `tots` | Keep separate cyan/teal seasonal family; do not merge with TOTY. |
| Man of the Match | `motm` | Orange MOTM family. |
| Confederation MOTM | `motm` | **Resolved:** Confederations Cup is the reason/event for MOTM items, not evidence of a separate FUT card design family. |
| Int'l Man of the Match | `international-motm` | Keep separate iMOTM visual variant. |
| Squad Builder Reward | `sbc-reward` | Keep standard SBC reward family. |
| Squad Builder Premium | `sbc-premium` | Keep distinct premium reward family; FIFA 17 archive taxonomy lists Premium SBC Reward separately. |
| Team of the Tournaments | `tott` | Keep TOTT; do not map to TOGS. |
| Award Winner | `poty` | Keep Award Winner/POTY template; exact FIFA 17 Award Winner archive category confirms the family. |
| Ultimate Scream | `halloween` | Confirmed Halloween/Ultimate Scream alias. |
| Green Team | `st-patricks` | Confirmed St. Patrick's Day Green Team alias. |
| Futties | `futties` | Nominee family. |
| Futties Winner | `futties-winner` | Separate winner family. |
| Non Rare Gold | `common-gold` | Rendering alias only; preserve exact source label. |
| Rare Gold | `rare-gold` | Standard rare base family. |
| Ones to Watch | `otw` | Keep live-transfer family. |
| Record Breaker | `record-breaker` | Keep dedicated record family. |
| Hero | `hero` | Keep dedicated Hero family. |
| Movember | `movember` | Keep dedicated Movember family. |
| FUT Birthday | `fut-birthday` | Keep dedicated anniversary family. |

The standalone `confederation-motm` template is retained as an unassigned original concept only. It is not used by the eligible item pool. `potm`, `pro-player`, `togs`, `storymode`, and `fut-champions` remain supplemental templates because the current 75+ source pool has no exact campaign label requiring them. Do not invent item rows to force those templates into use.

## 27-template visual review matrix

| Template | Historical comparison / direction | Review action |
|---|---|---|
| Common Gold | FIFA 17 base gold face; quieter than rare | Keep pale champagne face and restrained horizontal finish. |
| Rare Gold | FIFA 17 rare base item | Strengthen foil contrast and diagonal engraving, but keep same base silhouette. |
| TOTW | Black In-Form item family | Keep near-black field; reduce decorative noise so black reads first. |
| TOTY | EA's 2017 TOTY campaign and blue premium identity | Keep midnight/royal blue, symmetrical facets, restrained gold edge. |
| TOTS | EA's 2017 TOTS campaign | Keep brighter cyan/teal and flowing bands; preserve strong separation from TOTY. |
| Hero | FIFA 17 Hero card category | Retain purple family; simplify bands to maintain readable player portrait area. |
| MOTM | Historical orange MOTM archive | Keep orange/red match-award identity and angular motif. |
| FUTTIES | FIFA 17 FUTTIES category | Keep rose-magenta nominee identity. |
| Record Breaker | FIFA 17 Record Breaker category | Keep dedicated blue/red-gold radial record motif; avoid generic award laurel. |
| Pro Player | FIFA 17 Pro Player category | Keep technical cyan grid; treat as supplemental, not current pool. |
| Ones to Watch | EA live-item FAQ | Keep charcoal/gold live-transfer treatment; do not imply that the card is a TOTW item. |
| Halloween / Ultimate Scream | EA's October 2016 Ultimate Scream announcement | Keep dark plum/charcoal and restrained orange; avoid cartoon imagery. |
| Movember | FIFA 17 Movember category | Keep dark brown/burgundy and copper; no literal moustache illustration required. |
| St. Patrick's / Green Team | EA's March 2017 Green Team announcement | Keep green recolor identity; avoid shamrock logo copying or boosted-stat cues. |
| FUT Birthday | FIFA 17 FUT Birthday category | Keep anniversary blue/purple with restrained celebratory accents. |
| TOGS | FIFA 17 Team of the Group Stage category | Keep deep blue/silver competition motif; supplemental only. |
| Legend | FIFA 17 Legend category | Keep ivory/champagne antique-metal identity. |
| Storymode / Journey | FIFA 17 The Journey reward category | Keep navy/teal path motif; supplemental only. |
| FUT Champions Reward | FIFA 17 FUT Champions Reward category | Keep formal red/black reward shield; supplemental only. |
| SBC Reward | FIFA 17 SBC Reward category | Keep blue-purple geometric reward identity. |
| International MOTM | FIFA 17 iMOTM category | Keep brighter amber/orange variant distinct from domestic MOTM. |
| TOTT | FIFA 17 Team of the Tournament category | Keep blue/indigo tournament framing; do not confuse with TOGS. |
| FUTTIES Winner | FIFA 17 FUTTIES Winner category | Keep stronger winner/crown treatment distinct from nominee. |
| POTM | No matching 75+ source label in this pool; category needs separate item-level proof | Keep unassigned; do not map Award Winner here. |
| Award Winner / POTY | FIFA 17 WeFUT Award Winner archive | Keep purple laurel award treatment; mapped to exact Award Winner label. |
| Confederation MOTM concept | Historical archive classifies Confederations Cup event items as MOTM | Unassign this bespoke template; production map uses `motm`. |
| SBC Premium | FIFA 17 Premium SBC Reward category | Keep a distinct premium blue-violet/gold concept; source taxonomy supports distinct category, while artwork remains original interpretation. |

## Preview renderer correction

The populated preview renderer previously used angular dark jersey polygons and a tapered dark stat tray. Those shapes created unwanted triangular points at the bottom of the player placeholder/card. The renderer now uses a rounded lower bust and a flat rounded-rectangle stat tray. This removes the unwanted triangular shapes without changing the approved card frame, rating/name/identity layout, club badges, flags, or six-stat content.

## Historical reference set

- EA, [FIFA 17 Team of the Year announcement](https://www.easports.com/fifa/ultimate-team/news/2017/fut-17-toty).
- EA, [FIFA 17 Team of the Season announcement](https://www.easports.com/fifa/ultimate-team/news/2017/fut-17-tots).
- EA, [FIFA 17 Ones to Watch FAQ](https://www.easports.com/fifa/ultimate-team/news/2016/ones-to-watch-faq).
- EA, [FIFA 17 Ultimate Scream announcement](https://www.easports.com/fifa/ultimate-team/news/2016/ultimate-scream-faq-old).
- EA, [FIFA 17 St. Patrick's Day — The Green Team](https://www.easports.com/fifa/ultimate-team/news/2017/fut-st-patricks-day).
- EA, [FIFA 17 Team of the Week archive](https://www.easports.com/fifa/ultimate-team/news/2017/team-of-the-week).
- FIFAUTeam, [FIFA 17 MOTM card archive](https://fifauteam.com/fifa-17-man-match-motm-cards/).
- WeFUT, [FIFA 17 Award Winner archive](https://wefut.com/player/type/17/28).
- WeFUT, [FIFA 17 player database and card-type taxonomy](https://wefut.com/player-database/17/skill-upgrades).

## Final acceptance outcome — 2026-12-16

All gates below were executed successfully on [GitHub Actions run 49681768942](https://github.com/nikahanghojjati-oss/Pack-Game/actions/runs/49681768942):

1. All 27 blank templates rendered; the 27-card contact sheet was generated.
2. All 22 populated Gold-pool campaign samples rendered; the populated contact sheet was generated.
3. The populated contact sheet and an enlarged sample were visually inspected. The two unwanted black triangular gaps are absent from the player placeholder bottoms.
4. SVG artwork, campaign mapping, full catalogue, draw-pool and discrepancy validators all passed.
5. The identity manifest verifies 162/162 nationality flags and 612/612 club crests/team marks, with zero missing assets.
6. The final acceptance report is published in `docs/STAGE2_ACCEPTANCE_REPORT.md`.

The run artifact contains both contact sheets, all individual rendered PNGs, the 22 populated samples, and the identity asset manifest. Technical acceptance is complete; production draw-pool approval remains false pending Nik's explicit sign-off.

## Acceptance gates (completed)

1. Run the blank and populated preview renderers against the corrected branch.
2. Confirm 27 blank templates and all eligible campaign sample renders are produced.
3. Confirm every sample has its correct flag and club crest; missing identity count must be zero.
4. Run SVG artwork, campaign mapping, catalogue, draw-pool, and discrepancy validators.
5. Review generated contact sheets at full resolution before changing owner-approval or production-approval flags.

**Final status:** the final artifact and all technical checks have been verified. Do not set `productionApproved: true` until Nik explicitly approves the finished Stage 2 package.

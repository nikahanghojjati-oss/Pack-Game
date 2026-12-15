# FIFA 17 campaign label → card template coverage

**Updated:** 2026-12-15  
**Branch:** main  
**Scope:** all distinct source campaign labels represented in the 4,044-item 75+ candidate pool.

This matrix is an explicit routing contract for the draw-card renderer. It prevents campaign labels from being guessed from color names or silently collapsed into a superficially similar template. Counts are exact distinct FUT item versions in the current candidate pool; they are not player counts.

| Exact source campaign label | 75+ item versions | Template key | Mapping type | Notes / remaining review |
|---|---:|---|---|---|
| Team of the Year | 11 | `toty` | Exact family | TOTY is distinct from TOTS; owner visual approval pending. |
| Team of the Week Gold | 758 | `totw` | Exact family / Gold subtype | Gold qualifier is in the source label; item records remain individual versions. |
| Icon / Legend | 66 | `legend` | Alias | Source label combines Icon and Legend; inspect exact item subtypes before any separate visual treatment. |
| Team of the Season Gold | 278 | `tots` | Exact family / Gold subtype | TOTS design remains separate from TOTY; owner visual approval pending. |
| Man of the Match | 43 | `motm` | Exact family | Domestic MOTM; do not merge with International or Confederation MOTM. |
| Squad Builder Reward | 53 | `sbc-reward` | Exact family | Original blue-purple interpretation; historical frame match still needs visual QA. |
| Team of the Tournaments | 43 | `tott` | Exact family | Keep distinct from domestic MOTM and SBC reward. |
| Confederation MOTM | 42 | `confederation-motm` | Exact family | Dedicated original tournament-medallion design; exact clean historical face reference pending. |
| Record Breaker | 3 | `record-breaker` | Exact family | Dedicated Record Breaker treatment. |
| Squad Builder Premium | 4 | `sbc-premium` | Exact family | Dedicated original premium SBC design; exact clean historical face reference pending. |
| Hero | 13 | `hero` | Exact family | Dedicated Hero treatment. |
| Award Winner | 18 | `poty` | Provisional alias | Mapped to purple POTY/Award Winner family; exact card-frame reference and owner visual approval pending. |
| Rare Gold | 1036 | `rare-gold` | Exact base family | Standard rare gold base card. |
| Ones to Watch | 46 | `otw` | Exact family | Dynamic OTW family; no player-specific dynamic data baked into template. |
| Int'l Man of the Match | 42 | `international-motm` | Exact family | Separate from domestic and Confederation MOTM. |
| Movember | 16 | `movember` | Exact family | Dedicated Movember treatment. |
| FUT Birthday | 23 | `fut-birthday` | Exact family | Dedicated FUT Birthday treatment. |
| Ultimate Scream | 20 | `halloween` | Alias | FIFA 17 Ultimate Scream / Halloween campaign. |
| Futties Winner | 10 | `futties-winner` | Exact family | Keep separate from pink Futties nominee family. |
| Futties | 30 | `futties` | Exact family | Nominee/standard Futties family; separate from Winner. |
| Green Team | 13 | `st-patricks` | Alias | St Patrick's / Green Team source label mapping; verify exact item subset. |
| Non Rare Gold | 1476 | `common-gold` | Exact base family | Standard non-rare gold base card. |

## Coverage checks

- Candidate pool item count: **4044**.
- Sum of source-label counts in this matrix: **4044**.
- Exact source labels represented: **22**.
- Labels with zero count in the candidate pool: **0**.
- Every source label maps to an existing manifest template key: **true**.
- The matrix deliberately distinguishes source label aliases from exact source family labels. Alias mappings are not proof that every underlying item has identical historical frame art.

## Important separation rules

1. **TOTY ≠ TOTS.** Separate template keys and separate visual systems.
2. **Futties ≠ Futties Winner.** Nominee and boosted winner items must not share the same card treatment.
3. **MOTM ≠ International MOTM ≠ Confederation MOTM.** Three source labels, three template keys.
4. **SBC Reward ≠ SBC Premium.** Separate template keys.
5. **Icon / Legend** is a combined source label in this extraction. Preserve item-level identity and do not infer two independent campaign families without checking the exact item record.
6. **Award Winner → POTY** is currently a provisional design alias. Keep this visible in QA and do not call it a historically exact replica.
7. **Ultimate Scream → Halloween** and **Green Team → St Patrick's** are source-label aliases. Preserve the exact original source label on the item record even if the renderer uses the alias template.

## Production gate

The renderer must fail closed if a source campaign label has no mapping. It must retain the exact source campaign label and item ID in the rendered item model. Do not alter source labels in the catalogue to make them match template filenames.

This matrix establishes label coverage only. It does not certify visual fidelity. The 27 SVG files still require actual-size visual QA, historical reference comparison, dynamic field placement checks, and Nik's approval. The candidate pool remains provisional until reconciliation, tier-boundary and artwork gates are all closed.

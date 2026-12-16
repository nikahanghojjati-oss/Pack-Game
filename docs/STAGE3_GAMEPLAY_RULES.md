# Stage 3 gameplay rules — local two-player format

Status: implementation candidate on `stage3/first-to-three-set-format`; automated validation pending.

## Match format

- Two players compete: Nik and Daniel (names remain editable at match setup).
- A match is first to **three set wins**.
- Each set contains exactly **10 player cards**.
- Each player card has six progressive reveal stages and offers a maximum of 6 points.
- A set therefore has a maximum of 60 points available.
- The player with the higher point total after the tenth card wins that set.
- If the set scores are tied, neither player receives a set win; another ten-card set is played.
- The match stops immediately when either player reaches three set wins.

## Six reveal stages per card

| Stage | Information | Points |
|---:|---|---:|
| 1 | Overall rating + position + one randomly selected stat | 6 |
| 2 | Nationality + a second randomly selected stat | 5 |
| 3 | Third randomly selected stat | 4 |
| 4 | Fourth randomly selected stat | 3 |
| 5 | Fifth randomly selected stat + club badge | 2 |
| 6 | Final remaining stat | 1 |

The six face stats (PAC, SHO, PAS, DRI, DEF, PHY) are shuffled independently for every player card. All six appear exactly once across the six stages. The stat value is the player's real value; only the order is randomized. For goalkeepers, the six goalkeeper attributes (DIV, HAN, KIC, REF, SPD, POS) occupy those same randomized stat slots.

## Guessing and scoring

- Both players have a separate guess field and can answer after the same clue appears.
- Each player may submit one guess per clue.
- The first correct guess accepted by the game wins the card and receives that clue's points.
- A wrong guess locks only that player's input for the current clue; the opponent can still answer.
- If both players guess incorrectly, the next clue is revealed and both players can try again.
- If neither player guesses correctly by the sixth reveal stage, the card is shown and no points are awarded.
- Exact player item versions remain separate draws; the same footballer may therefore appear on distinct special-card versions if the source catalogue contains them.

## Implementation boundary

This stage implements the local two-player experience and deterministic game-state rules. Firebase/online multiplayer, authoritative server timing, reconnect recovery and cross-device synchronization remain later work. The separate FIFA17 Career Mode Showdown repository is not part of this project and must remain untouched.

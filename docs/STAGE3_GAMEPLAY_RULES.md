# Stage 3 gameplay rules — local two-player format

Status: implementation candidate on `stage3/first-to-three-set-format`; automated validation pending.

## Match format

- Two players compete: Nik and Daniel (names remain editable at match setup).
- A match is first to **three set wins**.
- Each set contains exactly **10 player cards**.
- Each player card has 10 progressive clues and offers a maximum of 10 points.
- A set therefore has a maximum of 100 points available.
- The player with the higher point total after the tenth card wins that set.
- If the set scores are tied, neither player receives a set win; another ten-card set is played.
- The match stops immediately when either player reaches three set wins.

## Ten clue reveals per card

| Reveal | Information | Points |
|---:|---|---:|
| 1 | Overall rating | 10 |
| 2 | Position | 9 |
| 3 | Nationality | 8 |
| 4 | Pace | 7 |
| 5 | Shooting | 6 |
| 6 | Passing | 5 |
| 7 | Dribbling | 4 |
| 8 | Defending | 3 |
| 9 | Physical | 2 |
| 10 | Club badge | 1 |

The six player attributes are the six stat reveals. For goalkeepers, the six goalkeeper attributes (DIV, HAN, KIC, REF, SPD, POS) occupy the same six scoring positions.

## Guessing and scoring

- Both players have a separate guess field and can answer after the same clue appears.
- Each player may submit one guess per clue.
- The first correct guess accepted by the game wins the card and receives that clue's points.
- A wrong guess locks only that player's input for the current clue; the opponent can still answer.
- If both players guess incorrectly, the next clue is revealed and both players can try again.
- If neither player guesses correctly by the club-badge reveal, the card is shown and no points are awarded.
- Exact player item versions remain separate draws; the same footballer may therefore appear on distinct special-card versions if the source catalogue contains them.

## Implementation boundary

This stage implements the local two-player experience and deterministic game-state rules. Firebase/online multiplayer, authoritative server timing, reconnect recovery and cross-device synchronization remain later work. The separate FIFA17 Career Mode Showdown repository is not part of this project and must remain untouched.

import test from "node:test";
import assert from "node:assert/strict";
import {
  CLUE_STAGES, createMatch, startRound, revealNextClue, getVisibleClue, submitGuess,
  finishMatchIfReady, advanceToNextSet
} from "../src/game-engine.mjs";

function makePool(count = 40) {
  return Array.from({ length: count }, (_, index) => ({
    drawId: `item-${index}`,
    playerName: `Player ${index}`,
    fullName: `Player ${index}`,
    overall: 80 + (index % 15),
    position: "ST",
    nation: "Sweden",
    club: `Club ${index}`,
    league: "Premier League",
    age: 25,
    faceStats: { PAC: 90, SHO: 80, PAS: 75, DRI: 85, DEF: 40, PHY: 88 }
  }));
}

test("defines the ten agreed reveal categories and 10-to-1 scoring", () => {
  assert.deepEqual(CLUE_STAGES.map(x => x.points), [10,9,8,7,6,5,4,3,2,1]);
  assert.deepEqual(CLUE_STAGES.map(x => x.label), [
    "Overall rating", "Position", "Nationality", "Pace", "Shooting",
    "Passing", "Dribbling", "Defending", "Physical", "Club badge"
  ]);
  assert.equal(CLUE_STAGES.length, 10);
});

test("requires exactly two named players, ten cards per set and first to three sets", () => {
  const pool = makePool();
  const match = createMatch({ items: pool });
  assert.equal(match.cardsPerSet, 10);
  assert.equal(match.setsToWin, 3);
  assert.throws(() => createMatch({ players: ["Nik"], items: pool }), /exactly two/);
  assert.throws(() => createMatch({ cardsPerSet: 9, items: pool }), /exactly 10/);
  assert.throws(() => createMatch({ setsToWin: 2, items: pool }), /first to three/);
});

test("both players can guess on the same clue; the first correct guess takes the points", () => {
  const pool = makePool();
  const match = createMatch({ items: pool, random: () => 0 });
  const round = startRound(match, pool);
  assert.equal(revealNextClue(round).points, 10);
  assert.equal(submitGuess(match, round, "wrong", 0).waitingForOtherPlayer, true);
  const result = submitGuess(match, round, "Player 0", 1);
  assert.equal(result.correct, true);
  assert.equal(result.points, 10);
  assert.equal(match.players[1].score, 10);
  assert.equal(match.players[0].score, 0);
  assert.equal(round.winnerIndex, 1);
});

test("two misses reveal the next clue and reset both players' attempts", () => {
  const pool = makePool();
  const match = createMatch({ items: pool, random: () => 0 });
  const round = startRound(match, pool);
  revealNextClue(round);
  submitGuess(match, round, "wrong", 0);
  const result = submitGuess(match, round, "wrong", 1);
  assert.equal(result.nextClue.stage, 2);
  assert.equal(result.nextClue.points, 9);
  assert.equal(round.attemptsAtClue.length, 0);
  const nextGuess = submitGuess(match, round, "still wrong", 0);
  assert.equal(nextGuess.waitingForOtherPlayer, true);
});

test("only one guess per player is allowed at each clue", () => {
  const pool = makePool();
  const match = createMatch({ items: pool, random: () => 0 });
  const round = startRound(match, pool);
  revealNextClue(round);
  submitGuess(match, round, "wrong", 0);
  assert.throws(() => submitGuess(match, round, "again", 0), /already guessed/);
});

test("the sixth stat is followed by the club badge for one point", () => {
  const pool = makePool();
  const match = createMatch({ items: pool, random: () => 0 });
  const round = startRound(match, pool);
  revealNextClue(round);
  for (let stage = 0; stage < 9; stage++) {
    submitGuess(match, round, "wrong", 0);
    submitGuess(match, round, "wrong", 1);
  }
  const finalClue = getVisibleClue(round);
  assert.equal(finalClue.label, "Club badge");
  assert.equal(finalClue.points, 1);
  assert.equal(finalClue.values.club, "Club 0");
  submitGuess(match, round, "wrong", 0);
  const missed = submitGuess(match, round, "wrong", 1);
  assert.equal(missed.roundComplete, true);
  assert.equal(match.players[0].score + match.players[1].score, 0);
});


test("maps the six goalkeeper stats into the six stat reveal positions", () => {
  const keeper = {
    drawId: "keeper-item",
    playerName: "Keeper One",
    overall: 84,
    position: "GK",
    nation: "England",
    club: "Keeper FC",
    faceStats: null,
    goalkeeperStats: { DIV: 91, HAN: 82, KIC: 76, REF: 90, SPD: 55, POS: 87 }
  };
  const pool = [keeper, ...makePool(9)];
  const match = createMatch({ items: pool, random: () => 0 });
  const round = startRound(match, pool);
  const clues = Array.from({ length: 10 }, () => revealNextClue(round));
  assert.equal(clues[3].values.PAC, 91);
  assert.equal(clues[4].values.SHO, 82);
  assert.equal(clues[5].values.PAS, 76);
  assert.equal(clues[6].values.DRI, 90);
  assert.equal(clues[7].values.DEF, 55);
  assert.equal(clues[8].values.PHY, 87);
});

test("a set contains ten cards and is awarded by its total clue points", () => {
  const pool = makePool(40);
  const match = createMatch({ items: pool, random: () => 0 });
  for (let card = 0; card < 10; card++) {
    const round = startRound(match, pool);
    revealNextClue(round);
    submitGuess(match, round, "wrong", 0);
    submitGuess(match, round, round.item.playerName, 1);
  }
  const summary = finishMatchIfReady(match);
  assert.equal(summary.setComplete, true);
  assert.equal(summary.setResult.winnerIndex, 1);
  assert.deepEqual(summary.setScores, [0, 100]);
  assert.equal(match.players[1].setsWon, 1);
  assert.equal(match.status, "set-complete");
  advanceToNextSet(match);
  assert.equal(match.setNumber, 2);
  assert.equal(match.currentSetRounds.length, 0);
});

test("the match ends immediately when a player wins three sets", () => {
  const pool = makePool(40);
  const match = createMatch({ items: pool, random: () => 0 });
  for (let set = 0; set < 3; set++) {
    for (let card = 0; card < 10; card++) {
      const round = startRound(match, pool);
      revealNextClue(round);
      submitGuess(match, round, "wrong", 0);
      submitGuess(match, round, round.item.playerName, 1);
    }
    const summary = finishMatchIfReady(match);
    if (set < 2) advanceToNextSet(match);
    else {
      assert.equal(summary.complete, true);
      assert.equal(summary.winner, "Daniel");
      assert.equal(match.players[1].setsWon, 3);
      assert.equal(match.status, "complete");
    }
  }
});

test("a tied set is recorded without awarding either player a set win", () => {
  const pool = makePool(10);
  const match = createMatch({ items: pool, random: () => 0 });
  for (let card = 0; card < 10; card++) {
    const round = startRound(match, pool);
    revealNextClue(round);
    for (let clue = 0; clue < 10; clue++) {
      submitGuess(match, round, "wrong", 0);
      submitGuess(match, round, "wrong", 1);
    }
  }
  const summary = finishMatchIfReady(match);
  assert.equal(summary.setComplete, true);
  assert.equal(summary.setResult.tied, true);
  assert.deepEqual(match.players.map(player => player.setsWon), [0, 0]);
  assert.equal(match.status, "set-complete");
});

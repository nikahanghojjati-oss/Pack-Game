import test from "node:test";
import assert from "node:assert/strict";
import {
  CLUE_STAGES, STAT_KEYS, GUESS_CHIPS, STAGE_TIME_MS, createMatch, startRound, revealNextClue, advanceStage,
  getVisibleClue, submitGuess, finishMatchIfReady, advanceToNextSet, filterPlayableItems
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
    faceStats: { PAC: 90, SHO: 80, PAS: 75, DRI: 85, DEF: 40, PHY: 88 }
  }));
}

function missStage(match, round) {
  return advanceStage(round);
}

test("defines six stages with 6-to-1 scoring and the agreed clue grouping", () => {
  assert.deepEqual(CLUE_STAGES.map(x => x.points), [6, 5, 4, 3, 2, 1]);
  assert.equal(CLUE_STAGES.length, 6);
  assert.deepEqual(CLUE_STAGES.map(x => x.label), [
    "Overall + position + random stat",
    "Nationality + random stat",
    "Third random stat",
    "Fourth random stat",
    "Fifth random stat + club badge",
    "Final random stat"
  ]);
});

test("each card shuffles all six stats into the six agreed reveal slots", () => {
  const pool = makePool();
  const match = createMatch({ items: pool, random: () => 0 });
  const round = startRound(match, pool);
  assert.equal(round.clueStages.length, 6);
  assert.deepEqual(round.clueStages.map(stage => stage.points), [6, 5, 4, 3, 2, 1]);
  const statAt = round.clueStages.map(stage => stage.fields.find(key => STAT_KEYS.includes(key)));
  assert.equal(new Set(statAt).size, 6);
  assert.deepEqual([...statAt].sort(), [...STAT_KEYS].sort());
  assert.deepEqual(round.clueStages[0].fields.filter(key => ["overall", "position"].includes(key)), ["overall", "position"]);
  assert.ok(round.clueStages[1].fields.includes("nation"));
  assert.ok(round.clueStages[4].fields.includes("club"));
  assert.equal(round.clueStages[4].fields.filter(key => STAT_KEYS.includes(key)).length, 1);
  assert.equal(round.clueStages[5].fields.length, 1);
});

test("requires exactly two named players, ten cards per set and first to three sets", () => {
  const pool = makePool();
  const match = createMatch({ items: pool });
  assert.equal(match.cardsPerSet, 10);
  assert.equal(match.setsToWin, 3);
  assert.throws(() => createMatch({ players: ["Nik"], items: pool }), /exactly two/);
  assert.throws(() => createMatch({ cardsPerSet: 9, items: pool }), /exactly 10/);
  assert.throws(() => createMatch({ setsToWin: 2, items: pool }), /first to three/);
  assert.throws(() => createMatch({ tier: "Silver", items: pool }), /Only Gold and Special/);
  assert.throws(() => createMatch({ tier: "Bronze", items: pool }), /Only Gold and Special/);
});

test("both players can guess on the same stage; the first correct guess takes its points", () => {
  const pool = makePool();
  const match = createMatch({ items: pool, random: () => 0 });
  const round = startRound(match, pool);
  assert.equal(revealNextClue(round).points, 6);
  assert.equal(submitGuess(match, round, "wrong", 0).chipsRemaining, 2);
  const result = submitGuess(match, round, "Player 0", 1);
  assert.equal(result.correct, true);
  assert.equal(result.points, 6);
  assert.equal(match.players[1].score, 6);
  assert.equal(match.players[0].score, 0);
  assert.equal(round.winnerIndex, 1);
});

test("the stage timer advances clues without resetting either player's three card-wide guess chips", () => {
  const pool = makePool();
  const match = createMatch({ items: pool, random: () => 0 });
  const round = startRound(match, pool);
  revealNextClue(round);
  const result = advanceStage(round);
  assert.equal(STAGE_TIME_MS, 15000);
  assert.equal(GUESS_CHIPS, 3);
  assert.equal(result.clue.stage, 2);
  assert.equal(result.clue.points, 5);
  assert.deepEqual(round.chipsUsed, [0, 0]);
});

test("a player can distribute three card-wide guess chips across different timed clues", () => {
  const pool = makePool();
  const match = createMatch({ items: pool, random: () => 0 });
  const round = startRound(match, pool);
  revealNextClue(round);

  const firstMiss = submitGuess(match, round, "wrong on clue one", 0);
  assert.equal(firstMiss.chipsRemaining, 2);
  assert.equal(advanceStage(round).clue.stage, 2);

  const secondMiss = submitGuess(match, round, "wrong on clue two", 0);
  assert.equal(secondMiss.chipsRemaining, 1);
  assert.equal(advanceStage(round).clue.stage, 3);

  const correct = submitGuess(match, round, "Player 0", 0);
  assert.equal(correct.correct, true);
  assert.equal(correct.points, 4);
  assert.equal(match.players[0].score, 4);
  assert.deepEqual(round.chipsUsed, [3, 0]);
  assert.equal(round.status, "complete");
});

test("a player may spend all three guess chips on the same clue while the other player can still guess", () => {
  const pool = makePool();
  const match = createMatch({ items: pool, random: () => 0 });
  const round = startRound(match, pool);
  revealNextClue(round);
  assert.equal(GUESS_CHIPS, 3);
  for (let attempt = 1; attempt <= 3; attempt++) {
    const miss = submitGuess(match, round, `wrong ${attempt}`, 0);
    assert.equal(miss.correct, false);
    assert.equal(miss.chipsRemaining, 3 - attempt);
    if (attempt < 3) assert.equal(miss.roundComplete, false);
  }
  assert.deepEqual(round.chipsUsed, [3, 0]);
  assert.equal(round.clueIndex, 0);
  assert.throws(() => submitGuess(match, round, "fourth guess", 0), /all three guess chips/);
  const otherMiss = submitGuess(match, round, "wrong one", 1);
  assert.equal(otherMiss.chipsRemaining, 2);
  assert.equal(otherMiss.roundComplete, false);
  const correct = submitGuess(match, round, "Player 0", 1);
  assert.equal(correct.correct, true);
  assert.equal(correct.points, 6);
  assert.equal(match.players[1].score, 6);
  assert.deepEqual(round.chipsUsed, [3, 2]);
});

test("the next clue opens only after both players spend all three chips; final clue then reveals answer", () => {
  const pool = makePool();
  const match = createMatch({ items: pool, random: () => 0 });
  const round = startRound(match, pool);
  revealNextClue(round);
  for (let attempt = 0; attempt < 3; attempt++) {
    submitGuess(match, round, `wrong p0 ${attempt}`, 0);
    const result = submitGuess(match, round, `wrong p1 ${attempt}`, 1);
    if (attempt < 2) assert.equal(result.roundComplete, false);
    else assert.equal(result.nextClue.stage, 2);
  }
  assert.deepEqual(round.chipsUsed, [3, 3]);
  assert.equal(round.clueIndex, 1);
  assert.throws(() => submitGuess(match, round, "no chips", 0), /all three guess chips/);
  for (let stage = 2; stage < 6; stage++) advanceStage(round);
  const final = advanceStage(round);
  assert.equal(final.complete, true);
  assert.equal(round.status, "complete");
  assert.equal(round.item.playerName, "Player 0");
});

test("the club badge appears with the fifth stat at stage five; the sixth stat is last", () => {
  const pool = makePool();
  const match = createMatch({ items: pool, random: () => 0 });
  const round = startRound(match, pool);
  revealNextClue(round);
  for (let stage = 0; stage < 4; stage++) missStage(match, round);
  const fifth = getVisibleClue(round);
  assert.equal(fifth.stage, 5);
  assert.equal(fifth.points, 2);
  assert.equal(fifth.values.club, "Club 0");
  assert.equal(Object.keys(fifth.values).filter(key => STAT_KEYS.includes(key)).length, 1);
  missStage(match, round);
  const sixth = getVisibleClue(round);
  assert.equal(sixth.stage, 6);
  assert.equal(sixth.points, 1);
  assert.equal(Object.keys(sixth.values).filter(key => STAT_KEYS.includes(key)).length, 1);
  assert.equal("club" in sixth.values, false);
  const missed = missStage(match, round);
  assert.equal(missed.complete, true);
  assert.equal(match.players[0].score + match.players[1].score, 0);
});

test("maps six goalkeeper attributes into the randomized stat reveal slots", () => {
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
  const stages = Array.from({ length: 6 }, () => revealNextClue(round));
  const statKeys = stages.map(stage => Object.keys(stage.values).find(key => STAT_KEYS.includes(key)));
  assert.equal(new Set(statKeys).size, 6);
  for (const stage of stages) {
    const key = Object.keys(stage.values).find(candidate => STAT_KEYS.includes(candidate));
    assert.ok(Number.isInteger(stage.values[key]));
  }
  assert.equal(round.clueStages[0].fields.includes("overall"), true);
  assert.equal(round.clueStages[0].fields.includes("position"), true);
});

test("a set contains ten cards and is awarded by its total six-stage clue points", () => {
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
  assert.deepEqual(summary.setScores, [0, 60]);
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
    for (let stage = 0; stage < 6; stage++) missStage(match, round);
  }
  const summary = finishMatchIfReady(match);
  assert.equal(summary.setComplete, true);
  assert.equal(summary.setResult.tied, true);
  assert.deepEqual(match.players.map(player => player.setsWon), [0, 0]);
  assert.equal(match.status, "set-complete");
});


test("filters every item rated 74 or below from the playable pool", () => {
  const mixed = [...makePool(9), { drawId: "low-74", playerName: "Below Threshold", overall: 74, position: "ST", faceStats: { PAC: 1, SHO: 1, PAS: 1, DRI: 1, DEF: 1, PHY: 1 } }];
  const playable = filterPlayableItems(mixed);
  assert.equal(playable.length, 9);
  assert.ok(playable.every(item => item.overall >= 75));
  assert.throws(() => createMatch({ tier: "Gold", items: mixed }), /At least 10 eligible Gold items/);
});

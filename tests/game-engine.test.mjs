import test from "node:test";
import assert from "node:assert/strict";
import {
  CLUE_STAGES, createMatch, startRound, revealNextClue,
  submitGuess, finishMatchIfReady, publicRoundState
} from "../src/game-engine.mjs";

const player = {
  drawId: "fifa17-futid-123",
  playerName: "Zlatan Ibrahimović",
  fullName: "Zlatan Ibrahimović",
  overall: 92,
  position: "ST",
  nation: "Sweden",
  league: "Premier League",
  club: "Manchester United",
  age: 35,
  faceStats: { PAC: 75, SHO: 90, PAS: 80, DRI: 85, DEF: 40, PHY: 90 }
};

test("defines the agreed ten clues and 10-to-1 scoring", () => {
  assert.equal(CLUE_STAGES.length, 10);
  assert.deepEqual(CLUE_STAGES.map(x => x.points), [10,9,8,7,6,5,4,3,2,1]);
  assert.equal(CLUE_STAGES[0].label, "Position + first stat");
  assert.equal(CLUE_STAGES[9].label, "Club");
});

test("creates a two-player match and selects unique eligible item versions", () => {
  const match = createMatch({ items: [player], rounds: 2, random: () => 0 });
  const round = startRound(match, [player]);
  assert.equal(round.item.drawId, player.drawId);
  assert.deepEqual(match.players.map(x => x.name), ["Nik", "Daniel"]);
  assert.throws(() => startRound(match, [player]), /No unused eligible items/);
});

test("reveals clues in order and awards the correct points for a correct answer", () => {
  const match = createMatch({ items: [player], rounds: 1, random: () => 0 });
  const round = startRound(match, [player]);
  assert.equal(revealNextClue(round).stage, 1);
  assert.deepEqual(revealNextClue(round).values, { nation: "Sweden" });
  const result = submitGuess(match, round, "Zlatan Ibrahimovic", 0);
  assert.equal(result.correct, true);
  assert.equal(result.points, 9);
  assert.equal(match.players[0].score, 9);
  assert.equal(round.status, "complete");
  assert.equal(publicRoundState(round).answer, "Zlatan Ibrahimović");
});

test("two incorrect attempts advance to the next clue and alternate who opens the next round", () => {
  const match = createMatch({ items: [player, { ...player, drawId: "other", playerName: "Other" }], rounds: 2, random: () => 0 });
  const round = startRound(match, [player, { ...player, drawId: "other", playerName: "Other" }]);
  revealNextClue(round);
  assert.equal(submitGuess(match, round, "wrong", 0).nextPlayerIndex, 1);
  const result = submitGuess(match, round, "still wrong", 1);
  assert.equal(result.nextClue.stage, 2);
  assert.equal(round.activePlayerIndex, 0);
  const next = startRound(match, [player, { ...player, drawId: "other", playerName: "Other" }]);
  assert.equal(next.activePlayerIndex, 1);
});

test("rejects a second guess from the same player at the same clue", () => {
  const match = createMatch({ items: [player], rounds: 1 });
  const round = startRound(match, [player]);
  revealNextClue(round);
  submitGuess(match, round, "wrong", 0);
  assert.throws(() => submitGuess(match, round, "again", 0), /already guessed/);
});

test("a final missed clue reveals the answer without awarding points", () => {
  const match = createMatch({ items: [player], rounds: 1 });
  const round = startRound(match, [player]);
  for (let i = 0; i < 10; i++) revealNextClue(round);
  submitGuess(match, round, "wrong", 0);
  const result = submitGuess(match, round, "wrong", 1);
  assert.equal(result.roundComplete, true);
  assert.equal(result.answer, "Zlatan Ibrahimović");
  assert.equal(match.players[0].score + match.players[1].score, 0);
});

test("finish summary calculates winner and tie", () => {
  const match = createMatch({ items: [player], rounds: 1 });
  match.players[0].score = 5;
  assert.equal(finishMatchIfReady(match).winner, "Nik");
  match.players[1].score = 5;
  assert.equal(finishMatchIfReady(match).winner, "Tie");
});

test("keeps the owner-approved tier boundaries exact", () => {
  const bronze = { drawId: "b", overall: 64, playerName: "Bronze" };
  const silver = { drawId: "s", overall: 65, playerName: "Silver" };
  const gold = { drawId: "g", overall: 75, playerName: "Gold" };
  const pool = [bronze, silver, gold];
  assert.equal(createMatch({ tier: "Bronze", items: pool, rounds: 1 }).tier, "Bronze");
  assert.equal(createMatch({ tier: "Silver", items: pool, rounds: 1 }).tier, "Silver");
  assert.equal(createMatch({ tier: "Gold", items: pool, rounds: 1 }).tier, "Gold");
  assert.throws(() => createMatch({ tier: "Bronze", items: [silver, gold] }), /No eligible Bronze/);
});

test("maps the six goalkeeper clue positions to goalkeeper face stats", () => {
  const keeper = {
    drawId: "gk",
    playerName: "Keeper",
    overall: 80,
    position: "GK",
    nation: "England",
    league: "Premier League",
    club: "Club",
    age: 30,
    faceStats: null,
    goalkeeperStats: { DIV: 80, HAN: 79, KIC: 75, REF: 82, SPD: 55, POS: 81 }
  };
  const match = createMatch({ items: [keeper], rounds: 1 });
  const round = startRound(match, [keeper]);
  assert.equal(revealNextClue(round).values.PAC, 80);
  assert.equal(revealNextClue(round).values.nation, "England");
  assert.equal(revealNextClue(round).values.SHO, 79);
  assert.equal(revealNextClue(round).values.PAS, 75);
  assert.equal(revealNextClue(round).values.league, "Premier League");
  assert.equal(revealNextClue(round).values.DRI, 82);
  assert.equal(revealNextClue(round).values.DEF, 55);
  assert.equal(revealNextClue(round).values.PHY, 81);
});

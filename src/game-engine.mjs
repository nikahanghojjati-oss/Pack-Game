export const STAT_KEYS = Object.freeze(["PAC", "SHO", "PAS", "DRI", "DEF", "PHY"]);
export const GUESS_CHIPS = 2;
export const STAGE_TIME_MS = 15000;
export const CLUE_STAGES = Object.freeze([
  { label: "Overall + position + random stat", points: 6, fields: ["overall", "position"] },
  { label: "Nationality + random stat", points: 5, fields: ["nation"] },
  { label: "Third random stat", points: 4, fields: [] },
  { label: "Fourth random stat", points: 3, fields: [] },
  { label: "Fifth random stat + club badge", points: 2, fields: ["club"] },
  { label: "Final random stat", points: 1, fields: [] }
]);

function makeRoundClueStages(random) {
  const stats = [...STAT_KEYS];
  for (let i = stats.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.floor(random() * (i + 1)));
    [stats[i], stats[j]] = [stats[j], stats[i]];
  }
  return CLUE_STAGES.map((stage, index) => {
    const fields = [...stage.fields];
    if (index === 0 || index === 1 || index === 2 || index === 3 || index === 4 || index === 5) {
      const statIndex = index;
      if (index === 0) fields.push(stats[0]);
      else if (index === 1) fields.push(stats[1]);
      else if (index === 2) fields.push(stats[2]);
      else if (index === 3) fields.push(stats[3]);
      else if (index === 4) fields.unshift(stats[4]);
      else fields.push(stats[5]);
    }
    return { ...stage, fields };
  });
}

export const CARDS_PER_SET = 10;
export const SETS_TO_WIN = 3;

const SPECIAL_LETTERS = Object.freeze({
  "ø":"o","Ø":"o","æ":"ae","Æ":"ae","œ":"oe","Œ":"oe","ß":"ss","ẞ":"ss",
  "đ":"d","Đ":"d","ð":"d","Ð":"d","þ":"th","Þ":"th","ł":"l","Ł":"l",
  "ı":"i","ħ":"h","Ħ":"h","ŀ":"l","Ŀ":"l"
});
const SPECIAL_RE = new RegExp(`[${Object.keys(SPECIAL_LETTERS).join("")}]`, "g");
const clean = value => String(value ?? "")
  .replace(SPECIAL_RE, character => SPECIAL_LETTERS[character])
  .normalize("NFKD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLocaleLowerCase()
  .replace(/[^a-z0-9]+/g, " ")
  .trim();

function statValue(item, key) {
  const keeper = item.goalkeeperStats && !item.faceStats;
  const keeperAlias = { PAC: "DIV", SHO: "HAN", PAS: "KIC", DRI: "REF", DEF: "SPD", PHY: "POS" };
  if (keeper && keeperAlias[key]) key = keeperAlias[key];
  const source = item.goalkeeperStats || item.faceStats || {};
  const aliases = {
    PAC: ["PAC", "pace"], SHO: ["SHO", "shooting"],
    PAS: ["PAS", "passing"], DRI: ["DRI", "dribbling"],
    DEF: ["DEF", "defending"], PHY: ["PHY", "physical"],
    DIV: ["DIV", "diving"], HAN: ["HAN", "handling"],
    KIC: ["KIC", "kicking"], REF: ["REF", "reflexes"],
    SPD: ["SPD", "speed"], POS: ["POS", "positioning"]
  };
  for (const candidate of aliases[key] || [key]) {
    if (source[candidate] !== undefined) return source[candidate];
    const lower = candidate.toLowerCase();
    if (source[lower] !== undefined) return source[lower];
  }
  return null;
}

export function clueValue(item, key) {
  if (key in item && item[key] !== undefined) return item[key];
  if (key === "nation") return item.nationName ?? item.nation ?? null;
  if (key === "club") return item.clubName ?? item.club ?? null;
  if (key === "PAC" || key === "SHO" || key === "PAS" || key === "DRI" || key === "DEF" || key === "PHY" ||
      key === "DIV" || key === "HAN" || key === "KIC" || key === "REF" || key === "SPD" || key === "POS") {
    return statValue(item, key);
  }
  return null;
}

export function getAnswerAliases(item) {
  return [...new Set([item.playerName, item.fullName, item.playerDisplayName, item.rosterDisplayName]
    .filter(value => typeof value === "string" && value.trim())
    .map(clean))];
}

export function tierMinimum(tier) {
  const minimums = { Gold: 75 };
  if (!(tier in minimums)) throw new Error("Pack Game only supports Gold and Special items rated 75+.");
  return minimums[tier];
}

export function tierMaximum(tier) {
  const maximums = { Gold: 99 };
  if (!(tier in maximums)) throw new Error("Pack Game only supports Gold and Special items rated 75+.");
  return maximums[tier];
}

export function filterPlayableItems(items) {
  if (!Array.isArray(items)) throw new Error("The FIFA 17 item archive must be an array.");
  return items.filter(item => item && Number.isInteger(item.overall) && item.overall >= 75 && item.overall <= 99);
}

function isInTier(item, tier) {
  return tier === "Gold" && Number.isInteger(item.overall) && item.overall >= 75 && item.overall <= 99;
}

export function createMatch({
  players = ["Nik", "Daniel"], tier = "Gold", items,
  cardsPerSet = CARDS_PER_SET, setsToWin = SETS_TO_WIN, random = Math.random
} = {}) {
  if (!Array.isArray(players) || players.length !== 2 || players.some(p => !String(p).trim())) {
    throw new Error("A local match requires exactly two named players.");
  }
  if (tier !== "Gold") throw new Error("Only Gold and Special player items rated 75+ are playable.");
  if (!Array.isArray(items) || items.length === 0) throw new Error("A non-empty 75+ item pool is required.");
  if (!Number.isInteger(cardsPerSet) || cardsPerSet !== CARDS_PER_SET) {
    throw new Error("Each set must contain exactly 10 player cards.");
  }
  if (!Number.isInteger(setsToWin) || setsToWin !== SETS_TO_WIN) {
    throw new Error("A match is first to three set wins.");
  }
  const eligible = items.filter(item => item && isInTier(item, tier));
  if (eligible.length < cardsPerSet) throw new Error(`At least 10 eligible ${tier} items are required.`);
  return {
    players: players.map((name, id) => ({ id, name: String(name).trim(), score: 0, setsWon: 0 })),
    tier,
    cardsPerSet,
    setsToWin,
    setNumber: 1,
    roundNumber: 0,
    usedDrawIds: [],
    rounds: [],
    currentSetRounds: [],
    setScores: [0, 0],
    setHistory: [],
    status: "ready",
    random
  };
}

export function startRound(match, items) {
  if (match.status === "complete") throw new Error("The match is complete.");
  if (match.status === "set-complete") throw new Error("Advance to the next set before starting another card.");
  if (match.currentSetRounds.length >= match.cardsPerSet) {
    throw new Error("All 10 cards in this set have been played.");
  }
  const pool = items.filter(item =>
    isInTier(item, match.tier) &&
    !match.usedDrawIds.includes(String(item.drawId ?? item.sourceItemId))
  );
  if (!pool.length) throw new Error("No unused eligible items remain in this match.");
  const index = Math.min(pool.length - 1, Math.floor(match.random() * pool.length));
  const item = pool[index];
  const drawId = String(item.drawId ?? item.sourceItemId);
  if (!drawId || drawId === "undefined") throw new Error("Every draw item needs a stable drawId or sourceItemId.");
  match.usedDrawIds.push(drawId);
  match.roundNumber = match.currentSetRounds.length + 1;
  const round = {
    number: match.roundNumber,
    setNumber: match.setNumber,
    drawId,
    item,
    clueStages: makeRoundClueStages(match.random),
    clueIndex: -1,
    attemptsAtClue: [],
    chipsUsed: [0, 0],
    stageStartedAt: null,
    guesses: [],
    status: "active",
    winnerIndex: null,
    pointsAwarded: 0
  };
  match.rounds.push(round);
  match.currentSetRounds.push(round);
  match.status = "playing";
  return round;
}

export function revealNextClue(round) {
  if (round.status !== "active") throw new Error("This round is not active.");
  if (round.clueIndex >= CLUE_STAGES.length - 1) return null;
  round.clueIndex += 1;
  round.stageStartedAt = Date.now();
  return getVisibleClue(round);
}

export function getVisibleClue(round) {
  if (round.clueIndex < 0) return null;
  const stage = round.clueStages[round.clueIndex];
  return {
    stage: round.clueIndex + 1,
    label: stage.label,
    points: stage.points,
    values: Object.fromEntries(stage.fields.map(key => [key, clueValue(round.item, key)]))
  };
}

export function advanceStage(round) {
  if (round.status !== "active") return { complete: true, clue: null };
  if (round.clueIndex < 0) throw new Error("Reveal the first clue before advancing.");
  if (round.clueIndex >= CLUE_STAGES.length - 1) {
    round.status = "complete";
    return { complete: true, clue: null };
  }
  round.clueIndex += 1;
  round.stageStartedAt = Date.now();
  round.attemptsAtClue = [];
  return { complete: false, clue: getVisibleClue(round) };
}

export function submitGuess(match, round, guess, playerIndex) {
  if (round.status !== "active") throw new Error("This round is not active.");
  if (round.clueIndex < 0) throw new Error("Reveal the first clue before guessing.");
  if (![0, 1].includes(playerIndex)) throw new Error("Invalid player.");
  if (round.chipsUsed[playerIndex] >= GUESS_CHIPS) throw new Error("This player has used both guess chips.");
  if (round.attemptsAtClue.includes(playerIndex)) {
    throw new Error("This player has already guessed on this clue.");
  }
  const cleanGuess = clean(guess);
  if (!cleanGuess) throw new Error("Enter a player name before spending a guess chip.");
  const accepted = getAnswerAliases(round.item);
  const correct = accepted.includes(cleanGuess);
  round.chipsUsed[playerIndex] += 1;
  round.attemptsAtClue.push(playerIndex);
  round.guesses.push({ playerIndex, clueIndex: round.clueIndex, guess: String(guess ?? ""), correct });
  if (correct) {
    const points = round.clueStages[round.clueIndex].points;
    match.players[playerIndex].score += points;
    match.setScores[playerIndex] += points;
    round.winnerIndex = playerIndex;
    round.pointsAwarded = points;
    round.status = "complete";
    return { correct: true, points, winnerIndex: playerIndex, roundComplete: true, chipsRemaining: GUESS_CHIPS - round.chipsUsed[playerIndex] };
  }
  const chipsRemaining = GUESS_CHIPS - round.chipsUsed[playerIndex];
  if (round.attemptsAtClue.length === 2) {
    const next = advanceStage(round);
    if (next.complete) {
      return { correct: false, points: 0, roundComplete: true, answer: round.item.playerName, chipsRemaining, nextClue: null };
    }
    return { correct: false, points: 0, roundComplete: false, nextClue: next.clue, chipsRemaining };
  }
  return { correct: false, points: 0, roundComplete: false, waitingForOtherPlayer: true, chipsRemaining };
}

export function finishMatchIfReady(match) {
  const setComplete = match.currentSetRounds.length === match.cardsPerSet &&
    match.currentSetRounds.every(round => round.status === "complete");
  if (setComplete && match.status !== "set-complete" && match.status !== "complete") {
    const [scoreOne, scoreTwo] = match.setScores;
    const setWinnerIndex = scoreOne === scoreTwo ? null : scoreOne > scoreTwo ? 0 : 1;
    const setRecord = {
      setNumber: match.setNumber,
      scores: [...match.setScores],
      winnerIndex: setWinnerIndex,
      tied: setWinnerIndex === null
    };
    match.setHistory.push(setRecord);
    if (setWinnerIndex !== null) match.players[setWinnerIndex].setsWon += 1;
    match.status = match.players.some(player => player.setsWon >= match.setsToWin)
      ? "complete" : "set-complete";
    match.lastSetResult = setRecord;
  }
  const complete = match.status === "complete";
  const winner = complete
    ? match.players.find(player => player.setsWon >= match.setsToWin)?.name ?? null
    : null;
  return {
    complete,
    setComplete,
    setNumber: match.setNumber,
    setScores: [...match.setScores],
    setResult: match.lastSetResult ?? null,
    scores: match.players.map(({ name, score, setsWon }) => ({ name, score, setsWon })),
    winner
  };
}

export function advanceToNextSet(match) {
  if (match.status !== "set-complete") throw new Error("The current set is not ready to advance.");
  match.setNumber += 1;
  match.roundNumber = 0;
  match.currentSetRounds = [];
  match.setScores = [0, 0];
  match.lastSetResult = null;
  match.status = "ready";
  return match.setNumber;
}

export function publicRoundState(round) {
  return {
    number: round.number,
    setNumber: round.setNumber,
    clue: getVisibleClue(round),
    status: round.status,
    guesses: round.guesses.map(({ playerIndex, clueIndex, guess, correct }) => ({ playerIndex, clueIndex, guess, correct })),
    winnerIndex: round.winnerIndex,
    pointsAwarded: round.pointsAwarded,
    chipsRemaining: round.chipsUsed.map(used => GUESS_CHIPS - used),
    answer: round.status === "complete" ? round.item.playerName : null
  };
}

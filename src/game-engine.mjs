export const CLUE_STAGES = Object.freeze([
  { label: "Position + first stat", points: 10, fields: ["position", "PAC"] },
  { label: "Nationality", points: 9, fields: ["nation"] },
  { label: "Second stat", points: 8, fields: ["SHO"] },
  { label: "Third stat", points: 7, fields: ["PAS"] },
  { label: "League", points: 6, fields: ["league"] },
  { label: "Fourth stat", points: 5, fields: ["DRI"] },
  { label: "Fifth stat", points: 4, fields: ["DEF"] },
  { label: "Sixth stat", points: 3, fields: ["PHY"] },
  { label: "Age", points: 2, fields: ["age"] },
  { label: "Club", points: 1, fields: ["club"] }
]);

const clean = value => String(value ?? "")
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
  if (key === "league") return item.leagueName ?? item.league ?? null;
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

export function createMatch({ players = ["Nik", "Daniel"], tier = "Gold", items, rounds = 10, random = Math.random } = {}) {
  if (!Array.isArray(players) || players.length !== 2 || players.some(p => !String(p).trim())) {
    throw new Error("A local match requires exactly two named players.");
  }
  if (!Array.isArray(items) || items.length === 0) throw new Error("A non-empty item pool is required.");
  if (!Number.isInteger(rounds) || rounds < 1) throw new Error("Rounds must be a positive integer.");
  const eligible = items.filter(item => item && isInTier(item, tier));
  if (!eligible.length) throw new Error(`No eligible ${tier} items are available.`);
  return {
    players: players.map((name, id) => ({ id, name: String(name).trim(), score: 0 })),
    tier,
    targetRounds: rounds,
    roundNumber: 0,
    usedDrawIds: [],
    rounds: [],
    status: "ready",
    random
  };
}

export function tierMinimum(tier) {
  const minimums = { Bronze: 45, Silver: 65, Gold: 75 };
  if (!(tier in minimums)) throw new Error("Tier must be Bronze, Silver or Gold.");
  return minimums[tier];
}

export function tierMaximum(tier) {
  const maximums = { Bronze: 64, Silver: 74, Gold: 99 };
  if (!(tier in maximums)) throw new Error("Tier must be Bronze, Silver or Gold.");
  return maximums[tier];
}

function isInTier(item, tier) {
  return Number.isInteger(item.overall) &&
    item.overall >= tierMinimum(tier) && item.overall <= tierMaximum(tier);
}

export function startRound(match, items) {
  if (match.status === "complete") throw new Error("The match is complete.");
  if (match.roundNumber >= match.targetRounds) {
    match.status = "complete";
    throw new Error("All scheduled rounds have been played.");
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
  match.roundNumber += 1;
  const round = {
    number: match.roundNumber,
    drawId,
    item,
    clueIndex: -1,
    activePlayerIndex: (match.roundNumber - 1) % 2,
    attemptsAtClue: [],
    guesses: [],
    status: "active",
    winnerIndex: null,
    pointsAwarded: 0
  };
  match.rounds.push(round);
  match.status = "playing";
  return round;
}

export function revealNextClue(round) {
  if (round.status !== "active") throw new Error("This round is not active.");
  if (round.clueIndex >= CLUE_STAGES.length - 1) return null;
  round.clueIndex += 1;
  round.attemptsAtClue = [];
  return getVisibleClue(round);
}

export function getVisibleClue(round) {
  if (round.clueIndex < 0) return null;
  const stage = CLUE_STAGES[round.clueIndex];
  return {
    stage: round.clueIndex + 1,
    label: stage.label,
    points: stage.points,
    values: Object.fromEntries(stage.fields.map(key => [key, clueValue(round.item, key)]))
  };
}

export function submitGuess(match, round, guess, playerIndex = round.activePlayerIndex) {
  if (round.status !== "active") throw new Error("This round is not active.");
  if (round.clueIndex < 0) throw new Error("Reveal the first clue before guessing.");
  if (![0, 1].includes(playerIndex)) throw new Error("Invalid player.");
  if (round.attemptsAtClue.includes(playerIndex)) throw new Error("This player has already guessed at this clue.");
  const accepted = getAnswerAliases(round.item);
  const correct = accepted.includes(clean(guess));
  round.guesses.push({ playerIndex, clueIndex: round.clueIndex, guess: String(guess ?? ""), correct });
  round.attemptsAtClue.push(playerIndex);
  if (correct) {
    const points = CLUE_STAGES[round.clueIndex].points;
    match.players[playerIndex].score += points;
    round.winnerIndex = playerIndex;
    round.pointsAwarded = points;
    round.status = "complete";
    return { correct: true, points, winnerIndex: playerIndex, roundComplete: true };
  }
  if (round.attemptsAtClue.length === 2) {
    if (round.clueIndex === CLUE_STAGES.length - 1) {
      round.status = "complete";
      return { correct: false, points: 0, roundComplete: true, answer: round.item.playerName };
    }
    round.clueIndex += 1;
    round.attemptsAtClue = [];
    round.activePlayerIndex = (round.activePlayerIndex + 1) % 2;
    return { correct: false, points: 0, roundComplete: false, nextClue: getVisibleClue(round) };
  }
  round.activePlayerIndex = (playerIndex + 1) % 2;
  return { correct: false, points: 0, roundComplete: false, nextPlayerIndex: round.activePlayerIndex };
}

export function finishMatchIfReady(match) {
  if (match.roundNumber >= match.targetRounds &&
      match.rounds.length === match.targetRounds &&
      match.rounds.every(round => round.status === "complete")) {
    match.status = "complete";
  }
  return {
    complete: match.status === "complete",
    scores: match.players.map(({ name, score }) => ({ name, score })),
    winner: match.players[0].score === match.players[1].score
      ? "Tie"
      : match.players[0].score > match.players[1].score ? match.players[0].name : match.players[1].name
  };
}

export function publicRoundState(round) {
  return {
    number: round.number,
    clue: getVisibleClue(round),
    status: round.status,
    activePlayerIndex: round.activePlayerIndex,
    guesses: round.guesses.map(({ playerIndex, clueIndex, guess, correct }) => ({ playerIndex, clueIndex, guess, correct })),
    winnerIndex: round.winnerIndex,
    pointsAwarded: round.pointsAwarded,
    answer: round.status === "complete" ? round.item.playerName : null
  };
}

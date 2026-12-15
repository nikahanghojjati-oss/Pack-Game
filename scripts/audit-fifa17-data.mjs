#!/usr/bin/env node
import fs from "node:fs";

const [playersPath, manifestPath, cardsPath] = process.argv.slice(2);
if (!playersPath || !manifestPath) {
  console.error("Usage: node scripts/audit-fifa17-data.mjs <players.json> <manifest.json> [cards.json]");
  process.exit(2);
}

const readJson = (path) => JSON.parse(fs.readFileSync(path, "utf8"));
const players = readJson(playersPath);
const manifest = readJson(manifestPath);
const cardsDoc = cardsPath ? readJson(cardsPath) : null;
const errors = [];
const cols = players.cols ?? {};
const requiredColumns = ["id", "n", "f", "o", "p", "pos", "c", "na", "a", "sh"];
const allowedPositions = new Set(["GK", "RB", "CB", "LB", "RWB", "LWB", "CDM", "CM", "CAM", "RM", "LM", "RW", "LW", "CF", "ST"]);

for (const key of requiredColumns) {
  if (!Array.isArray(cols[key])) errors.push(`missing required column: ${key}`);
}
for (const [key, values] of Object.entries(cols)) {
  if (!Array.isArray(values) || values.length !== players.count) errors.push(`column ${key} length mismatch`);
}

const ids = cols.id ?? [];
const names = cols.n ?? [];
const ratings = cols.o ?? [];
const potentials = cols.p ?? [];
const positions = cols.pos ?? [];
const clubs = cols.c ?? [];
const nations = cols.na ?? [];
const ages = cols.a ?? [];
const playerIdSet = new Set(ids.map(String));
const duplicatePlayerIds = ids.length - playerIdSet.size;

if (duplicatePlayerIds) errors.push("duplicate player IDs");
if (ids.some(value => !Number.isInteger(value) || value <= 0)) errors.push("invalid player ID");
if (names.some(value => typeof value !== "string" || !value.trim())) errors.push("blank player name");
if (ratings.some(value => !Number.isInteger(value) || value < 1 || value > 99)) errors.push("invalid overall rating");
if (potentials.some(value => !Number.isInteger(value) || value < 1 || value > 99)) errors.push("invalid potential rating");
if (positions.some(value => typeof value !== "string" || !value.trim())) errors.push("blank position");

let invalidPositionTokens = 0;
for (const value of positions) {
  if (typeof value !== "string") continue;
  for (const token of value.split(",")) {
    if (!allowedPositions.has(token)) invalidPositionTokens++;
  }
}
if (invalidPositionTokens) errors.push("unknown position code");

const clubCount = Array.isArray(players.clubs) ? players.clubs.length : 0;
const nationCount = Array.isArray(players.nations) ? players.nations.length : 0;
const leagueCount = Array.isArray(players.leagues) ? players.leagues.length : 0;
const invalidClubReferences = clubs.filter(value => value !== -1 && (!Number.isInteger(value) || value < 0 || value >= clubCount)).length;
const invalidNationReferences = nations.filter(value => !Number.isInteger(value) || value < 0 || value >= nationCount).length;
const invalidAges = ages.filter(value => !Number.isInteger(value) || value < 16 || value > 60).length;
const invalidClubLeagueLinks = (players.clubs ?? []).filter(value =>
  !Array.isArray(value) || value.length < 2 || typeof value[0] !== "string" ||
  !Number.isInteger(value[1]) || value[1] < 0 || value[1] >= leagueCount
).length;

if (invalidClubReferences) errors.push("invalid club reference");
if (invalidNationReferences) errors.push("invalid nationality reference");
if (invalidAges) errors.push("invalid age");
if (invalidClubLeagueLinks) errors.push("invalid club-to-league reference");
if (players.count !== ids.length) errors.push("declared player count differs from ID count");
if (players.count !== manifest.players) errors.push("player count differs from manifest");
if (players.roster !== manifest.roster) errors.push("roster version differs from manifest");
if (players.roster !== 170002) errors.push("unexpected roster version");
if (!players.source?.url || !players.source?.sha256) errors.push("missing source provenance");
if (players.source?.sha256 !== manifest.sourceSha256) errors.push("source hash differs from manifest");
if (clubCount !== manifest.clubs) errors.push("club count differs from manifest");
if (leagueCount !== manifest.leagues) errors.push("league count differs from manifest");
if (nationCount !== manifest.nationalities) errors.push("nationality count differs from manifest");

const tierCounts = { bronze: 0, silver: 0, gold: 0, belowBronze: 0 };
for (const value of ratings) {
  if (value >= 45 && value <= 63) tierCounts.bronze++;
  else if (value >= 64 && value <= 74) tierCounts.silver++;
  else if (value >= 75 && value <= 99) tierCounts.gold++;
  else tierCounts.belowBronze++;
}

let cardCatalogue = null;
if (cardsDoc) {
  const cardIds = (cardsDoc.items ?? []).map(item => item.cardId);
  const stats = ["pace", "shooting", "passing", "dribbling", "defending", "physical"];
  for (const item of cardsDoc.items ?? []) {
    if (item.fifaVersion !== 17) errors.push(`wrong FIFA version: ${item.cardId}`);
    if (!playerIdSet.has(String(item.playerId))) errors.push(`unknown playerId: ${item.cardId}`);
    if (!item.playerId || !item.cardId) errors.push("missing card/player ID");
    if (!Number.isInteger(item.overall) || item.overall < 1 || item.overall > 99) errors.push(`invalid overall: ${item.cardId}`);
    for (const stat of stats) {
      const value = item.faceStats?.[stat];
      if (!Number.isInteger(value) || value < 1 || value > 99) errors.push(`invalid ${stat}: ${item.cardId}`);
    }
    if (!Array.isArray(item.dataSources) || item.dataSources.length === 0) errors.push(`missing provenance: ${item.cardId}`);
  }
  if (new Set(cardIds).size !== cardIds.length) errors.push("duplicate card IDs");
  cardCatalogue = {
    records: (cardsDoc.items ?? []).length,
    uniqueCardIds: new Set(cardIds).size,
    verifiedStatusCount: (cardsDoc.items ?? []).filter(item => item.verificationStatus === "verified").length,
    playerLinksValid: (cardsDoc.items ?? []).every(item => playerIdSet.has(String(item.playerId)))
  };
}

const report = {
  result: errors.length ? "FAIL" : "PASS",
  playerDataset: {
    roster: players.roster,
    declaredCount: players.count,
    manifestCount: manifest.players,
    columns: Object.keys(cols).length,
    columnLengths: Object.fromEntries(Object.entries(cols).map(([key, values]) => [key, Array.isArray(values) ? values.length : null])),
    uniqueIds: playerIdSet.size,
    duplicateIds: duplicatePlayerIds,
    blankNames: names.filter(value => typeof value !== "string" || !value.trim()).length,
    invalidOverall: ratings.filter(value => !Number.isInteger(value) || value < 1 || value > 99).length,
    invalidPotential: potentials.filter(value => !Number.isInteger(value) || value < 1 || value > 99).length,
    blankPositions: positions.filter(value => typeof value !== "string" || !value.trim()).length,
    invalidPositionTokens,
    invalidClubReferences,
    invalidNationalityReferences,
    invalidAges,
    invalidClubLeagueLinks,
    freeAgents: clubs.filter(value => value === -1).length,
    clubs: clubCount,
    leagues: leagueCount,
    nationalities: nationCount,
    tiers: tierCounts,
    source: players.source
  },
  cardCatalogue,
  errors
};

console.log(JSON.stringify(report, null, 2));
if (errors.length) process.exit(1);

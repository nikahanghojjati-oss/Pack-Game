#!/usr/bin/env node
import fs from "node:fs";

const [playersPath, manifestPath, cardsPath] = process.argv.slice(2);
if (!playersPath || !manifestPath || !cardsPath) {
  console.error("Usage: node scripts/audit-fifa17-data.mjs <players.json> <manifest.json> <cards.json>");
  process.exit(2);
}
const players = JSON.parse(fs.readFileSync(playersPath, "utf8"));
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const cardsDoc = JSON.parse(fs.readFileSync(cardsPath, "utf8"));
const errors = [];
const cols = players.cols ?? {};
const columnLengths = Object.fromEntries(Object.entries(cols).map(([key, values]) => [key, Array.isArray(values) ? values.length : null]));
for (const [key, values] of Object.entries(cols)) {
  if (!Array.isArray(values) || values.length !== players.count) errors.push(`column ${key} length mismatch`);
}
const ids = cols.id ?? [];\nconst playerIdSet = new Set(ids.map(String));
const names = cols.n ?? [];
const ratings = cols.o ?? [];
const positions = cols.pos ?? [];
if (new Set(ids).size !== ids.length) errors.push("duplicate player IDs");
if (names.some(value => typeof value !== "string" || !value.trim())) errors.push("blank player name");
if (ratings.some(value => !Number.isInteger(value) || value < 1 || value > 99)) errors.push("invalid overall rating");
if (positions.some(value => typeof value !== "string" || !value.trim())) errors.push("blank position");
if (players.count !== manifest.players) errors.push("player count differs from manifest");
if (players.roster !== manifest.roster) errors.push("roster version differs from manifest");
const cardIds = (cardsDoc.items ?? []).map(item => item.cardId);
if (new Set(cardIds).size !== cardIds.length) errors.push("duplicate card IDs");
const stats = ["pace","shooting","passing","dribbling","defending","physical"];
for (const item of cardsDoc.items ?? []) {
  if (item.fifaVersion !== 17) errors.push(`wrong FIFA version: ${item.cardId}`);\n  if (!playerIdSet.has(String(item.playerId))) errors.push(`unknown playerId: ${item.cardId}`);
  if (!item.playerId || !item.cardId) errors.push("missing card/player ID");
  if (!Number.isInteger(item.overall) || item.overall < 1 || item.overall > 99) errors.push(`invalid overall: ${item.cardId}`);
  for (const stat of stats) {
    const value = item.faceStats?.[stat];
    if (!Number.isInteger(value) || value < 1 || value > 99) errors.push(`invalid ${stat}: ${item.cardId}`);
  }
  if (!Array.isArray(item.dataSources) || item.dataSources.length === 0) errors.push(`missing provenance: ${item.cardId}`);
}
const report = {
  result: errors.length ? "FAIL" : "PASS",
  playerDataset: { declaredCount: players.count, manifestCount: manifest.players, columns: Object.keys(cols).length, columnLengths, uniqueIds: new Set(ids).size, blankNames: names.filter(v => typeof v !== "string" || !v.trim()).length, invalidOverall: ratings.filter(v => !Number.isInteger(v) || v < 1 || v > 99).length, blankPositions: positions.filter(v => typeof v !== "string" || !v.trim()).length },
  cardCatalogue: { records: (cardsDoc.items ?? []).length, uniqueCardIds: new Set(cardIds).size, verifiedStatusCount: (cardsDoc.items ?? []).filter(item => item.verificationStatus === "verified").length, playerLinksValid: (cardsDoc.items ?? []).every(item => playerIdSet.has(String(item.playerId))) },
  errors
};
console.log(JSON.stringify(report, null, 2));
if (errors.length) process.exit(1);

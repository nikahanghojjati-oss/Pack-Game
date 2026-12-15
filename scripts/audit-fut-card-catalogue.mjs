#!/usr/bin/env node
import fs from "node:fs";

const [playersPath, cardsPath, taxonomyPath] = process.argv.slice(2);
if (!playersPath || !cardsPath || !taxonomyPath) {
  console.error("Usage: node scripts/audit-fut-card-catalogue.mjs <players.json> <cards.json> <card-types.json>");
  process.exit(2);
}
const read = path => JSON.parse(fs.readFileSync(path, "utf8"));
const players = read(playersPath);
const cards = read(cardsPath);
const taxonomy = read(taxonomyPath);
const playerIds = new Set((players.cols?.id ?? []).map(String));
const typeSet = new Set(taxonomy.cardTypes.flatMap(x => [x.type, ...x.subtypes]));
const statuses = new Set(taxonomy.verificationStatuses);
const stats = taxonomy.requiredFaceStats;
const errors = [];
const warnings = [];
const items = cards.items ?? [];
const ids = new Set();

for (const item of items) {
  const id = item.cardId || "(missing cardId)";
  if (!item.cardId) errors.push("missing cardId");
  if (ids.has(item.cardId)) errors.push(`duplicate cardId: ${id}`);
  ids.add(item.cardId);
  if (item.fifaVersion !== 17) errors.push(`wrong FIFA version: ${id}`);
  if (!playerIds.has(String(item.playerId))) errors.push(`unknown playerId: ${id}`);
  if (!item.playerName?.trim()) errors.push(`missing playerName: ${id}`);
  if (!typeSet.has(item.cardType)) errors.push(`unknown cardType: ${id} (${item.cardType})`);
  if (!Number.isInteger(item.overall) || item.overall < 1 || item.overall > 99) errors.push(`invalid overall: ${id}`);
  if (!item.position?.trim()) errors.push(`missing position: ${id}`);
  for (const key of stats) {
    const value = item.faceStats?.[key];
    if (!Number.isInteger(value) || value < 1 || value > 99) errors.push(`invalid ${key}: ${id}`);
  }
  if (!Array.isArray(item.dataSources) || !item.dataSources.length) errors.push(`missing source: ${id}`);
  if (!statuses.has(item.verificationStatus)) errors.push(`invalid verificationStatus: ${id}`);
  if (item.verificationStatus === "verified" && (item.dataSources?.length ?? 0) < 2) {
    errors.push(`verified item needs at least two recorded sources: ${id}`);
  }
  if (item.verificationStatus === "source-transcribed") warnings.push(`not independently corroborated: ${id}`);
  if (item.artwork?.rightsStatus === "unknown" && item.artwork?.assetKey) {
    warnings.push(`art asset exists but rights status is unknown: ${id}`);
  }
}
const report = {
  result: errors.length ? "FAIL" : "PASS",
  totalItems: items.length,
  uniqueCardIds: ids.size,
  linkedPlayers: items.filter(x => playerIds.has(String(x.playerId))).length,
  byCardType: Object.fromEntries([...new Set(items.map(x => x.cardType))].map(type => [type, items.filter(x => x.cardType === type).length])),
  byVerificationStatus: Object.fromEntries([...statuses].map(status => [status, items.filter(x => x.verificationStatus === status).length])),
  warnings,
  errors
};
console.log(JSON.stringify(report, null, 2));
if (errors.length) process.exit(1);

#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const [dataDir, outputPath] = process.argv.slice(2);
if (!dataDir || !outputPath) {
  console.error("Usage: node scripts/build-fut-card-discovery-index.mjs <discovery-data-dir> <output.json>");
  process.exit(2);
}

const files = fs.readdirSync(dataDir)
  .filter(name => name.startsWith("fifarosters-") && name.includes("discovery") && name.endsWith(".json"))
  .sort();
const bySourceId = new Map();
const conflicts = [];
const tierFor = rating => Number.isInteger(rating) && rating >= 45 && rating <= 64 ? "Bronze"
  : Number.isInteger(rating) && rating >= 65 && rating <= 74 ? "Silver"
  : Number.isInteger(rating) && rating >= 75 && rating <= 99 ? "Gold" : null;
const statsKeys = ["pace", "shooting", "passing", "dribbling", "defending", "physical"];

for (const file of files) {
  const doc = JSON.parse(fs.readFileSync(path.join(dataDir, file), "utf8"));
  for (const raw of doc.items ?? []) {
    const sourceItemId = String(raw.futid ?? "").trim();
    if (!sourceItemId) {
      conflicts.push({ file, reason: "missing source futid", playerName: raw.playerName ?? null });
      continue;
    }
    const record = {
      sourceItemId,
      fifaVersion: 17,
      playerId: raw.playerId == null ? null : String(raw.playerId),
      playerName: raw.playerName ?? null,
      cardType: raw.cardType ?? null,
      cardLabel: raw.cardLabel ?? null,
      overall: Number.isInteger(raw.overall) ? raw.overall : null,
      packGameTier: tierFor(raw.overall),
      position: raw.position ?? null,
      faceStats: raw.faceStats ?? null,
      campaign: raw.campaign ?? null,
      campaignDetail: raw.campaignDetail ?? null,
      itemVariant: raw.itemVariant ?? null,
      captureStatus: raw.captureStatus ?? null,
      pinnedRoster: raw.pinnedRoster ?? null,
      sourceUrls: [...new Set([raw.sourceUrl, raw.archiveUrl].filter(Boolean))],
      discoveryFiles: [file],
      hasSixOutfieldStats: Boolean(raw.faceStats && statsKeys.every(k =>
        Number.isInteger(raw.faceStats[k]) && raw.faceStats[k] >= 0 && raw.faceStats[k] <= 99
      ) && Object.keys(raw.faceStats).length === 6),
      rosterLinked: raw.playerId != null && raw.pinnedRoster?.playerId != null
        && String(raw.playerId) === String(raw.pinnedRoster.playerId)
    };
    const existing = bySourceId.get(sourceItemId);
    if (!existing) {
      bySourceId.set(sourceItemId, record);
      continue;
    }
    const comparable = ["playerId", "playerName", "cardType", "overall", "position"];
    for (const key of comparable) {
      if (existing[key] != null && record[key] != null && String(existing[key]) !== String(record[key])) {
        conflicts.push({ sourceItemId, field: key, first: existing[key], second: record[key], file });
      }
      if (existing[key] == null && record[key] != null) existing[key] = record[key];
    }
    existing.sourceUrls = [...new Set([...existing.sourceUrls, ...record.sourceUrls])];
    existing.discoveryFiles = [...new Set([...existing.discoveryFiles, file])];
    existing.hasSixOutfieldStats ||= record.hasSixOutfieldStats;
    existing.rosterLinked ||= record.rosterLinked;
    if (!existing.faceStats && record.faceStats) existing.faceStats = record.faceStats;
  }
}

const items = [...bySourceId.values()].sort((a, b) =>
  (a.cardType ?? "").localeCompare(b.cardType ?? "") ||
  (a.playerName ?? "").localeCompare(b.playerName ?? "") ||
  a.sourceItemId.localeCompare(b.sourceItemId)
);
const output = {
  schemaVersion: 1,
  fifaVersion: 17,
  generatedAt: new Date().toISOString(),
  status: "discovery-only-not-production",
  sourceFiles: files,
  totalUniqueSourceItems: items.length,
  captureCounts: {
    fullDetail: items.filter(x => x.captureStatus === "detail-page-fields-captured").length,
    archiveRowOnly: items.filter(x => x.captureStatus === "archive-row-captured-detail-unavailable").length,
    titleOrIdOnly: items.filter(x => x.captureStatus === "detail-title-and-id-captured").length
  },
  tierCounts: {
    Bronze: items.filter(x => x.packGameTier === "Bronze").length,
    Silver: items.filter(x => x.packGameTier === "Silver").length,
    Gold: items.filter(x => x.packGameTier === "Gold").length,
    unclassified: items.filter(x => x.packGameTier == null).length
  },
  campaignCounts: Object.fromEntries([...new Set(items.map(x => x.cardType ?? "Unlabelled"))].sort()
    .map(type => [type, items.filter(x => (x.cardType ?? "Unlabelled") === type).length])),
  completeOutfieldStats: items.filter(x => x.hasSixOutfieldStats).length,
  rosterLinked: items.filter(x => x.rosterLinked).length,
  conflicts,
  items
};
fs.writeFileSync(outputPath, JSON.stringify(output, null, 2) + "\n");
console.log(JSON.stringify({
  outputPath,
  totalUniqueSourceItems: output.totalUniqueSourceItems,
  captureCounts: output.captureCounts,
  tierCounts: output.tierCounts,
  conflictCount: conflicts.length
}, null, 2));
if (conflicts.length) process.exitCode = 1;

#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const [dataDir, rosterPath] = process.argv.slice(2);
if (!dataDir || !rosterPath) {
  console.error("Usage: node scripts/audit-fifarosters-discovery.mjs <discovery-data-dir> <players.json>");
  process.exit(2);
}
const roster = JSON.parse(fs.readFileSync(rosterPath, "utf8"));
const rosterIds = new Set((roster.cols?.id ?? []).map(String));
const files = fs.readdirSync(dataDir)
  .filter(name => name.startsWith("fifarosters-") && name.includes("discovery") && name.endsWith(".json"))
  .sort();
const errors = [];
const warnings = [];
const seen = new Map();
const records = [];
const statsKeys = ["pace", "shooting", "passing", "dribbling", "defending", "physical"];
const tierFor = rating => rating >= 45 && rating <= 64 ? "Bronze"
  : rating >= 65 && rating <= 74 ? "Silver"
  : rating >= 75 && rating <= 99 ? "Gold" : null;

for (const file of files) {
  const doc = JSON.parse(fs.readFileSync(path.join(dataDir, file), "utf8"));
  for (const item of doc.items ?? []) {
    const id = String(item.futid ?? "");
    if (!id) errors.push(`${file}: missing futid`);
    if (seen.has(id)) errors.push(`duplicate futid ${id}: ${seen.get(id)} and ${file}`);
    else if (id) seen.set(id, file);

    if (!Number.isInteger(item.overall) || item.overall < 1 || item.overall > 99) {
      errors.push(`${file}: invalid overall for ${id}`);
    } else {
      const expectedTier = tierFor(item.overall);
      if (item.packGameTier !== undefined && item.packGameTier !== expectedTier) {
        errors.push(`${file}: wrong packGameTier for ${id}; expected ${expectedTier}`);
      }
    }

    const stats = item.faceStats;
    const hasSixStats = stats && statsKeys.every(key =>
      Number.isInteger(stats[key]) && stats[key] >= 0 && stats[key] <= 99
    ) && Object.keys(stats).length === 6;
    if (stats && !hasSixStats) errors.push(`${file}: malformed six-stat payload for ${id}`);
    if (!hasSixStats) warnings.push(`${file}: incomplete stats for ${id}`);

    const playerId = String(item.playerId ?? item.pinnedRoster?.playerId ?? "");
    const linked = playerId && rosterIds.has(playerId);
    if (!linked) warnings.push(`${file}: unresolved pinned-roster link for ${id}`);

    records.push({ ...item, _hasSixStats: Boolean(hasSixStats), _linked: Boolean(linked) });
  }
}

const counts = {
  files: files.length,
  records: records.length,
  uniqueFutids: seen.size,
  fullDetailCaptures: records.filter(x => x.captureStatus === "detail-page-fields-captured").length,
  archiveRowOnly: records.filter(x => x.captureStatus === "archive-row-captured-detail-unavailable").length,
  titleOrIdOnly: records.filter(x => x.captureStatus === "detail-title-and-id-captured").length,
  sixStatRecords: records.filter(x => x._hasSixStats).length,
  rosterLinked: records.filter(x => x._linked).length,
  sixStatsAndRosterLinked: records.filter(x => x._hasSixStats && x._linked).length,
  tiers: {
    Bronze: records.filter(x => x.overall >= 45 && x.overall <= 64).length,
    Silver: records.filter(x => x.overall >= 65 && x.overall <= 74).length,
    Gold: records.filter(x => x.overall >= 75 && x.overall <= 99).length
  },
  byCampaign: Object.fromEntries([...new Set(records.map(x => x.cardType))].map(type =>
    [type, records.filter(x => x.cardType === type).length]
  )),
  warnings,
  errors
};
console.log(JSON.stringify(counts, null, 2));
if (errors.length) process.exit(1);

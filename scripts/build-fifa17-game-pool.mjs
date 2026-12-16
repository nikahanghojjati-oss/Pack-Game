#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = path.resolve(new URL("..", import.meta.url).pathname);
const SOURCE = path.join(ROOT, "data/fifa17/fifa17-fut-items-reconciled.json");
const ROSTER = path.join(ROOT, "data/fifa17/players-170002.0aeb6a8d.json");
const OUTPUT = path.join(ROOT, "data/fifa17/fifa17-game-pool.json");
const AUDIT = path.join(ROOT, "data/fifa17/fifa17-game-pool-audit.json");
const STAT_KEYS = {
  GK: ["DIV", "HAN", "KIC", "REF", "SPD", "POS"],
  outfield: ["PAC", "SHO", "PAS", "DRI", "DEF", "PHY"]
};

export function buildGamePool(items, roster) {
  if (!Array.isArray(items) || !roster?.cols?.id) {
    throw new Error("Expected reconciled FUT items and the pinned FIFA 17 roster.");
  }
  const rosterById = new Map(roster.cols.id.map((id, index) => [String(id), {
    age: roster.cols.a[index],
    clubIndex: roster.cols.c[index],
    nationIndex: roster.cols.na[index],
    fullName: typeof roster.cols.f[index] === "string" && roster.cols.f[index]
      ? roster.cols.f[index] : roster.cols.n[index],
    rosterDisplayName: roster.cols.n[index]
  }]));
  const seen = new Set();
  const counts = { Bronze: 0, Silver: 0, Gold: 0 };
  const output = [];
  for (const [index, item] of items.entries()) {
    if (item.fifaVersion !== 17 || !Number.isInteger(item.overall) ||
        item.overall < 45 || item.overall > 99) {
      throw new Error(`Invalid FIFA 17 rating/version at source record ${index}.`);
    }
    const sourceItemId = String(item.sourceItemId ?? "");
    if (!sourceItemId || seen.has(sourceItemId)) {
      throw new Error(`Missing or duplicate exact source item ID at source record ${index}.`);
    }
    seen.add(sourceItemId);
    if (!item.playerId || !item.playerName || !item.position) {
      throw new Error(`Missing required player identity at source record ${index}.`);
    }
    const keeper = item.position === "GK";
    const stats = keeper ? item.goalkeeperStats : item.faceStats;
    const keys = keeper ? STAT_KEYS.GK : STAT_KEYS.outfield;
    if (!stats || !keys.every(key => Number.isInteger(stats[key]) && stats[key] >= 0 && stats[key] <= 99)) {
      throw new Error(`Incomplete exact-item face stats for source item ${sourceItemId}.`);
    }
    const tier = item.overall <= 64 ? "Bronze" : item.overall <= 74 ? "Silver" : "Gold";
    counts[tier] += 1;
    const rosterPlayer = rosterById.get(String(item.playerId)) || {};
    const rosterClub = Number.isInteger(rosterPlayer.clubIndex) && rosterPlayer.clubIndex >= 0
      ? roster.clubs[rosterPlayer.clubIndex] : null;
    const iconItem = /icon|legend/i.test(item.campaignLabel || "");
    const club = item.club || rosterClub?.[0] || (iconItem ? "No domestic club" : null);
    const league = item.league ||
      (rosterClub && Number.isInteger(rosterClub[1]) ? roster.leagues[rosterClub[1]] : null) ||
      (iconItem ? "No domestic league" : null);
    const nation = item.nation ||
      (Number.isInteger(rosterPlayer.nationIndex) ? roster.nations[rosterPlayer.nationIndex] : null);
    output.push({
      drawId: `fifa17-futid-${sourceItemId}`,
      sourceItemId,
      playerId: String(item.playerId),
      playerName: item.playerName,
      fullName: rosterPlayer.fullName || item.playerName,
      rosterDisplayName: rosterPlayer.rosterDisplayName || null,
      age: Number.isInteger(rosterPlayer.age) ? rosterPlayer.age : null,
      overall: item.overall,
      tier,
      position: item.position,
      cardFamily: item.campaignLabel || "Unclassified",
      sourceClubId: item.sourceClubId == null ? null : String(item.sourceClubId),
      nation,
      league,
      club,
      faceStats: item.faceStats || null,
      goalkeeperStats: item.goalkeeperStats || null
    });
  }
  if (seen.size !== 18780 || counts.Bronze !== 5806 || counts.Silver !== 8930 || counts.Gold !== 4044) {
    throw new Error(`Catalogue/tier reconciliation failed: ${JSON.stringify({ records: seen.size, counts })}`);
  }
  return { items: output, counts };
}

async function main() {
  const [sourceText, rosterText] = await Promise.all([
    fs.readFile(SOURCE, "utf8"), fs.readFile(ROSTER, "utf8")
  ]);
  const built = buildGamePool(JSON.parse(sourceText), JSON.parse(rosterText));
  await fs.writeFile(OUTPUT, JSON.stringify(built.items) + "\n");
  const audit = {
    generatedAt: new Date().toISOString(),
    sourceCatalogue: "data/fifa17/fifa17-fut-items-reconciled.json",
    rosterSource: "data/fifa17/players-170002.0aeb6a8d.json",
    exactItemVersions: built.items.length,
    tierCounts: built.counts,
    missingAgeCount: built.items.filter(item => item.age === null).length,
    missingAgeByTier: Object.fromEntries(["Bronze", "Silver", "Gold"].map(tier => [
      tier, built.items.filter(item => item.tier === tier && item.age === null).length
    ])),
    missingClubClueCount: built.items.filter(item => !item.club).length,
    missingLeagueClueCount: built.items.filter(item => !item.league).length,
    missingNationClueCount: built.items.filter(item => !item.nation).length,
    missingAgeItemIds: built.items.filter(item => item.age === null).map(item => item.sourceItemId),
    missingLeagueItemIds: built.items.filter(item => !item.league).map(item => item.sourceItemId)
  };
  await fs.writeFile(AUDIT, JSON.stringify(audit, null, 2) + "\n");
  console.log(JSON.stringify({
    output: path.relative(ROOT, OUTPUT),
    exactItemVersions: built.items.length,
    tierCounts: built.counts,
    missingAgeCount: audit.missingAgeCount,
    missingAgeByTier: audit.missingAgeByTier,
    missingClubClueCount: built.items.filter(item => !item.club).length,
    missingLeagueClueCount: built.items.filter(item => !item.league).length,
    missingNationClueCount: built.items.filter(item => !item.nation).length,
    bytes: (await fs.stat(OUTPUT)).size
  }, null, 2));
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch(error => { console.error(error.message); process.exit(1); });
}

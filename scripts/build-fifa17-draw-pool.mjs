#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

export function buildDrawPool(catalogue) {
  if (catalogue?.fifaVersion !== 17 || !Array.isArray(catalogue.items)) {
    throw new Error("Expected a FIFA 17 catalogue with an items array.");
  }

  if (catalogue.extractionCompleteness) {
    const failedChecks = Object.entries(catalogue.extractionCompleteness).filter(([, passed]) => passed !== true);
    if (failedChecks.length) throw new Error("Source extraction completeness checks failed: " + failedChecks.map(([name]) => name).join(", "));
  }
  if (Number.isInteger(catalogue.sourceListingRows) && Number.isInteger(catalogue.uniqueItemRecords)) {
    const accountedRows = catalogue.uniqueItemRecords + (catalogue.duplicateListingRowCount ?? 0);
    if (catalogue.sourceListingRows !== accountedRows) throw new Error("Source listing rows do not reconcile to unique FUT items plus exact duplicate listings.");
  }
  if (Number.isInteger(catalogue.productionCatalogueItems) && Number.isInteger(catalogue.uniqueItemRecords)) {
    const accountedItems = catalogue.productionCatalogueItems + (catalogue.excludedConcepts ?? 0) + (catalogue.unresolvedRecords ?? 0);
    if (accountedItems !== catalogue.uniqueItemRecords) throw new Error("Unique source items do not reconcile to production, excluded and unresolved records.");
  }
  if ((catalogue.unresolvedRecords ?? 0) > 0) throw new Error("Unresolved exact source records remain; do not build the draw pool yet.");

  const seenSourceIds = new Map();
  const eligible = [];
  const excludedConcepts = [];
  const belowThreshold = [];
  const invalid = [];

  for (const [index, item] of catalogue.items.entries()) {
    const where = `items[${index}]`;
    if (item?.fifaVersion !== 17) {
      invalid.push(`${where}: fifaVersion must be 17`);
      continue;
    }
    if (!Number.isInteger(item.overall) || item.overall < 1 || item.overall > 99) {
      invalid.push(`${where}: missing or invalid exact-item overall rating`);
      continue;
    }
    if (!item.playerId || !item.playerName || !item.cardType) {
      invalid.push(`${where}: playerId, playerName and cardType are required`);
      continue;
    }

    const sourceItemId = String(item.sourceItemId ?? "").trim();
    if (sourceItemId) {
      if (seenSourceIds.has(sourceItemId)) {
        invalid.push(`${where}: duplicate sourceItemId ${sourceItemId}; reconcile duplicates before building the pool (first at ${seenSourceIds.get(sourceItemId)})`);
        continue;
      }
      seenSourceIds.set(sourceItemId, where);
    }

    const label = `${item.cardType} ${item.cardLabel ?? ""}`.toLowerCase();
    const isConcept = label.includes("concept") || item.releaseStatus === "concept" || item.released === false;
    if (isConcept) {
      excludedConcepts.push(item);
      continue;
    }
    if (!sourceItemId) {
      invalid.push(`${where}: released FUT item is missing its exact sourceItemId`);
      continue;
    }
    if (!Array.isArray(item.dataSources) || item.dataSources.length === 0) {
      invalid.push(`${where}: released FUT item is missing source provenance`);
      continue;
    }
    if (item.overall < 75) {
      belowThreshold.push(item);
      continue;
    }
    if (!item.playerName || !item.fullName || !item.position || !Number.isInteger(item.age)) {
      invalid.push(`${where}: eligible 75+ item is missing player name, full name, position or age clue`);
      continue;
    }
    if (!item.clubName || !item.leagueName || !item.nationName) {
      invalid.push(`${where}: eligible 75+ item is missing item-specific club, league or nationality clue names`);
      continue;
    }
    if (item.rosterLinkStatus !== "linked") {
      invalid.push(`${where}: eligible 75+ item is not linked to the pinned FIFA 17 roster`);
      continue;
    }
    if (item.cardType === "Unclassified") {
      invalid.push(`${where}: eligible 75+ item has an unclassified card family`);
      continue;
    }
    const statObject = item.position === "GK" ? item.goalkeeperStats : item.faceStats;
    const statKeys = item.position === "GK"
      ? ["diving","handling","kicking","reflexes","speed","positioning"]
      : ["pace","shooting","passing","dribbling","defending","physical"];
    if (!statObject || !statKeys.every(key => Number.isInteger(statObject[key]) && statObject[key] >= 0 && statObject[key] <= 99)) {
      invalid.push(`${where}: eligible 75+ item is missing complete exact-item clue stats`);
      continue;
    }
    eligible.push({
      drawId: `fifa17-${sourceItemId}`,
      sourceItemId,
      sourcePage: item.sourcePage ?? null,
      sourceGlobalRow: item.sourceGlobalRow ?? null,
      sourcePageSha256: item.sourcePageSha256 ?? null,
      sourceItemUrl: item.sourceItemUrl ?? null,
      playerId: String(item.playerId),
      playerName: item.playerName,
      fullName: item.fullName ?? null,
      fullNameSource: item.fullNameSource ?? null,
      answerAliases: [...new Set([item.playerName,item.fullName,item.rosterDisplayName].filter(value => typeof value === "string" && value.trim()))],
      playerDisplayName: item.playerDisplayName ?? item.rosterDisplayName ?? null,
      age: item.age ?? null,
      clubName: item.clubName ?? item.rosterClubName ?? null,
      leagueName: item.leagueName ?? item.rosterLeagueName ?? null,
      nationName: item.nationName ?? item.rosterNationName ?? null,
      rosterClubName: item.rosterClubName ?? null,
      rosterLeagueName: item.rosterLeagueName ?? null,
      rosterNationName: item.rosterNationName ?? null,
      fifaVersion: 17,
      overall: item.overall,
      packGameTier: "Gold",
      cardType: item.cardType,
      itemKind: item.itemKind ?? "unclassified",
      cardLabel: item.cardLabel ?? null,
      position: item.position ?? null,
      faceStats: item.faceStats ?? null,
      goalkeeperStats: item.goalkeeperStats ?? null,
      clubId: item.clubId ?? null,
      leagueId: item.leagueId ?? null,
      nationId: item.nationId ?? null,
      sourceClubId: item.clubId ?? null,
      sourceLeagueId: item.leagueId ?? null,
      sourceNationId: item.nationId ?? null,
      sourceCardLabel: item.cardLabel ?? null,
      sourceColor: item.sourceColor ?? null,
      campaign: item.campaign ?? null,
      campaignDetail: item.campaignDetail ?? null,
      itemVariant: item.itemVariant ?? null,
      dataSources: item.dataSources ?? [],
      verificationStatus: item.verificationStatus ?? "unverified"
    });
  }

  if (invalid.length) {
    throw new Error("Draw-pool validation failed:\n- " + invalid.join("\n- "));
  }

  eligible.sort((a, b) =>
    a.playerName.localeCompare(b.playerName) ||
    a.overall - b.overall ||
    a.sourceItemId.localeCompare(b.sourceItemId)
  );

  const versionsByPlayer = new Map();
  for (const item of eligible) versionsByPlayer.set(item.playerId, (versionsByPlayer.get(item.playerId) ?? 0) + 1);

  const eligibleItemKindCounts = {base:0,special:0,unclassified:0};
  const eligibleCardTypeCounts = {};
  for (const item of eligible) {
    eligibleItemKindCounts[item.itemKind] = (eligibleItemKindCounts[item.itemKind] ?? 0) + 1;
    eligibleCardTypeCounts[item.cardType] = (eligibleCardTypeCounts[item.cardType] ?? 0) + 1;
  }

  return {
    schemaVersion: 1,
    fifaVersion: 17,
    status: "generated-from-validated-exact-item-catalogue",
    eligibilityRule: "Every distinct released FIFA 17 FUT item with its own overall rating >= 75; include normal/base and special items; do not deduplicate by playerId.",
    threshold: { minOverallInclusive: 75, packGameTier: "Gold" },
    sourceCatalogueRecordCount: catalogue.items.length,
    sourceListingRows: catalogue.sourceListingRows ?? catalogue.sourceRows ?? catalogue.items.length,
    uniqueItemRecords: catalogue.uniqueItemRecords ?? catalogue.items.length,
    duplicateListingRowCount: catalogue.duplicateListingRowCount ?? 0,
    eligibleItemKindCounts,
    eligibleCardTypeCounts,
    eligibleDrawEntryCount: eligible.length,
    distinctFootballerCount: new Set(eligible.map(x => x.playerId)).size,
    multipleVersionFootballers: [...versionsByPlayer.values()].filter(count => count > 1).length,
    excludedBelow75Count: belowThreshold.length,
    excludedConceptCount: excludedConcepts.length,
    entries: eligible
  };
}

async function main() {
  const [inputPath, outputPath] = process.argv.slice(2);
  if (!inputPath || !outputPath) {
    console.error("Usage: node scripts/build-fifa17-draw-pool.mjs <reconciled-catalogue.json> <draw-pool.json>");
    process.exit(2);
  }
  const catalogue = JSON.parse(await fs.readFile(inputPath, "utf8"));
  const pool = buildDrawPool(catalogue);
  await fs.writeFile(outputPath, JSON.stringify(pool, null, 2) + "\n");
  console.log(JSON.stringify({
    outputPath,
    sourceCatalogueRecordCount: pool.sourceCatalogueRecordCount,
    eligibleDrawEntryCount: pool.eligibleDrawEntryCount,
    distinctFootballerCount: pool.distinctFootballerCount,
    multipleVersionFootballers: pool.multipleVersionFootballers,
    excludedBelow75Count: pool.excludedBelow75Count,
    excludedConceptCount: pool.excludedConceptCount
  }, null, 2));
}

if (import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch(error => { console.error(error.message); process.exit(1); });
}

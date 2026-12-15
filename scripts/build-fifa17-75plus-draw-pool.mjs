#!/usr/bin/env node
// Keep generated candidate and audit JSON as durable tracked outputs.
// Stage 2 candidate build: production approval remains gated on full discrepancy review.
import fs from "node:fs/promises";

const INPUT = "data/fifa17/fifa17-fut-items-reconciled.json";
const OUT = "data/fifa17";
const CROSS_AUDIT = OUT + "/fifa17-fut-cross-source-reconciliation.json";
const cross = JSON.parse(await fs.readFile(CROSS_AUDIT, "utf8"));
const rows = JSON.parse(await fs.readFile(INPUT, "utf8"));
if (!Array.isArray(rows) || rows.length === 0) throw new Error("Reconciled catalogue is empty.");
if (cross.eligible75PlusItems !== rows.filter(x => x.fifaVersion === 17 && Number(x.overall) >= 75).length) {
  throw new Error("Cross-source audit 75+ count does not match the reconciled catalogue.");
}
if (cross.reconciliationStatus !== "completed") {
  throw new Error("Cross-source reconciliation is not marked complete.");
}
if (cross.eaIndexStatus !== "available" || cross.kagafyAudit?.status !== "available") {
  throw new Error("Independent EA and Kagafy reconciliation evidence must both be available before candidate generation.");
}
// Secondary indexes are reconciliation evidence, not eligibility authorities.
 // Preserve every FifaRosters item even when a secondary source omits it; surface
 // coverage gaps in the audit and keep this candidate pool explicitly provisional.

const ids = new Set();
const duplicateIds = [];
for (const item of rows) {
  const id = String(item.sourceItemId ?? "");
  if (!id) throw new Error("Catalogue record is missing sourceItemId.");
  if (ids.has(id)) duplicateIds.push(id);
  ids.add(id);
}
if (duplicateIds.length) throw new Error("Duplicate sourceItemId values in reconciled catalogue: " + duplicateIds.slice(0,20).join(", "));

const detailFailures = rows.filter(x => x.detailStatus !== "ok");
if (detailFailures.length) {
  await fs.writeFile(OUT + "/fifa17-75plus-pool-blockers.json", JSON.stringify({
    generatedAt:new Date().toISOString(),
    reason:"Draw pool generation blocked: every unique catalogue item must have a successful detail reconciliation first.",
    totalItems:rows.length,
    detailFailures:detailFailures.length,
    failedSourceItemIds:detailFailures.map(x=>x.sourceItemId)
  },null,2)+"\n");
  throw new Error(`Draw pool blocked: ${detailFailures.length} of ${rows.length} detail pages did not reconcile.`);
}

const missingCampaign = rows.filter(x => !x.campaignLabel);
if (missingCampaign.length) {
  await fs.writeFile(OUT + "/fifa17-75plus-pool-blockers.json", JSON.stringify({
    generatedAt:new Date().toISOString(),
    reason:"Draw pool generation blocked: campaign/card-family label missing on one or more detail records.",
    totalItems:rows.length,
    missingCampaignLabels:missingCampaign.length,
    sourceItemIds:missingCampaign.map(x=>x.sourceItemId)
  },null,2)+"\n");
  throw new Error(`Draw pool blocked: ${missingCampaign.length} items have no detail campaign label.`);
}

// Deliberately filter on each exact item version's OVR. Never deduplicate by playerId.
// Normal/base and all special/reward families are eligible on the same rule.
const eligible = rows.filter(x => x.fifaVersion === 17 && Number.isFinite(x.overall) && x.overall >= 75);
const playerCounts = new Map();
for (const x of eligible) playerCounts.set(String(x.playerId), (playerCounts.get(String(x.playerId)) || 0) + 1);
const pool = eligible.map(x => ({
  drawId: `fifa17-futid-${x.sourceItemId}`,
  fifaVersion: 17,
  source: x.source,
  sourceItemId: String(x.sourceItemId),
  playerId: String(x.playerId),
  playerName: x.playerName,
  overall: x.overall,
  position: x.position,
  cardFamily: x.campaignLabel,
  sourceColor: x.sourceColor,
  sourceClubId: x.sourceClubId,
  nation: x.nation,
  league: x.league,
  club: x.club,
  faceStats: x.faceStats,
  goalkeeperStats: x.goalkeeperStats,
  preferredFoot: x.preferredFoot,
  workRates: x.workRates,
  weakFoot: x.weakFoot,
  skillMoves: x.skillMoves,
  height: x.height,
  weight: x.weight,
  detailTitle: x.detailTitle,
  detailUrl: x.detailUrl
}));
const poolIds = new Set(pool.map(x=>x.sourceItemId));
const all75PlusIncluded = rows.filter(x=>x.overall>=75).every(x=>poolIds.has(String(x.sourceItemId)));
const below75Excluded = rows.filter(x=>x.overall<75).every(x=>!poolIds.has(String(x.sourceItemId)));
const audit = {
  generatedAt:new Date().toISOString(),
  status:"provisional",
  productionApproved:false,
  pendingManualReview:{
    eaIndexStatus:cross.eaIndexStatus,
    eligibleItemsMissingFromEA:cross.eligible75PlusItemsMissingFromEA,
    eaEligibleItemIdMatchRate:cross.eligible75PlusEAItemIdMatchRate,
    eligibleFifaRostersItemsUnmatchedToKagafy:cross.kagafyAudit?.fifaRosters75PlusUnmatched??null,
    kagafyEligibleRowsUnmatched:cross.kagafyAudit?.kagafy75PlusUnmatched??null,
    pinnedRosterEligiblePlayerIdsMissing:cross.eligible75PlusPlayerIdsMissingFromPinnedRoster,
    note:"Secondary-source gaps are retained for review and never used to delete FifaRosters item versions."
  },
  rule:"fifaVersion === 17 && overall >= 75",
  crossSourceAuditStatus:"completed-with-review-items",
  crossSourceReconciliationStatus:cross.reconciliationStatus,
  pinnedRosterMissingEligiblePlayerIds:cross.eligible75PlusPlayerIdsMissingFromPinnedRoster,
  pinnedRosterMissingEligiblePlayerDetails:cross.eligibleMissingPlayerDetails,
  eligible75PlusItemsMissingFromEA:cross.eligible75PlusItemsMissingFromEA,
  eligible75PlusEAItemIdMatchRate:cross.eligible75PlusEAItemIdMatchRate,
  pinnedRosterMissingEligiblePlayerIdsRetained:true,
  eaIndexStatus:cross.eaIndexStatus,
  eaItemIdMatchRate:cross.eaItemIdMatchRate,
  eaItemIdsNotFound:cross.exactSourceItemIdNotFoundInEA,
  eaRatingFieldDifferencesInformational:cross.eaRatingFieldDifferences,
  kagafyComparison:cross.kagafyAudit,
  sourceCatalogueItems:rows.length,
  sourceCatalogueDistinctItemIds:ids.size,
  drawPoolItems:pool.length,
  distinctPlayers:playerCounts.size,
  playersWithMultipleEligibleItems:[...playerCounts.values()].filter(n=>n>1).length,
  duplicatePlayerVersionsPreserved:true,
  normalBaseItems:pool.filter(x=>["gold","rare_gold"].includes(x.sourceColor)).length,
  specialOrRewardItems:pool.filter(x=>!["gold","rare_gold"].includes(x.sourceColor)).length,
  byCampaign:pool.reduce((a,x)=>(a[x.cardFamily]=(a[x.cardFamily]||0)+1,a),{}),
  bySourceColor:pool.reduce((a,x)=>(a[x.sourceColor]=(a[x.sourceColor]||0)+1,a),{}),
  below75Excluded,
  all75PlusIncluded
};
if (pool.length !== eligible.length) throw new Error("Internal pool count mismatch.");
if (!audit.all75PlusIncluded || !audit.below75Excluded) throw new Error("Draw pool inclusion audit failed.");

await fs.writeFile(OUT + "/fifa17-75plus-draw-pool-candidate.json", JSON.stringify(pool,null,2)+"\n");
await fs.writeFile(OUT + "/fifa17-75plus-draw-pool-candidate-audit.json", JSON.stringify(audit,null,2)+"\n");
console.log("75+ DRAW POOL AUDIT " + JSON.stringify(audit));

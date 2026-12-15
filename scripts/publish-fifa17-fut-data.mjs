#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import {createHash} from "node:crypto";
import {gzipSync} from "node:zlib";

const [cataloguePath,reportPath,poolPath,duplicatePath,extensionPath,lookupsPath,extractionSummaryPath,repoRoot]=process.argv.slice(2);
if(!cataloguePath||!reportPath||!poolPath||!duplicatePath||!extensionPath||!lookupsPath||!extractionSummaryPath||!repoRoot){
 console.error("Usage: node scripts/publish-fifa17-fut-data.mjs <catalogue.json> <report.json> <draw-pool.json> <duplicate-ids.json> <extensions.json> <lookups.json> <extraction-summary.json> <repo-root>");
 process.exit(2);
}
const read=async p=>JSON.parse(await fs.readFile(p,"utf8"));
const [catalogue,report,pool,duplicates,extensions,lookups,extraction]=await Promise.all([
 read(cataloguePath),read(reportPath),read(poolPath),read(duplicatePath),read(extensionPath),read(lookupsPath),read(extractionSummaryPath)
]);
if(pool.eligibleDrawEntryCount!==4044)throw new Error("Unexpected 75+ pool count; refusing to publish.");
if(pool.entries.length!==pool.eligibleDrawEntryCount)throw new Error("Pool entry count does not match its summary.");
if(report.counts?.eligible75PlusUnlinked!==0||report.counts?.eligible75PlusUnclassified!==0||report.counts?.eligible75PlusMissingStats!==0)throw new Error("75+ reconciliation gates are not all clear.");
if(report.sourceRows!==18780||report.sourceListingRows!==18805||report.duplicateListingRowCount!==25)throw new Error("Unexpected source archive reconciliation counts.");
if(extraction.completenessChecks&&Object.values(extraction.completenessChecks).some(v=>v!==true))throw new Error("Raw extraction completeness checks are not all true.");
const hash=b=>createHash("sha256").update(b).digest("hex");
const write=async(p,b)=>{await fs.mkdir(path.dirname(p),{recursive:true});await fs.writeFile(p,b);};
const catDir=path.join(repoRoot,"data/fifa17/fut-catalogue");
const poolDir=path.join(repoRoot,"data/fifa17/fut-draw-pool");
await fs.rm(catDir,{recursive:true,force:true});
await fs.rm(poolDir,{recursive:true,force:true});
await fs.mkdir(catDir,{recursive:true});
await fs.mkdir(poolDir,{recursive:true});

const shardSize=1000,catalogueShards=[];
for(let start=0,index=1;start<catalogue.items.length;start+=shardSize,index++){
 const chunk=catalogue.items.slice(start,start+shardSize);
 const raw=Buffer.from(chunk.map(x=>JSON.stringify(x)).join("\n")+"\n");
 const zipped=gzipSync(raw,{level:9});
 const file="items-"+String(index).padStart(3,"0")+".jsonl.gz";
 await write(path.join(catDir,file),zipped);
 catalogueShards.push({file,records:chunk.length,compressedBytes:zipped.length,compressedSha256:hash(zipped),uncompressedSha256:hash(raw)});
}
const catManifest={
 schemaVersion:1,fifaVersion:17,status:"source-reconciled-catalogue-candidate",
 source:"FifaRosters FIFA 17 FUT Players List, cross-reconciled with pinned roster and historical candidate CSV",
 baseRosterId:"170002",baseRosterPlayerCount:17597,supplementalRosterPlayerCount:extensions.playerCount,
 sourceListingRows:report.sourceListingRows,uniqueItemRecords:report.uniqueItemRecords,
 duplicateListingRowCount:report.duplicateListingRowCount,duplicateSourceItemIdCount:report.duplicateSourceItemIdCount,
 productionCatalogueItems:report.productionCatalogueItems,excludedConcepts:report.excludedConcepts,
 rosterLinked:report.counts.rosterLinked,rosterUnlinked:report.counts.rosterUnlinked,
 eligible75Plus:report.counts.eligible75Plus,eligible75PlusUnlinked:report.counts.eligible75PlusUnlinked,
 eligible75PlusUnclassified:report.counts.eligible75PlusUnclassified,eligible75PlusMissingStats:report.counts.eligible75PlusMissingStats,
 fullNameFallbackCount:pool.entries.filter(x=>x.fullNameSource==="card-display-fallback").length,
 shardFormat:"jsonl.gz",shardSize,recordCount:catalogue.items.length,shards:catalogueShards,
 generatedAt:new Date().toISOString(),
 notes:["One canonical record per exact futid; 25 repeated listing rows are separately documented exact duplicates.","All eligible 75+ items are linked and have every required clue field and exact-version stats.","94 below-75 catalogue records remain without a pinned/supplemental roster link; they are retained and excluded from the draw.","Independent candidate CSV matching is partial; verificationStatus is retained per item and no unsupported verification is claimed."]
};
await write(path.join(catDir,"manifest.json"),JSON.stringify(catManifest,null,2)+"\n");
await write(path.join(catDir,"reconciliation-report.json"),JSON.stringify(report,null,2)+"\n");
await write(path.join(catDir,"duplicate-source-item-ids.json"),JSON.stringify(duplicates,null,2)+"\n");
await write(path.join(catDir,"roster-extensions.json"),JSON.stringify(extensions,null,2)+"\n");
await write(path.join(catDir,"source-lookups.json"),JSON.stringify(lookups,null,2)+"\n");
await write(path.join(catDir,"extraction-summary.json"),JSON.stringify(extraction,null,2)+"\n");

const runtimeFields=["drawId","sourceItemId","playerId","playerName","fullName","fullNameSource","answerAliases","age","position","overall","packGameTier","cardType","cardLabel","itemKind","clubName","leagueName","nationName","faceStats","goalkeeperStats","campaign","campaignDetail","itemVariant","verificationStatus","rosterLinkType"];
const runtimeEntries=pool.entries.map(item=>Object.fromEntries(runtimeFields.filter(k=>item[k]!==undefined).map(k=>[k,item[k]])));
const poolShards=[];
for(let start=0,index=1;start<runtimeEntries.length;start+=shardSize,index++){
 const chunk=runtimeEntries.slice(start,start+shardSize);
 const raw=Buffer.from(JSON.stringify(chunk,null,2)+"\n");
 const file="entries-"+String(index).padStart(3,"0")+".json";
 await write(path.join(poolDir,file),raw);
 poolShards.push({file,entries:chunk.length,bytes:raw.length,sha256:hash(raw)});
}
const verificationCounts={},fullNameSourceCounts={};
for(const entry of runtimeEntries){
 verificationCounts[entry.verificationStatus]=(verificationCounts[entry.verificationStatus]??0)+1;
 fullNameSourceCounts[entry.fullNameSource]=(fullNameSourceCounts[entry.fullNameSource]??0)+1;
}
const poolManifest={
 schemaVersion:1,fifaVersion:17,status:"candidate-awaiting-owner-acceptance",
 eligibilityRule:"Every distinct released FIFA 17 FUT item with its own overall rating >= 75; include normal/base and special items; do not deduplicate by playerId.",
 threshold:{minOverallInclusive:75,packGameTier:"Gold"},
 sourceListingRows:pool.sourceListingRows,uniqueItemRecords:pool.uniqueItemRecords,duplicateListingRowCount:pool.duplicateListingRowCount,
 sourceCatalogueRecordCount:pool.sourceCatalogueRecordCount,eligibleDrawEntryCount:runtimeEntries.length,
 eligibleItemKindCounts:pool.eligibleItemKindCounts,eligibleCardTypeCounts:pool.eligibleCardTypeCounts,
 distinctFootballerCount:pool.distinctFootballerCount,multipleVersionFootballers:pool.multipleVersionFootballers,
 maxVersionsPerPlayer:pool.maxVersionsPerPlayer,excludedBelow75Count:pool.excludedBelow75Count,excludedConceptCount:pool.excludedConceptCount,
 verificationCounts,fullNameSourceCounts,entryFields:runtimeFields,shardFormat:"json-array",shardSize,shards:poolShards,
 generatedAt:new Date().toISOString()
};
await write(path.join(poolDir,"manifest.json"),JSON.stringify(poolManifest,null,2)+"\n");

const familyLines=Object.entries(pool.eligibleCardTypeCounts).sort((a,b)=>b[1]-a[1]).map(([k,v])=>"- "+k+": "+v.toLocaleString("en-US"));
const reportLines=[
"# FIFA 17 FUT catalogue and 75+ draw pool",
"",
"**Status:** Candidate built and validated; awaiting Nik's final acceptance.",
"",
"## Source reconciliation",
"",
"- FifaRosters listing rows: **"+report.sourceListingRows.toLocaleString("en-US")+"**",
"- Distinct exact FUT item IDs: **"+report.uniqueItemRecords.toLocaleString("en-US")+"**",
"- Exact duplicate listing rows: **"+report.duplicateListingRowCount+"** (not counted as separate cards)",
"- Full catalogue records: **"+report.productionCatalogueItems.toLocaleString("en-US")+"**",
"- Base FIFA 17 roster: **17,597** players",
"- Supplemental FUT roster: **"+extensions.playerCount+"** players",
"- Roster-linked catalogue items: **"+report.counts.rosterLinked.toLocaleString("en-US")+"**",
"- Below-75 items still without roster link: **"+report.counts.rosterUnlinked.toLocaleString("en-US")+"** (retained in catalogue, not drawn)",
"",
"## Locked draw rule",
"",
"Every distinct released FIFA 17 FUT item with its own OVR **75 or higher** is eligible. This includes normal/base and special items. Multiple versions of the same player remain separate entries. No deduplication by player ID.",
"",
"## Validated draw pool",
"",
"- **"+runtimeEntries.length.toLocaleString("en-US")+"** eligible item entries",
"- **"+pool.eligibleItemKindCounts.base.toLocaleString("en-US")+"** normal/base items",
"- **"+pool.eligibleItemKindCounts.special.toLocaleString("en-US")+"** special items",
"- **"+pool.distinctFootballerCount.toLocaleString("en-US")+"** distinct footballers",
"- **"+pool.multipleVersionFootballers.toLocaleString("en-US")+"** footballers with multiple eligible versions",
"- Maximum eligible versions for one footballer: **"+pool.maxVersionsPerPlayer+"**",
"- All 4,044 entries have player name, full-name/accepted alias, age, position, club, league, nation and exact-version stats.",
"- Eligible items unlinked to a roster record: **0**",
"- Eligible unclassified items: **0**",
"- Eligible items missing exact-version stats: **0**",
"",
"## Special card families in the 75+ pool",
"",
...familyLines,
"",
"## Verification caveats",
"",
"The FifaRosters source archive provides the item-level catalogue. The historical Kagafy candidate CSV independently matches only a subset of records; each item retains its own verification status. Do not describe all 18,780 records as independently cross-checked. The full catalogue has 94 below-75 items without a base/supplemental roster link; those remain visible and are excluded from the draw. Of the eligible entries, 238 use the exact card display name as the fallback where the pinned roster has no separate full-name value; all retain accepted answer aliases.",
"",
"## Files",
"",
"- data/fifa17/fut-catalogue/manifest.json — complete catalogue index and source coverage.",
"- data/fifa17/fut-catalogue/items-*.jsonl.gz — full item-level records, one canonical record per futid.",
"- data/fifa17/fut-catalogue/reconciliation-report.json — counts and reconciliation.",
"- data/fifa17/fut-catalogue/duplicate-source-item-ids.json — repeated listing evidence.",
"- data/fifa17/fut-catalogue/roster-extensions.json — supplemental players absent from the pinned roster.",
"- data/fifa17/fut-draw-pool/manifest.json — runtime pool rules, counts and shard index.",
"- data/fifa17/fut-draw-pool/entries-*.json — gameplay entries with all clues and stats."
];
await write(path.join(repoRoot,"docs/FIFA17_FUT_DRAW_POOL_REPORT.md"),reportLines.join("\n")+"\n");
console.log(JSON.stringify({catalogueItems:catalogue.items.length,catalogueShards:catalogueShards.length,drawEntries:runtimeEntries.length,drawShards:poolShards.length,base:pool.eligibleItemKindCounts.base,special:pool.eligibleItemKindCounts.special,distinctFootballers:pool.distinctFootballerCount,multipleVersionFootballers:pool.multipleVersionFootballers,rosterLinked:report.counts.rosterLinked,rosterUnlinked:report.counts.rosterUnlinked,fullNameFallback:catManifest.fullNameFallbackCount},null,2));

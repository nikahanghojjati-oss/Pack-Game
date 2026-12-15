#!/usr/bin/env node
import fs from "node:fs/promises";

const ITEMS_PATH="data/fifa17/fifa17-fut-items-reconciled.json";
const OUT="data/fifa17";
const ROSTER_URL="https://raw.githubusercontent.com/nikahanghojjati-oss/Pack-Game/foundation/fifa17-source-import/data/fifa17/players-170002.0aeb6a8d.json";
const EA_URL="https://fifa17.content.easports.com/fifa/fltOnlineAssets/CC8267B6-0817-4842-BB6A-A20F88B05418/2017/fut/items/web/players.json";
const items=JSON.parse(await fs.readFile(ITEMS_PATH,"utf8"));
async function getJson(url){
  const r=await fetch(url,{headers:{"user-agent":"PackGame-FIFA17-Reconciliation/1.0","accept":"application/json"},signal:AbortSignal.timeout(60000)});
  if(!r.ok) throw new Error(`HTTP ${r.status} for ${url}`);
  return r.json();
}
const roster=await getJson(ROSTER_URL);
let ea=null,eaFetchError=null;
try { ea=await getJson(EA_URL); } catch(e) { eaFetchError=String(e); }
const rosterIds=new Set((roster.cols?.id||[]).map(String));
const eaItems=ea?[...(ea.Players||[]),...(ea.LegendsPlayers||[])]:[];
const eaById=new Map(eaItems.filter(x=>x.id!==undefined).map(x=>[String(x.id),x]));
const playerIds=new Set(items.map(x=>String(x.playerId)));
const itemIdMatches=ea?items.filter(x=>eaById.has(String(x.sourceItemId))):[];
const itemIdMissing=ea?items.filter(x=>!eaById.has(String(x.sourceItemId))):[];
const ratingDifferences=[];
for(const x of itemIdMatches){
  const ref=eaById.get(String(x.sourceItemId));
  const eaRating=Number(ref.r);
  if(Number.isFinite(eaRating)&&eaRating!==Number(x.overall))
    ratingDifferences.push({sourceItemId:String(x.sourceItemId),playerId:String(x.playerId),fifaRostersOverall:x.overall,eaRField:eaRating,name:x.playerName,sourceColor:x.sourceColor,campaignLabel:x.campaignLabel});
}
const playerIdMatches=[...playerIds].filter(id=>rosterIds.has(id));
const playerIdMissing=[...playerIds].filter(id=>!rosterIds.has(id));
const eligible=items.filter(x=>x.fifaVersion===17&&Number(x.overall)>=75);
const eligiblePlayerIds=new Set(eligible.map(x=>String(x.playerId)));
const eligibleMissing=[...eligiblePlayerIds].filter(id=>!rosterIds.has(id));
const missingPlayerDetails=playerIdMissing.map(id=>{
 const versions=items.filter(x=>String(x.playerId)===id);
 const first=versions[0]||{};
 return {playerId:id,playerName:first.playerName||null,itemVersions:versions.length,eligible75PlusVersions:versions.filter(x=>Number(x.overall)>=75).length,campaigns:[...new Set(versions.map(x=>x.campaignLabel).filter(Boolean))]};
});
const eligibleMissingDetails=eligibleMissing.map(id=>{
 const versions=eligible.filter(x=>String(x.playerId)===id);
 const first=versions[0]||{};
 return {playerId:id,playerName:first.playerName||null,eligibleItems:versions.map(x=>({sourceItemId:String(x.sourceItemId),overall:x.overall,campaignLabel:x.campaignLabel,sourceColor:x.sourceColor}))};
});
const missingByColor={},missingByCampaign={},eligibleEaMissingByCampaign={};
const eligibleEaMissing=itemIdMissing.filter(x=>x.fifaVersion===17&&Number(x.overall)>=75);
for(const x of eligibleEaMissing){const k=x.campaignLabel||"UNRESOLVED";eligibleEaMissingByCampaign[k]=(eligibleEaMissingByCampaign[k]||0)+1;}
for(const x of itemIdMissing){
 const c=x.sourceColor||"MISSING",f=x.campaignLabel||"UNRESOLVED";
 missingByColor[c]=(missingByColor[c]||0)+1;
 missingByCampaign[f]=(missingByCampaign[f]||0)+1;
}
const ratingDiffByColor={},ratingDiffByCampaign={};
for(const x of ratingDifferences){
 ratingDiffByColor[x.sourceColor]=(ratingDiffByColor[x.sourceColor]||0)+1;
 ratingDiffByCampaign[x.campaignLabel]=(ratingDiffByCampaign[x.campaignLabel]||0)+1;
}
const audit={
 generatedAt:new Date().toISOString(),
 reconciliationStatus:"completed",
 fifaRostersItems:items.length,
 fifaRostersDistinctPlayers:playerIds.size,
 pinnedRosterCount:roster.count,
 pinnedRosterIds:rosterIds.size,
 playerIdsMatchedToPinnedRoster:playerIdMatches.length,
 playerIdsMissingFromPinnedRoster:playerIdMissing.length,
 missingPlayerDetails,
 eligible75PlusItems:eligible.length,
 eligible75PlusDistinctPlayers:eligiblePlayerIds.size,
 eligible75PlusPlayerIdsMissingFromPinnedRoster:eligibleMissing.length,
 eligibleMissingPlayerDetails:eligibleMissingDetails,
 pinnedRosterCoverageNote:"The pinned roster is a standard player-roster source, not a complete FUT item roster. FIFA 17 Icons/Legends and later FUT additions can be absent; all such FUT items remain in the source catalogue and must not be dropped solely for this reason.",
 eaIndexStatus:ea?"available":"unavailable",
 eaIndexFetchError:eaFetchError,
 eaIndexPlayers:ea?.Players?.length||0,
 eaIndexLegends:ea?.LegendsPlayers?.length||0,
 eaIndexTotalItems:eaItems.length,
 exactSourceItemIdMatchesToEA:ea?itemIdMatches.length:null,
 exactSourceItemIdNotFoundInEA:ea?itemIdMissing.length:null,
 eaItemIdMatchRate:ea?Number((itemIdMatches.length/items.length*100).toFixed(2)):null,
 eaItemIdMissingBySourceColor:missingByColor,
 eaItemIdMissingByCampaign:missingByCampaign,
 eligible75PlusItemsMissingFromEA:eligibleEaMissing.length,
 eligible75PlusItemsMissingFromEAByCampaign:eligibleEaMissingByCampaign,
 eligible75PlusItemsMatchedToEA:ea?eligible.length-eligibleEaMissing.length:null,
 eligible75PlusEAItemIdMatchRate:ea?Number(((eligible.length-eligibleEaMissing.length)/eligible.length*100).toFixed(2)):null,
 eaItemIdMissingDetails:itemIdMissing.map(x=>({sourceItemId:String(x.sourceItemId),playerId:String(x.playerId),overall:x.overall,sourceColor:x.sourceColor,campaignLabel:x.campaignLabel,name:x.playerName})),
 eaRatingFieldDifferences:ea?ratingDifferences.length:null,
 eaRatingFieldDifferencesBySourceColor:ratingDiffByColor,
 eaRatingFieldDifferencesByCampaign:ratingDiffByCampaign,
 eaRatingFieldDifferenceSamples:ratingDifferences.slice(0,100),
 eaRatingFieldInterpretation:"EA index field r is retained as a secondary reference but is not treated as the exact FUT item OVR. FifaRosters records the OVR of each individual FUT version; special cards and boosted/updated items can differ from a base-player rating field. Differences are informational and require version-aware interpretation, not automatic rejection."
};
await fs.writeFile(OUT+"/fifa17-fut-cross-source-reconciliation.json",JSON.stringify(audit,null,2)+"\n");
console.log("CROSS-SOURCE RECONCILIATION "+JSON.stringify({
 completed:true,
 fifaRostersItems:audit.fifaRostersItems,
 pinnedRosterIds:audit.pinnedRosterIds,
 playerIdsMatchedToPinnedRoster:audit.playerIdsMatchedToPinnedRoster,
 playerIdsMissingFromPinnedRoster:audit.playerIdsMissingFromPinnedRoster,
 eligible75PlusItems:audit.eligible75PlusItems,
 eligible75PlusDistinctPlayers:audit.eligible75PlusDistinctPlayers,
 eligible75PlusPlayerIdsMissingFromPinnedRoster:audit.eligible75PlusPlayerIdsMissingFromPinnedRoster,
 eaIndexStatus:audit.eaIndexStatus,
 eaIndexTotalItems:audit.eaIndexTotalItems,
 exactSourceItemIdMatchesToEA:audit.exactSourceItemIdMatchesToEA,
 exactSourceItemIdNotFoundInEA:audit.exactSourceItemIdNotFoundInEA,
 eaItemIdMatchRate:audit.eaItemIdMatchRate,
 eaRatingFieldDifferences:audit.eaRatingFieldDifferences
}));

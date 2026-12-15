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
// The pinned player roster is required for player-identity coverage.
// The legacy EA item index is an independent optional check: its retirement
// must not prevent the roster reconciliation from completing.
const roster=await getJson(ROSTER_URL);
let ea=null,eaFetchError=null;
try { ea=await getJson(EA_URL); } catch(e) { eaFetchError=String(e); }
const rosterIds=new Set((roster.cols?.id||[]).map(String));
const eaItems=ea?[...(ea.Players||[]),...(ea.LegendsPlayers||[])]:[];
const eaById=new Map(eaItems.filter(x=>x.id!==undefined).map(x=>[String(x.id),x]));
const playerIds=new Set(items.map(x=>String(x.playerId)));
const itemIdMatches=ea?items.filter(x=>eaById.has(String(x.sourceItemId))):[];
const itemIdMissing=ea?items.filter(x=>!eaById.has(String(x.sourceItemId))):[];
const ratingConflicts=[];
for(const x of itemIdMatches){
  const ref=eaById.get(String(x.sourceItemId));
  const eaRating=Number(ref.r);
  if(Number.isFinite(eaRating)&&eaRating!==Number(x.overall))
    ratingConflicts.push({sourceItemId:x.sourceItemId,playerId:x.playerId,fifaRostersOverall:x.overall,eaOverall:eaRating,name:x.playerName});
}
const playerIdMatches=[...playerIds].filter(id=>rosterIds.has(id));
const playerIdMissing=[...playerIds].filter(id=>!rosterIds.has(id));
const eligible=items.filter(x=>x.fifaVersion===17&&Number(x.overall)>=75);
const eligiblePlayerIds=new Set(eligible.map(x=>String(x.playerId)));
const eligibleMissing=[...eligiblePlayerIds].filter(id=>!rosterIds.has(id));
const audit={
 generatedAt:new Date().toISOString(),
 fifaRostersItems:items.length,
 fifaRostersDistinctPlayers:playerIds.size,
 pinnedRosterCount:roster.count,
 pinnedRosterIds:rosterIds.size,
 playerIdsMatchedToPinnedRoster:playerIdMatches.length,
 playerIdsMissingFromPinnedRoster:playerIdMissing.length,
 missingPlayerIds:playerIdMissing,
 eligible75PlusItems:eligible.length,
 eligible75PlusDistinctPlayers:eligiblePlayerIds.size,
 eligible75PlusPlayerIdsMissingFromPinnedRoster:eligibleMissing.length,
 eligibleMissingPlayerIds:eligibleMissing,
 eaIndexStatus:ea?"available":"unavailable",
 eaIndexFetchError:eaFetchError,
 eaIndexPlayers:ea?.Players?.length||0,
 eaIndexLegends:ea?.LegendsPlayers?.length||0,
 eaIndexTotalItems:eaItems.length,
 exactSourceItemIdMatchesToEA:ea?itemIdMatches.length:null,
 exactSourceItemIdNotFoundInEA:ea?itemIdMissing.length:null,
 eaItemIdMissingSamples:itemIdMissing.slice(0,50).map(x=>({sourceItemId:x.sourceItemId,playerId:x.playerId,overall:x.overall,sourceColor:x.sourceColor,name:x.playerName})),
 eaRatingConflicts:ea?ratingConflicts.length:null,
 eaRatingConflictSamples:ratingConflicts.slice(0,100)
};
await fs.writeFile(OUT+"/fifa17-fut-cross-source-reconciliation.json",JSON.stringify(audit,null,2)+"\n");
console.log("CROSS-SOURCE RECONCILIATION "+JSON.stringify({
 completed: true,
 fifaRostersItems:audit.fifaRostersItems,
 pinnedRosterIds:audit.pinnedRosterIds,
 playerIdsMatchedToPinnedRoster:audit.playerIdsMatchedToPinnedRoster,
 playerIdsMissingFromPinnedRoster:audit.playerIdsMissingFromPinnedRoster,
 eligible75PlusItems:audit.eligible75PlusItems,
 eligible75PlusDistinctPlayers:audit.eligible75PlusDistinctPlayers,
 eaIndexStatus:audit.eaIndexStatus,
 eaIndexTotalItems:audit.eaIndexTotalItems,
 exactSourceItemIdMatchesToEA:audit.exactSourceItemIdMatchesToEA,
 exactSourceItemIdNotFoundInEA:audit.exactSourceItemIdNotFoundInEA,
 eaRatingConflicts:audit.eaRatingConflicts
}));

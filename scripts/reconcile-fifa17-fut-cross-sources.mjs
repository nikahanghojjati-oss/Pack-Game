#!/usr/bin/env node
import fs from "node:fs/promises";

const ITEMS_PATH="data/fifa17/fifa17-fut-items-reconciled.json";
const OUT="data/fifa17";
const ROSTER_URL="https://raw.githubusercontent.com/nikahanghojjati-oss/Pack-Game/foundation/fifa17-source-import/data/fifa17/players-170002.0aeb6a8d.json";
const EA_URL="https://fifa17.content.easports.com/fifa/fltOnlineAssets/CC8267B6-0817-4842-BB6A-A20F88B05418/2017/fut/items/web/players.json";
const KAGAFY_URL="https://raw.githubusercontent.com/kafagy/fifa-FUT-Data/master/FIFA17.csv";
// Cross-source coverage is diagnostic: missing entries in a secondary source never delete FifaRosters FUT versions.
const items=JSON.parse(await fs.readFile(ITEMS_PATH,"utf8"));
async function getText(url){const r=await fetch(url,{headers:{"user-agent":"PackGame-FIFA17-Reconciliation/1.0"},signal:AbortSignal.timeout(60000)});if(!r.ok)throw new Error(`HTTP ${r.status} for ${url}`);return r.text();}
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
const fifaItemIds=new Set(items.map(x=>String(x.sourceItemId)));
const eaIndexExtras=eaItems.filter(x=>x.id!==undefined&&!fifaItemIds.has(String(x.id)));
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
let kagafyAudit={status:"unavailable",fetchError:null};
try {
 const csvText=await getText(KAGAFY_URL);
 function parseCSV(text){
  const out=[];let row=[],field="",quoted=false;
  for(let i=0;i<text.length;i++){const ch=text[i];
   if(quoted){if(ch==='"'&&text[i+1]==='"'){field+='"';i++;}else if(ch==='"')quoted=false;else field+=ch;}
   else if(ch==='"')quoted=true;else if(ch===","){row.push(field);field="";}
   else if(ch==="\n"){row.push(field.replace(/\r$/,""));out.push(row);row=[];field="";}
   else field+=ch;
  }
  if(field.length||row.length){row.push(field.replace(/\r$/,""));out.push(row);}
  return out;
 }
 const parsed=parseCSV(csvText),headers=parsed[0]||[];
 const csvRows=parsed.slice(1).map(a=>Object.fromEntries(headers.map((h,i)=>[h,a[i]??""])));
 const csv75=csvRows.filter(x=>Number(x.RATING)>=75);
 const normName=v=>String(v||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
 const surname=v=>normName(String(v||"").trim().split(/\s+/).at(-1));
 const signature=(name,rating,position)=>[surname(name),String(rating),normName(position)].join("|");
 const counts=new Map();
 for(const x of csv75){const k=signature(x.NAME,x.RATING,x.POSITION);counts.set(k,(counts.get(k)||0)+1);}
 const unmatchedFifa=[];
 let matched=0;
 for(const x of eligible){
  const k=signature(x.playerName,x.overall,x.position),n=counts.get(k)||0;
  if(n){matched++;counts.set(k,n-1);}
  else unmatchedFifa.push({sourceItemId:String(x.sourceItemId),playerId:String(x.playerId),name:x.playerName,overall:x.overall,position:x.position,campaignLabel:x.campaignLabel,sourceColor:x.sourceColor});
 }
 const remaining=[...counts.values()].reduce((a,b)=>a+b,0);
 const leftover=new Map(counts),unmatchedKagafy=[];
 for(const x of csv75){const k=signature(x.NAME,x.RATING,x.POSITION),n=leftover.get(k)||0;
  if(n){unmatchedKagafy.push({name:x.NAME,rating:Number(x.RATING),position:x.POSITION,club:x.CLUB,league:x.LEAGUE});leftover.set(k,n-1);}
 }
 const eaNorm=v=>String(v||"").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
 const eaCandidatesForKagafy=unmatchedKagafy.map(k=>{
  const kn=eaNorm(k.name.replace(/\.\.\.$/,""));
  const candidates=eaItems.filter(e=>{
   if(Number(e.r)!==Number(k.rating)) return false;
   const en=eaNorm([e.f,e.l].filter(Boolean).join(" "));
   const ec=eaNorm(e.c||"");
   return (kn.length>=4&&(en.startsWith(kn)||ec.startsWith(kn))) ||
          (eaNorm(e.l||"")===eaNorm(k.name)&&kn.length>=4);
  }).map(e=>({eaResourceId:String(e.id),firstName:e.f,lastName:e.l,cardName:e.c||null,eaRating:e.r,alreadyInFifaRosters:fifaItemIds.has(String(e.id))}));
  return {kagafyName:k.name,rating:k.rating,position:k.position,club:k.club,candidateCount:candidates.length,candidates:candidates.slice(0,10)};
 });
 const eaUniqueKagafyMatches=eaCandidatesForKagafy.filter(x=>x.candidateCount===1).length;
 const eaMultipleKagafyMatches=eaCandidatesForKagafy.filter(x=>x.candidateCount>1).length;
 const eaNoKagafyMatches=eaCandidatesForKagafy.filter(x=>x.candidateCount===0).length;
 const byCampaign={};
 for(const x of unmatchedFifa){const k=x.campaignLabel||"UNRESOLVED";byCampaign[k]=(byCampaign[k]||0)+1;}
 kagafyAudit={
  status:"available",
  repository:"kafagy/fifa-FUT-Data",
  csvRows:csvRows.length,
  csv75PlusRows:csv75.length,
  fifaRosters75PlusItems:eligible.length,
  multisetMatchesByNormalizedSurnameRatingPosition:matched,
  fifaRosters75PlusUnmatched:unmatchedFifa.length,
  kagafy75PlusUnmatched:remaining,
  unmatchedKagafyRows:unmatchedKagafy,
  unmatchedKagafySamples:unmatchedKagafy.slice(0,150),
  eaNameRatingUniqueMatchesForKagafyExtras:eaUniqueKagafyMatches,
  eaNameRatingMultipleMatchesForKagafyExtras:eaMultipleKagafyMatches,
  eaNameRatingNoMatchesForKagafyExtras:eaNoKagafyMatches,
  eaNameRatingCandidateMatchesForAllKagafyUnmatched:eaCandidatesForKagafy,
  eaNameRatingCandidateMatchesForKagafyExtras:eaCandidatesForKagafy.slice(0,150),
  fifaRosters75PlusMatchRate:Number((matched/eligible.length*100).toFixed(2)),
  unmatchedFifaRostersByCampaign:byCampaign,
  unmatchedFifaRostersItems:unmatchedFifa,
  unmatchedFifaRostersSamples:unmatchedFifa.slice(0,150),
  comparisonLimit:"The CSV has no exact FUT item IDs or card-family field. This is a multiset comparison by normalized surname + item OVR + position, useful for coverage review but not proof of exact item-version identity. Do not discard unmatched FifaRosters items based on this comparison."
 };
} catch(e){kagafyAudit.fetchError=String(e);}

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
 eaIndexObjectFields:eaItems[0]?Object.keys(eaItems[0]):[],
 eaIndexItemsNotInFifaRostersCount:eaIndexExtras.length,
 eaIndexItemsNotInFifaRostersSamples:eaIndexExtras.slice(0,40),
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
 kagafyAudit,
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

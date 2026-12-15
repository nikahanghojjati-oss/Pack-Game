#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

function parseCsv(text) {
  const rows=[]; let row=[],field="",quoted=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(quoted){if(c==='"'&&text[i+1]==='"'){field+='"';i++;}else if(c==='"')quoted=false;else field+=c;}
    else if(c==='"')quoted=true;
    else if(c===","){row.push(field);field="";}
    else if(c==="\n"){row.push(field.replace(/\r$/,""));rows.push(row);row=[];field="";}
    else field+=c;
  }
  if(field.length||row.length){row.push(field.replace(/\r$/,""));rows.push(row);}
  if(quoted)throw new Error("Candidate CSV ends inside a quoted field.");
  return rows;
}
function normalizeName(value){
  return String(value??"").normalize("NFKD").replace(/\p{Diacritic}/gu,"")
    .toLowerCase().replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
}
function surnameCore(value){
  return normalizeName(String(value??"").replace(/^[a-z]\.\s*/i,""));
}
function statsKey(item){
  const s=item.faceStats;
  if(!s)return null;
  const keys=["pace","shooting","passing","dribbling","defending","physical"];
  if(!keys.every(k=>Number.isInteger(s[k])))return null;
  return [item.overall,item.position,...keys.map(k=>s[k])].join("|");
}
function parseCandidates(csvText){
  const rows=parseCsv(csvText);
  const headers=rows.shift();
  const ix=Object.fromEntries(headers.map((h,i)=>[h,i]));
  const required=["NAME","CLUB","LEAGUE","POSITION","RATING","PACE","SHOOTING","PASSING","DRIBBLING","DEFENDING","PHYSICAL"];
  for(const name of required)if(ix[name]===undefined)throw new Error("Missing candidate CSV column "+name);
  return rows.map((cells,index)=>({
    sourceRow:index+2,
    playerName:cells[ix.NAME]?.trim()??"",
    clubName:cells[ix.CLUB]?.trim()??"",
    leagueName:cells[ix.LEAGUE]?.trim()??"",
    position:cells[ix.POSITION]?.trim()??"",
    overall:Number(cells[ix.RATING]),
    faceStats:{
      pace:Number(cells[ix.PACE]),shooting:Number(cells[ix.SHOOTING]),passing:Number(cells[ix.PASSING]),
      dribbling:Number(cells[ix.DRIBBLING]),defending:Number(cells[ix.DEFENDING]),physical:Number(cells[ix.PHYSICAL])
    }
  }));
}
function buildRosterMap(roster,extensions=[]){
  const cols=roster?.cols;
  if(!cols?.id||!cols?.n||!cols?.f)throw new Error("Pinned roster is missing required aligned columns.");
  const map=new Map();
  for(let i=0;i<cols.id.length;i++){
    const id=String(cols.id[i]);
    const clubId=Number(cols.c?.[i]);
    const nationId=Number(cols.na?.[i]);
    const club=roster.clubs?.[clubId]??null;
    const leagueId=club?.[1]??null;
    map.set(id,{
      playerId:id,
      displayName:cols.n[i]??null,
      fullName:cols.f[i]??cols.n[i]??null,
      age:Number.isInteger(cols.a?.[i])?cols.a[i]:null,
      rosterClubId:Number.isInteger(clubId)?clubId:null,
      rosterClubName:club?.[0]??null,
      rosterLeagueId:leagueId,
      rosterLeagueName:leagueId==null?null:roster.leagues?.[leagueId]??null,
      rosterNationId:Number.isInteger(nationId)?nationId:null,
      rosterNationName:Number.isInteger(nationId)?roster.nations?.[nationId]??null:null
    });
  }
  for(const extension of extensions){
    const id=String(extension.playerId??"");
    if(!id||map.has(id))continue;
    map.set(id,{
      playerId:id,
      displayName:extension.displayName??extension.playerName??extension.fullName??null,
      fullName:extension.fullName??null,
      age:Number.isInteger(extension.age)?extension.age:null,
      rosterClubId:extension.clubId??null,
      rosterClubName:extension.clubName??null,
      rosterLeagueId:extension.leagueId??null,
      rosterLeagueName:extension.leagueName??null,
      rosterNationId:extension.nationId??null,
      rosterNationName:extension.nationName??null,
      source:"FifaRosters FUT roster extension",
      sourceName:extension.sourceName??"FifaRosters FIFA 17 player detail",
      sourceUrl:extension.sourceUrl??null,
      retrievedAt:extension.retrievedAt??null
    });
  }
  return map;
}

export function reconcileSources(fifaRows, roster, candidates, lookups=null, extractionSummary=null, extensions=[]){
  const rosterMap=buildRosterMap(roster,extensions);
  const candidateIndex=new Map();
  for(const candidate of candidates){
    const key=statsKey(candidate);
    if(key){if(!candidateIndex.has(key))candidateIndex.set(key,[]);candidateIndex.get(key).push(candidate);}
  }
  const seen=new Map();
  const catalogueItems=[];
  const excludedConcepts=[];
  const unresolved=[];
  const counts={
    totalSourceRows:fifaRows.length,productionCatalogueItems:0,excludedConcepts:0,
    missingSourceItemId:0,duplicateSourceItemIds:0,rosterLinked:0,rosterUnlinked:0,
    eligible75Plus:0,eligible75PlusUnlinked:0,eligible75PlusUnclassified:0,eligible75PlusMissingStats:0,
    candidateCrossChecked:0,candidateStatsOnly:0,candidateAmbiguous:0,candidateNoMatch:0,
    baseItems:0,specialItems:0,goalkeepers:0
  };
  const byCardType={},byCardLabel={},byCandidateStatus={};
  for(const item of fifaRows){
    const sourceItemId=String(item.sourceItemId??"").trim();
    if(!sourceItemId){counts.missingSourceItemId++;unresolved.push({reason:"missing-source-item-id",item});continue;}
    if(seen.has(sourceItemId)){counts.duplicateSourceItemIds++;unresolved.push({reason:"duplicate-source-item-id",sourceItemId,first:seen.get(sourceItemId),item});continue;}
    seen.set(sourceItemId,item.sourceGlobalRow??item.sourcePage??null);
    const isConcept=item.releaseStatus==="concept"||item.cardType==="Concept"||/concept/i.test(item.cardLabel??"");
    if(isConcept){excludedConcepts.push(item);counts.excludedConcepts++;continue;}
    const rosterRecord=rosterMap.get(String(item.playerId??""));
    const rosterLinkStatus=rosterRecord?"linked":"unresolved";
    if(rosterRecord)counts.rosterLinked++;else counts.rosterUnlinked++;
    const matchKey=statsKey(item);
    const statMatches=matchKey?candidateIndex.get(matchKey)??[]:[];
    const sourceCore=surnameCore(item.playerName);
    const rosterCore=surnameCore(rosterRecord?.displayName);
    const nameMatches=statMatches.filter(c=>{
      const candidateName=normalizeName(c.playerName);
      return candidateName===normalizeName(item.playerName) ||
        (sourceCore.length>2&&(candidateName.endsWith(sourceCore)||sourceCore.endsWith(candidateName))) ||
        (rosterCore.length>2&&(candidateName.endsWith(rosterCore)||rosterCore.endsWith(candidateName)));
    });
    let candidateMatchStatus="no-match",candidate=null;
    if(nameMatches.length===1){candidateMatchStatus="exact-stats-and-name";candidate=nameMatches[0];counts.candidateCrossChecked++;}
    else if(nameMatches.length>1){candidateMatchStatus="ambiguous-name-match";counts.candidateAmbiguous++;}
    else if(statMatches.length===1){candidateMatchStatus="stats-only-match";candidate=statMatches[0];counts.candidateStatsOnly++;}
    else if(statMatches.length>1){candidateMatchStatus="ambiguous-stats-match";counts.candidateAmbiguous++;}
    else if(item.position==="GK"){candidateMatchStatus="not-comparable-goalkeeper";counts.candidateNoMatch++;}
    else {counts.candidateNoMatch++;}
    byCandidateStatus[candidateMatchStatus]=(byCandidateStatus[candidateMatchStatus]??0)+1;
    const overall=Number(item.overall);
    if(overall>=75){
      counts.eligible75Plus++;
      if(rosterLinkStatus!=="linked")counts.eligible75PlusUnlinked++;
      if(item.cardType==="Unclassified")counts.eligible75PlusUnclassified++;
      if(item.position==="GK"?!item.goalkeeperStats:!item.faceStats)counts.eligible75PlusMissingStats++;
    }
    if(item.itemKind==="base")counts.baseItems++;
    else if(item.itemKind==="special")counts.specialItems++;
    if(item.position==="GK")counts.goalkeepers++;
    byCardType[item.cardType??"Unclassified"]=(byCardType[item.cardType??"Unclassified"]??0)+1;
    byCardLabel[item.cardLabel??"Unlabelled"]=(byCardLabel[item.cardLabel??"Unlabelled"]??0)+1;
    const clubLookup=lookups?.clubById?.[String(item.clubId??"")]??null;
    const leagueLookup=lookups?.leagueById?.[String(item.leagueId??"")]??null;
    const nationLookup=lookups?.nationById?.[String(item.nationId??"")]??null;
    const dataSources=[...(item.dataSources??[])];
    for(const lookup of [clubLookup,leagueLookup,nationLookup].filter(Boolean)){
      dataSources.push({sourceName:lookup.sourceName??"FifaRosters FIFA 17 item detail lookup",sourceUrl:lookup.sourceUrl,retrievedAt:lookups.generatedAt?.slice(0,10)??"2026-12-15",fieldsSupported:["clubName","leagueName","nationName"],confidence:"high"});
    }
    if(candidateMatchStatus==="exact-stats-and-name"&&candidate){
      dataSources.push({
        sourceName:"kafagy/fifa-FUT-Data FIFA17.csv",
        sourceUrl:"https://github.com/kafagy/fifa-FUT-Data/blob/master/FIFA17.csv",
        retrievedAt:"2018-09-19",
        fieldsSupported:["playerName","clubName","leagueName","position","overall","pace","shooting","passing","dribbling","defending","physical"],
        confidence:"medium"
      });
    }
    const rosterFullName=typeof rosterRecord?.fullName==="string"&&rosterRecord.fullName.trim()?rosterRecord.fullName.trim():null;
    const resolvedFullName=rosterFullName??item.playerName??null;
    const fullNameSource=rosterFullName?(rosterRecord?.source==="FifaRosters FUT roster extension"?"fut-roster-extension":"pinned-roster"):"card-display-fallback";
    if(rosterRecord?.sourceUrl){
      dataSources.push({sourceName:rosterRecord.sourceName??"FifaRosters FUT roster extension",sourceUrl:rosterRecord.sourceUrl,retrievedAt:rosterRecord.retrievedAt??lookups?.generatedAt?.slice(0,10)??"2026-12-15",fieldsSupported:["fullName","age"],confidence:"high"});
    }
    const record={
      cardId:"fifa17-fifarosters-"+sourceItemId,
      sourceItemId,
      playerId:String(item.playerId??""),
      playerName:item.playerName??rosterRecord?.displayName??rosterRecord?.fullName??"Unresolved player",
      fullName:resolvedFullName,
      fullNameSource,
      playerDisplayName:item.playerName??null,
      rosterDisplayName:rosterRecord?.displayName??null,
      fifaVersion:17,
      cardType:item.cardType??"Unclassified",
      cardLabel:item.cardLabel??null,
      overall,
      position:item.position??null,
      faceStats:item.faceStats??null,
      goalkeeperStats:item.goalkeeperStats??null,
      clubId:item.clubId??null,
      leagueId:item.leagueId??null,
      nationId:item.nationId??null,
      clubName:clubLookup?.name??rosterRecord?.rosterClubName??null,
      leagueName:leagueLookup?.name??rosterRecord?.rosterLeagueName??null,
      nationName:nationLookup?.name??rosterRecord?.rosterNationName??null,
      itemLookupStatus:(clubLookup?.name||rosterRecord?.rosterClubName)&&(leagueLookup?.name||rosterRecord?.rosterLeagueName)&&(nationLookup?.name||rosterRecord?.rosterNationName)?"complete":"missing",
      age:rosterRecord?.age??null,
      rosterClubId:rosterRecord?.rosterClubId??null,
      rosterClubName:rosterRecord?.rosterClubName??null,
      rosterLeagueId:rosterRecord?.rosterLeagueId??null,
      rosterLeagueName:rosterRecord?.rosterLeagueName??null,
      rosterNationId:rosterRecord?.rosterNationId??null,
      rosterNationName:rosterRecord?.rosterNationName??null,
      campaign:item.cardType==="Regular"?null:item.cardType??null,
      campaignDetail:item.cardLabel??null,
      itemVariant:item.cardLabel??null,
      sourceColor:item.sourceColor??null,
      itemKind:item.itemKind??"unclassified",
      releaseStatus:"source-listed",
      rosterLinkStatus,
      rosterLinkType:rosterRecord?.source==="FifaRosters FUT roster extension"?"fut-extension":rosterRecord?"base-roster":null,
      rosterLinkSource:rosterRecord?.sourceUrl??null,
      candidateMatchStatus,
      candidateSourceRow:candidate?.sourceRow??null,
      dataSources,
      verificationStatus:candidateMatchStatus==="exact-stats-and-name"?"cross-checked":"source-transcribed",
      verificationNotes:candidateMatchStatus==="exact-stats-and-name"
        ?"Exact overall, position, six face stats and normalized player-name/surname match to the historical Kagafy candidate row."
        :candidateMatchStatus==="stats-only-match"?"Exact overall, position and six face stats matched a candidate row, but player name was not independently resolved."
        :candidateMatchStatus.startsWith("ambiguous")?"Multiple candidate rows matched; kept source-transcribed pending manual reconciliation."
        :"FifaRosters item-level source capture; independent candidate match not established.",
      artwork:{assetKey:null,sourceUrl:null,sourceName:null,rightsStatus:"unknown"},
      sourcePage:item.sourcePage??null,
      sourcePageRow:item.sourcePageRow??null,
      sourceGlobalRow:item.sourceGlobalRow??null,
      sourcePageUrl:item.sourcePageUrl??null,
      sourcePageSha256:item.sourcePageSha256??null,
      sourceItemUrl:item.sourceItemUrl??null,
      sourceColor:item.sourceColor??null,
      sourceCardClasses:item.sourceCardClasses??[],
      sourceRowParseStatus:item.sourceRowParseStatus??"unknown"
    };
    catalogueItems.push(record);
  }
  counts.productionCatalogueItems=catalogueItems.length;
  const report={
    schemaVersion:1,fifaVersion:17,status:"reconciled-source-candidate-catalogue-not-yet-accepted",
    sourceRows:fifaRows.length,uniqueItemRecords:fifaRows.length,
    sourceListingRows:extractionSummary?.rowsCaptured??fifaRows.length,
    duplicateListingRowCount:extractionSummary?.duplicateListingRowCount??0,
    duplicateSourceItemIdCount:extractionSummary?.duplicateSourceItemIdCount??0,
    extractionCompleteness:extractionSummary?.completenessChecks??null,
    productionCatalogueItems:catalogueItems.length,
    excludedConcepts:excludedConcepts.length,unresolvedRecords:unresolved.length,
    counts,byCardType,byCardLabel,byCandidateStatus,
    sourceCoverage:{
      sourceItemIds:seen.size,
      uniqueRosterIds:rosterMap.size,
      sourceRowsWithPlayerId:fifaRows.filter(x=>x.playerId).length,
      sourceRowsWithRosterLink:counts.rosterLinked,
      sourceRowsWithoutRosterLink:counts.rosterUnlinked
    },
    acceptanceWarnings:[
      "Source-list extraction must be complete and all source item IDs unique.",
      "Unclassified card labels must be reviewed before Stage 2 acceptance.",
      "75+ items must all have roster links and complete outfield or goalkeeper clue stats before draw-pool generation.",
      "Item-specific club and league names remain unresolved until the FifaRosters ID lookup enrichment is completed.",
      "Candidate matches are corroboration, not a substitute for exact item identity or campaign label evidence."
    ],
    items:catalogueItems
  };
  return {catalogue:report,excludedConcepts,unresolved};
}

async function main(){
  const [itemsPath,csvPath,rosterPath,outPath,reportPath,lookupPath,summaryPath,extensionPath]=process.argv.slice(2);
  if(!itemsPath||!csvPath||!rosterPath||!outPath||!reportPath){
    console.error("Usage: node scripts/reconcile-fifa17-fut-sources.mjs <fifarosters-items.jsonl> <kafagy.csv> <pinned-roster.json> <catalogue.json> <report.json> [lookups.json] [extraction-summary.json] [roster-extensions.json]");
    process.exit(2);
  }
  const rows=(await fs.readFile(itemsPath,"utf8")).split(/\r?\n/).filter(Boolean).map(x=>JSON.parse(x));
  const candidates=parseCandidates(await fs.readFile(csvPath,"utf8"));
  const roster=JSON.parse(await fs.readFile(rosterPath,"utf8"));
  const lookups=lookupPath?JSON.parse(await fs.readFile(lookupPath,"utf8")):null;
  const extractionSummary=summaryPath?JSON.parse(await fs.readFile(summaryPath,"utf8")):null;
  const extensions=extensionPath?(JSON.parse(await fs.readFile(extensionPath,"utf8")).players??[]):[];
  const result=reconcileSources(rows,roster,candidates,lookups,extractionSummary,extensions);
  await fs.writeFile(outPath,JSON.stringify(result.catalogue,null,2)+"\n");
  await fs.writeFile(reportPath,JSON.stringify({
    ...result.catalogue,
    items:undefined,
    excludedConcepts:result.excludedConcepts.map(x=>({sourceItemId:x.sourceItemId,playerId:x.playerId,playerName:x.playerName,overall:x.overall,cardLabel:x.cardLabel})),
    unresolved:result.unresolved.map(x=>({reason:x.reason,sourceItemId:x.sourceItemId??x.item?.sourceItemId,sourcePage:x.item?.sourcePage}))
  },null,2)+"\n");
  console.log(JSON.stringify({
    sourceRows:result.catalogue.sourceRows,
    productionCatalogueItems:result.catalogue.productionCatalogueItems,
    eligible75Plus:result.catalogue.counts.eligible75Plus,
    rosterLinked:result.catalogue.counts.rosterLinked,
    rosterUnlinked:result.catalogue.counts.rosterUnlinked,
    candidateCrossChecked:result.catalogue.counts.candidateCrossChecked,
    candidateStatsOnly:result.catalogue.counts.candidateStatsOnly,
    candidateAmbiguous:result.catalogue.counts.candidateAmbiguous,
    candidateNoMatch:result.catalogue.counts.candidateNoMatch,
    eligible75PlusUnclassified:result.catalogue.counts.eligible75PlusUnclassified,
    eligible75PlusMissingStats:result.catalogue.counts.eligible75PlusMissingStats
  },null,2));
}
if(import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
  main().catch(e=>{console.error(e.stack??String(e));process.exit(1);});
}

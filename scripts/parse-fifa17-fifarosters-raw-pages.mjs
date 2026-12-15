#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { gunzipSync } from "node:zlib";

const FIELDS=["pace","shooting","passing","dribbling","defending","physical"];
const GK_FIELDS=["diving","handling","kicking","reflexes","speed","positioning"];
const STAT_LABELS={PAC:"pace",SHO:"shooting",PAS:"passing",DRI:"dribbling",DEF:"defending",PHY:"physical"};
const GK_LABELS={DIV:"diving",HAN:"handling",KIC:"kicking",REF:"reflexes",SPD:"speed",POS:"positioning"};
function decodeEntities(s){return String(s??"").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&nbsp;/g," ").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n))).replace(/&#x([\da-f]+);/gi,(_,n)=>String.fromCodePoint(parseInt(n,16)));}
function stripTags(s){return decodeEntities(String(s??"").replace(/<script\b[\s\S]*?<\/script>/gi," ").replace(/<style\b[\s\S]*?<\/style>/gi," ").replace(/<[^>]*>/g," ")).replace(/[\s\u00a0]+/g," ").trim();}
function parseAttributes(tag){const out={};for(const m of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g))out[m[1]]=decodeEntities(m[2]??m[3]??"");return out;}
function classText(html,className){const re=new RegExp("<([a-z0-9]+)\\b(?=[^>]*\\bclass=\"[^\"]*\\b"+className+"\\b[^\"]*\")[^>]*>([\\s\\S]*?)<\\/\\1>","i");const m=html.match(re);return m?stripTags(m[2]):null;}
function imageRecords(block){return [...block.matchAll(/<img\b[^>]*>/gi)].map(m=>parseAttributes(m[0]));}
function imageId(images,folder){for(const img of images){const m=(img.src??"").match(new RegExp("/"+folder+"/fifa17/(\\d+)\\.png(?:\\?|$)","i"));if(m)return m[1];}return null;}
function labelFromAlt(alt){if(!alt)return null;const match=String(alt).match(/\sFIFA 17\s(.+)$/i);return match?match[1].trim()||null:null;}
function classifyLabel(label){
 if(!label)return "Unclassified";
 const rules=[
  [/^non[- ]?rare\s|^rare\s/i,"Regular"],
  [/team of the week|\btotw\b/i,"Team of the Week"],
  [/team of the year|\btoty\b/i,"Team of the Year"],
  [/team of the season|\btots\b/i,"Team of the Season"],
  [/confederation.*motm|confederation.*man of the match|\bcmotm\b/i,"Confederation MOTM"],
  [/international.*motm|international.*man of the match|int(?:'|’)l.*man of the match|intl.*man of the match|\bimotm\b/i,"International MOTM"],
  [/man of the match|\bmotm\b/i,"Man of the Match"],
  [/record breaker/i,"Record Breaker"],
  [/fut birthday/i,"FUT Birthday"],
  [/futties winner/i,"FUTTIES Winner"],
  [/futties nominee/i,"FUTTIES Nominee"],
  [/futties/i,"FUTTIES Nominee"],
  [/legend/i,"Legend"],
  [/hero/i,"Hero"],
  [/award winner/i,"Award Winner"],
  [/player of the month|\bpotm\b/i,"POTM"],
  [/player of the year|player of the season|\bpoty\b/i,"POTY"],
  [/ones to watch|\botw\b/i,"Ones to Watch"],
  [/ultimate scream|halloween/i,"Halloween"],
  [/movember/i,"Movember"],
  [/green team|st\.? patrick/i,"St. Patrick's Day"],
  [/team of the group stage|group stage|\btogs\b/i,"Team of the Group Stage"],
  [/team of the knockout stage|knockout stage/i,"Team of the Knockout Stage"],
  [/team of the tournament|\btott\b/i,"Team of the Tournaments"],
  [/journey|story mode/i,"The Journey Reward"],
  [/fut champions/i,"FUT Champions Reward"],
  [/squad builder|premium sbc|\bsbc\b/i,"SBC Reward"],
  [/pro player/i,"Pro Player"],
  [/concept/i,"Concept"]
 ];
 for(const [re,type] of rules)if(re.test(label))return type;
 return "Unclassified";
}
function parsePlayerBlocks(html){
 const starts=[...html.matchAll(/<div\b(?=[^>]*\bclass="[^"]*\bplayer\b[^"]*")[^>]*>/gi)];
 const records=[];
 for(let i=0;i<starts.length;i++){
  const block=html.slice(starts[i].index,starts[i+1]?.index??html.length);
  const attrs=parseAttributes(starts[i][0]);
  const anchor=(block.match(/<a\b[^>]*class=["'][^"']*\bplayercard\b[^"']*["'][^>]*>/i)||[])[0]??"";
  const anchorAttrs=parseAttributes(anchor);
  const cardClasses=(anchorAttrs.class??"").split(/\s+/).filter(Boolean);
  const playerName=classText(block,"playercard-name");
  const rating=Number(attrs["data-original-overall"]??classText(block,"playercard-rating"));
  const position=attrs["data-original-position"]??classText(block,"playercard-position");
  const images=imageRecords(block);
  const playerImage=images.find(x=>(x.alt??"").includes("FIFA 17"))??null;
  const cardLabel=labelFromAlt(playerImage?.alt??"");
  const stats={},gkStats={};
  for(const m of block.matchAll(/<div\b(?=[^>]*\bclass=["'][^"']*\bplayercard-attr\d+\b[^"']*["'])[^>]*>([\s\S]*?)<\/div>/gi)){
   const label=classText(m[1],"fut-label"),value=Number(classText(m[1],"fut-rating"));
   if(label&&Number.isInteger(value)){if(STAT_LABELS[label])stats[STAT_LABELS[label]]=value;if(GK_LABELS[label])gkStats[GK_LABELS[label]]=value;}
  }
  const href=anchorAttrs.href??"",itemUrl=href?new URL(href,"https://www.fifarosters.com").href:null;
  const params=itemUrl?new URL(itemUrl).searchParams:null;
  const sourceItemId=attrs["data-fut-id"]??params?.get("futid")??null;
  const playerId=attrs["data-player-id"]??attrs["data-fifa-id"]??params?.get("player")??null;
  const nationId=imageId(images,"nations"),leagueId=imageId(images,"leagues");
  const clubId=attrs["data-club-id"]??imageId(images,"clubs");
  const isGk=position==="GK"||Object.keys(gkStats).length===6;
  const faceStats=FIELDS.every(k=>Number.isInteger(stats[k]))?stats:null;
  const goalkeeperStats=GK_FIELDS.every(k=>Number.isInteger(gkStats[k]))?gkStats:null;
  const isConcept=/concept/i.test(cardLabel??"")||/concept/i.test(attrs["data-color"]??"");
  const itemKind=cardClasses.includes("rare")||cardClasses.includes("nonrare")?"base":cardLabel||attrs["data-color"]?"special":"unclassified";
  records.push({
   sourceItemId:sourceItemId==null?null:String(sourceItemId),
   playerId:playerId==null?null:String(playerId),
   fifaPlayerId:attrs["data-fifa-id"]==null?null:String(attrs["data-fifa-id"]),
   playerName,fifaVersion:17,overall:Number.isInteger(rating)?rating:null,position,
   cardType:classifyLabel(cardLabel),cardLabel,sourceCardLabel:cardLabel,
   sourceColor:attrs["data-color"]??null,sourceCardClasses:cardClasses,itemKind,
   releaseStatus:isConcept?"concept":"source-listed",
   faceStats:isGk?null:faceStats,goalkeeperStats:isGk?goalkeeperStats:null,
   clubId:clubId==null?null:String(clubId),leagueId,nationId,
   sourceClubName:attrs["data-club"]||null,
   sourceNationAlt:images.find(x=>(x.src??"").includes("/nations/"))?.alt||null,
   sourceLeagueAlt:images.find(x=>(x.src??"").includes("/leagues/"))?.alt||null,
   sourcePortraitAlt:playerImage?.alt??null,sourceItemUrl:itemUrl,
   sourcePlayerImageUrl:playerImage?.src??null,
   sourceRowParseStatus:!sourceItemId||!playerId||!Number.isInteger(rating)||!position?"missing-core-field":
    isGk?(goalkeeperStats?"complete":"missing-goalkeeper-stats"):(faceStats?"complete":"missing-outfield-stats")
  });
 }
 return records;
}
function sha256(s){return createHash("sha256").update(s).digest("hex");}

async function main(){
 const [inputDir,outputDir]=process.argv.slice(2);
 if(!inputDir||!outputDir){console.error("Usage: node scripts/parse-fifa17-fifarosters-raw-pages.mjs <downloaded-artifact-dir> <output-dir>");process.exit(2);}
 const original=JSON.parse(await fs.readFile(path.join(inputDir,"extraction-summary.json"),"utf8"));
 const pages=original.pages??[];
 if(pages.length!==original.expectedPages)throw new Error("Raw archive artifact is missing page manifest rows.");
 await fs.mkdir(outputDir,{recursive:true});
 const itemsPath=path.join(outputDir,"fifarosters-fifa17-items.jsonl");
 await fs.writeFile(itemsPath,"");
 const retrievedAt=original.generatedAt??new Date().toISOString();
 const seenItems=new Map(),duplicateGroups=new Map(),conflictingDuplicates=[],missingItemRecords=[];
 const qualityCounts={},colorCounts={},labelCounts={};
 const tierCounts={Bronze:0,Silver:0,Gold:0,unclassified:0};
 const itemKindCounts={base:0,special:0,unclassified:0};
 let sourceRowsCaptured=0,uniqueItemRecords=0,eligible75Plus=0,base75Plus=0,special75Plus=0,unclassified75Plus=0,goalkeeperCount=0,conceptCount=0;
 const updatedPages=[];
 const identityFields=["sourceItemId","playerId","fifaPlayerId","playerName","overall","position","cardType","cardLabel","sourceColor","sourceCardClasses","itemKind","releaseStatus","faceStats","goalkeeperStats","clubId","leagueId","nationId","sourceItemUrl","sourcePlayerImageUrl","sourceRowParseStatus"];
 for(const p of pages){
  const file=path.join(inputDir,p.rawGzipFile);
  const html=gunzipSync(await fs.readFile(file)).toString("utf8");
  const pageHash=sha256(html);
  if(pageHash!==p.sha256)throw new Error("Page SHA-256 mismatch on page "+p.page);
  const records=parsePlayerBlocks(html);
  const expectedRows=Math.min(25,Math.max(0,original.reportedTotalRows-(p.page-1)*25));
  if(records.length!==expectedRows)qualityCounts.pageRowCountMismatch=(qualityCounts.pageRowCountMismatch??0)+1;
  const pageInfo={...p,itemRows:records.length,uniqueItemIdsOnPage:new Set(records.map(x=>x.sourceItemId).filter(Boolean)).size};
  updatedPages.push(pageInfo);
  const lines=[];
  for(let i=0;i<records.length;i++){
   const item=records[i];
   sourceRowsCaptured++;
   item.sourcePage=p.page;item.sourcePageRow=i+1;item.sourceGlobalRow=(p.page-1)*25+i+1;
   item.sourcePageUrl=p.url;item.sourcePageSha256=pageHash;item.retrievedAt=retrievedAt;
   item.dataSources=[{sourceName:"FifaRosters FIFA 17 FUT Players List",sourceUrl:item.sourceItemUrl??p.url,retrievedAt:retrievedAt.slice(0,10),fieldsSupported:["sourceItemId","playerId","playerName","overall","position","cardLabel","sourceColor","faceStats","goalkeeperStats","clubId","leagueId","nationId"],confidence:"high"}];
   if(!item.sourceItemId){
    qualityCounts.missingSourceItemId=(qualityCounts.missingSourceItemId??0)+1;
    missingItemRecords.push({sourcePage:p.page,sourcePageRow:i+1,sourceGlobalRow:item.sourceGlobalRow,playerName:item.playerName,overall:item.overall});
    continue;
   }
   const signature=JSON.stringify(identityFields.map(key=>item[key]??null));
   const location={sourcePage:p.page,sourcePageRow:i+1,sourceGlobalRow:item.sourceGlobalRow};
   const prior=seenItems.get(item.sourceItemId);
   if(prior){
    if(prior.signature===signature){
     const group=duplicateGroups.get(item.sourceItemId)??{sourceItemId:item.sourceItemId,first:prior.location,duplicates:[]};
     group.duplicates.push(location);duplicateGroups.set(item.sourceItemId,group);
    }else{
     conflictingDuplicates.push({sourceItemId:item.sourceItemId,first:prior.location,duplicate:location,firstSignature:prior.signature,duplicateSignature:signature});
    }
    continue;
   }
   seenItems.set(item.sourceItemId,{signature,location});
   uniqueItemRecords++;
   lines.push(JSON.stringify(item));
   if(!item.playerId)qualityCounts.missingPlayerId=(qualityCounts.missingPlayerId??0)+1;
   if(!item.playerName)qualityCounts.missingPlayerName=(qualityCounts.missingPlayerName??0)+1;
   if(!Number.isInteger(item.overall))qualityCounts.missingOverall=(qualityCounts.missingOverall??0)+1;
   if(item.sourceRowParseStatus!=="complete")qualityCounts[item.sourceRowParseStatus]=(qualityCounts[item.sourceRowParseStatus]??0)+1;
   if(item.overall>=75){eligible75Plus++;if(item.itemKind==="base")base75Plus++;else if(item.itemKind==="special")special75Plus++;else unclassified75Plus++;}
   if(item.position==="GK")goalkeeperCount++;
   if(item.releaseStatus==="concept")conceptCount++;
   const tier=!Number.isInteger(item.overall)?"unclassified":item.overall<=64?"Bronze":item.overall<=74?"Silver":"Gold";
   tierCounts[tier]++;itemKindCounts[item.itemKind]=(itemKindCounts[item.itemKind]??0)+1;
   if(item.sourceColor)colorCounts[item.sourceColor]=(colorCounts[item.sourceColor]??0)+1;
   if(item.cardLabel)labelCounts[item.cardLabel]=(labelCounts[item.cardLabel]??0)+1;
  }
  await fs.appendFile(itemsPath,lines.join("\n")+(lines.length?"\n":""));
 }
 const duplicateDetails=[...duplicateGroups.values()].map(group=>({...group,count:group.duplicates.length+1}));
 const duplicateListingRowCount=duplicateDetails.reduce((sum,group)=>sum+group.duplicates.length,0);
 const detailPath=path.join(inputDir,"raw-pages/detail-ronaldo-tots.html.gz");
 const detailHtml=gunzipSync(await fs.readFile(detailPath)).toString("utf8");
 const detailItem=parsePlayerBlocks(detailHtml).find(x=>x.sourceItemId==="201347393");
 const allLines=(await fs.readFile(itemsPath,"utf8")).split(/\r?\n/).filter(Boolean);
 const listItem=allLines.map(x=>JSON.parse(x)).find(x=>x.sourceItemId==="201347393");
 const detailValidation={
  status:detailItem&&listItem&&detailItem.overall===listItem.overall&&detailItem.position===listItem.position&&JSON.stringify(detailItem.faceStats)===JSON.stringify(listItem.faceStats)?"passed":"mismatch",
  itemId:"201347393",detailPageSha256:sha256(detailHtml),
  listVsDetail:{overall:[listItem?.overall,detailItem?.overall],position:[listItem?.position,detailItem?.position],faceStatsMatch:JSON.stringify(listItem?.faceStats)===JSON.stringify(detailItem?.faceStats)}
 };
 const summary={
  generatedAt:retrievedAt,source:"FifaRosters FIFA 17 FUT Players List",sourceUrl:"https://www.fifarosters.com/futplayerslist?v=17",
  reportedTotalRows:original.reportedTotalRows,expectedPages:original.expectedPages,pagesFetched:updatedPages.length,
  rowsCaptured:sourceRowsCaptured,uniqueItemRecords,uniqueSourceItemIds:seenItems.size,
  duplicateSourceItemIdCount:duplicateDetails.length,duplicateListingRowCount,
  duplicateSourceItemIds:duplicateDetails,conflictingDuplicateSourceItemIds:conflictingDuplicates,
  missingSourceItemIdCount:missingItemRecords.length,
  eligible75PlusCount:eligible75Plus,eligible75PlusByKind:{base:base75Plus,special:special75Plus,unclassified:unclassified75Plus},
  tierCounts,itemKindCounts,goalkeeperCount,conceptCount,qualityCounts,cardLabelCounts:labelCounts,sourceColorCounts:colorCounts,detailValidation,
  completenessChecks:{
   allExpectedPagesFetched:updatedPages.length===original.expectedPages,
   allReportedRowsCaptured:sourceRowsCaptured===original.reportedTotalRows,
   allSourceRowsAccountedFor:sourceRowsCaptured===uniqueItemRecords+duplicateListingRowCount+missingItemRecords.length,
   everyUniqueSourceItemIdHasOneCanonicalRecord:seenItems.size===uniqueItemRecords,
   duplicateListingsAreExactCopies:conflictingDuplicates.length===0,
   noMissingSourceItemIds:missingItemRecords.length===0,
   finalPageHasExpectedRows:updatedPages.at(-1)?.itemRows===original.reportedTotalRows-(original.expectedPages-1)*25,
   allPagesMatchOriginalSha256:updatedPages.every((p,i)=>p.sha256===original.pages[i].sha256)
  },
  pages:updatedPages
 };
 await fs.writeFile(path.join(outputDir,"extraction-summary.json"),JSON.stringify(summary,null,2)+"\n");
 await fs.writeFile(path.join(outputDir,"duplicate-source-item-ids.json"),JSON.stringify({
  duplicateSourceItemIds:duplicateDetails,conflictingDuplicateSourceItemIds:conflictingDuplicates,missingSourceItemIds:missingItemRecords
 },null,2)+"\n");
 console.log(JSON.stringify({
  reportedTotalRows:summary.reportedTotalRows,pagesFetched:summary.pagesFetched,rowsCaptured:sourceRowsCaptured,
  uniqueItemRecords,uniqueSourceItemIds:seenItems.size,duplicateSourceItemIdCount:duplicateDetails.length,duplicateListingRowCount,
  eligible75PlusCount:eligible75Plus,eligible75PlusByKind:summary.eligible75PlusByKind,
  tierCounts,qualityCounts,detailValidation,completenessChecks:summary.completenessChecks
 },null,2));
 if(sourceRowsCaptured!==summary.reportedTotalRows||uniqueItemRecords!==seenItems.size||conflictingDuplicates.length||missingItemRecords.length||detailValidation.status!=="passed"||qualityCounts.pageRowCountMismatch){
  throw new Error("Parsed raw FifaRosters archive failed completeness or identity checks.");
 }
}
main().catch(e=>{console.error(e.stack??String(e));process.exit(1);});

#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import {createHash} from "node:crypto";
import {gzipSync} from "node:zlib";

const BASE="https://www.fifarosters.com";
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function decode(s){return String(s??"").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&nbsp;/g," ").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n))).replace(/&#x([\da-f]+);/gi,(_,n)=>String.fromCodePoint(parseInt(n,16)));}
function strip(s){return decode(String(s??"").replace(/<script\b[\s\S]*?<\/script>/gi," ").replace(/<style\b[\s\S]*?<\/style>/gi," ").replace(/<[^>]*>/g," ")).replace(/[\s\u00a0]+/g," ").trim();}
function attrs(tag){const out={};for(const m of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g))out[m[1]]=decode(m[2]??m[3]??"");return out;}
function sha(s){return createHash("sha256").update(s).digest("hex");}
function parsePlayerIdentity(html,item){
 const h1=html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
 const fullName=h1?strip(h1[1]):null;
 const text=strip(html);
 const ageMatch=text.match(/\bAge\s*:\s*(\d{1,2})\b/i);
 const age=ageMatch?Number(ageMatch[1]):null;
 const hrefs=[...html.matchAll(/<a\b[^>]*>/gi)].map(m=>attrs(m[0]).href).filter(Boolean);
 let foundItem=false,foundPlayer=false;
 for(const href of hrefs){
  try{
   const u=new URL(href,BASE);
   if(u.searchParams.get("futid")===String(item.sourceItemId))foundItem=true;
   if(u.searchParams.get("player")===String(item.playerId))foundPlayer=true;
  }catch{}
 }
 if(!foundItem&&html.includes("futid="+String(item.sourceItemId)))foundItem=true;
 if(!foundPlayer&&html.includes("player="+String(item.playerId)))foundPlayer=true;
 return {fullName,age,foundItem,foundPlayer,text};
}
async function fetchDetail(url){
 let lastError;
 for(let attempt=0;attempt<4;attempt++){
  try{
   const response=await fetch(url,{headers:{"user-agent":"Mozilla/5.0 PackGame-FIFA17-ArchiveAudit/1.0","accept":"text/html,application/xhtml+xml"},signal:AbortSignal.timeout(45000)});
   if(!response.ok)throw new Error("HTTP "+response.status);
   const html=await response.text();
   if(!/FIFA 17/i.test(html))throw new Error("Detail page did not identify FIFA 17");
   return html;
  }catch(error){lastError=error;if(attempt<3)await sleep(1500*(attempt+1));}
 }
 throw lastError;
}
async function main(){
 const [cataloguePath,lookupsPath,outputPath]=process.argv.slice(2);
 if(!cataloguePath||!lookupsPath||!outputPath){
  console.error("Usage: node scripts/build-fifa17-fut-roster-extensions.mjs <catalogue.json> <lookups.json> <extensions.json>");
  process.exit(2);
 }
 const catalogue=JSON.parse(await fs.readFile(cataloguePath,"utf8"));
 const lookups=JSON.parse(await fs.readFile(lookupsPath,"utf8"));
 const missing=new Map();
 for(const item of catalogue.items??[]){
  if(item.overall<75||item.rosterLinkStatus==="linked"||!item.playerId)continue;
  const id=String(item.playerId);
  if(!missing.has(id))missing.set(id,item);
 }
 const outputDir=path.dirname(outputPath),rawDir=path.join(outputDir,"roster-extension-raw");
 await fs.mkdir(rawDir,{recursive:true});
 const players=[],failures=[];
 const retrievedAt=new Date().toISOString();
 let index=0;
 for(const [playerId,item] of missing){
  index++;
  try{
   if(!item.sourceItemUrl)throw new Error("Missing exact item detail URL");
   const html=await fetchDetail(item.sourceItemUrl);
   const identity=parsePlayerIdentity(html,item);
   if(!identity.fullName)throw new Error("Missing full player name in detail page");
   if(!Number.isInteger(identity.age))throw new Error("Missing FIFA 17 age in detail page");
   if(!identity.foundItem||!identity.foundPlayer)throw new Error("Detail page did not confirm exact item/player IDs");
   const club=lookups.clubById?.[String(item.clubId)]??null;
   const league=lookups.leagueById?.[String(item.leagueId)]??null;
   const nation=lookups.nationById?.[String(item.nationId)]??null;
   const clubName=item.clubName??club?.name??null;
   const leagueName=item.leagueName??league?.name??null;
   const nationName=item.nationName??nation?.name??null;
   const rawName="player-"+playerId+"-"+item.sourceItemId+".html.gz";
   await fs.writeFile(path.join(rawDir,rawName),gzipSync(html));
   players.push({
    playerId,playerName:item.playerName,displayName:item.playerName,fullName:identity.fullName,age:identity.age,
    clubId:item.clubId??null,clubName,leagueId:item.leagueId??null,leagueName,nationId:item.nationId??null,nationName,
    sourceItemId:item.sourceItemId,sourceItemUrl:item.sourceItemUrl,sourceCardType:item.cardType,
    sourceOverall:item.overall,sourcePosition:item.position,sourcePageSha256:sha(html),
    sourceName:"FifaRosters FIFA 17 player detail page",sourceUrl:item.sourceItemUrl,retrievedAt,
    verificationStatus:"source-transcribed",rawPageFile:path.posix.join("roster-extension-raw",rawName),
    dataSources:[{sourceName:"FifaRosters FIFA 17 player detail page",sourceUrl:item.sourceItemUrl,retrievedAt:retrievedAt.slice(0,10),fieldsSupported:["playerId","fullName","age"],confidence:"high"}]
   });
  }catch(error){failures.push({playerId,playerName:item.playerName,sourceItemId:item.sourceItemId,sourceItemUrl:item.sourceItemUrl,error:String(error)});}
  if(index%10===0)console.log(JSON.stringify({processed:index,total:missing.size,success:players.length,failures:failures.length}));
  if(index<missing.size)await sleep(Number(process.env.DELAY_MS??300));
 }
 const extension={schemaVersion:1,fifaVersion:17,status:failures.length?"incomplete":"complete",source:"FifaRosters FIFA 17 player detail pages",generatedAt:retrievedAt,baseRosterId:"170002",baseRosterUnchanged:true,playerCount:players.length,players,failures};
 await fs.writeFile(outputPath,JSON.stringify(extension,null,2)+"\n");
 const report={eligibleUnlinkedItems:catalogue.items.filter(x=>x.overall>=75&&x.rosterLinkStatus!=="linked").length,eligibleUnlinkedPlayers:missing.size,extensionPlayers:players.length,failures,complete:failures.length===0&&players.length===missing.size};
 await fs.writeFile(path.join(outputDir,"fifa17-fut-roster-extension-report.json"),JSON.stringify(report,null,2)+"\n");
 console.log(JSON.stringify(report,null,2));
 if(!report.complete)throw new Error("Supplemental FUT roster extension is incomplete.");
}
main().catch(error=>{console.error(error.stack??String(error));process.exit(1);});

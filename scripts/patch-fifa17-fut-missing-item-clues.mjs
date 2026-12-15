#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import {createHash} from "node:crypto";
import {gzipSync} from "node:zlib";

const BASE="https://www.fifarosters.com";
const sleep=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function decode(s){return String(s??"").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&nbsp;/g," ").replace(/&lt;/g,"<").replace(/&gt;/g,">");}
function strip(s){return decode(String(s??"").replace(/<script\b[\s\S]*?<\/script>/gi," ").replace(/<style\b[\s\S]*?<\/style>/gi," ").replace(/<[^>]*>/g," ")).replace(/[\s\u00a0]+/g," ").trim();}
function sha(s){return createHash("sha256").update(s).digest("hex");}
async function fetchPage(url){
 let lastError;
 for(let attempt=0;attempt<4;attempt++){
  try{
   const response=await fetch(url,{headers:{"user-agent":"Mozilla/5.0 PackGame-FIFA17-ArchiveAudit/1.0","accept":"text/html,application/xhtml+xml"},signal:AbortSignal.timeout(45000)});
   if(!response.ok)throw new Error("HTTP "+response.status);
   const html=await response.text();
   if(!/FIFA 17/i.test(html))throw new Error("Page did not identify FIFA 17");
   return html;
  }catch(error){lastError=error;if(attempt<3)await sleep(1500*(attempt+1));}
 }
 throw lastError;
}
function infoFields(html){
 const text=strip(html);
 const capture=(re)=>{const m=text.match(re);return m?.[1]?.trim()||null;};
 return {
  nationName:capture(/\bNation\s*:\s*(.*?)\s+League\s*:/i),
  leagueName:capture(/\bLeague\s*:\s*(.*?)\s+Club\s*:/i),
  clubName:capture(/\bClub\s*:\s*(.*?)\s+In Game Stats\b/i)
 };
}
async function main(){
 const [itemsPath,lookupsPath,outputPath]=process.argv.slice(2);
 if(!itemsPath||!lookupsPath||!outputPath){console.error("Usage: node scripts/patch-fifa17-fut-missing-item-clues.mjs <items.jsonl> <lookups.json> <patched-lookups.json>");process.exit(2);}
 const rows=(await fs.readFile(itemsPath,"utf8")).split(/\r?\n/).filter(Boolean).map(JSON.parse);
 const lookups=JSON.parse(await fs.readFile(lookupsPath,"utf8"));
 lookups.clubById??={};lookups.leagueById??={};lookups.nationById??={};
 const needs=new Map();
 for(const item of rows){
  if(item.overall<75)continue;
  const fields=[
   ["club",item.clubId,item.clubName,lookups.clubById],
   ["league",item.leagueId,item.leagueName,lookups.leagueById],
   ["nation",item.nationId,item.nationName,lookups.nationById]
  ];
  for(const [kind,id,name,map] of fields){
   if(id!=null&&!name&&!map[String(id)]?.name){
    const key=kind+":"+String(id);
    if(!needs.has(key))needs.set(key,{kind,id:String(id),item});
   }
  }
 }
 const rawDir=path.join(path.dirname(outputPath),"missing-clue-raw");
 await fs.mkdir(rawDir,{recursive:true});
 const resolved=[],failures=[];
 let n=0;
 for(const {kind,id,item} of needs.values()){
  n++;
  try{
   const html=await fetchPage(item.sourceItemUrl);
   const fields=infoFields(html);
   const name=fields[kind+"Name"];
   if(!name)throw new Error("Exact item detail page does not expose "+kind+" name in Player Info");
   const map=kind==="club"?lookups.clubById:kind==="league"?lookups.leagueById:lookups.nationById;
   map[id]={name,sourceName:"FifaRosters FIFA 17 exact item detail page",sourceUrl:item.sourceItemUrl,sourcePageSha256:sha(html),overrideStatus:"verified-from-exact-item-detail"};
   const rawName=kind+"-"+id+"-"+item.sourceItemId+".html.gz";
   await fs.writeFile(path.join(rawDir,rawName),gzipSync(html));
   resolved.push({kind,id,name,sourceItemId:item.sourceItemId,playerName:item.playerName,sourceUrl:item.sourceItemUrl,sourcePageSha256:sha(html),rawPageFile:path.posix.join("missing-clue-raw",rawName)});
  }catch(error){failures.push({kind,id,sourceItemId:item.sourceItemId,playerName:item.playerName,sourceUrl:item.sourceItemUrl,error:String(error)});}
  if(n<needs.size)await sleep(Number(process.env.DELAY_MS??300));
 }
 lookups.missingItemClueOverrides=resolved;
 lookups.missingItemClueFailures=failures;
 lookups.failureCount=(lookups.failures??[]).length+failures.length;
 await fs.writeFile(outputPath,JSON.stringify(lookups,null,2)+"\n");
 console.log(JSON.stringify({missingLookupKeys:needs.size,resolved:resolved.length,failures},null,2));
 if(failures.length)throw new Error("Some 75+ item-specific clue names remain unresolved.");
}
main().catch(error=>{console.error(error.stack??String(error));process.exit(1);});

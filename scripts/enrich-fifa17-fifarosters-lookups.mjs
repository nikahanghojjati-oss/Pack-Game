#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";

const INPUT = process.argv[2];
const OUTPUT = process.argv[3] || "fifarosters-extraction-output/fifa17-source-lookups.json";
const DELAY_MS = Number(process.env.DELAY_MS || 500);
const BASE = "https://www.fifarosters.com";

function decode(s){return String(s??"").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&nbsp;/g," ").replace(/&lt;/g,"<").replace(/&gt;/g,">");}
function strip(s){return decode(String(s??"").replace(/<[^>]*>/g," ")).replace(/\s+/g," ").trim();}
function attrs(tag){const o={};for(const m of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g))o[m[1]]=decode(m[2]??m[3]??"");return o;}
function images(block){return [...block.matchAll(/<img\b[^>]*>/gi)].map(m=>attrs(m[0]));}
function idFrom(images,folder){for(const img of images){const m=(img.src??"").match(new RegExp("/"+folder+"/fifa17/(\\d+)\\.png(?:\\?|$)","i"));if(m)return m[1];}return null;}
function sha(s){return createHash("sha256").update(s).digest("hex");}
function sleep(ms){return new Promise(r=>setTimeout(r,ms));}
function findItem(html,targetId){
  const starts=[...html.matchAll(/<div\b(?=[^>]*\bclass="[^"]*\bplayer\b[^"]*")[^>]*>/gi)];
  for(let i=0;i<starts.length;i++){
    const block=html.slice(starts[i].index,starts[i+1]?.index??html.length);
    const a=(block.match(/<a\b[^>]*class=["'][^"']*\bplayercard\b[^"']*["'][^>]*>/i)||[])[0]??"";
    const aa=attrs(a), url=aa.href?new URL(aa.href,BASE).href:null;
    const futid=url?new URL(url).searchParams.get("futid"):null;
    if(String(futid)!==String(targetId))continue;
    const outer=attrs(starts[i][0]), imgs=images(block);
    const clubImg=imgs.find(x=>(x.src??"").includes("/clubs/fifa17/"));
    const leagueImg=imgs.find(x=>(x.src??"").includes("/leagues/fifa17/"));
    const nationImg=imgs.find(x=>(x.src??"").includes("/nations/fifa17/"));
    return {
      sourceItemId:String(futid),
      clubId:outer["data-club-id"]??idFrom(imgs,"clubs"),
      clubName:outer["data-club"]||clubImg?.title||clubImg?.alt||null,
      leagueId:idFrom(imgs,"leagues"),
      leagueName:leagueImg?.alt||leagueImg?.title||null,
      nationId:idFrom(imgs,"nations"),
      nationName:nationImg?.title||nationImg?.alt||null,
      itemUrl:url
    };
  }
  return null;
}
async function fetchPage(url){
  let last;
  for(let n=1;n<=4;n++){
    try{
      const r=await fetch(url,{redirect:"follow",headers:{"user-agent":"PackGame-FIFA17-LookupResearch/1.0","accept":"text/html,application/xhtml+xml"},signal:AbortSignal.timeout(45000)});
      const body=await r.text();
      if(!r.ok)throw new Error("HTTP "+r.status+" "+url);
      if(!/FIFA 17/i.test(body))throw new Error("Unexpected detail page "+url);
      return body;
    }catch(e){last=e;if(n<4)await sleep(1500*n);}
  }
  throw last;
}
async function main(){
  if(!INPUT){console.error("Usage: node scripts/enrich-fifa17-fifarosters-lookups.mjs <items.jsonl> <lookups.json>");process.exit(2);}
  const rows=(await fs.readFile(INPUT,"utf8")).split(/\r?\n/).filter(Boolean).map(x=>JSON.parse(x));
  const sampleByClub=new Map();
  for(const item of rows){
    const clubId=String(item.clubId??"");
    if(clubId&&item.sourceItemUrl&&!sampleByClub.has(clubId))sampleByClub.set(clubId,item);
  }
  const lookup={schemaVersion:1,fifaVersion:17,source:"FifaRosters FIFA 17 item detail pages",generatedAt:new Date().toISOString(),clubById:{},leagueById:{},nationById:{},samples:[],failures:[]};
  const rawDir=path.join(path.dirname(OUTPUT),"lookup-raw");
  await fs.mkdir(rawDir,{recursive:true});
  let n=0;
  for(const [clubId,item] of sampleByClub){
    n++;
    try{
      const html=await fetchPage(item.sourceItemUrl);
      const record=findItem(html,item.sourceItemId);
      if(!record)throw new Error("Target item not found on its detail page.");
      const hash=sha(html);
      const rawFile="lookup-raw/club-"+clubId+"-"+item.sourceItemId+".html.gz";
      await fs.writeFile(path.join(path.dirname(OUTPUT),rawFile),gzipSync(Buffer.from(html)));
      if(record.clubId&&record.clubName){
        const old=lookup.clubById[record.clubId];
        if(old&&old.name!==record.clubName)lookup.failures.push({type:"club-name-conflict",id:record.clubId,first:old.name,second:record.clubName,itemId:record.sourceItemId});
        else lookup.clubById[record.clubId]={name:record.clubName,sourceItemId:record.sourceItemId,sourceUrl:record.itemUrl,pageSha256:hash};
      }else lookup.failures.push({type:"missing-club-name",clubId,itemId:item.sourceItemId});
      if(record.leagueId&&record.leagueName){
        const old=lookup.leagueById[record.leagueId];
        if(old&&old.name!==record.leagueName)lookup.failures.push({type:"league-name-conflict",id:record.leagueId,first:old.name,second:record.leagueName,itemId:record.sourceItemId});
        else lookup.leagueById[record.leagueId]={name:record.leagueName,sourceItemId:record.sourceItemId,sourceUrl:record.itemUrl,pageSha256:hash};
      }else lookup.failures.push({type:"missing-league-name",leagueId:record.leagueId,itemId:record.sourceItemId});
      if(record.nationId&&record.nationName){
        const old=lookup.nationById[record.nationId];
        if(old&&old.name!==record.nationName)lookup.failures.push({type:"nation-name-conflict",id:record.nationId,first:old.name,second:record.nationName,itemId:record.sourceItemId});
        else lookup.nationById[record.nationId]={name:record.nationName,sourceItemId:record.sourceItemId,sourceUrl:record.itemUrl,pageSha256:hash};
      }
      lookup.samples.push({...record,pageSha256:hash,rawGzipFile:rawFile});
    }catch(error){lookup.failures.push({type:"fetch-or-parse-failure",clubId,itemId:item.sourceItemId,error:String(error)});}
    if(n%25===0||n===sampleByClub.size)console.log("Lookup "+n+"/"+sampleByClub.size+" distinct FifaRosters clubs.");
    if(n<sampleByClub.size)await sleep(DELAY_MS);
  }
  lookup.expectedDistinctClubIds=sampleByClub.size;
  lookup.resolvedClubIds=Object.keys(lookup.clubById).length;
  lookup.resolvedLeagueIds=Object.keys(lookup.leagueById).length;
  lookup.resolvedNationIds=Object.keys(lookup.nationById).length;
  lookup.failureCount=lookup.failures.length;
  await fs.writeFile(OUTPUT,JSON.stringify(lookup,null,2)+"\n");
  console.log(JSON.stringify({
    expectedDistinctClubIds:lookup.expectedDistinctClubIds,
    resolvedClubIds:lookup.resolvedClubIds,
    resolvedLeagueIds:lookup.resolvedLeagueIds,
    resolvedNationIds:lookup.resolvedNationIds,
    failureCount:lookup.failureCount
  },null,2));
}
main().catch(e=>{console.error(e.stack??String(e));process.exit(1);});

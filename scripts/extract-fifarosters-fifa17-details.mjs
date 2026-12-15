#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";

const INPUT = "fut-extraction/fifa17-fut-list-items.json";
const OUT = "fut-detail-extraction";
const BASE = "https://www.fifarosters.com";
const CONCURRENCY = 6;
const DELAY_MS = 300;
const RETRIES = 4;

const decode = s => s.replace(/&amp;/g,"&").replace(/&quot;/g,'"')
  .replace(/&#39;|&apos;/g,"'").replace(/&lt;/g,"<").replace(/&gt;/g,">")
  .replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n)))
  .replace(/&#x([\da-f]+);/gi,(_,n)=>String.fromCodePoint(parseInt(n,16)));
const clean = s => decode(s.replace(/<script\b[\s\S]*?<\/script>/gi," ")
  .replace(/<style\b[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g," ")
  .replace(/\s+/g," ").trim());
function labelValue(html,label) {
  const re = new RegExp("<b>\\s*"+label+"\\s*:\\s*<\\/b>\\s*(?:<a\\b[^>]*>)?([\\s\\S]*?)(?:<\\/a>)?(?:<\\/div>)","i");
  const m=html.match(re);
  return m ? clean(m[1]) : null;
}
function meta(html,key) {
  const re = new RegExp("<meta\\s+property=[\"']"+key+"[\"']\\s+content=[\"']([^\"']*)[\"']","i");
  return html.match(re)?.[1] ? decode(html.match(re)[1]) : null;
}
async function fetchHtml(url) {
  let last;
  for(let attempt=1;attempt<=RETRIES;attempt++) {
    try {
      const res=await fetch(url,{redirect:"follow",headers:{
        "user-agent":"PackGame-FIFA17-ArchiveResearch/1.0",
        "accept":"text/html,application/xhtml+xml"
      },signal:AbortSignal.timeout(30000)});
      if(!res.ok) throw new Error("HTTP "+res.status);
      return await res.text();
    } catch(e) { last=e; await new Promise(r=>setTimeout(r,500*attempt*attempt)); }
  }
  throw last;
}

await fs.mkdir(OUT,{recursive:true});
const list=JSON.parse(await fs.readFile(INPUT,"utf8"));
const items=[...new Map(list.map(x=>[String(x.sourceItemId),x])).values()];
const details=new Array(items.length);
const failures=[];
let cursor=0, completed=0;
async function worker() {
  while(true) {
    const index=cursor++;
    if(index>=items.length) return;
    const item=items[index];
    try {
      const html=await fetchHtml(item.detailUrl);
      const titleMatch=html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
      const title=titleMatch?clean(titleMatch[1]):null;
      const ogTitle=meta(html,"og:title");
      const campaign=(ogTitle||title||"").split("|").map(x=>x.trim()).filter(Boolean);
      const detail={
        sourceItemId:item.sourceItemId,
        playerId:item.playerId,
        detailTitle:ogTitle||title,
        campaignLabel:campaign.length>=3?campaign[campaign.length-3]:null,
        fifaVersionLabel:campaign.find(x=>/^FIFA 17$/i.test(x))||null,
        nation:labelValue(html,"Nation"),
        league:labelValue(html,"League"),
        club:labelValue(html,"Club"),
        preferredFoot:labelValue(html,"Preferred Foot"),
        workRates:labelValue(html,"Work Rates"),
        weakFoot:labelValue(html,"Weak Foot"),
        skillMoves:labelValue(html,"Skill Moves"),
        height:labelValue(html,"Height"),
        weight:labelValue(html,"Weight"),
        sourceColor:item.sourceColor,
        detailUrl:item.detailUrl,
        detailStatus:"ok"
      };
      details[index]=detail;
    } catch(e) {
      const failure={sourceItemId:item.sourceItemId,detailUrl:item.detailUrl,error:String(e)};
      failures.push(failure);
      details[index]={sourceItemId:item.sourceItemId,playerId:item.playerId,detailUrl:item.detailUrl,detailStatus:"failed",error:String(e)};
    }
    completed++;
    if(completed%100===0 || completed===items.length) console.log(`details ${completed}/${items.length}`);
    await new Promise(r=>setTimeout(r,DELAY_MS));
  }
}
await Promise.all(Array.from({length:CONCURRENCY},worker));
const detailById=new Map(details.filter(Boolean).map(x=>[x.sourceItemId,x]));
const merged=list.map(item=>{
  const d=detailById.get(item.sourceItemId);
  return {...item,...(d||{detailStatus:"missing"})};
});
const byColor={},byCampaign={};
for(const x of merged) {
  const c=x.sourceColor||"MISSING"; byColor[c]=(byColor[c]||0)+1;
  const f=x.campaignLabel||"UNRESOLVED"; byCampaign[f]=(byCampaign[f]||0)+1;
}
const eligible=merged.filter(x=>x.fifaVersion===17 && Number.isFinite(x.overall) && x.overall>=75);
const audit={
  generatedAt:new Date().toISOString(),listRecords:list.length,uniqueSourceItemIds:items.length,
  detailPagesAttempted:items.length,detailPagesSucceeded:details.filter(x=>x?.detailStatus==="ok").length,
  detailPagesFailed:failures.length,missingCampaignLabel:merged.filter(x=>!x.campaignLabel).length,
  sourceColorCounts:byColor,campaignLabelCounts:byCampaign,
  qualifying75PlusCount:eligible.length,
  qualifying75PlusByCampaign:eligible.reduce((a,x)=>(a[x.campaignLabel||"UNRESOLVED"]=(a[x.campaignLabel||"UNRESOLVED"]||0)+1,a),{})
};
await fs.writeFile(path.join(OUT,"fifa17-fut-items-reconciled.json"),JSON.stringify(merged,null,2)+"\n");
await fs.writeFile(path.join(OUT,"fifa17-fut-items-reconciled.jsonl"),merged.map(x=>JSON.stringify(x)).join("\n")+"\n");
await fs.writeFile(path.join(OUT,"fifa17-fut-detail-audit.json"),JSON.stringify(audit,null,2)+"\n");
await fs.writeFile(path.join(OUT,"fifa17-fut-detail-failures.json"),JSON.stringify(failures,null,2)+"\n");
console.log("DETAIL AUDIT "+JSON.stringify(audit));

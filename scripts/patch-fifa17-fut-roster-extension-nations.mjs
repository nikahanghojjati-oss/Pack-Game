#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import {gunzipSync} from "node:zlib";

function decode(s){return String(s??"").replace(/&amp;/g,"&").replace(/&quot;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&nbsp;/g," ").replace(/&lt;/g,"<").replace(/&gt;/g,">");}
function strip(s){return decode(String(s??"").replace(/<script\b[\s\S]*?<\/script>/gi," ").replace(/<style\b[\s\S]*?<\/style>/gi," ").replace(/<[^>]*>/g," ")).replace(/[\s\u00a0]+/g," ").trim();}
const [extensionPath,outputPath]=process.argv.slice(2);
if(!extensionPath||!outputPath){console.error("Usage: node scripts/patch-fifa17-fut-roster-extension-nations.mjs <extension.json> <patched-extension.json>");process.exit(2);}
const extension=JSON.parse(await fs.readFile(extensionPath,"utf8"));
const baseDir=path.dirname(extensionPath),patched=[];
for(const player of extension.players??[]){
 if(player.nationName){patched.push(player);continue;}
 const rawPath=path.join(baseDir,player.rawPageFile??"");
 const html=gunzipSync(await fs.readFile(rawPath)).toString("utf8");
 const text=strip(html);
 const match=text.match(/\bNation\s*:\s*(.*?)\s+League\s*:/i);
 const nationName=match?.[1]?.trim()||null;
 if(!nationName)throw new Error("Could not resolve FIFA 17 nation for "+player.playerName+" ("+player.playerId+")");
 player.nationName=nationName;
 player.dataSources??=[];
 const existing=player.dataSources.find(x=>x.sourceUrl===player.sourceUrl);
 if(existing&&!existing.fieldsSupported.includes("nationName"))existing.fieldsSupported.push("nationName");
 player.nationNameEvidence={sourceName:"FifaRosters FIFA 17 player detail page",sourceUrl:player.sourceUrl};
 patched.push(player);
}
extension.players=patched;
extension.nationPatchStatus="complete";
extension.nationPatchCount=patched.filter(x=>x.nationNameEvidence).length;
await fs.writeFile(outputPath,JSON.stringify(extension,null,2)+"\n");
console.log(JSON.stringify({players:patched.length,nationPatchCount:extension.nationPatchCount,missingNationNames:patched.filter(x=>!x.nationName).length},null,2));

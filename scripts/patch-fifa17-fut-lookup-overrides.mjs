#!/usr/bin/env node
import fs from "node:fs/promises";

const [inputPath,outputPath]=process.argv.slice(2);
if(!inputPath||!outputPath){
 console.error("Usage: node scripts/patch-fifa17-fut-lookup-overrides.mjs <lookups.json> <patched-lookups.json>");
 process.exit(2);
}
const lookups=JSON.parse(await fs.readFile(inputPath,"utf8"));
lookups.clubById??={};lookups.leagueById??={};
const overrides=[
 {kind:"club",id:"112658",name:"Legends",sourceName:"FUTWIZ FIFA 17 player data",sourceUrl:"https://www.futwiz.com/searches/generations/Ron",supportingSourceUrls:["https://www.futwiz.com/searches/generations/Ron"],evidence:"FIFA 17 FUT player rows identify EA club ID 112658 as Legends and league ID 2118 as Legends League."},
 {kind:"league",id:"2118",name:"Legends League",sourceName:"FUTWIZ FIFA 17 player data",sourceUrl:"https://www.futwiz.com/searches/generations/Ron",supportingSourceUrls:["https://www.futwiz.com/searches/generations/Ron"],evidence:"FIFA 17 FUT player rows identify league ID 2118 as Legends League."},
 {kind:"club",id:"112885",name:"Atlanta United",sourceName:"WeFUT FIFA 17 club archive",sourceUrl:"https://static.wefut.com/club/112885/17",supportingSourceUrls:["https://www.mlssoccer.com/news/upgrade-how-atlanta-minnesota-will-affect-your-mls-options-fifa-17"],evidence:"WeFUT FIFA 17 club archive identifies EA club ID 112885 as Atlanta United; the 2017 MLS FIFA 17 roster article corroborates Josef Martínez's Atlanta United team."},
 {kind:"club",id:"111138",name:"Minnesota United FC",sourceName:"MLS Soccer 2017 FIFA 17 roster reference",sourceUrl:"https://www.mlssoccer.com/news/upgrade-how-atlanta-minnesota-will-affect-your-mls-options-fifa-17",supportingSourceUrls:["https://playersdb.app/team?ea-id=111138","https://www.futwiz.com/searches/career20/Mol"],evidence:"The 2017 FIFA 17 MLS roster article lists Kevin Molino with Minnesota United; the EA club ID lookup identifies 111138 as Minnesota United FC."}
];
for(const o of overrides){
 const target=o.kind==="club"?lookups.clubById:lookups.leagueById;
 target[o.id]={
  name:o.name,sourceName:o.sourceName,sourceUrl:o.sourceUrl,
  supportingSourceUrls:o.supportingSourceUrls,evidence:o.evidence,
  overrideStatus:"independently-cross-checked"
 };
}
const overrideIds=new Set(["112658","112885","111138"]);
lookups.failures=(lookups.failures??[]).filter(f=>!(f.type==="missing-club-name"&&overrideIds.has(String(f.clubId))));
lookups.failureCount=lookups.failures.length;
lookups.verifiedOverrides=overrides;
lookups.overrideNote="Overrides fill three FifaRosters club images whose alt/title metadata was blank; names are supported by independent FIFA17/EA-ID references.";
await fs.writeFile(outputPath,JSON.stringify(lookups,null,2)+"\n");
console.log(JSON.stringify({failureCount:lookups.failureCount,overrides:overrides.map(({kind,id,name})=>({kind,id,name}))},null,2));

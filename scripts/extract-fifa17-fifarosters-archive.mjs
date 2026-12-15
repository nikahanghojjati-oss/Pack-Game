#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";
import { gzipSync } from "node:zlib";

const BASE = "https://www.fifarosters.com";
const OUTPUT = process.env.OUTPUT_DIR || "fifarosters-extraction-output";
const DELAY_MS = Number(process.env.DELAY_MS || 500);
const MAX_PAGES = Number(process.env.MAX_PAGES || 0);
const DETAIL_CHECK = "https://www.fifarosters.com/players?player=20801&futid=201347393&v=17";
const FIELDS = ["pace","shooting","passing","dribbling","defending","physical"];
const GK_FIELDS = ["diving","handling","kicking","reflexes","speed","positioning"];
const STAT_LABELS = { PAC:"pace", SHO:"shooting", PAS:"passing", DRI:"dribbling", DEF:"defending", PHY:"physical" };
const GK_LABELS = { DIV:"diving", HAN:"handling", KIC:"kicking", REF:"reflexes", SPD:"speed", POS:"positioning" };

function decodeEntities(s) {
  return String(s ?? "").replace(/&amp;/g,"&").replace(/&quot;/g,'"')
    .replace(/&#39;|&apos;/g,"'").replace(/&nbsp;/g," ")
    .replace(/&lt;/g,"<").replace(/&gt;/g,">")
    .replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi,(_,n)=>String.fromCodePoint(parseInt(n,16)));
}
function stripTags(s) {
  return decodeEntities(String(s ?? "").replace(/<script\b[\s\S]*?<\/script>/gi," ")
    .replace(/<style\b[\s\S]*?<\/style>/gi," ").replace(/<[^>]*>/g," "))
    .replace(/[\s\u00a0]+/g," ").trim();
}
function parseAttributes(tag) {
  const out = {};
  for (const m of tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) out[m[1]] = decodeEntities(m[2] ?? m[3] ?? "");
  return out;
}
function classText(html, className) {
  const re = new RegExp("<([a-z0-9]+)\\b(?=[^>]*\\bclass=\"[^\"]*\\b"+className+"\\b[^\"]*\")[^>]*>([\\s\\S]*?)<\\/\\1>","i");
  const m = html.match(re);
  return m ? stripTags(m[2]) : null;
}
function imageRecords(block) {
  return [...block.matchAll(/<img\b[^>]*>/gi)].map(m => parseAttributes(m[0]));
}
function imageId(images, folder) {
  for (const img of images) {
    const src = img.src ?? "";
    const m = src.match(new RegExp("/"+folder+"/fifa17/(\\d+)\\.png(?:\\?|$)","i"));
    if (m) return m[1];
  }
  return null;
}
function labelFromAlt(alt){if(!alt)return null;const match=String(alt).match(/\sFIFA 17\s(.+)$/i);return match?match[1].trim()||null:null;}
  if (!alt) return null;
  const marker = " FIFA 17 ";
  const at = alt.toLowerCase().lastIndexOf(marker.toLowerCase());
  if (at >= 0) return alt.slice(at + marker.length).trim() || null;
  return null;
}
function classifyLabel(label) {
  if (!label) return "Unclassified";
  const rules = [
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
  [/futties/i,"FUTTIES Nominee"],
    [/legend/i,"Legend"],
    [/hero/i,"Hero"],
    [/award winner|player of the month|player of the season/i,"Award Winner"],
    [/ones to watch|\botw\b/i,"Ones to Watch"],
    [/ultimate scream|halloween/i,"Halloween"],
    [/movember/i,"Movember"],
    [/green team|st\.? patrick/i,"St. Patrick's Day"],
    [/team of the tournament|\btott\b|group stage/i,"Team of the Tournaments"],
    [/journey|story mode/i,"The Journey Reward"],
    [/fut champions/i,"FUT Champions Reward"],
    [/squad builder|premium sbc|\bsbc\b/i,"SBC Reward"],
    [/pro player/i,"Pro Player"],
    [/concept/i,"Concept"]
  ];
  for (const [re,type] of rules) if (re.test(label)) return type;
  return "Unclassified";
}
function parsePlayerBlocks(html) {
  const starts = [...html.matchAll(/<div\b(?=[^>]*\bclass="[^"]*\bplayer\b[^"]*")[^>]*>/gi)];
  const records = [];
  for (let i=0;i<starts.length;i++) {
    const start = starts[i].index;
    const end = i+1<starts.length ? starts[i+1].index : html.length;
    const block = html.slice(start,end);
    const attrs = parseAttributes(starts[i][0]);
    const anchor = (block.match(/<a\b[^>]*class=["'][^"']*\bplayercard\b[^"']*["'][^>]*>/i)||[])[0] ?? "";
    const anchorAttrs = parseAttributes(anchor);
    const cardClasses = (anchorAttrs.class ?? "").split(/\s+/).filter(Boolean);
    const playerName = classText(block,"playercard-name");
    const rating = Number(attrs["data-original-overall"] ?? classText(block,"playercard-rating"));
    const position = attrs["data-original-position"] ?? classText(block,"playercard-position");
    const images = imageRecords(block);
    const playerImage = images.find(x => (x.alt ?? "").includes("FIFA 17")) ?? null;
    const cardLabel = labelFromAlt(playerImage?.alt ?? "");
    const stats = {};
    const gkStats = {};
    for (const m of block.matchAll(/<div\b(?=[^>]*\bclass=["'][^"']*\bplayercard-attr\d+\b[^"']*["'])[^>]*>([\s\S]*?)<\/div>/gi)) {
      const label = classText(m[1],"fut-label");
      const value = Number(classText(m[1],"fut-rating"));
      if (label && Number.isInteger(value)) {
        if (STAT_LABELS[label]) stats[STAT_LABELS[label]] = value;
        if (GK_LABELS[label]) gkStats[GK_LABELS[label]] = value;
      }
    }
    const href = anchorAttrs.href ?? "";
    const itemUrl = href ? new URL(href,BASE).href : null;
    const hrefParams = itemUrl ? new URL(itemUrl).searchParams : null;
    const sourceItemId = attrs["data-fut-id"] ?? hrefParams?.get("futid") ?? null;
    const playerId = attrs["data-player-id"] ?? attrs["data-fifa-id"] ?? hrefParams?.get("player") ?? null;
    const nationId = imageId(images,"nations");
    const leagueId = imageId(images,"leagues");
    const clubId = attrs["data-club-id"] ?? imageId(images,"clubs");
    const isGk = position === "GK" || Object.keys(gkStats).length === 6;
    const faceStats = FIELDS.every(k=>Number.isInteger(stats[k])) ? stats : null;
    const goalkeeperStats = GK_FIELDS.every(k=>Number.isInteger(gkStats[k])) ? gkStats : null;
    const isConcept = /concept/i.test(cardLabel ?? "") || /concept/i.test(attrs["data-color"] ?? "");
    const itemKind = cardClasses.includes("rare") || cardClasses.includes("nonrare") ? "base"
      : cardLabel || attrs["data-color"] ? "special" : "unclassified";
    records.push({
      sourceItemId: sourceItemId == null ? null : String(sourceItemId),
      playerId: playerId == null ? null : String(playerId),
      fifaPlayerId: attrs["data-fifa-id"] == null ? null : String(attrs["data-fifa-id"]),
      playerName,
      fifaVersion: 17,
      overall: Number.isInteger(rating) ? rating : null,
      position,
      cardType: classifyLabel(cardLabel),
      cardLabel,
      sourceCardLabel: cardLabel,
      sourceColor: attrs["data-color"] ?? null,
      sourceCardClasses: cardClasses,
      itemKind,
      releaseStatus: isConcept ? "concept" : "source-listed",
      faceStats: isGk ? null : faceStats,
      goalkeeperStats: isGk ? goalkeeperStats : null,
      clubId: clubId == null ? null : String(clubId),
      leagueId,
      nationId,
      sourceClubName: attrs["data-club"] || null,
      sourceNationAlt: images.find(x=>(x.src??"").includes("/nations/"))?.alt || null,
      sourceLeagueAlt: images.find(x=>(x.src??"").includes("/leagues/"))?.alt || null,
      sourcePortraitAlt: playerImage?.alt ?? null,
      sourceItemUrl: itemUrl,
      sourcePlayerImageUrl: playerImage?.src ?? null,
      sourceRowParseStatus: !sourceItemId || !playerId || !Number.isInteger(rating) || !position ? "missing-core-field"
        : isGk ? (goalkeeperStats ? "complete" : "missing-goalkeeper-stats")
        : (faceStats ? "complete" : "missing-outfield-stats")
    });
  }
  return records;
}
function sha256(text) { return createHash("sha256").update(text).digest("hex"); }
function sleep(ms) { return new Promise(resolve=>setTimeout(resolve,ms)); }

async function getPage(url) {
  let lastError;
  for (let attempt=1;attempt<=4;attempt++) {
    try {
      const response = await fetch(url,{
        redirect:"follow",
        headers:{
          "user-agent":"PackGame-FIFA17-ArchiveResearch/1.0 (polite historical data extraction)",
          "accept":"text/html,application/xhtml+xml"
        },
        signal:AbortSignal.timeout(45000)
      });
      const body = await response.text();
      if (!response.ok) throw new Error("HTTP "+response.status+" for "+url+": "+body.slice(0,160));
      if (!/FIFA 17 FUT Players List|FIFA 17/i.test(body)) throw new Error("Unexpected page body for "+url);
      return { body, status:response.status, finalUrl:response.url };
    } catch (error) {
      lastError = error;
      if (attempt < 4) await sleep(1500*attempt);
    }
  }
  throw lastError;
}

async function main() {
  const rawDir = path.join(OUTPUT,"raw-pages");
  await fs.mkdir(rawDir,{recursive:true});
  const itemsPath = path.join(OUTPUT,"fifarosters-fifa17-items.jsonl");
  await fs.writeFile(itemsPath,"");
  const retrievedAt = new Date().toISOString();
  const pages = [];
  const idCounts = new Map();
  const colorCounts = {};
  const labelCounts = {};
  const tierCounts = { Bronze:0, Silver:0, Gold:0, unclassified:0 };
  const itemKindCounts = { base:0, special:0, unclassified:0 };
  const qualityCounts = {};
  let reportedTotal = null;
  let totalItems = 0;
  let eligible75Plus = 0;
  let base75Plus = 0;
  let special75Plus = 0;
  let unclassified75Plus = 0;
  let goalkeeperCount = 0;
  let conceptCount = 0;

  const first = await getPage(BASE+"/futplayerslist.php?pageNum=1&v=17");
  const totalMatch = stripTags(first.body).match(/([\d,]+)\s*-\s*([\d,]+)\s+of\s+([\d,]+)\s+players/i);
  reportedTotal = totalMatch ? Number(totalMatch[3].replace(/,/g,"")) : null;
  if (!reportedTotal) throw new Error("Could not read the reported total from page 1.");
  const pageCount = Math.ceil(reportedTotal/25);
  const limit = MAX_PAGES > 0 ? Math.min(MAX_PAGES,pageCount) : pageCount;

  for (let page=1;page<=limit;page++) {
    const url = BASE+"/futplayerslist.php?pageNum="+page+"&v=17";
    const fetched = page===1 ? first : await getPage(url);
    const pageHash = sha256(fetched.body);
    const records = parsePlayerBlocks(fetched.body);
    const pageTotalMatch = stripTags(fetched.body).match(/([\d,]+)\s*-\s*([\d,]+)\s+of\s+([\d,]+)\s+players/i);
    const pageStart = pageTotalMatch ? Number(pageTotalMatch[1].replace(/,/g,"")) : null;
    const pageEnd = pageTotalMatch ? Number(pageTotalMatch[2].replace(/,/g,"")) : null;
    const pageInfo = {
      page, url, status:fetched.status, finalUrl:fetched.finalUrl,
      sha256:pageHash, htmlBytes:Buffer.byteLength(fetched.body),
      reportedStart:pageStart, reportedEnd:pageEnd, reportedTotal:pageTotalMatch ? Number(pageTotalMatch[3].replace(/,/g,"")) : null,
      itemRows:records.length, uniqueItemIdsOnPage:new Set(records.map(x=>x.sourceItemId).filter(Boolean)).size,
      rawGzipFile:"raw-pages/page-"+String(page).padStart(3,"0")+".html.gz"
    };
    pages.push(pageInfo);
    await fs.writeFile(path.join(OUTPUT,pageInfo.rawGzipFile),gzipSync(Buffer.from(fetched.body)));
    const lines = [];
    for (let i=0;i<records.length;i++) {
      const item = records[i];
      item.sourcePage = page;
      item.sourcePageRow = i+1;
      item.sourceGlobalRow = (page-1)*25+i+1;
      item.sourcePageUrl = url;
      item.sourcePageSha256 = pageHash;
      item.retrievedAt = retrievedAt;
      item.dataSources = [{
        sourceName:"FifaRosters FIFA 17 FUT Players List",
        sourceUrl:item.sourceItemUrl ?? url,
        retrievedAt:retrievedAt.slice(0,10),
        fieldsSupported:["sourceItemId","playerId","playerName","overall","position","cardLabel","sourceColor","faceStats","goalkeeperStats","clubId","leagueId","nationId"],
        confidence:"high"
      }];
      lines.push(JSON.stringify(item));
      totalItems++;
      if (item.sourceItemId) idCounts.set(item.sourceItemId,(idCounts.get(item.sourceItemId)??0)+1);
      else qualityCounts.missingSourceItemId=(qualityCounts.missingSourceItemId??0)+1;
      if (!item.playerId) qualityCounts.missingPlayerId=(qualityCounts.missingPlayerId??0)+1;
      if (!item.playerName) qualityCounts.missingPlayerName=(qualityCounts.missingPlayerName??0)+1;
      if (!Number.isInteger(item.overall)) qualityCounts.missingOverall=(qualityCounts.missingOverall??0)+1;
      if (item.sourceRowParseStatus!=="complete") qualityCounts[item.sourceRowParseStatus]=(qualityCounts[item.sourceRowParseStatus]??0)+1;
      if (item.overall>=75) {
        eligible75Plus++;
        if (item.itemKind==="base") base75Plus++;
        else if (item.itemKind==="special") special75Plus++;
        else unclassified75Plus++;
      }
      if (item.position==="GK") goalkeeperCount++;
      if (item.releaseStatus==="concept") conceptCount++;
      const tier = !Number.isInteger(item.overall) ? "unclassified" : item.overall<=64 ? "Bronze" : item.overall<=74 ? "Silver" : "Gold";
      tierCounts[tier]++;
      itemKindCounts[item.itemKind]=(itemKindCounts[item.itemKind]??0)+1;
      if (item.sourceColor) colorCounts[item.sourceColor]=(colorCounts[item.sourceColor]??0)+1;
      if (item.cardLabel) labelCounts[item.cardLabel]=(labelCounts[item.cardLabel]??0)+1;
    }
    await fs.appendFile(itemsPath,lines.join("\n")+(lines.length?"\n":""));
    if (page%25===0 || page===limit) console.log("Fetched page "+page+"/"+limit+"; "+totalItems+" item rows; "+eligible75Plus+" rated 75+ so far.");
    if (pageInfo.reportedTotal && pageInfo.reportedTotal!==reportedTotal) qualityCounts.reportedTotalChanged=(qualityCounts.reportedTotalChanged??0)+1;
    const expectedRows = Math.min(25,Math.max(0,reportedTotal-(page-1)*25));
    if (records.length!==expectedRows) qualityCounts.pageRowCountMismatch=(qualityCounts.pageRowCountMismatch??0)+1;
    if (page<limit) await sleep(DELAY_MS);
  }

  let detailValidation = {status:"not-run"};
  try {
    const detail = await getPage(DETAIL_CHECK);
    const detailHash = sha256(detail.body);
    const detailItems = parsePlayerBlocks(detail.body);
    const exact = detailItems.find(x=>x.sourceItemId==="201347393");
    const listLines = (await fs.readFile(itemsPath,"utf8")).split("\n").filter(Boolean);
    const listItem = listLines.map(x=>JSON.parse(x)).find(x=>x.sourceItemId==="201347393");
    const matches = Boolean(exact && listItem && exact.overall===listItem.overall && exact.position===listItem.position &&
      JSON.stringify(exact.faceStats)===JSON.stringify(listItem.faceStats));
    detailValidation = {
      status:matches?"passed":"mismatch",
      itemId:"201347393",
      detailPageUrl:DETAIL_CHECK,
      detailPageSha256:detailHash,
      detailRowsParsed:detailItems.length,
      listVsDetail:{overall:[listItem?.overall,exact?.overall],position:[listItem?.position,exact?.position],faceStatsMatch:JSON.stringify(exact?.faceStats)===JSON.stringify(listItem?.faceStats)},
      rawGzipFile:"raw-pages/detail-ronaldo-tots.html.gz"
    };
    await fs.writeFile(path.join(OUTPUT,detailValidation.rawGzipFile),gzipSync(Buffer.from(detail.body)));
  } catch(error) {
    detailValidation={status:"failed",error:String(error)};
  }

  const duplicates=[...idCounts].filter(([,count])=>count>1).map(([sourceItemId,count])=>({sourceItemId,count}));
  const summary={
    generatedAt:retrievedAt,
    source:"FifaRosters FIFA 17 FUT Players List",
    sourceUrl:BASE+"/futplayerslist?v=17",
    reportedTotalRows:reportedTotal,
    expectedPages:pageCount,
    pagesFetched:pages.length,
    rowsCaptured:totalItems,
    uniqueSourceItemIds:idCounts.size,
    duplicateSourceItemIdCount:duplicates.length,
    duplicateSourceItemIds:duplicates,
    eligible75PlusCount:eligible75Plus,
    eligible75PlusByKind:{base:base75Plus,special:special75Plus,unclassified:unclassified75Plus},
    tierCounts,
    itemKindCounts,
    goalkeeperCount,
    conceptCount,
    qualityCounts,
    cardLabelCounts:labelCounts,
    sourceColorCounts:colorCounts,
    detailValidation,
    completenessChecks:{
      allExpectedPagesFetched:pages.length===pageCount,
      allReportedRowsCaptured:totalItems===reportedTotal,
      everyRowHasUniqueSourceItemId:idCounts.size===totalItems && duplicates.length===0,
      finalPageHasExpectedRows:pages.at(-1)?.itemRows===reportedTotal-(pageCount-1)*25
    },
    pages
  };
  await fs.writeFile(path.join(OUTPUT,"extraction-summary.json"),JSON.stringify(summary,null,2)+"\n");
  await fs.writeFile(path.join(OUTPUT,"duplicate-source-item-ids.json"),JSON.stringify(duplicates,null,2)+"\n");
  console.log(JSON.stringify({
    reportedTotalRows:reportedTotal,pagesFetched:pages.length,rowsCaptured:totalItems,
    uniqueSourceItemIds:idCounts.size,duplicateSourceItemIdCount:duplicates.length,
    eligible75PlusCount:eligible75Plus,eligible75PlusByKind:summary.eligible75PlusByKind,
    tierCounts,qualityCounts,detailValidation,completenessChecks:summary.completenessChecks
  },null,2));

  if (pages.length!==pageCount || totalItems!==reportedTotal || idCounts.size!==totalItems || duplicates.length || detailValidation.status!=="passed") {
    throw new Error("FifaRosters extraction failed one or more completeness/identity checks; inspect extraction-summary.json.");
  }
}

main().catch(async error=>{
  console.error(error.stack ?? String(error));
  try {
    await fs.mkdir(OUTPUT,{recursive:true});
    await fs.writeFile(path.join(OUTPUT,"fatal-error.txt"),String(error.stack ?? error));
  } catch {}
  process.exitCode=1;
});

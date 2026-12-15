#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";

const BASE = "https://www.fifarosters.com";
const VERSION = 17;
const EXPECTED_ROWS = 18805;
const EXPECTED_PAGES = 753;
const OUT = "fut-extraction";
const CONCURRENCY = 3;
const PAGE_DELAY_MS = 350;
const RETRIES = 4;

await fs.mkdir(OUT, { recursive: true });

const decode = (s) => s
  .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
const textOf = (s) => decode(s.replace(/<script\b[\s\S]*?<\/script>/gi, " ")
  .replace(/<style\b[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ")
  .replace(/\s+/g, " ").trim());
const attr = (tag, name) => {
  const m = tag.match(new RegExp("\\b" + name + "=(?:\"([^\"]*)\"|'([^']*)'|([^\\s>]+))", "i"));
  return m ? decode(m[1] ?? m[2] ?? m[3] ?? "") : null;
};
const statNames = ["PAC","SHO","PAS","DRI","DEF","PHY"];
const gkNames = ["DIV","HAN","KIC","REF","SPD","POS"];

function parsePage(html, page) {
  const rows = [];
  const blocks = html.match(/<div\b(?=[^>]*\bdata-fut-id=)[\s\S]*?(?=<div\b(?=[^>]*\bdata-fut-id=)|<\/div>\s*<\/div>\s*<\/div>\s*<\/div>)/gi) || [];
  // The card wrapper's data attributes and first player-card anchor are parsed independently
  // to avoid relying on the depth of nested visual markup.
  const wrapperRe = /<div\b([^>]*\bdata-fut-id=[^>]*)>([\s\S]*?)(?=<div\b[^>]*\bdata-fut-id=|$)/gi;
  let m;
  while ((m = wrapperRe.exec(html)) !== null) {
    const opening = m[1];
    const futid = attr(opening, "data-fut-id");
    if (!futid) continue;
    const playerId = attr(opening, "data-player-id") || attr(opening, "data-fifa-id");
    const overall = Number(attr(opening, "data-original-overall"));
    const position = attr(opening, "data-original-position");
    const color = attr(opening, "data-color");
    const clubId = attr(opening, "data-club-id");
    const body = m[2];
    const a = body.match(/<a\b[^>]*href=["']([^"']*\/players\?[^"']*futid=\d+[^"']*)["'][^>]*>([\s\S]*?)<\/a>/i);
    if (!a) continue;
    const href = decode(a[1]).replace(/^\//, "");
    const absolute = new URL(href, BASE).href;
    const visible = textOf(a[2]);
    const stats = {};
    for (const name of statNames) {
      const hit = visible.match(new RegExp("\\b(\\d{1,3})\\s+" + name + "\\b"));
      if (hit) stats[name] = Number(hit[1]);
    }
    const gkStats = {};
    for (const name of gkNames) {
      const hit = visible.match(new RegExp("\\b(\\d{1,3})\\s+" + name + "\\b"));
      if (hit) gkStats[name] = Number(hit[1]);
    }
    const nameMatch = visible.match(/^\d+\s+(.+?)\s+[A-Z]{1,3}\s+Work\b/i);
    const item = {
      fifaVersion: VERSION, source: "FifaRosters", sourceItemId: String(futid),
      playerId: playerId ? String(playerId) : null,
      overall: Number.isFinite(overall) ? overall : null,
      position: position || null, sourceColor: color || null,
      sourceClubId: clubId || null,
      playerName: nameMatch?.[1] || null,
      faceStats: Object.keys(stats).length === 6 ? stats : null,
      goalkeeperStats: Object.keys(gkStats).length === 6 ? gkStats : null,
      detailUrl: absolute, listPage: page,
      rawVisibleText: visible
    };
    rows.push(item);
  }
  return rows;
}

async function get(url) {
  let last;
  for (let attempt=1; attempt<=RETRIES; attempt++) {
    try {
      const res = await fetch(url, {
        redirect:"follow",
        headers: { "user-agent":"PackGame-FIFA17-ArchiveResearch/1.0", "accept":"text/html,application/xhtml+xml" },
        signal: AbortSignal.timeout(30000)
      });
      if (!res.ok) throw new Error("HTTP "+res.status);
      return await res.text();
    } catch(e) {
      last=e;
      await new Promise(r=>setTimeout(r, 500*attempt*attempt));
    }
  }
  throw last;
}

const all = [];
const pageResults = new Array(EXPECTED_PAGES);
let cursor = 1;
let failed = 0;
async function worker() {
  while (true) {
    const page = cursor++;
    if (page > EXPECTED_PAGES) return;
    const url = `${BASE}/futplayerslist.php?pageNum=${page}&v=${VERSION}`;
    try {
      const html = await get(url);
      const rows = parsePage(html, page);
      pageResults[page-1] = {page, status:"ok", rows:rows.length, bytes:Buffer.byteLength(html)};
      all.push(...rows);
      if (page===1 || page===2 || page===17 || page===EXPECTED_PAGES) {
        await fs.writeFile(path.join(OUT, `sample-page-${page}.html`), html);
      }
      console.log(`page ${page}/${EXPECTED_PAGES}: ${rows.length} rows`);
    } catch(e) {
      failed++;
      pageResults[page-1] = {page, status:"failed", error:String(e)};
      console.error(`page ${page} failed: ${e}`);
    }
    await new Promise(r=>setTimeout(r, PAGE_DELAY_MS));
  }
}
await Promise.all(Array.from({length:CONCURRENCY}, worker));

const counts = new Map();
for (const item of all) counts.set(item.sourceItemId, (counts.get(item.sourceItemId)||0)+1);
const duplicateIds = [...counts].filter(([,n])=>n>1).map(([id,n])=>({sourceItemId:id, occurrences:n}));
const unique = new Map();
for (const item of all) if (!unique.has(item.sourceItemId)) unique.set(item.sourceItemId,item);
const records = [...unique.values()];
const missingStats = records.filter(x=>!x.faceStats && !x.goalkeeperStats);
const missingPlayer = records.filter(x=>!x.playerId);
const missingName = records.filter(x=>!x.playerName);
const missingOverall = records.filter(x=>!Number.isFinite(x.overall));
const gks = records.filter(x=>x.goalkeeperStats);
const outfield = records.filter(x=>x.faceStats);
const eligible = records.filter(x=>x.fifaVersion===17 && Number.isFinite(x.overall) && x.overall>=75);
const colorCounts = {};
for (const x of records) colorCounts[x.sourceColor||"MISSING"]=(colorCounts[x.sourceColor||"MISSING"]||0)+1;

const audit = {
  generatedAt:new Date().toISOString(), source:"https://www.fifarosters.com/futplayerslist?v=17",
  expectedSourceRows:EXPECTED_ROWS, expectedPages:EXPECTED_PAGES, pageSize:25,
  pagesSucceeded:pageResults.filter(x=>x?.status==="ok").length,
  pagesFailed:pageResults.filter(x=>x?.status==="failed"),
  rowsParsed:all.length, uniqueSourceItemIds:records.length, duplicateSourceItemIds:duplicateIds,
  missingOverall:missingOverall.length, missingPlayerId:missingPlayer.length, missingPlayerName:missingName.length,
  missingBothStatSets:missingStats.length, outfieldItems:outfield.length, goalkeeperItems:gks.length,
  sourceColorCounts:colorCounts,
  qualifying75PlusCount:eligible.length,
  qualifying75PlusByColor:eligible.reduce((a,x)=>(a[x.sourceColor||"MISSING"]=(a[x.sourceColor||"MISSING"]||0)+1,a),{}),
  pageResults
};
await fs.writeFile(path.join(OUT,"fifa17-fut-list-items.json"), JSON.stringify(records,null,2)+"\n");
await fs.writeFile(path.join(OUT,"fifa17-fut-list-items.jsonl"), records.map(x=>JSON.stringify(x)).join("\n")+"\n");
await fs.writeFile(path.join(OUT,"fifa17-fut-list-audit.json"), JSON.stringify(audit,null,2)+"\n");
console.log("AUDIT "+JSON.stringify(audit));

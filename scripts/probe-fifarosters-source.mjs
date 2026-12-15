#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";

const OUT = "probe-output";
const BASE = "https://www.fifarosters.com";
const LIST = (page) => `${BASE}/futplayerslist.php?pageNum=${page}&v=17`;
const DETAIL = `${BASE}/players?futid=201347393&player=20801&v=17`;
const TARGETS = [
  ["list-page-1", LIST(1)],
  ["list-page-2", LIST(2)],
  ["list-page-17", LIST(17)],
  ["list-page-753", LIST(753)],
  ["detail-ronaldo-tots", DETAIL]
];

await fs.mkdir(OUT, { recursive: true });
const report = {
  generatedAt: new Date().toISOString(),
  source: "FifaRosters FIFA 17 FUT list and item detail pages",
  targets: [],
  notes: [
    "This probe captures raw source HTML for parser development; it does not create production catalogue records.",
    "The reported 18,805 rows and 25 rows/page imply about 753 pages, but the final page must be confirmed from live pagination."
  ]
};

function decodeEntities(s) {
  return s.replace(/&amp;/g, "&").replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}
function stripTags(s) {
  return decodeEntities(s.replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
}

for (const [name, url] of TARGETS) {
  const entry = { name, requestedUrl: url };
  try {
    const response = await fetch(url, {
      redirect: "follow",
      headers: {
        "user-agent": "PackGame-Research/1.0 (FIFA17 historical catalogue audit)",
        "accept": "text/html,application/xhtml+xml"
      },
      signal: AbortSignal.timeout(30000)
    });
    const html = await response.text();
    await fs.writeFile(path.join(OUT, name + ".html"), html);
    const futLinks = [];
    const re = /<a\b[^>]*href=["']([^"']*futid=\d+[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
    let match;
    while ((match = re.exec(html)) !== null) {
      const href = decodeEntities(match[1]);
      const absolute = new URL(href, BASE).href;
      const text = stripTags(match[2]);
      const futid = new URL(absolute).searchParams.get("futid");
      const player = new URL(absolute).searchParams.get("player");
      futLinks.push({ futid, playerId: player, url: absolute, visibleText: text });
    }
    const pageRefs = [...html.matchAll(/href=["']([^"']*(?:pageNum|page)=\d+[^"']*)["']/gi)]
      .map(m => decodeEntities(m[1]));
    entry.status = response.status;
    entry.finalUrl = response.url;
    entry.contentType = response.headers.get("content-type");
    entry.htmlBytes = Buffer.byteLength(html);
    entry.title = (html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1]
      ? stripTags((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1]) : null;
    entry.futItemLinks = futLinks.length;
    entry.uniqueFutids = new Set(futLinks.map(x => x.futid).filter(Boolean)).size;
    entry.firstLinks = futLinks.slice(0, 5);
    entry.paginationHrefs = [...new Set(pageRefs)].slice(0, 20);
    entry.hasReportedTotal = /18,805|18805/.test(html);
    entry.hasOtherVersions = /Other FUT 17 Versions/i.test(html);
    entry.rawFile = name + ".html";
  } catch (error) {
    entry.error = String(error);
  }
  report.targets.push(entry);
  console.log(JSON.stringify(entry));
  await new Promise(resolve => setTimeout(resolve, 1200));
}

await fs.writeFile(path.join(OUT, "probe-report.json"), JSON.stringify(report, null, 2) + "\n");
console.log("Wrote probe-output/probe-report.json");

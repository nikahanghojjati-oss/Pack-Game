#!/usr/bin/env node
import fs from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

function parseCsv(text) {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n") { row.push(field.replace(/\r$/, "")); rows.push(row); row = []; field = ""; }
    else field += c;
  }
  if (field.length || row.length) { row.push(field.replace(/\r$/, "")); rows.push(row); }
  if (quoted) throw new Error("CSV ends inside a quoted field.");
  return rows;
}

export function importCandidates(csvText) {
  const rows = parseCsv(csvText);
  const headers = rows.shift();
  const required = ["NAME","CLUB","LEAGUE","POSITION","TIER","RATING","PACE","SHOOTING","PASSING","DRIBBLING","DEFENDING","PHYSICAL","LOADDATE"];
  for (const name of required) if (!headers.includes(name)) throw new Error(`Missing CSV column: ${name}`);
  const ix = Object.fromEntries(headers.map((h,i) => [h,i]));
  const items = [];
  const errors = [];
  for (const [index, cells] of rows.entries()) {
    if (cells.length !== headers.length) {
      errors.push(`source row ${index + 2}: expected ${headers.length} columns, got ${cells.length}`);
      continue;
    }
    const overall = Number(cells[ix.RATING]);
    const stat = key => Number(cells[ix[key]]);
    const faceStats = {
      pace: stat("PACE"), shooting: stat("SHOOTING"), passing: stat("PASSING"),
      dribbling: stat("DRIBBLING"), defending: stat("DEFENDING"), physical: stat("PHYSICAL")
    };
    if (!Number.isInteger(overall) || overall < 1 || overall > 99 ||
        Object.values(faceStats).some(v => !Number.isInteger(v) || v < 0 || v > 99)) {
      errors.push(`source row ${index + 2}: invalid rating or face stats`);
      continue;
    }
    const packGameTier = overall <= 64 ? "Bronze" : overall <= 74 ? "Silver" : "Gold";
    items.push({
      candidateId: `kafagy-fifa17-row-${String(index + 2).padStart(5,"0")}`,
      sourceRow: index + 2,
      fifaVersion: 17,
      playerName: cells[ix.NAME].trim(),
      clubName: cells[ix.CLUB].trim(),
      leagueName: cells[ix.LEAGUE].trim(),
      position: cells[ix.POSITION].trim(),
      sourceTier: cells[ix.TIER].trim(),
      overall,
      packGameTier,
      faceStats,
      sourceLoadedAt: cells[ix.LOADDATE].trim(),
      source: {
        name: "kafagy/fifa-FUT-Data FIFA17.csv",
        url: "https://github.com/kafagy/fifa-FUT-Data/blob/master/FIFA17.csv",
        blobSha: "711272d86ab5d5e69de1f0185722e2a2a7642c90"
      },
      identityStatus: "candidate-no-source-item-id",
      verificationStatus: "source-transcribed",
      eligibleByRatingOnly: overall >= 75,
      sourceItemId: null,
      playerId: null,
      cardType: null
    });
  }
  if (errors.length) throw new Error(errors.slice(0,20).join("\n"));
  const key = x => [x.playerName,x.clubName,x.position,x.overall,...Object.values(x.faceStats)].join("|");
  const counts = new Map();
  for (const item of items) counts.set(key(item),(counts.get(key(item)) ?? 0)+1);
  return {
    schemaVersion: 1,
    fifaVersion: 17,
    status: "candidate-only-not-production-catalogue",
    sourceRows: items.length,
    candidate75PlusCount: items.filter(x => x.eligibleByRatingOnly).length,
    below75Count: items.filter(x => !x.eligibleByRatingOnly).length,
    exactCompositeDuplicateRowCount: [...counts.values()].reduce((n,c)=>n+(c>1?c-1:0),0),
    distinctCompositeCount: counts.size,
    notes: [
      "A rating >=75 makes a row a draw-pool candidate only; it is not eligible until exact FUT item identity and release status are reconciled.",
      "No playerId or sourceItemId is invented. Rows with the same footballer remain separate candidates.",
      "The source is not proven exhaustive and must be reconciled against the 18,805-row FifaRosters list and other archives."
    ],
    items
  };
}

async function main() {
  const [inputPath, outputPath] = process.argv.slice(2);
  if (!inputPath || !outputPath) {
    console.error("Usage: node scripts/import-fifa17-fut-candidates.mjs <source.csv> <candidates.json>");
    process.exit(2);
  }
  const result = importCandidates(await fs.readFile(inputPath,"utf8"));
  await fs.writeFile(outputPath,JSON.stringify(result,null,2)+"\n");
  console.log(JSON.stringify({
    outputPath, sourceRows: result.sourceRows,
    candidate75PlusCount: result.candidate75PlusCount,
    below75Count: result.below75Count,
    exactCompositeDuplicateRowCount: result.exactCompositeDuplicateRowCount
  },null,2));
}
if (import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch(e=>{console.error(e.message);process.exit(1);});
}

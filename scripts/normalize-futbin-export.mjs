#!/usr/bin/env node
import fs from "node:fs";

const [inputPath, outputPath, sourceUrl = "https://www.futbin.com/17/players", retrievedAt = "2026-12-04"] = process.argv.slice(2);
if (!inputPath || !outputPath) {
  console.error("Usage: node scripts/normalize-futbin-export.mjs <input.csv> <output.json> [sourceUrl] [YYYY-MM-DD]");
  process.exit(2);
}
const parseCsv = (text) => {
  const rows = [];
  let row = [], field = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"' && field.length === 0) quoted = true;
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\n") { row.push(field.replace(/\r$/, "")); rows.push(row); row = []; field = ""; }
    else field += ch;
  }
  if (quoted) throw new Error("CSV ends inside a quoted field");
  if (field.length || row.length) { row.push(field.replace(/\r$/, "")); rows.push(row); }
  return rows.filter(r => r.some(v => v.trim() !== ""));
};
const key = value => value.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
const rows = parseCsv(fs.readFileSync(inputPath, "utf8"));
if (rows.length < 2) throw new Error("CSV must contain a header and at least one card row");
const headers = rows[0].map(key);
const aliases = {
  cardId: ["cardid","itemid","futitemid"],
  playerId: ["playerid","fifaid","baseplayerid"],
  playerName: ["playername","name"],
  cardType: ["cardtype","version","ver","itemtype"],
  overall: ["overall","rating","rat","ovr"],
  position: ["position","pos"],
  pace: ["pace","pac"],
  shooting: ["shooting","sho"],
  passing: ["passing","pas"],
  dribbling: ["dribbling","dri"],
  defending: ["defending","def"],
  physical: ["physical","phy","physicality"],
  clubId: ["clubid"],
  leagueId: ["leagueid"],
  nationId: ["nationid","nationalityid"]
};
const index = Object.fromEntries(Object.entries(aliases).map(([field, candidates]) => [field, headers.findIndex(h => candidates.includes(h))]));
const required = ["cardId","playerId","cardType","overall","position","pace","shooting","passing","dribbling","defending","physical"];
const missing = required.filter(field => index[field] < 0);
if (missing.length) throw new Error("Missing required CSV columns: " + missing.join(", "));
const cell = (row, field) => index[field] < 0 ? null : (row[index[field]] ?? "").trim();
const integer = (value, field, rowNumber) => {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 99) throw new Error(`Row ${rowNumber}: ${field} must be an integer from 1 to 99`);
  return parsed;
};
const slug = value => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const items = rows.slice(1).map((row, offset) => {
  const rowNumber = offset + 2;
  const cardId = cell(row, "cardId");
  const playerId = cell(row, "playerId");
  const cardType = cell(row, "cardType");
  const position = cell(row, "position");
  if (!cardId || !playerId || !cardType || !position) throw new Error(`Row ${rowNumber}: cardId, playerId, cardType, and position are required`);
  const faceStats = {};
  for (const stat of ["pace","shooting","passing","dribbling","defending","physical"]) faceStats[stat] = integer(cell(row, stat), stat, rowNumber);
  const dataSources = [{sourceName:"FUTBIN FIFA 17 player database",sourceUrl,retrievedAt,fieldsSupported:["overall","position","pace","shooting","passing","dribbling","defending","physical"],confidence:"high"}];
  return {
    cardId, playerId, playerName: cell(row,"playerName") || undefined,
    fifaVersion:17, cardType, overall:integer(cell(row,"overall"),"overall",rowNumber), position, faceStats,
    clubId:cell(row,"clubId") || null, leagueId:cell(row,"leagueId") || null, nationId:cell(row,"nationId") || null,
    campaign:null, releaseDate:null, availabilityNotes:null,
    artwork:{assetKey:null,sourceUrl:null,sourceName:null,rightsStatus:"unknown"},
    dataSources, verificationStatus:"verified",
    verificationNotes:"Normalized from the supplied FIFA 17 FUT source export. Verify the source export and complete card-specific metadata before treating this record as archive-complete."
  };
});
const duplicateIds = items.map(item => item.cardId).filter((id,i,all) => all.indexOf(id) !== i);
if (duplicateIds.length) throw new Error("Duplicate cardId values: " + [...new Set(duplicateIds)].join(", "));
fs.writeFileSync(outputPath, JSON.stringify({schemaVersion:1,fifaVersion:17,description:"Normalized source export; not an exhaustive catalogue.",sourceRecords:items.length,items}, null, 2) + "\n");
console.log(`Normalized ${items.length} records to ${outputPath}`);

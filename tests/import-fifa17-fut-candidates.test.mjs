import test from "node:test";
import assert from "node:assert/strict";
import { importCandidates } from "../scripts/import-fifa17-fut-candidates.mjs";

const header = "NAME,CLUB,LEAGUE,POSITION,TIER,RATING,PACE,SHOOTING,PASSING,DRIBBLING,DEFENDING,PHYSICAL,LOADDATE";
const row = (name,club,pos,rating) => `${name},${club},League,${pos},Gold,${rating},80,80,80,80,80,80,2018-09-19 11:45:33`;

test("uses Pack Game's exact Bronze/Silver/Gold boundaries", () => {
  const csv = [header,row("Bronze Player","Club","CB",64),row("Silver Player","Club","CM",65),row("Gold Player","Club","ST",75)].join("\n");
  const result = importCandidates(csv);
  assert.deepEqual(result.items.map(x=>x.packGameTier),["Bronze","Silver","Gold"]);
  assert.equal(result.candidate75PlusCount,1);
});

test("preserves repeated candidate rows and does not invent source item IDs", () => {
  const csv = [header,row("Same Player","Club","ST",88),row("Same Player","Club","ST",88)].join("\n");
  const result = importCandidates(csv);
  assert.equal(result.sourceRows,2);
  assert.equal(result.exactCompositeDuplicateRowCount,1);
  assert.notEqual(result.items[0].candidateId,result.items[1].candidateId);
  assert.equal(result.items[0].sourceItemId,null);
});

test("parses quoted commas in CSV fields", () => {
  const csv = [header,'\"Player, Jr.\",\"Club, City\",League,ST,Gold,80,80,80,80,80,80,80,2018-09-19'].join("\n");
  const result = importCandidates(csv);
  assert.equal(result.items[0].playerName,"Player, Jr.");
  assert.equal(result.items[0].clubName,"Club, City");
});

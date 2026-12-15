import test from "node:test";
import assert from "node:assert/strict";
import { reconcileSources } from "../scripts/reconcile-fifa17-fut-sources.mjs";

const stats = {pace:90,shooting:85,passing:88,dribbling:94,defending:40,physical:75};
const source = [{sourceName:"FifaRosters",sourceUrl:"https://example.com/item",retrievedAt:"2026-12-15",fieldsSupported:["overall"],confidence:"high"}];
const roster = {
  cols:{id:[123],n:["L. Messi"],f:["Lionel Andrés Messi Cuccittini"],a:[29],c:[0],na:[0]},
  clubs:[["Barcelona",0]],leagues:["Spain"],nations:["Argentina"]
};
const rows = [
  {sourceItemId:"1001",playerId:"123",playerName:"Messi",overall:90,position:"RW",cardType:"Regular",cardLabel:"Rare Gold",itemKind:"base",faceStats:stats,goalkeeperStats:null,releaseStatus:"source-listed",dataSources:source,sourcePage:1},
  {sourceItemId:"1002",playerId:"123",playerName:"Messi",overall:95,position:"RW",cardType:"Team of the Season",cardLabel:"Team of the Season Gold",itemKind:"special",faceStats:{...stats,pace:95},goalkeeperStats:null,releaseStatus:"source-listed",dataSources:source,sourcePage:1},
  {sourceItemId:"1003",playerId:"123",playerName:"Messi",overall:99,position:"RW",cardType:"Concept",cardLabel:"Concept Card",itemKind:"special",releaseStatus:"concept",dataSources:source}
];
const candidates = [
  {sourceRow:2,playerName:"Lionel Messi",clubName:"FC Barcelona",leagueName:"LaLiga",position:"RW",overall:90,faceStats:stats}
];

test("reconciles exact item IDs while preserving two versions of one player", () => {
  const result = reconcileSources(rows,roster,candidates);
  assert.equal(result.catalogue.productionCatalogueItems,2);
  assert.deepEqual(result.catalogue.items.map(x=>x.sourceItemId),["1001","1002"]);
  assert.equal(result.catalogue.items[0].playerId,"123");
  assert.equal(result.catalogue.items[0].playerName,"Messi");
  assert.equal(result.catalogue.items[0].fullName,"Lionel Andrés Messi Cuccittini");
  assert.equal(result.catalogue.items[0].verificationStatus,"cross-checked");
  assert.equal(result.catalogue.counts.eligible75Plus,2);
  assert.equal(result.catalogue.counts.candidateCrossChecked,1);
  assert.equal(result.excludedConcepts.length,1);
});

test("keeps an unresolved roster link visible instead of inventing one", () => {
  const brokenRosterRows = [{...rows[0],playerId:"999"}];
  const result = reconcileSources(brokenRosterRows,roster,[]);
  assert.equal(result.catalogue.items[0].rosterLinkStatus,"unresolved");
  assert.equal(result.catalogue.counts.eligible75PlusUnlinked,1);
});

test("flags duplicate source item IDs instead of silently merging them", () => {
  const duplicated = [rows[0],{...rows[1],sourceItemId:"1001"}];
  const result = reconcileSources(duplicated,roster,[]);
  assert.equal(result.catalogue.productionCatalogueItems,1);
  assert.equal(result.unresolved[0].reason,"duplicate-source-item-id");
});

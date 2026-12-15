import test from "node:test";
import assert from "node:assert/strict";
import { buildDrawPool } from "../scripts/build-fifa17-draw-pool.mjs";

const source = [{sourceName:"test fixture",sourceUrl:"https://example.com/fifa17/item",retrievedAt:"2026-12-15",fieldsSupported:["overall"],confidence:"high"}];
const faceStats = {pace:80,shooting:80,passing:80,dribbling:80,defending:80,physical:80};
const clues = {clubName:"Real Madrid",leagueName:"LaLiga",nationName:"Portugal"};

const fixture = {
  fifaVersion: 17,
  items: [
    {sourceItemId:"1001",playerId:"p1",playerName:"Example Player",fullName:"Example Player Full",age:28,position:"ST",fifaVersion:17,overall:82,cardType:"Regular",cardLabel:"Rare Gold",dataSources:source,rosterLinkStatus:"linked",faceStats,...clues},
    {sourceItemId:"1002",playerId:"p1",playerName:"Example Player",fullName:"Example Player Full",age:28,position:"ST",fifaVersion:17,overall:91,cardType:"Team of the Week",cardLabel:"TOTW Gold",dataSources:source,rosterLinkStatus:"linked",faceStats,...clues},
    {sourceItemId:"1003",playerId:"p2",playerName:"Another Player",fifaVersion:17,overall:74,cardType:"Regular",cardLabel:"Rare Silver",dataSources:source,rosterLinkStatus:"linked",faceStats},
    {sourceItemId:"1004",playerId:"p3",playerName:"Concept Player",fifaVersion:17,overall:99,cardType:"Concept",cardLabel:"Concept Card"}
  ]
};

test("includes every 75+ normal and special item without player deduplication", () => {
  const pool = buildDrawPool(fixture);
  assert.equal(pool.eligibleDrawEntryCount, 2);
  assert.equal(pool.distinctFootballerCount, 1);
  assert.deepEqual(pool.entries.map(x => x.sourceItemId).sort(), ["1001", "1002"]);
  assert.equal(pool.multipleVersionFootballers, 1);
});

test("excludes below-75 items and unreleased concepts", () => {
  const pool = buildDrawPool(fixture);
  assert.equal(pool.excludedBelow75Count, 1);
  assert.equal(pool.excludedConceptCount, 1);
});

test("requires an exact source item ID for every eligible item", () => {
  const broken = structuredClone(fixture);
  broken.items[0].sourceItemId = null;
  assert.throws(() => buildDrawPool(broken), /missing its exact sourceItemId/);
});

test("requires provenance for every released catalogue item", () => {
  const broken = structuredClone(fixture);
  broken.items[1].dataSources = [];
  assert.throws(() => buildDrawPool(broken), /missing source provenance/);
});

test("requires item-specific club, league and nationality clue names", () => {
  const broken = structuredClone(fixture);
  broken.items[0].clubName = null;
  assert.throws(() => buildDrawPool(broken), /missing item-specific club, league or nationality clue names/);
});

test("requires an exact pinned-roster link for every 75+ item", () => {
  const broken = structuredClone(fixture);
  broken.items[0].rosterLinkStatus = "unresolved";
  assert.throws(() => buildDrawPool(broken), /not linked to the pinned FIFA 17 roster/);
});

test("requires complete exact-item clue stats for every 75+ item", () => {
  const broken = structuredClone(fixture);
  broken.items[0].faceStats = null;
  assert.throws(() => buildDrawPool(broken), /missing complete exact-item clue stats/);
});

test("rejects unclassified 75+ item families", () => {
  const broken = structuredClone(fixture);
  broken.items[0].cardType = "Unclassified";
  assert.throws(() => buildDrawPool(broken), /unclassified card family/);
});

test("fails on duplicate source item IDs instead of silently merging", () => {
  const broken = structuredClone(fixture);
  broken.items[1].sourceItemId = "1001";
  assert.throws(() => buildDrawPool(broken), /duplicate sourceItemId/);
});

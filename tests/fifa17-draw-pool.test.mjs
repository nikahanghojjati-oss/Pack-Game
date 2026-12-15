import test from "node:test";
import assert from "node:assert/strict";
import { buildDrawPool } from "../scripts/build-fifa17-draw-pool.mjs";

const source = [{sourceName:"test fixture",sourceUrl:"https://example.com/fifa17/item",retrievedAt:"2026-12-15",fieldsSupported:["overall"],confidence:"high"}];

const fixture = {
  fifaVersion: 17,
  items: [
    {sourceItemId:"1001",playerId:"p1",playerName:"Example Player",fifaVersion:17,overall:82,cardType:"Regular",cardLabel:"Rare Gold",dataSources:source},
    {sourceItemId:"1002",playerId:"p1",playerName:"Example Player",fifaVersion:17,overall:91,cardType:"Team of the Week",cardLabel:"TOTW Gold",dataSources:source},
    {sourceItemId:"1003",playerId:"p2",playerName:"Another Player",fifaVersion:17,overall:74,cardType:"Regular",cardLabel:"Rare Silver",dataSources:source},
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

test("fails on duplicate source item IDs instead of silently merging", () => {
  const broken = structuredClone(fixture);
  broken.items[1].sourceItemId = "1001";
  assert.throws(() => buildDrawPool(broken), /duplicate sourceItemId/);
});

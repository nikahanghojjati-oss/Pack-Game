import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { filterPlayableItems } from "../src/game-engine.mjs";

const ROOT = path.resolve(new URL("..", import.meta.url).pathname);
const pool = JSON.parse(fs.readFileSync(path.join(ROOT, "data/fifa17/fifa17-game-pool.json"), "utf8"));
const gold = JSON.parse(fs.readFileSync(path.join(ROOT, "data/fifa17/fifa17-75plus-draw-pool-candidate.json"), "utf8"));
const audit = JSON.parse(fs.readFileSync(path.join(ROOT, "data/fifa17/fifa17-game-pool-audit.json"), "utf8"));

test("source archive remains auditable while the playable pool is Gold and Special 75+ only", () => {
  assert.equal(pool.length, 18780);
  assert.equal(new Set(pool.map(item => item.sourceItemId)).size, 18780);
  const playable = filterPlayableItems(pool);
  assert.equal(playable.length, 4044);
  assert.ok(playable.every(item => item.overall >= 75 && item.tier === "Gold"));
  assert.equal(playable.some(item => item.overall <= 74), false);
});

test("tier labels follow exact owner-approved rating boundaries", () => {
  for (const item of pool) {
    const expected = item.overall <= 64 ? "Bronze" : item.overall <= 74 ? "Silver" : "Gold";
    assert.equal(item.tier, expected, `wrong tier for item ${item.sourceItemId}`);
  }
});

test("all 4,044 Gold entries match the approved Gold candidate item IDs", () => {
  const poolGold = pool.filter(item => item.tier === "Gold");
  const ids = new Set(poolGold.map(item => item.sourceItemId));
  assert.equal(gold.length, 4044);
  assert.equal(ids.size, 4044);
  for (const item of gold) assert.ok(ids.has(String(item.sourceItemId)), `missing Gold item ${item.sourceItemId}`);
});

test("all items retain six exact outfield or goalkeeper stats", () => {
  for (const item of pool) {
    const keys = item.position === "GK"
      ? ["DIV", "HAN", "KIC", "REF", "SPD", "POS"]
      : ["PAC", "SHO", "PAS", "DRI", "DEF", "PHY"];
    const stats = item.position === "GK" ? item.goalkeeperStats : item.faceStats;
    for (const key of keys) assert.ok(Number.isInteger(stats?.[key]), `missing ${key} on item ${item.sourceItemId}`);
  }
});

test("missing clue data is reported instead of fabricated", () => {
  assert.equal(audit.exactItemVersions, 18780);
  assert.equal(audit.missingAgeCount, 168);
  assert.equal(audit.missingClubClueCount, 0);
  assert.equal(audit.missingLeagueClueCount, 2);
  assert.equal(audit.missingNationClueCount, 0);
  assert.equal(pool.filter(item => item.age === null).length, 168);
});

import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildPlayablePlayerIndex, foldPlayerName, playerNameWords, suggestPlayablePlayers
} from "../src/player-autocomplete.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const roster = JSON.parse(fs.readFileSync(path.join(ROOT, "data/fifa17/players-170002.0aeb6a8d.json"), "utf8"));
const items = JSON.parse(fs.readFileSync(path.join(ROOT, "data/fifa17/fifa17-game-pool.json"), "utf8"));

test("name folding matches the Prime Pack and Transfer Bar accent handling", () => {
  assert.equal(foldPlayerName("Petr Čech"), "petrcech");
  assert.equal(foldPlayerName("Ødegaard"), "odegaard");
  assert.equal(foldPlayerName("Łukasz Piszczek"), "lukaszpiszczek");
  assert.deepEqual(playerNameWords("N'Golo Kanté"), ["n", "golo", "kante"]);
});

test("index contains unique players with eligible Gold/Special 75+ items only", () => {
  const index = buildPlayablePlayerIndex(roster, items);
  const eligibleIds = new Set(items
    .filter(item => Number.isInteger(item.overall) && item.overall >= 75 && item.overall <= 99)
    .map(item => String(item.playerId)));
  assert.ok(index.count > 2000 && index.count < 2500);
  assert.equal(new Set(index.entries.map(player => player.id)).size, index.count);
  assert.ok(index.entries.every(player => eligibleIds.has(player.id)));
  assert.ok(index.entries.every(player => player.overall >= 75 && player.overall <= 99));
});

test("search ranks exact and whole-name matches ahead of partial matches", () => {
  const index = buildPlayablePlayerIndex(roster, items);
  assert.equal(suggestPlayablePlayers(index, "pique")[0].name, "Piqué");
  assert.equal(suggestPlayablePlayers(index, "cristiano")[0].name, "Cristiano Ronaldo");
  assert.equal(suggestPlayablePlayers(index, "kante")[0].name, "Kanté");
  assert.equal(suggestPlayablePlayers(index, "  ").length, 0);
  assert.equal(suggestPlayablePlayers(index, "x").length, 0);
  assert.equal(suggestPlayablePlayers(index, "messi", { limit: 2 }).length, 2);
});

test("eligible Icons and Legends outside the regular 17,597-player roster remain searchable", () => {
  const index = buildPlayablePlayerIndex(roster, items);
  const pele = index.entries.find(player => player.id === "190043");
  assert.ok(pele, "Pelé's eligible Icon item should be indexed even though he is not in the launch roster");
  assert.ok(suggestPlayablePlayers(index, "pele").some(player => player.id === "190043"));
});

test("multiple FUT versions of the same footballer produce one suggestion", () => {
  const index = buildPlayablePlayerIndex(roster, items);
  const ronaldo = index.entries.filter(player => player.id === "20801");
  assert.equal(ronaldo.length, 1);
  assert.equal(ronaldo[0].name, "Cristiano Ronaldo");
});

test("invalid roster and pool inputs fail clearly", () => {
  assert.throws(() => buildPlayablePlayerIndex({}, items), /ROSTER_INVALID/);
  assert.throws(() => buildPlayablePlayerIndex(roster, null), /GAME_POOL_INVALID/);
});

import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";

const ROOT = path.resolve(new URL("..", import.meta.url).pathname);
const pool = JSON.parse(fs.readFileSync(path.join(ROOT, "data/fifa17/fifa17-game-pool.json"), "utf8"));
const goldItems = pool.filter(item => item.tier === "Gold");
const firstGold = goldItems[0];
if (goldItems.length < 5) throw new Error("Gold pool does not contain five test items.");

const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png"
};
const server = http.createServer((req, res) => {
  const rawPath = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
  const pathname = rawPath === "/" ? "/index.html" : rawPath;
  const file = path.resolve(ROOT, "." + pathname);
  if (!file.startsWith(ROOT + path.sep) && file !== path.join(ROOT, "index.html")) {
    res.writeHead(403).end("Forbidden"); return;
  }
  try {
    const body = fs.readFileSync(file);
    res.writeHead(200, { "content-type": mime[path.extname(file)] || "application/octet-stream" });
    res.end(body);
  } catch {
    res.writeHead(404).end("Not found");
  }
});
await new Promise(resolve => server.listen(4173, "127.0.0.1", resolve));

const browser = await chromium.launch({ headless: true, args: ["--no-sandbox"] });
try {
  const page = await browser.newPage({ viewport: { width: 1360, height: 1000 } });
  page.on("pageerror", error => { throw error; });
  await page.addInitScript(() => { Math.random = () => 0; });
  await page.goto("http://127.0.0.1:4173", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() =>
    document.querySelector("#load-status")?.textContent === "FIFA 17 archive ready",
    null, { timeout: 120000 }
  );

  await page.locator("#round-count").selectOption("5");
  await page.locator("#player-one").fill("");
  await page.locator("#start-match").click();
  assert.match(await page.locator("#setup-error").textContent(), /exactly two named players/);
  assert.ok(await page.locator("#game-panel").evaluate(el => el.classList.contains("hidden")));
  await page.locator("#player-one").fill("Nik");
  await page.locator("#start-match").click();
  assert.equal(await page.locator("#tier-label").textContent(), "GOLD PACK");
  await page.locator("#open-pack").click();
  await page.locator("#clue-area").waitFor({ state: "visible" });
  assert.equal(await page.locator("#clue-title").textContent(), "Clue 1 of 10");

  await page.locator("#guess-input").fill("not the player");
  await page.locator("#guess-form").locator("button").click();
  assert.match(await page.locator("#turn-banner").textContent(), /Daniel/);
  await page.locator("#guess-input").fill("still not the player");
  await page.locator("#guess-form").locator("button").click();
  assert.equal(await page.locator("#clue-title").textContent(), "Clue 2 of 10");
  assert.match(await page.locator("#turn-banner").textContent(), /Daniel/);

  await page.locator("#guess-input").fill(firstGold.playerName);
  await page.locator("#guess-form").locator("button").click();
  await page.locator("#result-area").waitFor({ state: "visible" });
  assert.equal((await page.locator("#result-area .card-name").textContent()).trim(), firstGold.playerName);
  assert.equal((await page.locator("#scoreboard .score-value").allTextContents()).join(","), "0,9");
  assert.equal(await page.locator("#result-area .card-stat").count(), 6);
  await page.waitForFunction(() =>
    [...document.querySelectorAll("#result-area .reveal-card img")].every(img => img.complete && img.naturalWidth > 0)
  );
  assert.equal(await page.locator("#result-area .card-stat-column").count(), 2);
  await page.screenshot({ path: path.join(process.cwd(), "pack-game-card-preview.png"), fullPage: true });

  await page.locator("#continue-button").click();
  assert.equal(await page.locator("#round-label").textContent(), "ROUND 2 / 5");

  for (let roundIndex = 1; roundIndex < 5; roundIndex++) {
    if (roundIndex > 1) {
      await page.locator("#continue-button").click();
      assert.equal(await page.locator("#round-label").textContent(), `ROUND ${roundIndex + 1} / 5`);
    }
    await page.locator("#open-pack").click();
    await page.locator("#clue-area").waitFor({ state: "visible" });
    assert.equal(await page.locator("#clue-title").textContent(), "Clue 1 of 10");
    await page.locator("#guess-input").fill(goldItems[roundIndex].playerName);
    await page.locator("#guess-form").locator("button").click();
    await page.locator("#result-area").waitFor({ state: "visible" });
    assert.equal((await page.locator("#result-area .card-name").textContent()).trim(), goldItems[roundIndex].playerName);
  }

  await page.locator("#continue-button").click();
  assert.match(await page.locator("#result-area h2").textContent(), /Daniel wins/);
  assert.equal((await page.locator("#scoreboard .score-value").allTextContents()).join(","), "20,29");
  await page.screenshot({ path: path.join(process.cwd(), "pack-game-match-result.png"), fullPage: true });

  for (const tier of ["Bronze", "Silver"]) {
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForFunction(() =>
      document.querySelector("#load-status")?.textContent === "FIFA 17 archive ready",
      null, { timeout: 120000 }
    );
    await page.locator("#tier").selectOption(tier);
    await page.locator("#start-match").click();
    assert.equal(await page.locator("#tier-label").textContent(), `${tier.toUpperCase()} PACK`);
    await page.locator("#open-pack").click();
    assert.equal(await page.locator("#clue-title").textContent(), "Clue 1 of 10");
  }

  console.log("PASS: browser loaded all-tier data, completed a five-round Gold match (20–29), rendered the populated card, and started Bronze/Silver matches.");
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}

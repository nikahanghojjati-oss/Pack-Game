import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium, firefox, webkit } from "playwright";

const ROOT = path.resolve(new URL("..", import.meta.url).pathname);
const pool = JSON.parse(fs.readFileSync(path.join(ROOT, "data/fifa17/fifa17-game-pool.json"), "utf8"));
const goldItems = pool.filter(item => Number.isInteger(item.overall) && item.overall >= 75);
if (goldItems.length < 30) throw new Error("Gold pool does not contain 30 test items.");

const mime = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".woff2": "font/woff2"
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

const browserType = ({ chromium, firefox, webkit })[process.env.BROWSER || "chromium"];
if (!browserType) throw new Error(`Unsupported BROWSER=${process.env.BROWSER}`);
const browser = await browserType.launch({ headless: process.env.BROWSER !== "firefox", ...(process.env.BROWSER === "chromium" ? { args: ["--no-sandbox", "--enable-webgl", "--use-gl=angle", "--use-angle=swiftshader", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"] } : {}), ...(process.env.BROWSER === "firefox" ? { firefoxUserPrefs: { "webgl.disabled": false, "webgl.force-enabled": true, "webgl.enable-webgl2": true, "webgl.disable-fail-if-major-performance-caveat": true, "layers.acceleration.force-enabled": true, "gfx.webrender.all": true } } : {}) });
try {
  const page = await browser.newPage({ viewport: { width: 1360, height: 1000 } });
  const identity404s = [];
  page.on("pageerror", error => { throw error; });
  page.on("console", message => {
    if (message.type() === "error" || message.type() === "warning") {
      console.log("BROWSER " + message.type() + ": " + message.text());
    }
  });
  page.on("requestfailed", request => console.log("REQUEST FAILED: " + request.url() + " " + request.failure()?.errorText));
  page.on("response", response => {
    if (response.status() >= 400) console.log("HTTP " + response.status() + ": " + response.url());
    if (response.status() === 404 && response.url().includes("/visual-assets/fifa17-identity/")) {
      identity404s.push(response.url());
    }
  });
  await page.addInitScript(() => {
    Math.random = () => 0;
    let fakeNow = Date.now();
    Date.now = () => fakeNow;
    // Browser tests advance the game clock explicitly instead of racing a
    // sped-up interval against browser rendering and input dispatch.
    window.__advancePackGameClock = milliseconds => {
      fakeNow += Math.max(0, Number(milliseconds) || 0);
    };
  });
  const advanceToStage = async target => {
    await page.evaluate(() => window.__advancePackGameClock(16000));
    await page.waitForFunction(stage => {
      const title = document.querySelector("#clue-title")?.textContent || "";
      return title.startsWith("Stage " + stage + " of 6") &&
        !document.querySelector("#clue-area")?.classList.contains("hidden");
    }, target, { timeout: 8000 });
  };
  await page.goto("http://127.0.0.1:4173", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() =>
    document.querySelector("#load-status")?.textContent === "FIFA 17 archive ready",
    null, { timeout: 120000 }
  );

  // Verify the leaderboard opens with the requested left-to-right priority.
  await page.locator("#leaderboard-option").click();
  assert.deepEqual(
    await page.locator(".leaderboard-tab").evaluateAll(tabs => tabs.map(tab => tab.dataset.leaderboardMode)),
    ["online", "solo", "offline"]
  );
  assert.equal(await page.locator("#leaderboard-mode-title").textContent(), "Two Player Online");
  await page.locator("#leaderboard-tab-solo").click();
  assert.equal(await page.locator("#leaderboard-mode-title").textContent(), "One Player Game");
  await page.locator("#leaderboard-tab-offline").click();
  assert.equal(await page.locator("#leaderboard-mode-title").textContent(), "Two Player Offline");
  await page.locator("#leaderboard-back").click();

  // The new main menu must be passed before the setup form can be used.
  await page.locator("#offline-option").click();
  await page.locator("#player-one").fill("");
  await page.locator("#start-match").click();
  assert.match(await page.locator("#setup-error").textContent(), /exactly two named players/);
  assert.ok(await page.locator("#game-panel").evaluate(el => el.classList.contains("hidden")));
  await page.locator("#player-one").fill("Nik");
  await page.locator("#start-match").click();
  assert.equal(await page.locator("#tier-label").textContent(), "GOLD PACK");
  assert.equal(await page.locator("#tier").count(), 0, "Bronze and Silver pack selector must not exist");
  assert.match(await page.locator("#pool-summary").textContent(), /Gold and Special.*75\+/);
  assert.equal(await page.locator("#round-label").textContent(), "SET 1 · CARD 1 / 10");
  await page.waitForFunction(() => document.querySelector("#stadium-scene canvas") || document.querySelector("#stadium-scene")?.dataset.sceneError, null, { timeout: 30000 });
  const webgl = await page.locator("#stadium-scene canvas").count()
    ? await page.locator("#stadium-scene canvas").evaluate(canvas => Boolean(canvas.getContext("webgl2") || canvas.getContext("webgl")))
    : false;
  const firefoxFallback = process.env.BROWSER === "firefox" && !webgl;
  assert.ok(webgl || firefoxFallback, "Chromium and WebKit must initialize the 3D stadium; Firefox may use the accessible fallback when its runner disables WebGL2");
  if (webgl) {
    await page.waitForFunction(() => document.querySelector("#stadium-scene")?.dataset.stadiumModelReady === "true", null, { timeout: 30000 });
    assert.equal(await page.locator("#stadium-scene").getAttribute("data-stadium-model-ready"), "true", "the detailed 3D stadium bowl must load before the match is considered ready");
    await page.waitForFunction(() => document.querySelector("#stadium-scene")?.dataset.cardCanvasActive === "true", null, { timeout: 10000 });
    await page.waitForFunction(() => document.querySelector("#stadium-scene")?.dataset.cardTextureReady === "true", null, { timeout: 10000 });
    assert.equal(await page.locator("#stadium-scene").getAttribute("data-card-canvas-active"), "true");
  } else {
    console.log("Firefox runner has WebGL disabled; validating the accessible gameplay fallback.");
  }
  assert.equal(await page.locator("#guess-chips-0 img").count(), 2);
  assert.equal(await page.locator("#guess-chips-1 img").count(), 2);

  let cardIndex = 0;
  const fullMatchBrowser = process.env.BROWSER === "chromium";
  const setsToPlay = fullMatchBrowser ? 3 : 1;
  const cardsPerSet = fullMatchBrowser ? 10 : 3;
  for (let setIndex = 0; setIndex < setsToPlay; setIndex++) {
    for (let cardInSet = 0; cardInSet < cardsPerSet; cardInSet++, cardIndex++) {
      if (cardIndex > 0) {
        await page.locator("#continue-button").click();
      }
      if (cardInSet === 0 && setIndex === 0) {
        assert.equal(await page.locator("#round-label").textContent(), "SET 1 · CARD 1 / 10");
      } else {
        assert.equal(await page.locator("#round-label").textContent(), `SET ${setIndex + 1} · CARD ${cardInSet + 1} / 10`);
      }
      await page.locator("#open-pack").click();
      if (cardIndex === 0 && webgl) {
        await page.waitForFunction(() => document.querySelector("#stadium-scene")?.dataset.cardCanvasActive === "true", null, { timeout: 10000 });
      }
      await page.locator("#clue-area").waitFor({ state: "visible" });

      // Both players get the same playable-player autocomplete. A pick fills the field but never spends a guess chip.
      const nikGuess = page.locator("#guess-input-0");
      await nikGuess.fill("pique");
      await page.locator("#guess-suggestions-0").waitFor({ state: "visible" });
      assert.match(await page.locator("#guess-suggestions-0").textContent(), /Piqué/);
      await page.locator("#guess-suggestions-0 [role='option']").first().click();
      assert.equal(await nikGuess.inputValue(), "Piqué");
      assert.equal(await page.locator("#guess-chips-0 img[src$='token_full.webp']").count(), 2);
      await nikGuess.fill("");

      const danielGuess = page.locator("#guess-input-1");
      await danielGuess.fill("crist");
      await page.locator("#guess-suggestions-1").waitFor({ state: "visible" });
      await danielGuess.press("ArrowDown");
      await danielGuess.press("Enter");
      assert.ok((await danielGuess.inputValue()).length > 0, "keyboard Enter selects the active suggestion");
      assert.equal(await page.locator("#guess-chips-1 img[src$='token_full.webp']").count(), 2);
      await danielGuess.fill("");
      assert.match(await page.locator("#clue-title").textContent(), /Stage 1 of 6 · Overall \+ position \+ random stat/);
      assert.equal(await page.locator("#guess-chips-0 img[src$='token_full.webp']").count(), 2);
      assert.equal(await page.locator("#guess-chips-1 img[src$='token_full.webp']").count(), 2);

      if (cardIndex === 0) {
        const timerValue = Number(await page.locator("#stage-timer").textContent());
        assert.ok(timerValue > 0 && timerValue <= 15, "stage countdown should be active and no higher than 15 seconds");
        for (let stage = 2; stage <= 5; stage++) {
          await advanceToStage(stage);
          assert.match(await page.locator("#clue-title").textContent(), new RegExp("Stage " + stage + " of 6"));
        }
        assert.equal(await page.locator("#stadium-scene").getAttribute("data-card-stage"), "5");
        assert.match(await page.locator("#clue-title").textContent(), /Stage 5 of 6 · Fifth random stat \+ club badge/);
        if (goldItems[cardIndex].sourceClubId) {
          assert.equal(await page.locator("#clue-list .clue-club-badge").count(), 1);
        } else {
          assert.match(await page.locator("#clue-list").textContent(), /Club badge/);
        }
        await advanceToStage(6);
        assert.match(await page.locator("#clue-title").textContent(), /Stage 6 of 6/);
        await page.locator("#guess-input-0").fill("wrong at stage six");
        await page.locator("#guess-button-0").click();
        assert.equal(await page.locator("#guess-input-0").isDisabled(), true, "a player cannot guess twice on the same clue");
        assert.equal(await page.locator("#guess-input-1").isDisabled(), false, "the other player still gets their guess on this clue");
        assert.equal(await page.locator("#guess-chips-0 img").count(), 2);
        assert.match(await page.locator("#guess-chips-0 img").nth(0).getAttribute("src"), /token_spent\.webp/);
        await page.locator("#guess-input-1").fill(goldItems[cardIndex].playerName);
        const guessButtonHit = await page.locator("#guess-button-1").evaluate(button => {
          const rect = button.getBoundingClientRect();
          const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
          return hit?.id || "";
        });
        assert.equal(guessButtonHit, "guess-button-1", "autocomplete must not cover the Guess button");
        const guessButtonBox = await page.locator("#guess-button-1").boundingBox();
        assert.ok(guessButtonBox, "Guess button must have a clickable box");
        await page.mouse.click(
          guessButtonBox.x + guessButtonBox.width / 2,
          guessButtonBox.y + guessButtonBox.height / 2
        );
        await page.locator("#result-area").waitFor({ state: "visible", timeout: 8000 });
        assert.match(await page.locator("#result-area").textContent(), /1 points/);
        assert.equal(await page.locator("#stadium-scene").getAttribute("data-card-final"), "true");
      } else if (cardIndex === 1) {
        await page.locator("#guess-input-0").fill("not the player");
        await page.locator("#guess-button-0").click();
        await page.locator("#guess-input-1").fill("still not the player");
        await page.locator("#guess-button-1").click();
        await page.waitForFunction(() => /Stage 2 of 6/.test(document.querySelector("#clue-title")?.textContent || ""), null, { timeout: 12000 });
        await page.locator("#guess-input-0").fill("still wrong");
        await page.locator("#guess-button-0").click();
        await page.locator("#guess-input-1").fill(goldItems[cardIndex].playerName);
        await page.locator("#guess-button-1").click();
        assert.match(await page.locator("#result-area").textContent(), /5 points/);
      } else if (cardIndex === 2) {
        for (let stage = 2; stage <= 6; stage++) {
          await advanceToStage(stage);
          assert.match(await page.locator("#clue-title").textContent(), new RegExp("Stage " + stage + " of 6"));
        }
        // Both players miss the final clue: the game must reveal the answer and award no points.
        await page.locator("#guess-input-0").fill("wrong final guess one");
        await page.locator("#guess-button-0").click();
        assert.equal(await page.locator("#guess-input-0").isDisabled(), true);
        await page.locator("#guess-input-1").fill("wrong final guess two");
        await page.locator("#guess-button-1").click();
        await page.locator("#result-area").waitFor({ state: "visible", timeout: 8000 });
        assert.match(await page.locator("#result-area").textContent(), /0 points/);
        assert.equal(await page.locator("#stadium-scene").getAttribute("data-card-final"), "true");
      } else {
        await page.locator("#guess-input-0").fill("not the player");
        await page.locator("#guess-button-0").click();
        await page.locator("#guess-input-1").fill(goldItems[cardIndex].playerName);
        await page.locator("#guess-button-1").click();
        assert.match(await page.locator("#result-area").textContent(), /6 points/);
      }

      await page.locator("#result-area").waitFor({ state: "visible" });
      assert.equal((await page.locator("#result-area .card-name").textContent()).trim(), goldItems[cardIndex].playerName);
      assert.equal(await page.locator("#result-area .card-stat").count(), 6);
      await page.waitForFunction(() =>
        [...document.querySelectorAll("#result-area .reveal-card img")].every(img => img.complete && img.naturalWidth > 0),
        null,
        { timeout: 15000 }
      ).catch(async () => {
        const broken = await page.locator("#result-area .reveal-card img").evaluateAll(images =>
          images.filter(img => !img.complete || img.naturalWidth === 0)
            .map(img => ({ src: img.currentSrc || img.src, complete: img.complete, naturalWidth: img.naturalWidth }))
        );
        throw new Error("Card art failed to load: " + JSON.stringify(broken));
      });
      if (cardIndex === 0) {
        assert.equal((await page.locator("#scoreboard .score-player").count()), 2);
        if (process.env.BROWSER === "chromium") {
          await page.screenshot({ path: path.join(process.cwd(), "pack-game-card-preview.png"), fullPage: false, timeout: 60000 });
        }
      }
    }
    if (fullMatchBrowser) {
      assert.match(await page.locator("#result-area").textContent(), new RegExp(`Daniel wins Set ${setIndex + 1}`));
    }
  }

  if (fullMatchBrowser) {
    await page.locator("#continue-button").click();
    assert.match(await page.locator("#result-area h2").textContent(), /Daniel wins the match/);
    assert.match(await page.locator("#result-area").textContent(), /3 sets/);
    assert.match(await page.locator("#scoreboard").textContent(), new RegExp("SETS 3/3"));
    await page.screenshot({ path: path.join(process.cwd(), "pack-game-match-result.png"), fullPage: false, timeout: 60000 });
  } else {
    assert.equal(await page.locator("#round-label").textContent(), "SET 1 · CARD 3 / 10");
    assert.match(await page.locator("#result-area").textContent(), /0 points/);
  }

  assert.deepEqual(identity404s, [], "all flags and club crests used in the browser run must load locally");
  console.log(`PASS: ${process.env.BROWSER || "chromium"} completed ${fullMatchBrowser ? "the full first-to-three match" : "the three-card local smoke sequence"}, verifying WebGL context, stadium stage transitions, timed six-stage reveal, guess chips, card rendering, and Gold/Special 75+ eligibility.`);
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}

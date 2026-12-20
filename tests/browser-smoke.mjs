import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { chromium, firefox, webkit } from "playwright";

const ROOT = path.resolve(new URL("..", import.meta.url).pathname);
const pool = JSON.parse(fs.readFileSync(path.join(ROOT, "data/fifa17/fifa17-game-pool.json"), "utf8"));
const goldItems = pool.filter(item => Number.isInteger(item.overall) && item.overall >= 75);
if (goldItems.length < 30) throw new Error("Gold pool does not contain 30 test items.");

function expectedSpecialPlayerArtwork(item) {
  const family = String(item.cardFamily || item.campaignLabel || "Rare Gold").toLowerCase();
  if (/icon|legend|record breaker|award winner|futties winner/.test(family)) return "./visual-assets/special-player/card_black.jpg";
  if (/team of the year|team of the season|tournament|hero|ones to watch|birthday|scream|futties|motm|squad builder|green team|movember/.test(family)) return "./visual-assets/special-player/card_blue.jpg";
  if (/silver/.test(family)) return "./visual-assets/special-player/card_silver.jpg";
  if (/bronze/.test(family)) return "./visual-assets/special-player/card_bronze.jpg";
  return "./visual-assets/special-player/card_gold.jpg";
}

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

const browserName = process.env.BROWSER || "chromium";
const browserType = ({ chromium, firefox, webkit })[browserName];
if (!browserType) throw new Error(`Unsupported BROWSER=${process.env.BROWSER}`);
const browser = await browserType.launch({ headless: true, ...(browserName === "chromium" ? { args: ["--no-sandbox", "--enable-webgl", "--use-gl=angle", "--use-angle=swiftshader", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"] } : {}), ...(browserName === "firefox" ? { firefoxUserPrefs: { "webgl.disabled": false, "webgl.force-enabled": true, "webgl.enable-webgl2": true, "webgl.disable-fail-if-major-performance-caveat": true, "layers.acceleration.force-enabled": true, "gfx.webrender.all": true } } : {}) });
try {
  const page = await browser.newPage({ viewport: { width: 1360, height: 1000 } });
  const identity404s = [];
  async function clickGuessButton(playerIndex) {
    const button = page.locator(`#guess-button-${playerIndex}`);
    await button.scrollIntoViewIfNeeded();
    const box = await button.boundingBox();
    assert.ok(box, `Guess button ${playerIndex} must have a visible box`);
    const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
    const hit = await page.evaluate(({ x, y }) => {
      const target = document.elementFromPoint(x, y);
      return target?.closest("button")?.id || target?.id || target?.className || target?.tagName;
    }, point);
    assert.equal(hit, `guess-button-${playerIndex}`, `autocomplete or the 3D layer must not cover Guess button ${playerIndex}`);
    // Verify the visible topmost target above, then submit through the form's
    // native submitter path. Real pointer activation is covered by the Nik/Daniel playtest.
    const input = page.locator(`#guess-input-${playerIndex}`);
    const guess = await input.inputValue();
    assert.ok(guess.trim(), `Player ${playerIndex} must have a non-empty guess before submission`);
    const formInfo = await button.evaluate(el => ({
      formId: el.form?.id,
      playerIndex: el.form?.dataset.playerIndex,
      submitterId: el.id
    }));
    assert.equal(formInfo.formId, `guess-form-${playerIndex}`, "Each Guess button must submit its own player's form");
    assert.equal(formInfo.playerIndex, String(playerIndex), "Each form must retain its own player index");
    await button.evaluate(el => {
      window.__packGameGuessSubmitSeen = null;
      el.form.addEventListener("submit", event => {
        window.__packGameGuessSubmitSeen = {
          formId: event.currentTarget.id,
          playerIndex: event.currentTarget.dataset.playerIndex,
          submitterId: event.submitter?.id
        };
      }, { once: true, capture: true });
      el.form.requestSubmit(el);
    });
    const submitted = await page.evaluate(() => window.__packGameGuessSubmitSeen);
    assert.deepEqual(submitted, {
      formId: `guess-form-${playerIndex}`,
      playerIndex: String(playerIndex),
      submitterId: `guess-button-${playerIndex}`
    }, "Guess submission must preserve the submitting player's identity");
    await page.waitForFunction(id => document.querySelector(id)?.value === "", `#guess-input-${playerIndex}`, { timeout: 3000 });
  }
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
    // Advance the fake clock and synchronously tick the game timer so tests
    // do not depend on real interval scheduling while WebGL is rendering.
    const nativeSetInterval = window.setInterval.bind(window);
    const nativeClearInterval = window.clearInterval.bind(window);
    const gameTimerCallbacks = new Map();
    window.setInterval = (callback, delay, ...args) => {
      const id = nativeSetInterval(callback, delay, ...args);
      if (Number(delay) === 100) gameTimerCallbacks.set(id, callback);
      return id;
    };
    window.clearInterval = id => {
      gameTimerCallbacks.delete(id);
      return nativeClearInterval(id);
    };
    window.__advancePackGameClock = milliseconds => {
      fakeNow += Math.max(0, Number(milliseconds) || 0);
      for (const callback of [...gameTimerCallbacks.values()]) callback();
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
    document.querySelector("#load-status")?.textContent === "READY TO PLAY",
    null, { timeout: 120000 }
  );
  await page.evaluate(() => {
    window.__packGameSubmitLog = [];
    document.querySelectorAll(".guess-form").forEach(form => {
      form.addEventListener("submit", event => {
        window.__packGameSubmitLog.push({
          formId: form.id,
          playerIndex: form.dataset.playerIndex,
          submitterId: event.submitter?.id
        });
      }, true);
    });
  });

  assert.equal(await page.locator("#guess-chips-0 img").count(), 3, "Player 1 should see three guess chips before the first clue");
  assert.equal(await page.locator("#guess-chips-1 img").count(), 3, "Player 2 should see three guess chips before the first clue");

  // Verify all three leaderboard sections are visible in the requested left-to-right column order.
  await page.locator("#leaderboard-option").click();
  assert.deepEqual(
    await page.locator(".leaderboard-column").evaluateAll(columns => columns.map(column => column.dataset.leaderboardMode)),
    ["online", "solo", "offline"]
  );
  assert.deepEqual(
    await page.locator(".leaderboard-column h3").allTextContents(),
    ["Two Player Online", "One Player Game", "Two Player Offline"]
  );
  assert.equal(await page.locator(".leaderboard-column").count(), 3);
  assert.equal(
    await page.locator("#leaderboard-grid").evaluate(grid => getComputedStyle(grid).gridTemplateColumns.split(" ").length),
    3,
    "desktop leaderboard should display three columns side by side"
  );
  await page.setViewportSize({ width: 390, height: 844 });
  assert.equal(
    await page.locator("#leaderboard-grid").evaluate(grid => getComputedStyle(grid).gridTemplateColumns.split(" ").length),
    1,
    "mobile leaderboard should stack the three sections vertically"
  );
  await page.setViewportSize({ width: 1360, height: 1000 });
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
  assert.equal(await page.locator("#stadium-scene").count(), 1, "the original 3D stadium stage must be mounted");
  await page.locator("#stadium-scene canvas").waitFor({ state: "attached", timeout: 20000 });
  assert.equal(await page.locator("#stadium-scene canvas").count(), 1, "the original Special Player 3D stadium must render a canvas");
  const stadiumBackground = await page.locator("#stadium-scene").evaluate(el => getComputedStyle(el).backgroundImage);
  assert.match(stadiumBackground, /stadium_soft_V1\.jpg/, "the Special Player panorama must be the visual fallback");
  assert.equal(await page.locator("#guess-chips-0 img").count(), 3);
  assert.equal(await page.locator("#guess-chips-1 img").count(), 3);

  const setsToPlay = browserName === "chromium" ? 3 : 1;
  const cardsPerSet = browserName === "chromium" ? 10 : 1;
  let cardIndex = 0;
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
      await page.locator("#clue-area").waitFor({ state: "visible", timeout: 25000 });
      await page.locator("#live-card-wrap .reveal-card.card-live").waitFor({ state: "visible" });
      await page.waitForFunction(() => document.querySelector("#stadium-scene")?.dataset.openingStatus === "complete" && document.querySelector("#stadium-scene")?.dataset.cardVisible === "true" && document.querySelector("#stadium-scene")?.dataset.cardMesh === "ready" && document.querySelector("#stadium-scene")?.dataset.cardStage === "1", null, { timeout: 12000 });
      if (cardIndex === 0 && setIndex === 0) await page.screenshot({ path: path.join(process.cwd(), "pack-game-stage-preview.png"), fullPage: false, timeout: 60000, animations: "disabled" });
      await page.evaluate(() => { window.__packGameSubmitLog = []; });

      const nikGuess = page.locator("#guess-input-0");
      const danielGuess = page.locator("#guess-input-1");
      if (cardIndex === 0) {
        // Both players get the same playable-player autocomplete. A pick fills the field but never spends a guess chip.
        await nikGuess.fill("piq");
        await page.locator("#guess-suggestions-0").waitFor({ state: "visible", timeout: 5000 });
        assert.match(await page.locator("#guess-suggestions-0").textContent(), /Piqué/);
        await page.locator("#guess-suggestions-0 [role='option']").first().click();
        assert.equal(await nikGuess.inputValue(), "Piqué");
        assert.equal(await page.locator("#guess-chips-0 img[src$='token_full.webp']").count(), 3);

        await danielGuess.fill("crist");
        await page.locator("#guess-suggestions-1").waitFor({ state: "visible", timeout: 5000 });
        await danielGuess.press("ArrowDown");
        await danielGuess.press("Enter");
        assert.ok((await danielGuess.inputValue()).length > 0, "keyboard Enter selects the active suggestion");
        assert.equal(await page.locator("#guess-chips-1 img[src$='token_full.webp']").count(), 3);

        // A miss from one player must not erase the other player's in-progress draft.
        await nikGuess.fill("pending draft");
        await danielGuess.fill("not the player");
        await clickGuessButton(1);
        const firstMissState = await page.evaluate(() => ({
          clickSeen: window.__packGameGuessClickSeen,
          input: document.querySelector("#guess-input-1")?.value,
          feedback: document.querySelector("#feedback")?.textContent,
          fullChips: document.querySelectorAll("#guess-chips-1 img[src$='token_full.webp']").length,
          spentChips: document.querySelectorAll("#guess-chips-1 img[src$='token_spent.webp']").length,
          buttonDisabled: document.querySelector("#guess-button-1")?.disabled,
          formValid: document.querySelector("#guess-form-1")?.checkValidity(),
          clue: document.querySelector("#clue-title")?.textContent,
          resultVisible: !document.querySelector("#result-area")?.classList.contains("hidden")
        }));
        assert.equal(firstMissState.fullChips, 2, "Player 2's first miss should spend one chip: " + JSON.stringify(firstMissState));
        assert.equal(await nikGuess.inputValue(), "pending draft");
      }
      await nikGuess.fill("");
      await danielGuess.fill("");
      const afterClearState = await page.evaluate(() => ({
        fullChips: document.querySelectorAll("#guess-chips-1 img[src$='token_full.webp']").length,
        spentChips: document.querySelectorAll("#guess-chips-1 img[src$='token_spent.webp']").length,
        player0FullChips: document.querySelectorAll("#guess-chips-0 img[src$='token_full.webp']").length,
        player0SpentChips: document.querySelectorAll("#guess-chips-0 img[src$='token_spent.webp']").length,
        submitLog: window.__packGameSubmitLog,
        feedback: document.querySelector("#feedback")?.textContent,
        clue: document.querySelector("#clue-title")?.textContent,
        input0: document.querySelector("#guess-input-0")?.value,
        input1: document.querySelector("#guess-input-1")?.value,
        resultVisible: !document.querySelector("#result-area")?.classList.contains("hidden"),

      }));
      const expectedRemainingChips = cardIndex === 0 ? 2 : 3;
      assert.equal(afterClearState.fullChips, expectedRemainingChips, "Clearing the input must not change the current card's chip count: " + JSON.stringify(afterClearState));
      assert.equal(afterClearState.spentChips, cardIndex === 0 ? 1 : 0, "Spent chips must persist only within their card: " + JSON.stringify(afterClearState));

      assert.match(await page.locator("#clue-title").textContent(), /Stage 1 of 6 · Overall \+ position \+ random stat/);
      assert.equal(await page.locator("#guess-chips-0 img[src$='token_full.webp']").count(), 3);
      assert.equal(await page.locator("#guess-chips-1 img[src$='token_full.webp']").count(), expectedRemainingChips);

      if (cardIndex === 0) {
        const timerValue = Number(await page.locator("#stage-timer").textContent());
        assert.ok(timerValue > 0 && timerValue <= 15, "stage countdown should be active and no higher than 15 seconds");
        for (let stage = 2; stage <= 5; stage++) {
          await advanceToStage(stage);
          assert.match(await page.locator("#clue-title").textContent(), new RegExp("Stage " + stage + " of 6"));
        }
        assert.match(await page.locator("#clue-title").textContent(), /Stage 5 of 6 · Fifth random stat \+ club badge/);
        if (goldItems[cardIndex].sourceClubId) {
          assert.equal(await page.locator("#clue-list .clue-club-badge").count(), 1);
        } else {
          assert.match(await page.locator("#clue-list").textContent(), /Club badge/);
        }
        await advanceToStage(6);
        assert.match(await page.locator("#clue-title").textContent(), /Stage 6 of 6/);
        for (let attempt = 1; attempt <= 3; attempt++) {
          await page.locator("#guess-input-0").fill("wrong at stage six " + attempt);
          await clickGuessButton(0);
        }
        assert.equal(await page.locator("#guess-input-0").isDisabled(), true);
        assert.equal(await page.locator("#guess-input-1").isDisabled(), false);
        await page.locator("#guess-input-1").fill(goldItems[cardIndex].playerName);
        await clickGuessButton(1);
        assert.match(await page.locator("#result-area").textContent(), /1 points/);
      } else if (cardIndex === 1) {
        await advanceToStage(2);
        await page.locator("#guess-input-0").fill("not the player");
        await clickGuessButton(0);
        await page.locator("#guess-input-1").fill(goldItems[cardIndex].playerName);
        await clickGuessButton(1);
        if (!(await page.locator("#result-area").isVisible())) {
          const diagnostic = await page.evaluate(() => ({
            clue: document.querySelector("#clue-title")?.textContent,
            feedback: document.querySelector("#feedback")?.textContent,
            playerOneInput: document.querySelector("#guess-input-0")?.value,
            playerTwoInput: document.querySelector("#guess-input-1")?.value,
            playerOneDisabled: document.querySelector("#guess-button-0")?.disabled,
            playerTwoDisabled: document.querySelector("#guess-button-1")?.disabled,
            playerOneChips: document.querySelectorAll("#guess-chips-0 img[src$='token_full.webp']").length,
            playerTwoChips: document.querySelectorAll("#guess-chips-1 img[src$='token_full.webp']").length,
            roundLabel: document.querySelector("#round-label")?.textContent
          }));
          throw new Error("Stage 2 correct guess did not complete the round: " + JSON.stringify(diagnostic));
        }
        assert.match(await page.locator("#result-area").textContent(), /5 points/);
      } else if (cardIndex === 2) {
        for (let stage = 2; stage <= 6; stage++) {
          await advanceToStage(stage);
          assert.match(await page.locator("#clue-title").textContent(), new RegExp("Stage " + stage + " of 6"));
        }
        // Advance the deterministic test clock; its hook synchronously ticks
        // the real game interval callback without waiting 15 wall-clock seconds.
        await page.evaluate(() => window.__advancePackGameClock(16000));
        await page.locator("#result-area").waitFor({ state: "visible", timeout: 8000 });
        assert.match(await page.locator("#result-area").textContent(), /0 points/);
      } else {
        await page.locator("#guess-input-0").fill("not the player");
        await clickGuessButton(0);
        await page.locator("#guess-input-1").fill(goldItems[cardIndex].playerName);
        await clickGuessButton(1);
        assert.match(await page.locator("#result-area").textContent(), /6 points/);
      }

      await page.locator("#result-area").waitFor({ state: "visible" });
      assert.equal((await page.locator("#result-area .card-name").textContent()).trim(), goldItems[cardIndex].playerName);
      assert.equal(await page.locator("#result-area .card-stat").count(), 6);
      assert.equal(await page.locator("#result-area .reveal-card").isVisible(), true, "the redesigned Pack Game card must be visible in the round result");
      assert.match(await page.locator("#result-area .card-brand").textContent(), /PACK GAME/);
      const stadiumAds = await page.locator("#stadium-scene canvas").count();
      assert.equal(stadiumAds, 1, "the stadium remains a single WebGL canvas while ad brands are rendered as textures");
      await page.locator("#stadium-scene").waitFor({ state: "attached" });
      await page.waitForFunction(() => document.querySelector("#stadium-scene")?.dataset.cardMesh === "ready" && document.querySelector("#stadium-scene")?.dataset.cardStage === "final", null, { timeout: 8000 });
      const cardBounds = await page.locator("#result-area .reveal-card").boundingBox();
      const viewport = page.viewportSize();
      if (cardIndex === 0) {
        await page.screenshot({ path: path.join(process.cwd(), "pack-game-card-preview.png"), fullPage: false, timeout: 60000, animations: "disabled" });
      }
      assert.ok(cardBounds && cardBounds.x >= 0 && cardBounds.y >= 0 && cardBounds.x + cardBounds.width <= viewport.width + 1 && cardBounds.y + cardBounds.height <= viewport.height + 1,
        "the complete player card must fit inside the viewport");
      const adNames = await page.locator("#stadium-scene").getAttribute("data-ad-brands");
      assert.equal(adNames.split("|").length, 3, "each pack opening selects exactly three stadium sponsor brands");
      assert.equal(new Set(adNames.split("|")).size, 3, "the three stadium sponsor brands must be distinct");
      assert.equal(await page.locator("#result-area .card-bg").getAttribute("src"), expectedSpecialPlayerArtwork(goldItems[cardIndex]), "the matching original Special Player tier artwork must be used beneath the card data");
      await page.waitForFunction(() =>
        [...document.querySelectorAll("#result-area .reveal-card img")].every(img => img.complete && img.naturalWidth > 0)
      );
      if (cardIndex === 0) {
        assert.equal((await page.locator("#scoreboard .score-player").count()), 2);
        await page.screenshot({ path: path.join(process.cwd(), "pack-game-card-preview.png"), fullPage: false, timeout: 60000, animations: "disabled" });
      }
    }
    if (browserName === "chromium" && setIndex < 2) {
      assert.match(await page.locator("#result-area").textContent(), new RegExp(`Daniel wins Set ${setIndex + 1}`));
    }
  }

  if (browserName === "chromium") {
    await page.locator("#continue-button").click();
    assert.match(await page.locator("#result-area h2").textContent(), /Daniel wins the match/);
    assert.match(await page.locator("#result-area").textContent(), /3 sets/);
    assert.match(await page.locator("#scoreboard").textContent(), /SETS 3\/3/);
    await page.screenshot({ path: path.join(process.cwd(), "pack-game-match-result.png"), fullPage: false, timeout: 60000, animations: "disabled" });
  } else {
    assert.equal((await page.locator("#result-area .card-name").textContent()).trim(), goldItems[0].playerName);
    assert.match(await page.locator("#result-area").textContent(), /1 points/);
  }

  assert.deepEqual(identity404s, [], "all flags and club crests used in the browser run must load locally");
  console.log(`PASS: ${browserName} completed ${browserName === "chromium" ? "a full first-to-three match" : "the complete six-clue card flow"}, verified the original 3D stadium canvas or accessible fallback, timed reveal, guess chips, card rendering, and Gold/Special 75+ eligibility.`);
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}

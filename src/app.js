import { buildPlayablePlayerIndex, suggestPlayablePlayers, foldPlayerName } from "./player-autocomplete.mjs";
import { createSpecialPlayerStage } from "./special-player-stage.js";
import {
  createMatch, startRound, revealNextClue, submitGuess,
  finishMatchIfReady, advanceToNextSet, advanceStage, clueValue, filterPlayableItems, CLUE_STAGES, STAGE_TIME_MS, GUESS_CHIPS
} from "./game-engine.mjs";

const $ = id => document.getElementById(id);
const STAGE_REVEAL_MS = 1150;
let stadiumStage = null;
const state = { items: [], autocomplete: null, suggestions: [{ players: [], activeIndex: -1 }, { players: [], activeIndex: -1 }], match: null, round: null, mapping: new Map(), timer: null, timerStage: -1, stageDeadline: 0, renderedRound: null, renderedClueIndex: -1 };

async function loadArchive() {
  const [pool, mapping, roster] = await Promise.all([
    fetch("./data/fifa17/fifa17-game-pool.json").then(r => { if (!r.ok) throw new Error("FIFA 17 game pool is still being built"); return r.json(); }),
    fetch("./data/fifa17/fifa17-75plus-campaign-template-map.json").then(r => { if (!r.ok) throw new Error("Campaign mapping could not be loaded"); return r.json(); }),
    fetch("./data/fifa17/players-170002.0aeb6a8d.json").then(r => { if (!r.ok) throw new Error("FIFA 17 player-name database could not be loaded"); return r.json(); })
  ]);
  state.items = filterPlayableItems(pool).map(item => ({ ...item, tier: "Gold" }));
  state.autocomplete = buildPlayablePlayerIndex(roster, state.items);
  if (state.items.length === 0 || state.items.some(item => item.overall < 75)) {
    throw new Error("The playable pool must contain only FIFA 17 Gold and Special items rated 75+.");
  }
  state.mapping = new Map(mapping.campaignMappings.map(x => [x.campaign, x.templateKey]));
  $("load-status").textContent = "READY TO PLAY";
  $("pool-summary").textContent = `${state.items.length.toLocaleString()} Gold and Special FIFA 17 item versions rated 75+ loaded. Players rated 74 or below are excluded; every eligible card version remains a separate draw.`;
  $("start-match").disabled = false;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
}

function scoreBoard() {
  if (!state.match) return;
  $("scoreboard").innerHTML = state.match.players.map((p, i) =>
    `<div class="score-player"><div><div class="score-name">${escapeHtml(p.name)}</div><div class="muted small">SETS ${p.setsWon}/3 · SET POINTS ${state.match.setScores[i]}</div></div><div class="score-value">${p.score}</div></div>`
  ).join('<div class="versus">VS</div>');
  $("match-status").textContent =
    `Set ${state.match.setNumber} · Card ${state.match.currentSetRounds.length}/10 · Sets won: ${state.match.players.map(p => p.setsWon).join("–")}`;
}

function beginMatch() {
  const players = [$("player-one").value.trim(), $("player-two").value.trim()];
  const tier = "Gold";
  try {
    state.match = createMatch({ players, tier, items: state.items });
    $("setup-error").textContent = "";
  } catch (error) {
    $("setup-error").textContent = error.message;
    return;
  }
  state.round = null;
  $("setup-panel").classList.add("hidden");
  $("game-panel").classList.remove("hidden");
  document.body.classList.add("cinematic-match");
  if (!stadiumStage) {
    try { stadiumStage = createSpecialPlayerStage(); }
    catch (error) { console.warn("3D stage unavailable; using the accessible pack fallback.", error); stadiumStage = { resetPack(){}, openPack: () => new Promise(resolve => window.setTimeout(resolve, 850)) }; }
  } else stadiumStage.resetPack();
  $("tier-label").textContent = `${tier.toUpperCase()} PACK`;
  for (let i = 0; i < 2; i++) {
    $("player-label-" + i).textContent = players[i].toUpperCase();
  }
  scoreBoard();
  prepareRound();
}

function clearStageTimer() {
  if (state.timer) window.clearInterval(state.timer);
  state.timer = null;
  state.timerStage = -1;
}

function prepareRound() {
  clearStageTimer();
  stadiumStage?.resetPack();
  state.round = startRound(state.match, state.items);
  state.renderedRound = null;
  state.renderedClueIndex = -1;
  document.querySelector(".pack-visual").classList.remove("opening");
  $("live-card-wrap").classList.add("hidden");
  $("live-card-wrap").replaceChildren();
  $("open-pack").disabled = false;
  $("round-label").textContent = `SET ${state.match.setNumber} · CARD ${state.round.number} / 10`;
  $("pack-stage").classList.remove("hidden");
  $("clue-area").classList.add("hidden");
  $("result-area").classList.add("hidden");
  $("pack-title").textContent = "A new player is waiting";
  $("pack-subtitle").textContent = "Both players can guess as soon as each clue appears.";
  $("open-pack").textContent = "OPEN PACK";
  scoreBoard();
}

async function openPack() {
  const button = $("open-pack");
  button.disabled = true;
  stadiumStage?.unlockAudio?.();
  let revealed = false;
  const revealClue = () => {
    if (revealed) return;
    revealed = true;
    $("pack-stage").classList.add("hidden");
    $("clue-area").classList.remove("hidden");
    revealNextClue(state.round);
    renderClues();
    $("guess-input-0").focus();
  };
  try {
    if (stadiumStage) {
      await stadiumStage.ready;
      // Prepare every clue-face texture and upload it before the cinematic begins;
      // the six clue transitions then swap already-resident textures without canvas uploads.
      await stadiumStage.setCard?.(state.round.item, [], false, 0, state.round.clueStages);
      // The clue clock must never be held hostage by a stalled GPU animation.
      // The 3D sequence normally resolves in ~4.2 s; 6.5 s is a hard fallback
      // for browsers whose requestAnimationFrame/WebGL pipeline is throttled.
      await Promise.race([
        stadiumStage.openPack(),
        new Promise(resolve => window.setTimeout(resolve, 12000))
      ]);
    } else await new Promise(resolve => window.setTimeout(resolve, 850));
  } catch (error) {
    console.warn("3D pack opening fell back to the clue reveal.", error);
  }
  revealClue();
}

function displayClueValue(item, key) {
  const value = clueValue(item, key);
  if (value === null || value === undefined || value === "") return "Not available";
  return String(value);
}

function clubBadgeMarkup(item) {
  const clubId = String(item.sourceClubId || "");
  const clubSrc = clubId === "112658"
    ? "./visual-assets/fifa17-identity/icons/icon-legend.png"
    : clubId ? `./visual-assets/fifa17-identity/clubs/${encodeURIComponent(clubId)}.png` : "";
  const badge = clubSrc
    ? `<img class="clue-club-badge" src="${clubSrc}" alt="${escapeHtml(item.club)} club badge" onerror="this.style.display='none'">`
    : "";
  return badge || `<strong>${escapeHtml(displayClueValue(item, "club"))}</strong>`;
}

function renderClues() {
  const clueChanged = state.renderedRound !== state.round || state.renderedClueIndex !== state.round.clueIndex;
  const rows = [];
  const keeper = Boolean(state.round.item.goalkeeperStats && !state.round.item.faceStats);
  const labels = {
    overall: "Overall rating", position: "Position", nation: "Nationality",
    PAC: keeper ? "Diving" : "Pace",
    SHO: keeper ? "Handling" : "Shooting",
    PAS: keeper ? "Kicking" : "Passing",
    DRI: keeper ? "Reflexes" : "Dribbling",
    DEF: keeper ? "Speed" : "Defending",
    PHY: keeper ? "Positioning" : "Physical",
    club: "Club badge"
  };
  for (let i = 0; i <= state.round.clueIndex; i++) {
    const stage = state.round.clueStages[i];
    const values = stage.fields.map(key => {
      if (key === "club") return `<span>CLUB BADGE</span><div class="clue-badge-value">${clubBadgeMarkup(state.round.item)}</div>`;
      return `<span>${labels[key] || key}</span><strong>${escapeHtml(displayClueValue(state.round.item, key))}</strong>`;
    }).join("");
    rows.push(`<div class="clue-row">${values}</div>`);
  }
  $("clue-list").innerHTML = rows.join("");
  if (clueChanged) {
    const liveCard = $("live-card-wrap");
    liveCard.innerHTML = renderCard(state.round.item, { stage: state.round.clueIndex + 1 });
    const visibleFields = state.round.clueStages.slice(0, state.round.clueIndex + 1).flatMap(clue => clue.fields || []);
    stadiumStage?.setCard?.(state.round.item, visibleFields, false, state.round.clueIndex + 1, state.round.clueStages)?.catch?.(error => console.warn("3D card texture update failed.", error));
    liveCard.classList.remove("hidden");
  }
  const stage = state.round.clueIndex + 1;
  const currentStage = state.round.clueStages[state.round.clueIndex];
  $("clue-title").textContent = "Stage " + stage + " of 6 · " + currentStage.label;
  $("points-pill").textContent = `${currentStage.points} PTS`;
  $("turn-banner").textContent = "FIRST CORRECT GUESS WINS THE POINTS · THREE GUESS CHIPS EACH";
  for (let i = 0; i < 2; i++) {
    const remaining = Math.max(0, GUESS_CHIPS - state.round.chipsUsed[i]);
    const exhausted = remaining === 0;
    const used = state.round.chipsUsed[i];
    $("guess-chips-" + i).innerHTML = Array.from({ length: GUESS_CHIPS }, (_, chip) =>
      '<img class="guess-chip-icon" src="./visual-assets/v10_1/prime-pack/assets/' +
      (chip < used ? "token_spent.webp" : "token_full.webp") + '" alt="">'
    ).join("");
    $("guess-chips-" + i).setAttribute("aria-label", remaining + " of " + GUESS_CHIPS + " guess chips remaining");
    $("guess-chips-" + i).classList.toggle("empty", exhausted);
    const input = $(`guess-input-${i}`);
    const button = $(`guess-button-${i}`);
    input.disabled = exhausted;
    button.disabled = exhausted;
    if (clueChanged) {
      input.value = "";
      closePlayerSuggestions(i);
    }
    input.placeholder = exhausted ? "No guess chips remaining" : `Guess for ${state.match.players[i].name}…`;
  }
  state.renderedRound = state.round;
  state.renderedClueIndex = state.round.clueIndex;
  scoreBoard();
  startStageTimer();
}

function startStageTimer() {
  if (state.timerStage === state.round.clueIndex) {
    updateStageTimer();
    return;
  }
  if (state.timer) window.clearInterval(state.timer);
  state.timerStage = state.round.clueIndex;
  state.stageDeadline = Date.now() + STAGE_TIME_MS + STAGE_REVEAL_MS;
  updateStageTimer();
  state.timer = window.setInterval(() => {
    if (!state.round || state.round.status !== "active") return clearStageTimer();
    const remaining = state.stageDeadline - Date.now() - STAGE_REVEAL_MS;
    updateStageTimer();
    if (remaining <= 0) {
      clearStageTimer();
      const result = advanceStage(state.round);
      if (result.complete) showRoundResult("Time expired. The full player card is revealed.");
      else {
        $("feedback").textContent = "Time is up. The next clue is being revealed.";
        renderClues();
      }
    }
  }, 100);
}

function updateStageTimer() {
  const remaining = Math.max(0, state.stageDeadline - Date.now() - STAGE_REVEAL_MS);
  const seconds = Math.ceil(remaining / 1000);
  const node = $("stage-timer");
  if (node) {
    node.textContent = String(seconds);
    node.classList.toggle("urgent", seconds <= 5);
  }
  const ring = $("stage-ring-progress");
  if (ring) {
    const fraction = Math.max(0, Math.min(1, remaining / STAGE_TIME_MS));
    ring.style.strokeDashoffset = String(100.53 * (1 - fraction));
  }
}

function closePlayerSuggestions(playerIndex) {
  const input = $(`guess-input-${playerIndex}`);
  const list = $(`guess-suggestions-${playerIndex}`);
  if (!input || !list) return;
  list.classList.add("hidden");
  input.setAttribute("aria-expanded", "false");
  input.removeAttribute("aria-activedescendant");
  state.suggestions[playerIndex] = { players: [], activeIndex: -1 };
}

function updatePlayerSuggestionSelection(playerIndex) {
  const input = $(`guess-input-${playerIndex}`);
  const list = $(`guess-suggestions-${playerIndex}`);
  const current = state.suggestions[playerIndex];
  if (!input || !list || !current) return;
  const options = [...list.querySelectorAll("[role='option']")];
  options.forEach((option, index) => {
    const active = index === current.activeIndex;
    option.classList.toggle("active", active);
    option.setAttribute("aria-selected", String(active));
  });
  const active = options[current.activeIndex];
  if (active) {
    input.setAttribute("aria-activedescendant", active.id);
    active.scrollIntoView({ block: "nearest" });
  } else {
    input.removeAttribute("aria-activedescendant");
  }
}

function choosePlayerSuggestion(playerIndex, player) {
  if (!player) return;
  const input = $(`guess-input-${playerIndex}`);
  input.value = player.name;
  closePlayerSuggestions(playerIndex);
  input.focus();
}

function renderPlayerSuggestions(playerIndex) {
  const input = $(`guess-input-${playerIndex}`);
  const list = $(`guess-suggestions-${playerIndex}`);
  if (!input || !list || input.disabled || !state.autocomplete ||
      foldPlayerName(input.value).length < 2) {
    closePlayerSuggestions(playerIndex);
    return;
  }
  const players = suggestPlayablePlayers(state.autocomplete, input.value, { limit: 6 });
  const exactName = foldPlayerName(input.value);
  if (players.some(player => foldPlayerName(player.name) === exactName)) {
    // A complete exact answer should leave the Guess control unobstructed.
    closePlayerSuggestions(playerIndex);
    return;
  }
  state.suggestions[playerIndex] = { players, activeIndex: -1 };
  list.replaceChildren();
  players.forEach((player, index) => {
    const option = document.createElement("div");
    option.id = `guess-suggestions-${playerIndex}-option-${index}`;
    option.className = "guess-suggestion";
    option.setAttribute("role", "option");
    option.setAttribute("aria-selected", "false");
    const name = document.createElement("strong");
    name.textContent = player.name;
    const detail = document.createElement("span");
    detail.textContent = [`${player.overall} OVR`, player.position, player.club].filter(Boolean).join(" · ");
    option.append(name, detail);
    option.addEventListener("pointerdown", event => event.preventDefault());
    option.addEventListener("click", () => choosePlayerSuggestion(playerIndex, player));
    list.appendChild(option);
  });
  list.classList.toggle("hidden", players.length === 0);
  input.setAttribute("aria-expanded", String(players.length > 0));
  input.removeAttribute("aria-activedescendant");
}

function handlePlayerSuggestionKeydown(playerIndex, event) {
  const current = state.suggestions[playerIndex];
  if (!current?.players.length) {
    if (event.key === "Escape") closePlayerSuggestions(playerIndex);
    return;
  }
  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    const count = current.players.length;
    current.activeIndex = event.key === "ArrowDown"
      ? (current.activeIndex + 1) % count
      : (current.activeIndex - 1 + count) % count;
    updatePlayerSuggestionSelection(playerIndex);
  } else if (event.key === "Enter" && current.activeIndex >= 0) {
    event.preventDefault();
    choosePlayerSuggestion(playerIndex, current.players[current.activeIndex]);
  } else if (event.key === "Escape") {
    closePlayerSuggestions(playerIndex);
  }
}

function submitCurrentGuess(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const playerIndex = Number(form.dataset.playerIndex);
  const input = $(`guess-input-${playerIndex}`);
  closePlayerSuggestions(playerIndex);
  const guess = input.value.trim();
  if (!guess) return;
  let result;
  try {
    result = submitGuess(state.match, state.round, guess, playerIndex);
  } catch (error) {
    $("feedback").textContent = error.message;
    return;
  }
  input.value = "";
  if (result.correct) {
    clearStageTimer();
    scoreBoard();
    showRoundResult(`${state.match.players[result.winnerIndex].name} guessed correctly first and earned ${result.points} points.`);
    return;
  }
  if (result.roundComplete) {
    clearStageTimer();
    showRoundResult("Both players missed the final clue. The full card is revealed.");
    return;
  }
  if (result.nextClue) {
    $("feedback").textContent = "Both players missed. The next clue is now available.";
  } else {
    $("feedback").textContent = `${state.match.players[playerIndex].name} used a guess chip. ${result.chipsRemaining} remain for this player.`;
  }
  renderClues();
}

function showRoundResult(message) {
  clearStageTimer();
  $("clue-area").classList.add("hidden");
  $("live-card-wrap").classList.add("hidden");
  $("result-area").classList.remove("hidden");
  const summary = finishMatchIfReady(state.match);
  const item = state.round.item;
  const finalFields = state.round.clueStages.flatMap(clue => clue.fields || []);
  stadiumStage?.setCard?.(item, finalFields, true, 6, state.round.clueStages)?.catch?.(error => console.warn("Final 3D card texture update failed.", error));
  let setMessage = "";
  if (summary.setComplete) {
    if (summary.setResult.tied) {
      setMessage = `<p><strong>Set ${summary.setNumber} is tied.</strong> No set win is awarded; a new ten-card set will begin.</p>`;
    } else {
      const winner = state.match.players[summary.setResult.winnerIndex].name;
      setMessage = `<p><strong>${escapeHtml(winner)} wins Set ${summary.setNumber}!</strong> Set score: ${summary.setScores[0]}–${summary.setScores[1]}.</p>`;
    }
  }
  const buttonLabel = summary.complete ? "VIEW MATCH RESULT" : summary.setComplete ? "NEXT SET" : "NEXT CARD";
  $("result-area").innerHTML = `
    <div class="section-kicker">CARD COMPLETE</div>
    <h2>${escapeHtml(item.playerName)}</h2>
    <p>${escapeHtml(message)}</p>
    ${renderCard(item, { final: true })}
    <p><strong>${state.round.pointsAwarded} points</strong> awarded · ${escapeHtml(item.cardFamily || "FIFA 17 item")}</p>
    ${setMessage}
    <button class="primary-button" id="continue-button">${buttonLabel}</button>`;
  $("continue-button").focus();
  $("continue-button").addEventListener("click", () => {
    if (summary.complete) showMatchResult();
    else {
      if (summary.setComplete) advanceToNextSet(state.match);
      prepareRound();
    }
  });
  scoreBoard();
}

function originalSpecialPlayerArtwork(item) {
  const family = String(item.cardFamily || item.campaignLabel || "Rare Gold").toLowerCase();
  if (/icon|legend|record breaker|award winner|futties winner/.test(family)) return "./visual-assets/special-player/card_black.jpg";
  if (/team of the year|team of the season|tournament|hero|ones to watch|birthday|scream|futties|motm|squad builder|green team|movember/.test(family)) return "./visual-assets/special-player/card_blue.jpg";
  if (/silver/.test(family)) return "./visual-assets/special-player/card_silver.jpg";
  if (/bronze/.test(family)) return "./visual-assets/special-player/card_bronze.jpg";
  return "./visual-assets/special-player/card_gold.jpg";
}

function cardTemplateKey(item) {
  const family = item.cardFamily || item.campaignLabel || "Rare Gold";
  return state.mapping.get(family) || (item.tier === "Bronze" || item.tier === "Silver" ? "common-gold" : "rare-gold");
}

function renderCard(item, options = {}) {
  const final = options.final === true;
  const stage = Number(options.stage || 0);
  const key = cardTemplateKey(item);
  const flag = slug(item.nation);
  const clubId = String(item.sourceClubId || "");
  const clubSrc = clubId === "112658"
    ? "./visual-assets/fifa17-identity/icons/icon-legend.png"
    : `./visual-assets/fifa17-identity/clubs/${encodeURIComponent(clubId)}.png`;
  const flagSrc = `./visual-assets/fifa17-identity/nations/${encodeURIComponent(flag)}.png`;
  const stats = item.goalkeeperStats || item.faceStats || {};
  const order = item.goalkeeperStats ? ["DIV","HAN","KIC","REF","SPD","POS"] : ["PAC","SHO","PAS","DRI","DEF","PHY"];
  const revealed = new Set((state.round?.clueStages || []).slice(0, stage).flatMap(clue => clue.fields || []));
  const statLabels = item.goalkeeperStats
    ? { PAC:"DIV", SHO:"HAN", PAS:"KIC", DRI:"REF", DEF:"SPD", PHY:"POS" }
    : {};
  const visibleStats = new Set([...revealed].map(key => statLabels[key] || key));
  const statsHtml = [order.slice(0, 3), order.slice(3)].map(column => `<div class="card-stat-column">${column.map(k => {
    const visible = final || visibleStats.has(k);
    return `<div class="card-stat"><span>${k}</span><strong>${visible ? escapeHtml(stats[k] ?? "—") : "·"}</strong></div>`;
  }).join("")}</div>`).join("");
  return `<div class="reveal-card tier-${String(item.tier || "Gold").toLowerCase()} ${final ? "card-final" : "card-live"}">
    <img class="card-bg" src="${originalSpecialPlayerArtwork(item)}" alt="">
    <div class="card-frame"></div>
    <div class="card-brand">PACK GAME <span>FIFA 17 COLLECTION</span></div>
    <div class="card-identity">
      <div class="card-rating">${stage >= 1 || final ? escapeHtml(item.overall) : "—"}</div>
      <div class="card-position">${stage >= 1 || final ? escapeHtml(item.position) : "—"}</div>
      ${stage >= 2 || final ? `<img class="card-flag" src="${flagSrc}" alt="${escapeHtml(item.nation)} flag" onerror="this.style.display='none'">` : ""}
      ${stage >= 5 || final ? `<img class="card-crest" src="${clubSrc}" alt="${escapeHtml(item.club)} crest" onerror="this.style.display='none'">` : ""}
    </div>
    ${final ? `<div class="card-name">${escapeHtml(item.playerName)}</div>` : ""}
    <div class="card-stats">${statsHtml}</div>
    <div class="card-footer">ULTIMATE PACK • PLAYER ITEM</div>
  </div>`;
}

function slug(value) {
  return String(value || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function showMatchResult() {
  const summary = finishMatchIfReady(state.match);
  $("result-area").innerHTML = `
    <div class="section-kicker">MATCH COMPLETE</div>
    <h2>${escapeHtml(summary.winner)} wins the match!</h2>
    <p>${summary.scores.map(s => `${escapeHtml(s.name)}: ${s.setsWon} sets · ${s.score} total points`).join(" · ")}</p>
    <p>Final set score: ${summary.scores.map(s => s.setsWon).join("–")}</p>
    <button class="primary-button" id="new-match">NEW MATCH</button>`;
  $("new-match").focus();
  $("new-match").addEventListener("click", () => {
    clearStageTimer();
    $("game-panel").classList.add("hidden");
    document.body.classList.remove("cinematic-match");
    $("setup-panel").classList.remove("hidden");
    state.match = null;
    state.round = null;
  });
  $("match-status").textContent = "Match complete";
}

$("offline-option").addEventListener("click", () => {
  $("main-menu").classList.add("hidden");
  $("setup-panel").classList.remove("hidden");
});
$("leaderboard-option").addEventListener("click", () => {
  $("main-menu").classList.add("hidden");
  $("leaderboard-panel").classList.remove("hidden");
});
$("leaderboard-back").addEventListener("click", () => {
  $("leaderboard-panel").classList.add("hidden");
  $("main-menu").classList.remove("hidden");
});
for (const id of ["one-player-option", "online-option"]) {
  $(id).addEventListener("click", () => {
    $("menu-note").textContent = id === "one-player-option"
      ? "One Player Game is planned for a future release. The current game engine is built for local two-player matches."
      : id === "online-option"
        ? "Two Player Online will arrive with the Firebase multiplayer release."
        : "The leaderboard will be activated when player results can be saved and shared.";
  });
}
$("start-match").addEventListener("click", beginMatch);
$("player-one").addEventListener("input", () => { $("setup-error").textContent = ""; });
$("player-two").addEventListener("input", () => { $("setup-error").textContent = ""; });
$("open-pack").addEventListener("click", openPack);
for (let i = 0; i < 2; i++) {
  const input = $(`guess-input-${i}`);
  input.addEventListener("input", () => renderPlayerSuggestions(i));
  input.addEventListener("keydown", event => handlePlayerSuggestionKeydown(i, event));
  input.addEventListener("focus", () => {
    closePlayerSuggestions(1 - i);
    renderPlayerSuggestions(i);
  });
  input.addEventListener("blur", () => window.setTimeout(() => {
    if (document.activeElement !== input) closePlayerSuggestions(i);
  }, 120));
  $(`guess-form-${i}`).addEventListener("submit", submitCurrentGuess);
}

loadArchive().catch(error => {
  $("load-status").textContent = "Archive load failed";
  $("pool-summary").textContent = error.message;
  $("pool-summary").classList.add("error");
});

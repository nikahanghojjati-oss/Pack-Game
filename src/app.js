import { StadiumStage } from "./three-stage.js";
import { buildPlayablePlayerIndex, suggestPlayablePlayers, foldPlayerName } from "./player-autocomplete.mjs";
import {
  createMatch, startRound, revealNextClue, submitGuess,
  finishMatchIfReady, advanceToNextSet, advanceStage, clueValue, filterPlayableItems, CLUE_STAGES, STAGE_TIME_MS, GUESS_CHIPS
} from "./game-engine.mjs";

const $ = id => document.getElementById(id);
const STAGE_REVEAL_MS = 1150;
const state = { items: [], autocomplete: null, suggestions: [{ players: [], activeIndex: -1 }, { players: [], activeIndex: -1 }], match: null, round: null, mapping: new Map(), timer: null, timerStage: -1, stageDeadline: 0, scene: null, sceneReady: null, renderedRound: null, renderedClueIndex: -1 };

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
  $("load-status").textContent = "FIFA 17 archive ready";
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
  if (!state.scene) {
    state.scene = new StadiumStage($("stadium-scene"));
    state.sceneReady = state.scene.init().then(ready => { if (!ready) document.body.classList.add("scene-fallback"); return ready; });
  }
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
  state.round = startRound(state.match, state.items);
  state.renderedRound = null;
  state.renderedClueIndex = -1;
  const currentRound = state.round;
  const currentTier = state.match.tier;
  const templateKey = cardTemplateKey(currentRound.item);
  state.sceneReady?.then(() => {
    if (!state.scene) return;
    state.scene.prepareRound(currentTier);
    state.scene.setCardData(currentRound.item, "./visual-assets/fifa17-card-templates/" + templateKey + ".svg", currentRound.clueStages);
  });
  document.querySelector(".pack-visual").classList.remove("opening");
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

function openPack() {
  const pack = document.querySelector(".pack-visual");
  const button = $("open-pack");
  button.disabled = true;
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
  const begin = ready => {
    if (ready) {
      state.scene?.openPack(state.match?.tier || "Gold");
      window.setTimeout(revealClue, 2500);
    } else {
      pack.classList.add("opening");
      pack.addEventListener("animationend", revealClue, { once: true });
      window.setTimeout(revealClue, 700);
    }
  };
  if (state.sceneReady) state.sceneReady.then(begin);
  else begin(false);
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
  const stage = state.round.clueIndex + 1;
  const currentStage = state.round.clueStages[state.round.clueIndex];
  $("clue-title").textContent = "Stage " + stage + " of 6 · " + currentStage.label;
  $("stadium-scene").dataset.cardStage = String(stage);
  state.sceneReady?.then(() => state.scene?.revealStage(stage));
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
  $("stadium-scene").dataset.cardFinal = "true";
  state.sceneReady?.then(() => state.scene?.finishReveal());
  $("clue-area").classList.add("hidden");
  $("result-area").classList.remove("hidden");
  const summary = finishMatchIfReady(state.match);
  const item = state.round.item;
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
    ${renderCard(item)}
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

function cardTemplateKey(item) {
  const family = item.cardFamily || item.campaignLabel || "Rare Gold";
  return state.mapping.get(family) || (item.tier === "Bronze" || item.tier === "Silver" ? "common-gold" : "rare-gold");
}

function renderCard(item) {
  const key = cardTemplateKey(item);
  const flag = slug(item.nation);
  const clubId = String(item.sourceClubId || "");
  const clubSrc = clubId === "112658"
    ? "./visual-assets/fifa17-identity/icons/icon-legend.png"
    : `./visual-assets/fifa17-identity/clubs/${encodeURIComponent(clubId)}.png`;
  const flagSrc = `./visual-assets/fifa17-identity/nations/${encodeURIComponent(flag)}.png`;
  const stats = item.goalkeeperStats || item.faceStats || {};
  const order = item.goalkeeperStats ? ["DIV","HAN","KIC","REF","SPD","POS"] : ["PAC","SHO","PAS","DRI","DEF","PHY"];
  const statsHtml = [order.slice(0, 3), order.slice(3)].map(column => `<div class="card-stat-column">${column.map(k => `<div class="card-stat"><span>${k}</span><strong>${escapeHtml(stats[k] ?? "—")}</strong></div>`).join("")}</div>`).join("");
  return `<div class="reveal-card tier-${String(item.tier || "Gold").toLowerCase()}">
    <img class="card-bg" src="./visual-assets/fifa17-card-templates/${key}.svg" alt="">
    <div class="card-shade"></div>
    <div class="card-rating">${escapeHtml(item.overall)}</div>
    <div class="card-position">${escapeHtml(item.position)}</div>
    <img class="card-flag" src="${flagSrc}" alt="${escapeHtml(item.nation)} flag" onerror="this.style.display='none'">
    <img class="card-crest" src="${clubSrc}" alt="${escapeHtml(item.club)} crest" onerror="this.style.display='none'">
    <div class="card-silhouette"><div class="sil-head"></div><div class="sil-body"></div></div>
    <div class="card-name">${escapeHtml(item.playerName)}</div>
    <div class="card-stats">${statsHtml}</div>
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
  setLeaderboardMode("online");
});
$("leaderboard-back").addEventListener("click", () => {
  $("leaderboard-panel").classList.add("hidden");
  $("main-menu").classList.remove("hidden");
});
function setLeaderboardMode(mode) {
  const modes = {
    solo: { title: "One Player Game", empty: "No ranked results yet. Solo rankings will appear here when One Player Game and score saving are available." },
    offline: { title: "Two Player Offline", empty: "No ranked results yet. Offline match rankings will appear here when match results can be saved." },
    online: { title: "Two Player Online", empty: "No ranked results yet. Online rankings will appear here when Firebase multiplayer and score saving are available." }
  };
  const selected = modes[mode] || modes.online;
  $("leaderboard-mode-title").textContent = selected.title;
  $("leaderboard-empty").textContent = selected.empty;
  document.querySelectorAll(".leaderboard-tab").forEach(tab => {
    const active = tab.dataset.leaderboardMode === mode;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
}
document.querySelectorAll(".leaderboard-tab").forEach(tab => {
  tab.addEventListener("click", () => setLeaderboardMode(tab.dataset.leaderboardMode));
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

import {
  createMatch, startRound, revealNextClue, submitGuess,
  finishMatchIfReady, clueValue, CLUE_STAGES
} from "./game-engine.mjs";

const $ = id => document.getElementById(id);
const state = { items: [], match: null, round: null, mapping: new Map(), roster: null };

async function loadArchive() {
  const [pool, mapping, roster] = await Promise.all([
    fetch("./data/fifa17/fifa17-75plus-draw-pool-candidate.json").then(r => { if (!r.ok) throw new Error("FUT item archive could not be loaded"); return r.json(); }),
    fetch("./data/fifa17/fifa17-75plus-campaign-template-map.json").then(r => { if (!r.ok) throw new Error("Campaign mapping could not be loaded"); return r.json(); }),
    fetch("./data/fifa17/players-170002.0aeb6a8d.json").then(r => { if (!r.ok) throw new Error("FIFA 17 roster could not be loaded"); return r.json(); })
  ]);
  const map = new Map(mapping.campaignMappings.map(x => [x.campaign, x.templateKey]));
  const ids = roster.cols.id;
  const ages = roster.cols.a;
  const fullNames = roster.cols.f;
  const rosterNames = roster.cols.n;
  const rosterById = new Map(ids.map((id, i) => [String(id), {
    age: ages[i],
    fullName: typeof fullNames[i] === "string" && fullNames[i] ? fullNames[i] : rosterNames[i],
    rosterName: rosterNames[i]
  }]));
  state.items = pool.map(item => {
    const base = rosterById.get(String(item.playerId)) || {};
    return {
      ...item,
      age: Number.isInteger(item.age) ? item.age : base.age ?? null,
      fullName: item.fullName || base.fullName || item.playerName,
      rosterDisplayName: base.rosterName || null,
      drawId: item.drawId || `fifa17-futid-${item.sourceItemId}`,
      cardFamily: item.cardFamily || item.campaignLabel
    };
  });
  state.mapping = map;
  state.roster = roster;
  $("load-status").textContent = "FIFA 17 archive ready";
  $("pool-summary").textContent = `${state.items.length.toLocaleString()} exact Gold item versions loaded. Each version remains a separate draw entry.`;
  $("start-match").disabled = false;
}

function scoreBoard() {
  if (!state.match) return;
  $("scoreboard").innerHTML = state.match.players.map((p, i) =>
    `<div class="score-player"><div><div class="score-name">${escapeHtml(p.name)}</div><div class="muted small">PLAYER ${i + 1}</div></div><div class="score-value">${p.score}</div></div>`
  ).join('<div class="versus">VS</div>');
  $("match-status").textContent = `Round ${state.match.roundNumber} of ${state.match.targetRounds} · ${state.match.tier} tier · ${state.match.usedDrawIds.length} unique cards used`;
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
}

function beginMatch() {
  const players = [$("player-one").value.trim(), $("player-two").value.trim()];
  const tier = $("tier").value;
  const rounds = Number($("round-count").value);
  state.match = createMatch({ players, tier, items: state.items, rounds });
  state.round = null;
  $("setup-panel").classList.add("hidden");
  $("game-panel").classList.remove("hidden");
  $("tier-label").textContent = `${tier.toUpperCase()} PACK`;
  scoreBoard();
  prepareRound();
}

function prepareRound() {
  state.round = startRound(state.match, state.items);
  $("round-label").textContent = `ROUND ${state.round.number} / ${state.match.targetRounds}`;
  $("pack-stage").classList.remove("hidden");
  $("clue-area").classList.add("hidden");
  $("result-area").classList.add("hidden");
  $("pack-title").textContent = "A new player is waiting";
  $("pack-subtitle").textContent = `${state.match.players[state.round.activePlayerIndex].name} opens this round.`;
  $("open-pack").textContent = "OPEN PACK";
  scoreBoard();
}

function openPack() {
  $("pack-stage").classList.add("hidden");
  $("clue-area").classList.remove("hidden");
  revealNextClue(state.round);
  renderClues();
  $("guess-input").focus();
}

function displayClueValue(item, key) {
  const value = clueValue(item, key);
  if (value === null || value === undefined || value === "") return "Not available";
  return String(value);
}

function renderClues() {
  const rows = [];
  for (let i = 0; i <= state.round.clueIndex; i++) {
    const stage = CLUE_STAGES[i];
    const values = stage.fields.map(key => {
      const labels = { position: "Position", nation: "Nationality", league: "League", age: "Age", club: "Club", PAC: "PAC", SHO: "SHO", PAS: "PAS", DRI: "DRI", DEF: "DEF", PHY: "PHY" };
      return `<span>${labels[key] || key}</span><strong>${escapeHtml(displayClueValue(state.round.item, key))}</strong>`;
    }).join("");
    rows.push(`<div class="clue-row">${values}</div>`);
  }
  $("clue-list").innerHTML = rows.join("");
  const stage = state.round.clueIndex + 1;
  $("clue-title").textContent = `Clue ${stage} of 10`;
  $("points-pill").textContent = `${CLUE_STAGES[state.round.clueIndex].points} PTS`;
  $("turn-banner").textContent = `${state.match.players[state.round.activePlayerIndex].name}’s turn to guess`;
  $("guess-input").value = "";
  $("guess-input").placeholder = `Enter player name for ${state.match.players[state.round.activePlayerIndex].name}…`;
  scoreBoard();
}

function submitCurrentGuess(event) {
  event.preventDefault();
  const guess = $("guess-input").value.trim();
  if (!guess) return;
  const result = submitGuess(state.match, state.round, guess);
  if (result.correct) {
    scoreBoard();
    showRoundResult(`${state.match.players[result.winnerIndex].name} got it! +${result.points} points.`);
    return;
  }
  if (result.roundComplete) {
    showRoundResult("No correct guesses. The player is revealed.");
    return;
  }
  $("feedback").textContent = "Not quite. The other player gets a guess at this clue.";
  renderClues();
  if (result.nextClue) {
    $("feedback").textContent = "Both players missed. A new clue is revealed.";
    renderClues();
  }
}

function showRoundResult(message) {
  $("clue-area").classList.add("hidden");
  $("result-area").classList.remove("hidden");
  const summary = finishMatchIfReady(state.match);
  const item = state.round.item;
  $("result-area").innerHTML = `
    <div class="section-kicker">ROUND COMPLETE</div>
    <h2>${escapeHtml(item.playerName)}</h2>
    <p>${escapeHtml(message)}</p>
    ${renderCard(item)}
    <p><strong>${state.round.pointsAwarded} points</strong> awarded · ${escapeHtml(item.cardFamily || "FIFA 17 item")}</p>
    <button class="primary-button" id="continue-button">${summary.complete ? "VIEW MATCH RESULT" : "NEXT ROUND"}</button>`;
  $("continue-button").addEventListener("click", () => {
    if (summary.complete) showMatchResult();
    else prepareRound();
  });
  scoreBoard();
}

function renderCard(item) {
  const family = item.cardFamily || item.campaignLabel || "Rare Gold";
  const key = state.mapping.get(family) || "rare-gold";
  const flag = slug(item.nation);
  const clubId = String(item.sourceClubId || "");
  const clubSrc = clubId === "112658"
    ? "./visual-assets/fifa17-identity/icons/icon-legend.png"
    : `./visual-assets/fifa17-identity/clubs/${encodeURIComponent(clubId)}.png`;
  const flagSrc = `./visual-assets/fifa17-identity/nations/${encodeURIComponent(flag)}.png`;
  const stats = item.goalkeeperStats || item.faceStats || {};
  const order = item.goalkeeperStats ? ["DIV","HAN","KIC","REF","SPD","POS"] : ["PAC","SHO","PAS","DRI","DEF","PHY"];
  const statsHtml = order.map(k => `<div class="card-stat"><span>${k}</span><strong>${escapeHtml(stats[k] ?? "—")}</strong></div>`).join("");
  return `<div class="reveal-card">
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
    <h2>${summary.winner === "Tie" ? "It’s a tie!" : `${escapeHtml(summary.winner)} wins!`}</h2>
    <p>${summary.scores.map(s => `${escapeHtml(s.name)}: ${s.score} points`).join(" · ")}</p>
    <button class="primary-button" id="new-match">NEW MATCH</button>`;
  $("new-match").addEventListener("click", () => {
    $("game-panel").classList.add("hidden");
    $("setup-panel").classList.remove("hidden");
    state.match = null;
    state.round = null;
  });
  $("match-status").textContent = "Match complete";
}

$("start-match").addEventListener("click", beginMatch);
$("open-pack").addEventListener("click", openPack);
$("guess-form").addEventListener("submit", submitCurrentGuess);

loadArchive().catch(error => {
  $("load-status").textContent = "Archive load failed";
  $("pool-summary").textContent = error.message;
  $("pool-summary").classList.add("error");
});

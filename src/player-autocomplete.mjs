const SPECIAL_LETTERS = Object.freeze({
  "ø":"o","Ø":"o","æ":"ae","Æ":"ae","œ":"oe","Œ":"oe","ß":"ss","ẞ":"ss",
  "đ":"d","Đ":"d","ð":"d","Ð":"d","þ":"th","Þ":"th","ł":"l","Ł":"l",
  "ı":"i","ħ":"h","Ħ":"h","ŀ":"l","Ŀ":"l"
});
const SPECIAL_RE = new RegExp(`[${Object.keys(SPECIAL_LETTERS).join("")}]`, "g");

export function foldPlayerName(value) {
  return String(value ?? "")
    .replace(SPECIAL_RE, character => SPECIAL_LETTERS[character])
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export function playerNameWords(value) {
  return String(value ?? "")
    .replace(SPECIAL_RE, character => SPECIAL_LETTERS[character])
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’.]/g, "")
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

function rosterRows(roster) {
  const columns = roster?.cols;
  if (!roster || roster.v !== 1 || !columns || !Array.isArray(columns.id) ||
      !Array.isArray(columns.n) || !Array.isArray(columns.f) ||
      columns.id.length !== columns.n.length || columns.id.length !== columns.f.length) {
    throw new Error("FIFA17_PLAYER_ROSTER_INVALID");
  }
  const byId = new Map();
  for (let index = 0; index < columns.id.length; index += 1) {
    byId.set(String(columns.id[index]), {
      name: String(columns.n[index] ?? ""),
      fullName: typeof columns.f[index] === "string" ? columns.f[index] : ""
    });
  }
  return byId;
}

/**
 * Build one suggestion per answerable footballer, not per FUT card version.
 * The 17,597-player launch roster supplies canonical names; the 75+ FUT item
 * pool decides which players can actually appear as Pack Game answers. Icons
 * and Legends absent from the roster are retained from their FUT item records.
 */
export function buildPlayablePlayerIndex(roster, items) {
  if (!Array.isArray(items)) throw new Error("FIFA17_GAME_POOL_INVALID");
  const rosterById = rosterRows(roster);
  const players = new Map();

  for (const item of items) {
    if (!item || !Number.isInteger(item.overall) || item.overall < 75 || item.overall > 99) continue;
    const id = String(item.playerId ?? "").trim();
    if (!id) continue;
    let player = players.get(id);
    if (!player) {
      const canonical = rosterById.get(id) || {};
      player = {
        id,
        name: String(item.playerName || canonical.name || item.fullName || ""),
        fullName: String(item.fullName || canonical.fullName || ""),
        aliases: new Set(),
        overall: item.overall,
        position: String(item.position || ""),
        club: String(item.club || ""),
        cardFamily: String(item.cardFamily || "")
      };
      players.set(id, player);
    }
    for (const alias of [item.playerName, item.fullName, item.rosterDisplayName,
      rosterById.get(id)?.name, rosterById.get(id)?.fullName]) {
      if (typeof alias === "string" && alias.trim()) player.aliases.add(alias.trim());
    }
    // A player's highest eligible item is the most useful compact detail in the suggestion row.
    if (item.overall > player.overall) {
      player.overall = item.overall;
      player.position = String(item.position || player.position);
      player.club = String(item.club || player.club);
      player.cardFamily = String(item.cardFamily || player.cardFamily);
    }
    if (!player.name) player.name = String(item.fullName || "");
    if (!player.fullName) player.fullName = String(item.fullName || "");
  }

  const entries = [...players.values()].map(player => {
    const aliases = [...player.aliases];
    const keys = aliases.map(foldPlayerName).filter(Boolean);
    const words = [...new Set(aliases.flatMap(playerNameWords))];
    return Object.freeze({
      ...player,
      aliases: Object.freeze(aliases),
      keys: Object.freeze(keys),
      words: Object.freeze(words),
      sortKey: foldPlayerName(player.name)
    });
  }).filter(player => player.name && player.keys.length);

  entries.sort((a, b) =>
    b.overall - a.overall ||
    (Number(a.id) - Number(b.id)) ||
    a.sortKey.localeCompare(b.sortKey)
  );
  return Object.freeze({ count: entries.length, entries: Object.freeze(entries) });
}

export function suggestPlayablePlayers(index, query, options = {}) {
  if (!index || !Array.isArray(index.entries)) return [];
  const key = foldPlayerName(query);
  const queryWords = playerNameWords(query);
  const minChars = Number.isInteger(options.minChars) ? options.minChars : 2;
  const limit = Number.isInteger(options.limit) ? Math.max(0, options.limit) : 6;
  if (key.length < minChars || limit === 0) return [];

  const ranked = [];
  for (const player of index.entries) {
    let rank = null;
    if (player.keys.includes(key) || (queryWords.length === 1 && player.words.includes(key))) rank = 0;
    else if (queryWords.length && queryWords.every(word => player.words.some(candidate => candidate.startsWith(word)))) rank = 1;
    else if (player.keys.some(name => name.startsWith(key))) rank = 2;
    else if (player.keys.some(name => name.includes(key))) rank = 3;
    if (rank !== null) ranked.push({ rank, player });
  }
  ranked.sort((a, b) =>
    a.rank - b.rank ||
    b.player.overall - a.player.overall ||
    (Number(a.player.id) - Number(b.player.id)) ||
    a.player.sortKey.localeCompare(b.player.sortKey)
  );
  return ranked.slice(0, limit).map(({ player }) => Object.freeze({
    id: player.id,
    name: player.name,
    fullName: player.fullName,
    overall: player.overall,
    position: player.position,
    club: player.club,
    cardFamily: player.cardFamily
  }));
}

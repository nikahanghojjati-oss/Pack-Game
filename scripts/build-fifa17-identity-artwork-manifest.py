#!/usr/bin/env python3
"""Build an identity-artwork manifest for every card in the all-tier FIFA 17 game pool."""
from __future__ import annotations
import json
import re
import unicodedata
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
POOL = ROOT / "data/fifa17/fifa17-game-pool.json"
GOLD_POOL = ROOT / "data/fifa17/fifa17-75plus-draw-pool-candidate.json"
ROSTER = ROOT / "data/fifa17/players-170002.0aeb6a8d.json"
OUT = ROOT / "data/fifa17/fifa17-identity-artwork-manifest.json"
ICON_CLUB_ID = "112658"

def slug(value: str) -> str:
    value = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")

def inventory(players):
    club_versions: dict[str, Counter] = defaultdict(Counter)
    for player in players:
        cid = str(player.get("sourceClubId") or "")
        if cid and cid != ICON_CLUB_ID:
            club_versions[cid][player.get("club") or f"FIFA 17 club {cid}"] += 1
    clubs = []
    for cid, names in sorted(club_versions.items(), key=lambda item: int(item[0])):
        name = names.most_common(1)[0][0]
        clubs.append({
            "id": cid,
            "name": name,
            "playerVersions": sum(names.values()),
            "asset": f"visual-assets/fifa17-identity/clubs/{cid}.png",
            "source": "SoFIFA FIFA 17 team image CDN; JoseArroyave/football-logos SVG collection as primary-quality fallback"
        })
    nation_versions = Counter(player.get("nation") for player in players if player.get("nation"))
    nationalities = [
        {
            "name": name,
            "playerVersions": count,
            "asset": f"visual-assets/fifa17-identity/nations/{slug(name)}.png"
        }
        for name, count in sorted(nation_versions.items())
    ]
    return clubs, nationalities

def main() -> None:
    players = json.loads(POOL.read_text(encoding="utf-8"))
    gold_players = json.loads(GOLD_POOL.read_text(encoding="utf-8"))
    roster = json.loads(ROSTER.read_text(encoding="utf-8"))
    clubs, nationalities = inventory(players)
    gold_clubs, gold_nationalities = inventory(gold_players)
    manifest = {
        "schemaVersion": 3,
        "gameVersion": 17,
        "drawPoolPlayerVersions": len(players),
        "playablePoolPlayerVersions": len(players),
        "fullRosterPlayers": roster.get("count", 17597),
        "fullRosterClubEntries": len(roster.get("clubs", [])),
        "fullRosterNationalityEntries": len(roster.get("nations", [])),
        "drawPoolUniqueRealClubs": len(clubs),
        "drawPoolUniqueNationalities": len(nationalities),
        "gold75Plus": {
            "playerVersions": len(gold_players),
            "uniqueRealClubs": len(gold_clubs),
            "uniqueNationalities": len(gold_nationalities)
        },
        "specialIdentity": {
            "sourceClubId": ICON_CLUB_ID,
            "label": "FUT Icon / Legend",
            "asset": "visual-assets/fifa17-identity/icons/icon-legend.png",
            "note": "FIFA 17 Icon items have no real-world club assignment in this source pool; use a dedicated Icon mark rather than inventing a club crest."
        },
        "sources": {
            "clubCrests": "JoseArroyave/football-logos SVGs and documented historical fallbacks; SoFIFA FIFA 17 team-image CDN and TheSportsDB public badge API are acquisition fallbacks.",
            "nationalityFlags": "FlagCDN (Flagpedia), public-domain flag artwork based on Wikimedia Commons.",
            "playerPool": "data/fifa17/fifa17-game-pool.json"
        },
        "clubs": clubs,
        "nationalities": nationalities
    }
    OUT.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(
        f"Playable identity inventory: {len(clubs)} real clubs, {len(nationalities)} nationalities, "
        f"{len(players)} FUT item versions; Gold 75+ subset {len(gold_clubs)} clubs / {len(gold_nationalities)} nations."
    )

if __name__ == "__main__":
    main()

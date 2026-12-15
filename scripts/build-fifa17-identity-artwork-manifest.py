#!/usr/bin/env python3
"""Build an identity-asset manifest for every player version in the 75+ pool."""
from __future__ import annotations
import json
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
POOL = ROOT / "data/fifa17/fifa17-75plus-draw-pool-candidate.json"
ROSTER = ROOT / "data/fifa17/players-170002.0aeb6a8d.json"
OUT = ROOT / "data/fifa17/fifa17-identity-artwork-manifest.json"
ICON_CLUB_ID = "112658"

def main() -> None:
    players = json.loads(POOL.read_text(encoding="utf-8"))
    roster = json.loads(ROSTER.read_text(encoding="utf-8"))
    club_versions: dict[str, Counter] = defaultdict(Counter)
    for p in players:
        cid = str(p.get("sourceClubId") or "")
        if cid and cid != ICON_CLUB_ID:
            club_versions[cid][p.get("club") or f"FIFA 17 club {cid}"] += 1
    clubs = []
    for cid, names in sorted(club_versions.items(), key=lambda x: int(x[0])):
        name = names.most_common(1)[0][0]
        if cid == "112885" and name == "FIFA 17 club 112885":
            name = "Atlanta United"
        clubs.append({
            "id": cid, "name": name, "playerVersions": sum(names.values()),
            "asset": f"visual-assets/fifa17-identity/clubs/{cid}.png",
            "source": "JoseArroyave/football-logos SVG collection; see acquisition report for per-file path"
        })
    nation_versions = Counter(p.get("nation") for p in players if p.get("nation"))
    nations = [
        {"name": name, "playerVersions": count,
         "asset": f"visual-assets/fifa17-identity/nations/{name.lower().replace(' ', '-')}.png"}
        for name, count in sorted(nation_versions.items())
    ]
    manifest = {
        "schemaVersion": 2,
        "gameVersion": 17,
        "drawPoolPlayerVersions": len(players),
        "fullRosterPlayers": roster.get("count", 17597),
        "fullRosterClubEntries": len(roster.get("clubs", [])),
        "fullRosterNationalityEntries": len(roster.get("nations", [])),
        "drawPoolUniqueRealClubs": len(clubs),
        "drawPoolUniqueNationalities": len(nations),
        "specialIdentity": {
            "sourceClubId": ICON_CLUB_ID,
            "label": "FUT Icon / Legend",
            "asset": "visual-assets/fifa17-identity/icons/icon-legend.png",
            "note": "FIFA 17 Icon items have no real-world club assignment in this source pool; use a dedicated Icon mark rather than inventing a club crest."
        },
        "sources": {
            "clubCrests": "SoFIFA FIFA 17 team image CDN, using each pool item's sourceClubId. Club crests are club trademarks; retain attribution and use only within the project's permitted non-commercial scope.",
            "nationalityFlags": "FlagCDN (Flagpedia), public-domain flag artwork based on Wikimedia Commons.",
            "playerPool": "data/fifa17/fifa17-75plus-draw-pool-candidate.json"
        },
        "clubs": clubs,
        "nationalities": nations
    }
    OUT.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Identity inventory: {len(clubs)} real clubs, {len(nations)} nationalities, {len(players)} player versions.")

if __name__ == "__main__":
    main()

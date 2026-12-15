#!/usr/bin/env python3
"""Build the exhaustive club/nationality artwork manifest for the FIFA 17 pool."""
from __future__ import annotations
import json
import re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
POOL = ROOT / "data/fifa17/fifa17-75plus-draw-pool-candidate.json"
OUT = ROOT / "data/fifa17/fifa17-identity-artwork-manifest.json"

def slug(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", value.lower().strip()).strip("-")

def main() -> None:
    players = json.loads(POOL.read_text(encoding="utf-8"))
    clubs = Counter(p.get("club", "") for p in players if p.get("club"))
    nations = Counter(p.get("nation", "") for p in players if p.get("nation"))
    manifest = {
        "schemaVersion": 1,
        "source": "data/fifa17/fifa17-75plus-draw-pool-candidate.json",
        "poolPlayerVersions": len(players),\n        "fullRosterPlayers": roster.get("count"),\n        "fullRosterClubCount": len(clubs),\n        "fullRosterNationalityCount": len(nations),
        "assetPolicy": {
            "format": "PNG with transparent background",
            "clubPath": "visual-assets/fifa17-identity/clubs/{slug}.png",
            "nationPath": "visual-assets/fifa17-identity/nations/{slug}.png",
            "clubBadgeBacking": "light neutral tile for dark crests",
            "missingAssetBehavior": "never substitute text or invented marks; report missing files"
        },
        "clubs": [
            {"name": name, "slug": slug(name), "playerVersions": count,
             "asset": f"visual-assets/fifa17-identity/clubs/{slug(name)}.png"}
            for name, count in sorted(clubs.items())
        ],
        "nationalities": [
            {"name": name, "slug": slug(name), "playerVersions": count,
             "asset": f"visual-assets/fifa17-identity/nations/{slug(name)}.png"}
            for name, count in sorted(nations.items())
        ],
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\\n", encoding="utf-8")
    print(f"Manifest written: {len(clubs)} roster clubs, {len(nations)} roster nationalities, {len(players)} draw-pool player versions.")

if __name__ == "__main__":
    main()

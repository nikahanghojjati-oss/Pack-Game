#!/usr/bin/env python3
"""Verify local flag and crest coverage for every item in the playable FIFA 17 pool."""
from __future__ import annotations
import json
import re
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
POOL = ROOT / "data/fifa17/fifa17-75plus-draw-pool-candidate.json"
CLUB_DIR = ROOT / "visual-assets/fifa17-identity/clubs"
NATION_DIR = ROOT / "visual-assets/fifa17-identity/nations"
ICON_MARK = ROOT / "visual-assets/fifa17-identity/icons/icon-legend.png"
REPORT = ROOT / "artifacts/fifa17-identity-validation-report.json"
ICON_CLUB_ID = "112658"

def slug(value: str) -> str:
    value = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")

def usable(path: Path) -> bool:
    return path.is_file() and path.stat().st_size > 100

def main() -> int:
    items = json.loads(POOL.read_text(encoding="utf-8"))
    clubs = sorted({
        str(item.get("sourceClubId"))
        for item in items
        if item.get("sourceClubId") and str(item.get("sourceClubId")) != ICON_CLUB_ID
    }, key=int)
    nations = sorted({item.get("nation") for item in items if item.get("nation")})
    missing_clubs = [cid for cid in clubs if not usable(CLUB_DIR / f"{cid}.png")]
    missing_nations = [
        name for name in nations if not usable(NATION_DIR / f"{slug(name)}.png")
    ]
    report = {
        "playableItemVersions": len(items),
        "uniqueRealClubIds": len(clubs),
        "uniqueNationalities": len(nations),
        "missingClubIds": missing_clubs,
        "missingNationalities": missing_nations,
        "iconMarkPresent": usable(ICON_MARK),
        "complete": not missing_clubs and not missing_nations and usable(ICON_MARK)
    }
    REPORT.parent.mkdir(parents=True, exist_ok=True)
    REPORT.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(report, ensure_ascii=False, indent=2))
    return 0 if report["complete"] else 1

if __name__ == "__main__":
    raise SystemExit(main())

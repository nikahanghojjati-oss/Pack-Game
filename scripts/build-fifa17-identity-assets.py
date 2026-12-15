#!/usr/bin/env python3
"""Build and verify the complete FIFA 17 identity-image set for the 75+ pack pool."""
from __future__ import annotations

import concurrent.futures
import io
import json
import re
import sys
import urllib.request
from pathlib import Path

from PIL import Image
import pycountry

ROOT = Path(__file__).resolve().parents[1]
POOL = ROOT / "data" / "fifa17" / "fifa17-75plus-draw-pool-candidate.json"
OUT = ROOT / "artifacts" / "fifa17-identity-assets"
FLAGS = OUT / "flags"
CLUBS = OUT / "clubs"
USER_AGENT = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36"

NATION_ALIASES = {
    "Bosnia Herzegovina": "BA", "Bosnia and Herzegovina": "BA",
    "Cape Verde": "CV", "Cape Verde Islands": "CV", "China PR": "CN",
    "Chinese Taipei": "TW", "Congo": "CG", "Congo DR": "CD",
    "Curacao": "CW", "Curaçao": "CW", "Czech Republic": "CZ",
    "DR Congo": "CD", "England": "GB-ENG", "Ivory Coast": "CI",
    "Côte d'Ivoire": "CI", "Korea DPR": "KP", "Korea Republic": "KR",
    "Kosovo": "XK", "New Caledonia": "NC", "North Macedonia": "MK",
    "Northern Ireland": "GB-NIR", "Holland": "NL", "Palestine": "PS",
    "Republic of Ireland": "IE", "Russia": "RU", "Scotland": "GB-SCT",
    "São Tomé & Príncipe": "ST", "Taiwan": "TW", "Turkey": "TR",
    "United States": "US", "Wales": "GB-WLS",
}
TEAM_NAME_OVERRIDES = {
    "112658": "FIFA 17 Legends",
    "112885": "Atlanta United FC",
}


def alpha2(nation: str) -> str:
    if nation in NATION_ALIASES:
        return NATION_ALIASES[nation].lower()
    try:
        return pycountry.countries.lookup(nation).alpha_2.lower()
    except LookupError as exc:
        raise RuntimeError(f"No country-flag mapping for FIFA 17 nation {nation!r}") from exc


def download(urls: list[str], label: str) -> tuple[Image.Image, str]:
    errors = []
    for url in urls:
        request = urllib.request.Request(url, headers={
            "User-Agent": USER_AGENT,
            "Referer": "https://sofifa.com/",
        })
        try:
            with urllib.request.urlopen(request, timeout=18) as response:
                payload = response.read()
            image = Image.open(io.BytesIO(payload)).convert("RGBA")
            if image.width < 2 or image.height < 2:
                raise ValueError("empty image")
            # Reject HTML/error placeholders masquerading as images.
            if image.getbbox() is None:
                raise ValueError("fully transparent image")
            return image, url
        except Exception as exc:
            errors.append(f"{url}: {exc}")
    raise RuntimeError(f"Missing {label}: " + " | ".join(errors))


def save_asset(task):
    kind, key, label, urls = task
    folder = FLAGS if kind == "flag" else CLUBS
    path = folder / f"{key}.png"
    image, source = download(urls, label)
    image.save(path, format="PNG", optimize=True)
    return {"kind": kind, "key": key, "label": label, "path": str(path.relative_to(ROOT)),
            "source": source, "width": image.width, "height": image.height}


def main() -> int:
    pool = json.loads(POOL.read_text(encoding="utf-8"))
    FLAGS.mkdir(parents=True, exist_ok=True)
    CLUBS.mkdir(parents=True, exist_ok=True)

    nations = sorted({item["nation"] for item in pool})
    teams = {}
    for item in pool:
        team_id = str(item.get("sourceClubId") or "")
        if not team_id:
            raise SystemExit(f"Player item {item.get('sourceItemId')} has no source club/team ID")
        label = item.get("club") or TEAM_NAME_OVERRIDES.get(team_id)
        if not label:
            raise SystemExit(f"Unknown FIFA 17 team name for source team ID {team_id}")
        existing = teams.get(team_id)
        if existing and existing != label:
            raise SystemExit(f"Conflicting team names for source team ID {team_id}: {existing!r} / {label!r}")
        teams[team_id] = label

    tasks = []
    for nation in nations:
        code = alpha2(nation)
        tasks.append(("flag", code, f"{nation} flag",
                      [f"https://flagcdn.com/w80/{code}.png",
                       f"https://cdn.sofifa.com/flags/{code}.png"]))
    for team_id, label in sorted(teams.items(), key=lambda row: int(row[0])):
        tasks.append(("club", team_id, f"{label} FIFA 17 crest", [
            f"https://cdn.sofifa.org/24/17/teams/{team_id}.png",
            f"https://cdn.sofifa.net/teams/{team_id}/60.png",
            f"https://cdn.sofifa.com/teams/{team_id}/light_60.png",
        ]))

    results, errors = [], []
    with concurrent.futures.ThreadPoolExecutor(max_workers=12) as executor:
        futures = {executor.submit(save_asset, task): task for task in tasks}
        for future in concurrent.futures.as_completed(futures):
            try:
                results.append(future.result())
            except Exception as exc:
                errors.append(str(exc))

    results.sort(key=lambda row: (row["kind"], row["key"]))
    manifest = {
        "schemaVersion": 1,
        "source": "FIFA 17 75+ draw-pool candidate data",
        "poolItems": len(pool),
        "uniqueNations": len(nations),
        "uniqueTeams": len(teams),
        "verifiedFlags": sum(row["kind"] == "flag" for row in results),
        "verifiedClubCrests": sum(row["kind"] == "club" for row in results),
        "missingAssets": errors,
        "assets": results,
    }
    (OUT / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
                                       encoding="utf-8")
    print(json.dumps({k: manifest[k] for k in ("poolItems", "uniqueNations", "uniqueTeams",
                                               "verifiedFlags", "verifiedClubCrests")}, indent=2))
    if errors:
        print("\n".join(errors), file=sys.stderr)
        return 1
    print(f"Verified complete identity set: {len(results)} of {len(tasks)} images.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

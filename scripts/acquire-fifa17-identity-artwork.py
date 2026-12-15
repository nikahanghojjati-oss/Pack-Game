#!/usr/bin/env python3
"""Acquire verified FIFA 17 identity badges for every player version in the 75+ pool.

Club crests: SoFIFA FIFA 17 team image CDN, keyed by sourceClubId.
Flags: FlagCDN / Flagpedia public-domain country flag PNGs.
"""
from __future__ import annotations
import json
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from io import BytesIO

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "data/fifa17/fifa17-identity-artwork-manifest.json"
CLUB_DIR = ROOT / "visual-assets/fifa17-identity/clubs"
NATION_DIR = ROOT / "visual-assets/fifa17-identity/nations"
ICON_DIR = ROOT / "visual-assets/fifa17-identity/icons"
REPORT = ROOT / "artifacts/fifa17-identity-acquisition-report.json"

# FIFA 17 database labels that differ from ISO country names.
SPECIAL_CODES = {
    "Holland": "nl", "Korea Republic": "kr", "Czech Republic": "cz",
    "United States": "us", "Congo DR": "cd", "Iran": "ir", "Turkey": "tr",
    "Cape Verde Islands": "cv", "Curaçao": "cw", "New Caledonia": "nc",
    "Republic of Ireland": "ie", "England": "gb-eng", "Scotland": "gb-sct",
    "Wales": "gb-wls", "Northern Ireland": "gb-nir", "Ivory Coast": "ci",
    "Côte d'Ivoire": "ci", "Russia": "ru", "Syria": "sy", "Moldova": "md",
    "Georgia": "ge", "Macedonia": "mk", "Turkey": "tr", "Bosnia and Herzegovina": "ba",
}

def slug(value: str) -> str:
    import unicodedata
    value = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")

def fetch(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": "PackGame-FIFA17-IdentityAssets/1.0 (non-commercial game project)"})
    with urllib.request.urlopen(req, timeout=10) as response:
        data = response.read()
    if not data.startswith(b"\x89PNG\r\n\x1a\n"):
        raise ValueError(f"Response is not PNG: {url}")
    return data

def save_png(data: bytes, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(BytesIO(data)) as im:
        im.convert("RGBA").save(path, format="PNG", optimize=True)

def create_icon_mark(path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    im = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    shield = [(64, 5), (116, 22), (108, 82), (64, 122), (20, 82), (12, 22)]
    d.polygon(shield, fill=(18, 24, 38, 255), outline=(218, 177, 91, 255), width=5)
    star = []
    import math
    for i in range(10):
        radius = 27 if i % 2 == 0 else 12
        angle = -math.pi / 2 + i * math.pi / 5
        star.append((64 + radius * math.cos(angle), 47 + radius * math.sin(angle)))
    d.polygon(star, fill=(238, 205, 126, 255))
    d.rounded_rectangle((31, 78, 97, 101), radius=5, fill=(238, 205, 126, 255))
    try:
        f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 15)
    except OSError:
        f = ImageFont.load_default()
    d.text((64, 89), "ICON", anchor="mm", font=f, fill=(18, 24, 38, 255))
    im.save(path, optimize=True)

def main() -> int:
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    results = {"clubDownloaded": [], "clubFailed": [], "flagDownloaded": [], "flagFailed": []}
    CLUB_DIR.mkdir(parents=True, exist_ok=True)
    NATION_DIR.mkdir(parents=True, exist_ok=True)

    for club in manifest["clubs"]:
        cid = club["id"]
        target = CLUB_DIR / f"{cid}.png"
        if target.exists() and target.stat().st_size > 100:
            results["clubDownloaded"].append({"id": cid, "name": club["name"], "cached": True})
            continue
        urls = [f"https://cdn.sofifa.net/teams/{cid}/{size}.png" for size in (60, 120, 30)]
        error = None
        for url in urls:
            try:
                save_png(fetch(url), target)
                results["clubDownloaded"].append({"id": cid, "name": club["name"], "url": url})
                break
            except Exception as exc:
                error = str(exc)
        else:
            results["clubFailed"].append({"id": cid, "name": club["name"], "error": error})
        time.sleep(0.04)

    for nation in manifest["nationalities"]:
        name = nation["name"]
        code = SPECIAL_CODES.get(name)
        if not code:
            try:
                import pycountry
                match = pycountry.countries.lookup(name)
                code = match.alpha_2.lower()
            except Exception:
                code = None
        if not code:
            results["flagFailed"].append({"name": name, "error": "No verified ISO/FlagCDN code mapping"})
            continue
        target = NATION_DIR / f"{slug(name)}.png"
        if target.exists() and target.stat().st_size > 100:
            results["flagDownloaded"].append({"name": name, "code": code, "cached": True})
            continue
        try:
            url = f"https://flagcdn.com/w160/{code}.png"
            save_png(fetch(url), target)
            results["flagDownloaded"].append({"name": name, "code": code, "url": url})
        except Exception as exc:
            results["flagFailed"].append({"name": name, "code": code, "error": str(exc)})

    create_icon_mark(ICON_DIR / "icon-legend.png")
    results["iconMark"] = "visual-assets/fifa17-identity/icons/icon-legend.png"
    results["expectedClubCount"] = len(manifest["clubs"])
    results["expectedFlagCount"] = len(manifest["nationalities"])
    results["complete"] = not results["clubFailed"] and not results["flagFailed"] and len(results["clubDownloaded"]) == len(manifest["clubs"]) and len(results["flagDownloaded"]) == len(manifest["nationalities"])
    REPORT.parent.mkdir(parents=True, exist_ok=True)
    REPORT.write_text(json.dumps(results, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Club crests: {len(results['clubDownloaded'])}/{len(manifest['clubs'])}; flags: {len(results['flagDownloaded'])}/{len(manifest['nationalities'])}; complete={results['complete']}")
    if not results["complete"]:
        print(REPORT.read_text(encoding="utf-8"))
        return 1
    return 0

if __name__ == "__main__":
    raise SystemExit(main())

#!/usr/bin/env python3
"""Validate Pack Game's player-free FIFA 17 card template inventory."""
import json
import re
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ASSET_DIR = ROOT / "visual-assets" / "fifa17-card-templates"
MANIFEST = ASSET_DIR / "manifest.json"

def fail(message):
    print(f"ERROR: {message}")
    sys.exit(1)

if not MANIFEST.is_file():
    fail("manifest.json is missing")

manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
assets = manifest.get("assets", [])
if not assets:
    fail("manifest has no assets")

keys = [a.get("key") for a in assets]
if len(keys) != len(set(keys)):
    fail("duplicate asset keys in manifest")

listed = set()
for asset in assets:
    rel = asset.get("file", "")
    path = ROOT / rel
    if not path.is_file():
        fail(f"missing asset file: {rel}")
    listed.add(path.resolve())
    if asset.get("playerFree") is not True:
        fail(f"{rel} is not marked playerFree")
    if asset.get("fieldsBakedIn") != []:
        fail(f"{rel} has baked-in dynamic fields")
    if asset.get("format") != "svg":
        fail(f"{rel} is not SVG")
    try:
        tree = ET.parse(path)
    except ET.ParseError as exc:
        fail(f"invalid SVG XML in {rel}: {exc}")
    root = tree.getroot()
    if root.tag.split("}")[-1] != "svg":
        fail(f"{rel} root element is not svg")
    if root.attrib.get("width") != "600" or root.attrib.get("height") != "840":
        fail(f"{rel} must be 600x840")
    ids = [el.attrib["id"] for el in root.iter() if "id" in el.attrib]
    if len(ids) != len(set(ids)):
        fail(f"duplicate SVG IDs in {rel}")
    for el in root.iter():
        for attr in ("href", "{http://www.w3.org/1999/xlink}href"):
            if attr in el.attrib:
                fail(f"{rel} contains external/embedded linked artwork")
        if el.tag.split("}")[-1] == "image":
            fail(f"{rel} contains embedded raster image")

actual = {p.resolve() for p in ASSET_DIR.glob("*.svg")}
if actual != listed:
    missing = sorted(str(p.relative_to(ROOT)) for p in actual - listed)
    unlisted = sorted(str(p.relative_to(ROOT)) for p in listed - actual)
    fail(f"manifest/file inventory mismatch; unlisted={missing}; missing={unlisted}")

by_key = {a["key"]: a for a in assets}
for key in ("toty", "tots"):
    if key not in by_key:
        fail(f"required campaign template missing: {key}")
toty = (ROOT / by_key["toty"]["file"]).read_text(encoding="utf-8")
tots = (ROOT / by_key["tots"]["file"]).read_text(encoding="utf-8")
if toty == tots:
    fail("TOTY and TOTS templates are identical")
if 'id="tex"' not in toty or "M65 190L300 70L535 190" not in toty:
    fail("TOTY angular crystal geometry markers are missing")
if "seasonal ribbons" not in tots.lower() or "C95 70 175 88 276 158" not in tots:
    fail("TOTS flowing ribbon geometry markers are missing")

print(f"PASS: {len(assets)} manifest templates are valid player-free 600x840 SVGs.")
print("PASS: manifest and SVG inventory match; no linked/raster artwork or duplicate SVG IDs.")
print("PASS: TOTY and TOTS remain distinct template files with separate design markers.")

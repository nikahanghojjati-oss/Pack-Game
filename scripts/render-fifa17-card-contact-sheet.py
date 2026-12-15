#!/usr/bin/env python3
"""Render all FIFA 17 Pack Game card templates and build a labelled contact sheet.

This is a visual-review aid, not an artwork-approval test. It renders the
player-free SVG templates at their declared 600x840 source dimensions and
creates a compact contact sheet for family-by-family review.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path
import xml.etree.ElementTree as ET

import cairosvg
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
TEMPLATE_DIR = ROOT / "visual-assets" / "fifa17-card-templates"
MANIFEST = TEMPLATE_DIR / "manifest.json"
OUT = ROOT / "artifacts" / "fifa17-card-previews"
CARD_W, CARD_H = 600, 840
THUMB_W, THUMB_H = 200, 280
LABEL_H = 48
COLS = 4
GAP = 18


def font(size: int):
    for candidate in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation2/LiberationSans-Regular.ttf",
    ):
        if Path(candidate).exists():
            return ImageFont.truetype(candidate, size)
    return ImageFont.load_default()


def main() -> int:
    manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
    assets = manifest.get("assets", [])
    if not assets:
        raise SystemExit("Manifest contains no assets")

    OUT.mkdir(parents=True, exist_ok=True)
    rendered = []
    errors = []

    for asset in assets:
        key = asset["key"]
        path = ROOT / asset["file"]
        if not path.is_file():
            errors.append(f"{key}: missing file {asset['file']}")
            continue
        if asset.get("playerFree") is not True:
            errors.append(f"{key}: manifest does not mark template playerFree")
        dims = asset.get("dimensions", {})
        if dims.get("width") != CARD_W or dims.get("height") != CARD_H:
            errors.append(f"{key}: expected manifest dimensions {CARD_W}x{CARD_H}")

        raw = path.read_bytes()
        try:
            root = ET.fromstring(raw)
        except ET.ParseError as exc:
            errors.append(f"{key}: invalid SVG XML: {exc}")
            continue
        if root.tag.split("}")[-1] != "svg":
            errors.append(f"{key}: root element is not svg")
            continue
        width = root.attrib.get("width")
        height = root.attrib.get("height")
        viewbox = root.attrib.get("viewBox")
        if width != str(CARD_W) or height != str(CARD_H) or viewbox != f"0 0 {CARD_W} {CARD_H}":
            errors.append(f"{key}: SVG root must be {CARD_W}x{CARD_H} with matching viewBox")
            continue
        if re.search(rb"<text(?:\s|>)", raw):
            errors.append(f"{key}: player/template text is baked into SVG")
            continue

        png_path = OUT / f"{key}.png"
        try:
            cairosvg.svg2png(bytestring=raw, write_to=str(png_path), output_width=CARD_W, output_height=CARD_H)
            with Image.open(png_path) as im:
                if im.size != (CARD_W, CARD_H):
                    errors.append(f"{key}: rendered size is {im.size}, expected {(CARD_W, CARD_H)}")
                    continue
                thumb = im.convert("RGB").resize((THUMB_W, THUMB_H), Image.Resampling.LANCZOS)
            rendered.append((key, asset.get("label", key), thumb))
        except Exception as exc:  # noqa: BLE001 - report per-template renderer failures
            errors.append(f"{key}: render failed: {exc}")

    if errors:
        print("Template render validation failed:")
        for error in errors:
            print(f" - {error}")
        return 1

    rows = (len(rendered) + COLS - 1) // COLS
    cell_h = THUMB_H + LABEL_H
    sheet = Image.new(
        "RGB",
        (GAP + COLS * (THUMB_W + GAP), GAP + rows * (cell_h + GAP)),
        "#20242c",
    )
    draw = ImageDraw.Draw(sheet)
    label_font = font(10)
    key_font = font(9)

    for index, (key, label, thumb) in enumerate(rendered):
        row, col = divmod(index, COLS)
        x = GAP + col * (THUMB_W + GAP)
        y = GAP + row * (cell_h + GAP)
        sheet.paste(thumb, (x, y))
        words = label.split()
        lines = []
        current = ""
        for word in words:
            candidate = f"{current} {word}".strip()
            if current and draw.textlength(candidate, font=label_font) > THUMB_W - 8:
                lines.append(current)
                current = word
            else:
                current = candidate
        if current:
            lines.append(current)
        if len(lines) > 2:
            lines = lines[:2]
            lines[-1] = lines[-1].rstrip(" .") + "…"
        draw.multiline_text(
            (x + 3, y + THUMB_H + 2),
            "\n".join(lines),
            fill="#f4f1e9",
            font=label_font,
            spacing=1,
        )
        draw.text(
            (x + 3, y + THUMB_H + 31),
            f"[{key}]",
            fill="#aeb8c8",
            font=key_font,
        )

    sheet_path = OUT / "fifa17-card-template-contact-sheet.png"
    sheet.save(sheet_path, optimize=True)
    print(f"Rendered {len(rendered)} templates at {CARD_W}x{CARD_H}.")
    print(f"Contact sheet: {sheet_path.relative_to(ROOT)}")
    print("NOTE: successful rendering proves SVG renderability only; visual authenticity and owner approval remain separate.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

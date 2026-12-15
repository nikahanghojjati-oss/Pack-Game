#!/usr/bin/env python3
"""Render populated, player-photo-free FIFA 17 card previews from the Gold pool."""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "fifa17"
TEMPLATE_DIR = ROOT / "visual-assets" / "fifa17-card-templates"
OUT = ROOT / "artifacts" / "fifa17-card-previews"
POOL = DATA / "fifa17-75plus-draw-pool-candidate.json"
CAMPAIGN_MAP = DATA / "fifa17-75plus-campaign-template-map.json"
W, H = 600, 840
THUMB_W, THUMB_H = 200, 280
LABEL_H, COLS, GAP = 42, 4, 18


def font(size: int):
    for candidate in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation2/LiberationSans-Regular.ttf",
    ):
        if Path(candidate).exists():
            return ImageFont.truetype(candidate, size)
    return ImageFont.load_default()


def fit_font(draw, value: str, start: int, max_width: int, bold: bool = False):
    candidates = (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ) if bold else (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation2/LiberationSans-Regular.ttf",
    )
    path = next((p for p in candidates if Path(p).exists()), None)
    size = start
    while size > 12:
        f = ImageFont.truetype(path, size) if path else ImageFont.load_default()
        if draw.textbbox((0, 0), value, font=f)[2] <= max_width:
            return f
        size -= 1
    return font(12)


def safe_name(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")


def main() -> int:
    pool = json.loads(POOL.read_text(encoding="utf-8"))
    mapping = json.loads(CAMPAIGN_MAP.read_text(encoding="utf-8"))
    campaign_to_template = {m["campaign"]: m["templateKey"] for m in mapping["campaignMappings"]}

    # Pick one representative item version per exact campaign label. This is
    # a visual fixture selection only; it never changes the production pool.
    selected = {}
    for item in pool:
        campaign = item["cardFamily"]
        if campaign not in campaign_to_template:
            raise SystemExit(f"Unmapped campaign in draw pool: {campaign}")
        previous = selected.get(campaign)
        if previous is None or (item["overall"], item["sourceItemId"]) > (previous["overall"], previous["sourceItemId"]):
            selected[campaign] = item

    rendered = []
    for campaign in sorted(selected):
        item = selected[campaign]
        key = campaign_to_template[campaign]
        source = OUT / f"{key}.png"
        if not source.is_file():
            raise SystemExit(f"Missing rendered blank template for {key}: run blank renderer first")
        with Image.open(source) as im:
            card = im.convert("RGBA")
        draw = ImageDraw.Draw(card, "RGBA")

        # Neutral generic silhouette only; no player likeness or third-party portrait.
        silhouette = (235, 240, 248, 205)
        outline = (255, 255, 255, 165)
        draw.ellipse((255, 195, 345, 285), fill=silhouette, outline=outline, width=3)
        draw.rounded_rectangle((220, 275, 380, 470), radius=72, fill=silhouette, outline=outline, width=3)
        draw.rectangle((260, 430, 340, 485), fill=silhouette)

        # Overall and position: left-side rating stack.
        draw.text((70, 112), str(item["overall"]), font=font(68), fill=(255, 255, 255, 245), stroke_width=2, stroke_fill=(8, 18, 35, 190))
        draw.text((82, 184), item["position"], font=font(25), fill=(255, 255, 255, 240), stroke_width=1, stroke_fill=(8, 18, 35, 170))

        # Player name sits in the campaign-specific name band.
        name = item["playerName"]
        name_font = fit_font(draw, name, 30, 420, bold=True)
        band_rgb = card.convert("RGB").getpixel((300, 548))
        band_luma = 0.2126 * band_rgb[0] + 0.7152 * band_rgb[1] + 0.0722 * band_rgb[2]
        if band_luma >= 145:
            name_fill, name_stroke = (17, 31, 54, 250), (255, 248, 226, 210)
        else:
            name_fill, name_stroke = (255, 250, 235, 250), (8, 18, 35, 220)
        draw.text((300, 548), name, anchor="mm", font=name_font, fill=name_fill, stroke_width=2, stroke_fill=name_stroke)

        stats = item.get("goalkeeperStats") or item.get("faceStats") or {}
        order = ["DIV", "HAN", "KIC", "REF", "SPD", "POS"] if item.get("goalkeeperStats") else ["PAC", "SHO", "PAS", "DRI", "DEF", "PHY"]
        columns = (order[:3], order[3:])
        for col, names in enumerate(columns):
            x = 112 if col == 0 else 335
            for row, stat in enumerate(names):
                y = 620 + row * 44
                value = stats.get(stat, "—")
                draw.text((x, y), f"{stat}  {value}", font=font(23), fill=(247, 245, 236, 245), stroke_width=1, stroke_fill=(8, 18, 35, 180))

        metadata = " • ".join(part for part in [item.get("nation"), item.get("club")] if part)
        meta_font = fit_font(draw, metadata, 15, 460)
        draw.text((300, 766), metadata, anchor="mm", font=meta_font, fill=(247, 245, 236, 235), stroke_width=1, stroke_fill=(8, 18, 35, 170))

        filename = f"sample-{key}-{safe_name(item['playerName'])}.png"
        out_path = OUT / filename
        card.convert("RGB").save(out_path, optimize=True)
        thumb = card.convert("RGB").resize((THUMB_W, THUMB_H), Image.Resampling.LANCZOS)
        rendered.append((campaign, key, thumb))

    rows = (len(rendered) + COLS - 1) // COLS
    sheet = Image.new("RGB", (GAP + COLS * (THUMB_W + GAP), GAP + rows * (THUMB_H + LABEL_H + GAP)), "#20242c")
    draw = ImageDraw.Draw(sheet)
    label_font = font(10)
    key_font = font(9)
    for index, (campaign, key, thumb) in enumerate(rendered):
        row, col = divmod(index, COLS)
        x, y = GAP + col * (THUMB_W + GAP), GAP + row * (THUMB_H + LABEL_H + GAP)
        sheet.paste(thumb, (x, y))
        words, lines, current = campaign.split(), [], ""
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
        draw.multiline_text((x + 3, y + THUMB_H + 1), "\n".join(lines), fill="#f4f1e9", font=label_font, spacing=1)
        draw.text((x + 3, y + THUMB_H + 27), f"[{key}]", fill="#aeb8c8", font=key_font)

    target = OUT / "fifa17-populated-sample-contact-sheet.png"
    sheet.save(target, optimize=True)
    print(f"Rendered {len(rendered)} populated campaign samples from {len(pool)} Gold candidates.")
    print(f"Contact sheet: {target.relative_to(ROOT)}")
    print("Samples use a generic silhouette, not player portraits. They are visual QA fixtures, not game assets.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

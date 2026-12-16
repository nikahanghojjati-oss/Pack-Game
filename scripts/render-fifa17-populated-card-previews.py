#!/usr/bin/env python3
"""Render populated, player-photo-free FIFA 17 card previews from the Gold pool."""
from __future__ import annotations

import json
import re
import sys
import unicodedata
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "fifa17"
TEMPLATE_DIR = ROOT / "visual-assets" / "fifa17-card-templates"
OUT = ROOT / "artifacts" / "fifa17-card-previews"
IDENTITY_DIR = ROOT / "visual-assets" / "fifa17-identity"
CLUB_DIR = IDENTITY_DIR / "clubs"
NATION_DIR = IDENTITY_DIR / "nations"
ICON_DIR = IDENTITY_DIR / "icons"
POOL = DATA / "fifa17-75plus-draw-pool-candidate.json"
CAMPAIGN_MAP = DATA / "fifa17-75plus-campaign-template-map.json"
W, H = 600, 840
THUMB_W, THUMB_H = 200, 280
LABEL_H, COLS, GAP = 42, 4, 18

# Match the shared FIFA 17-inspired outer card silhouette. Every overlay is
# composited through this mask so nothing can bleed beyond the card edge.
CARD_POLYGON = [
    (112, 18), (488, 18), (520, 18), (536, 44), (568, 105),
    (568, 687), (548, 731), (300, 820), (52, 731), (32, 687),
    (32, 105), (64, 44), (80, 18),
]


def font(size: int, bold: bool = False):
    candidates = (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ) if bold else (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "/usr/share/fonts/truetype/liberation2/LiberationSans-Regular.ttf",
    )
    for candidate in candidates:
        if Path(candidate).exists():
            return ImageFont.truetype(candidate, size)
    return ImageFont.load_default()


def fit_font(draw, value: str, start: int, max_width: int, bold: bool = False):
    size = start
    while size > 12:
        f = font(size, bold=bold)
        if draw.textbbox((0, 0), value, font=f)[2] <= max_width:
            return f
        size -= 1
    return font(12, bold=bold)


def safe_name(value: str) -> str:
    value = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")


def paste_badge(canvas: Image.Image, path: Path, center: tuple[int, int],
                max_size: tuple[int, int], light_backing: bool = False) -> bool:
    if not path.is_file():
        return False
    try:
        with Image.open(path) as source:
            badge = source.convert("RGBA")
        badge.thumbnail(max_size, Image.Resampling.LANCZOS)
        x = center[0] - badge.width // 2
        y = center[1] - badge.height // 2
        if light_backing:
            pad = 5
            tile = Image.new("RGBA", (badge.width + pad * 2, badge.height + pad * 2),
                             (250, 250, 247, 245))
            tile_draw = ImageDraw.Draw(tile)
            tile_draw.rounded_rectangle((0, 0, tile.width - 1, tile.height - 1),
                                        radius=6, fill=(250, 250, 247, 245),
                                        outline=(24, 34, 48, 100), width=1)
            canvas.alpha_composite(tile, (x - pad, y - pad))
        canvas.alpha_composite(badge, (x, y))
        return True
    except (OSError, ValueError):
        return False


def make_card_mask() -> Image.Image:
    mask = Image.new("L", (W, H), 0)
    ImageDraw.Draw(mask).polygon(CARD_POLYGON, fill=255)
    return mask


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
    missing = []
    card_mask = make_card_mask()
    for campaign in sorted(selected):
        item = selected[campaign]
        key = campaign_to_template[campaign]
        source = OUT / f"{key}.png"
        if not source.is_file():
            raise SystemExit(f"Missing rendered blank template for {key}: run blank renderer first")
        with Image.open(source) as im:
            card = im.convert("RGBA")

        # Compose all content on a transparent overlay, then clip it to the
        # card silhouette. This prevents text and decoration escaping the face.
        overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        draw = ImageDraw.Draw(overlay, "RGBA")

        # Premium player-free placeholder: layered medallion, abstract bust,
        # jersey collar and restrained vertical detailing (no likeness/photo).
        draw.ellipse((177, 142, 423, 488), fill=(5, 20, 42, 54),
                     outline=(255, 255, 255, 78), width=3)
        draw.ellipse((190, 155, 410, 475), outline=(255, 255, 255, 48), width=2)
        draw.ellipse((211, 174, 389, 352), fill=(255, 255, 255, 22))
        draw.ellipse((256, 205, 344, 293), fill=(235, 242, 250, 218),
                     outline=(255, 255, 255, 220), width=3)
        draw.rounded_rectangle((222, 292, 378, 463), radius=66,
                               fill=(225, 234, 246, 205),
                               outline=(255, 255, 255, 190), width=3)
        # Keep the lower bust clean and rounded. The previous angular jersey
        # polygons created two unwanted dark triangular points at the base.
        draw.rounded_rectangle((238, 338, 362, 478), radius=28,
                               fill=(225, 234, 246, 205),
                               outline=(255, 255, 255, 170), width=3)
        draw.rounded_rectangle((278, 326, 322, 362), radius=12,
                               fill=(225, 234, 246, 205))
        draw.arc((228, 178, 372, 322), 205, 335, fill=(255, 255, 255, 130), width=2)

        # Overall and position: left-side rating stack.
        draw.text((70, 112), str(item["overall"]), font=font(68, bold=True),
                  fill=(255, 255, 255, 245), stroke_width=2, stroke_fill=(8, 18, 35, 190))
        draw.text((82, 184), item["position"], font=font(25, bold=True),
                  fill=(255, 255, 255, 240), stroke_width=1, stroke_fill=(8, 18, 35, 170))

        # Player name sits in the campaign-specific name band.
        name = item["playerName"]
        name_font = fit_font(draw, name, 30, 420, bold=True)
        band_rgb = card.convert("RGB").getpixel((300, 548))
        band_luma = 0.2126 * band_rgb[0] + 0.7152 * band_rgb[1] + 0.0722 * band_rgb[2]
        if band_luma >= 145:
            name_fill, name_stroke = (17, 31, 54, 250), (255, 248, 226, 210)
        else:
            name_fill, name_stroke = (255, 250, 235, 250), (8, 18, 35, 220)
        draw.text((300, 548), name, anchor="mm", font=name_font, fill=name_fill,
                  stroke_width=2, stroke_fill=name_stroke)

        # FIFA 17 identity rail: keep both authentic marks directly below
        # the OVR/position stack, as on the original FIFA 17 card layout.
        # The larger light-backed crest remains legible on dark campaign faces.
        nation_file = NATION_DIR / f"{safe_name(item.get('nation', ''))}.png"
        club_id = str(item.get("sourceClubId") or "")
        if club_id == "112658":
            club_file = ICON_DIR / "icon-legend.png"
        else:
            club_file = CLUB_DIR / f"{club_id}.png"
        flag_ok = paste_badge(overlay, nation_file, (103, 239), (62, 46))
        club_ok = paste_badge(overlay, club_file, (103, 305), (62, 62), light_backing=True)
        if not flag_ok:
            missing.append(f"flag | {item.get('nation')} | {nation_file.relative_to(ROOT)}")
        if not club_ok:
            missing.append(f"club | {item.get('club') or 'FUT Icon'} | {club_id} | {club_file.relative_to(ROOT)}")

        # Flat rectangular stat tray: no pointed lower corners or triangular
        # black wedges. Keep the lower edge visually clean on every campaign.
        draw.rounded_rectangle((91, 615, 509, 770), radius=10,
                               fill=(4, 17, 34, 142),
                               outline=(255, 255, 255, 112), width=2)
        draw.line((300, 628, 300, 719), fill=(255, 255, 255, 74), width=2)
        draw.line((108, 670, 492, 670), fill=(255, 255, 255, 45), width=1)
        draw.line((108, 711, 492, 711), fill=(255, 255, 255, 45), width=1)

        stats = item.get("goalkeeperStats") or item.get("faceStats") or {}
        order = ["DIV", "HAN", "KIC", "REF", "SPD", "POS"] if item.get("goalkeeperStats") else ["PAC", "SHO", "PAS", "DRI", "DEF", "PHY"]
        for col, names in enumerate((order[:3], order[3:])):
            x = 116 if col == 0 else 326
            for row, stat in enumerate(names):
                y = 631 + row * 40
                value = stats.get(stat, "—")
                draw.text((x, y), stat, font=font(17, bold=True),
                          fill=(224, 235, 248, 238), stroke_width=1,
                          stroke_fill=(4, 12, 24, 190))
                draw.text((x + 67, y - 1), str(value), font=font(21, bold=True),
                          fill=(255, 255, 255, 250), stroke_width=1,
                          stroke_fill=(4, 12, 24, 190))

        overlay.putalpha(ImageChops.multiply(overlay.getchannel("A"), card_mask))
        card = Image.alpha_composite(card, overlay)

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
    missing_path = OUT / "missing-identity-assets.txt"
    missing_path.write_text("\n".join(missing) + ("\n" if missing else ""), encoding="utf-8")
    print(f"Rendered {len(rendered)} populated campaign samples from {len(pool)} Gold candidates.")
    print(f"Identity marks missing: {len(missing)}")
    if missing:
        print("\n".join(missing[:50]))
    print(f"Contact sheet: {target.relative_to(ROOT)}")
    print("Samples use a refined generic silhouette, not player portraits. They are visual QA fixtures, not game assets.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

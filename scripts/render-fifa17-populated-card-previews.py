#!/usr/bin/env python3
"""Render populated, player-photo-free FIFA 17 card previews from the Gold pool.

Typography/layout QA renderer only: never mutates the source catalogue or draw pool.
"""
from __future__ import annotations

import json
import re
import sys
import io
import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont
import pycountry

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "fifa17"
TEMPLATE_DIR = ROOT / "visual-assets" / "fifa17-card-templates"
OUT = ROOT / "artifacts" / "fifa17-card-previews"
IDENTITY_DIR = ROOT / "artifacts" / "fifa17-identity-assets"
POOL = DATA / "fifa17-75plus-draw-pool-candidate.json"
CAMPAIGN_MAP = DATA / "fifa17-75plus-campaign-template-map.json"
W, H = 600, 840
THUMB_W, THUMB_H = 200, 280
LABEL_H, COLS, GAP = 42, 4, 18

FONT_REGULAR = (
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    "/usr/share/fonts/truetype/liberation2/LiberationSans-Regular.ttf",
)
FONT_BOLD = (
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/liberation2/LiberationSans-Bold.ttf",
)
FONT_CONDENSED = (
    "/usr/share/fonts/truetype/dejavu/DejaVuSansCondensed-Bold.ttf",
    *FONT_BOLD,
)


def load_font(size: int, candidates=FONT_REGULAR):
    path = next((p for p in candidates if Path(p).exists()), None)
    return ImageFont.truetype(path, size) if path else ImageFont.load_default()


def fit_font(draw, value: str, start: int, max_width: int, candidates=FONT_BOLD, minimum=13):
    path = next((p for p in candidates if Path(p).exists()), None)
    size = start
    while size >= minimum:
        f = ImageFont.truetype(path, size) if path else ImageFont.load_default()
        if draw.textbbox((0, 0), value, font=f, stroke_width=0)[2] <= max_width:
            return f
        size -= 1
    return load_font(minimum, candidates)


def safe_name(value: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")


def luminance(rgb):
    def channel(v):
        v = v / 255
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return 0.2126 * channel(rgb[0]) + 0.7152 * channel(rgb[1]) + 0.0722 * channel(rgb[2])


def centered(draw, xy, value, f, fill, stroke_fill=(5, 13, 25, 210), stroke_width=1):
    draw.text(xy, value, anchor="mm", font=f, fill=fill,
              stroke_width=stroke_width, stroke_fill=stroke_fill)


def nation_alpha2(nation: str) -> str:
    aliases = {
        "Bosnia Herzegovina": "BA", "Bosnia and Herzegovina": "BA",
        "Cape Verde": "CV", "Cape Verde Islands": "CV", "China PR": "CN",
        "Chinese Taipei": "TW", "Congo": "CG", "Congo DR": "CD",
        "Curacao": "CW", "Curaçao": "CW", "Czech Republic": "CZ",
        "DR Congo": "CD", "England": "GB-ENG", "Ivory Coast": "CI",
        "Côte d'Ivoire": "CI", "Korea DPR": "KP", "Korea Republic": "KR",
        "Kosovo": "XK", "New Caledonia": "NC", "North Macedonia": "MK", "Northern Ireland": "GB-NIR",
        "Holland": "NL", "Palestine": "PS", "Republic of Ireland": "IE",
        "Russia": "RU", "Scotland": "GB-SCT", "São Tomé & Príncipe": "ST",
        "Taiwan": "TW", "Turkey": "TR", "United States": "US", "Wales": "GB-WLS",
    }
    if nation in aliases:
        return aliases[nation].lower()
    try:
        return pycountry.countries.lookup(nation).alpha_2.lower()
    except LookupError as exc:
        raise RuntimeError(f"No flag-country mapping for FIFA 17 nation: {nation}") from exc


def fetch_icon(urls, label: str) -> Image.Image:
    if isinstance(urls, str):
        urls = [urls]
    errors = []
    for url in urls:
        request = urllib.request.Request(url, headers={
            "User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120 Safari/537.36",
            "Referer": "https://sofifa.com/",
            "Origin": "https://sofifa.com",
        })
        try:
            with urllib.request.urlopen(request, timeout=12) as response:
                payload = response.read()
            image = Image.open(io.BytesIO(payload)).convert("RGBA")
            if image.width < 2 or image.height < 2:
                raise ValueError("image is empty")
            return image
        except Exception as exc:
            errors.append(f"{url}: {exc}")
    raise RuntimeError(f"Could not load authentic {label} asset. Tried: " + " | ".join(errors))


def draw_contained_icon(draw, image: Image.Image, bounds):
    """Fit an identity image and choose a backing that preserves logo contrast."""
    x1, y1, x2, y2 = bounds
    max_w, max_h = x2 - x1, y2 - y1
    icon = image.copy()
    icon.thumbnail((max_w, max_h), Image.Resampling.LANCZOS)
    visible = [pixel for pixel in icon.getdata() if pixel[3] > 40]
    brightness = [0.2126 * r + 0.7152 * g + 0.0722 * b for r, g, b, a in visible]
    mean_brightness = sum(brightness) / max(1, len(brightness))
    dark_share = sum(value < 88 for value in brightness) / max(1, len(brightness))
    dark_logo = mean_brightness < 118 or dark_share > 0.58
    x = x1 + (max_w - icon.width) // 2
    y = y1 + (max_h - icon.height) // 2
    if dark_logo:
        # Dark crests such as Juventus need a white field.
        backing, edge = (255, 255, 255, 255), (225, 225, 225, 255)
    else:
        backing, edge = (247, 248, 250, 245), (255, 255, 255, 230)
    draw.rounded_rectangle((x - 3, y - 3, x + icon.width + 3, y + icon.height + 3),
                           radius=4, fill=backing, outline=edge, width=1)
    return icon, (x, y)


def load_identity_asset(kind: str, key: str) -> Image.Image:
    path = IDENTITY_DIR / kind / f"{key}.png"
    if not path.is_file():
        raise RuntimeError(f"Missing verified {kind} identity asset: {path}")
    with Image.open(path) as source:
        return source.convert("RGBA")


def main() -> int:
    pool = json.loads(POOL.read_text(encoding="utf-8"))
    mapping = json.loads(CAMPAIGN_MAP.read_text(encoding="utf-8"))
    campaign_to_template = {m["campaign"]: m["templateKey"] for m in mapping["campaignMappings"]}

    # One representative exact item version per campaign; QA only.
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

        # Quiet neutral silhouette, deliberately subordinate to text hierarchy.
        silhouette = (235, 240, 248, 165)
        outline = (255, 255, 255, 125)
        draw.ellipse((257, 190, 343, 276), fill=silhouette, outline=outline, width=2)
        # One continuous rounded torso avoids the two dark triangular gaps
        # that appeared below the earlier rounded bust + rectangular extension.
        draw.rounded_rectangle((224, 270, 376, 480), radius=48,
                               fill=silhouette, outline=outline, width=2)

        # OVR/position are a compact, consistently aligned left rail.
        rail_rgb = card.convert("RGB").getpixel((105, 150))
        rail_dark = luminance(rail_rgb) < 0.42
        primary = (255, 252, 241, 255) if rail_dark else (18, 29, 46, 255)
        outline_color = (5, 12, 25, 230) if rail_dark else (255, 250, 232, 230)
        ovr_font = load_font(64, FONT_BOLD)
        pos_font = load_font(23, FONT_BOLD)
        centered(draw, (112, 137), str(item["overall"]), ovr_font, primary, outline_color, 2)
        centered(draw, (112, 194), item["position"].upper(), pos_font, primary, outline_color, 1)

        # Nameplate: choose ink from the actual campaign plate, then use a
        # restrained shadow/outline so the name remains readable over texture.
        plate_rgb = card.convert("RGB").getpixel((300, 548))
        plate_dark = luminance(plate_rgb) < 0.43
        name_fill = (255, 253, 244, 255) if plate_dark else (18, 27, 43, 255)
        name_edge = (5, 12, 24, 235) if plate_dark else (255, 249, 226, 235)
        name = item["playerName"].strip().upper()
        name_font = fit_font(draw, name, 29, 430, FONT_CONDENSED, 15)
        # A subtle translucent underlay gives every campaign plate a stable
        # reading surface without hiding the template's own frame.
        draw.rounded_rectangle((91, 526, 509, 570), radius=8,
                               fill=(4, 13, 28, 42) if plate_dark else (255, 250, 232, 42))
        centered(draw, (300, 548), name, name_font, name_fill, name_edge, 2)

        # Statistics sit on a dedicated dark, quiet panel. Each stat has a
        # bold value and smaller label; the previous inline "PAC 92" treatment
        # is replaced by a clear, aligned two-column grid.
        panel = (76, 590, 524, 758)
        draw.rounded_rectangle(panel, radius=13, fill=(5, 16, 31, 174),
                               outline=(255, 245, 218, 125), width=2)
        draw.line((300, 606, 300, 742), fill=(255, 245, 218, 80), width=1)
        # No horizontal rule: keep all three stat rows unobstructed.

        stats = item.get("goalkeeperStats") or item.get("faceStats") or {}
        order = ["DIV", "HAN", "KIC", "REF", "SPD", "POS"] if item.get("goalkeeperStats") else ["PAC", "SHO", "PAS", "DRI", "DEF", "PHY"]
        label_font = load_font(15, FONT_BOLD)
        value_font = load_font(24, FONT_BOLD)
        for index, stat in enumerate(order):
            col = index // 3
            row = index % 3
            left = 103 if col == 0 else 322
            y = 623 + row * 44
            value = stats.get(stat, "—")
            draw.text((left, y), stat, font=label_font, fill=(214, 225, 239, 255))
            draw.text((left + 66, y - 6), str(value), font=value_font,
                      fill=(255, 250, 232, 255), stroke_width=1, stroke_fill=(0, 0, 0, 160))

        # FIFA 17 identity rail: national flag below position, club crest below flag.
        flag_code = nation_alpha2(item["nation"])
        flag = load_identity_asset("flags", flag_code)
        flag_icon, flag_xy = draw_contained_icon(draw, flag, (86, 216, 138, 250))
        card.alpha_composite(flag_icon, flag_xy)
        # Every player record receives its FIFA 17 team crest, including Legends.
        crest = load_identity_asset("clubs", str(item["sourceClubId"]))
        crest_icon, crest_xy = draw_contained_icon(draw, crest, (88, 256, 136, 304))
        card.alpha_composite(crest_icon, crest_xy)

        filename = f"sample-{key}-{safe_name(item['playerName'])}.png"
        out_path = OUT / filename
        card.convert("RGB").save(out_path, optimize=True)
        thumb = card.convert("RGB").resize((THUMB_W, THUMB_H), Image.Resampling.LANCZOS)
        rendered.append((campaign, key, thumb))

    rows = (len(rendered) + COLS - 1) // COLS
    sheet = Image.new("RGB", (GAP + COLS * (THUMB_W + GAP), GAP + rows * (THUMB_H + LABEL_H + GAP)), "#20242c")
    draw = ImageDraw.Draw(sheet)
    label_font = load_font(10)
    key_font = load_font(9)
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
    print("Typography/identity QA: adaptive contrast, readable stat grid, enlarged flags and verified crests with automatic white backing for dark logos.")
    print("Samples use a generic silhouette, not player portraits. They are visual QA fixtures, not game assets.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
"""Acquire verified FIFA 17 identity artwork for every club and nationality in the full playable pool.

Club sources: JoseArroyave/football-logos SVG collection, explicit historical aliases,
verified fallbacks, and the SoFIFA FIFA 17 team-image CDN. Flags: FlagCDN / Flagpedia.
"""
from __future__ import annotations
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path
from io import BytesIO
from PIL import Image, ImageDraw, ImageFont
import cairosvg

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "data/fifa17/fifa17-identity-artwork-manifest.json"
SOURCE_LOGOS = Path("/tmp/football-logos/logos")
CLUB_DIR = ROOT / "visual-assets/fifa17-identity/clubs"
NATION_DIR = ROOT / "visual-assets/fifa17-identity/nations"
ICON_DIR = ROOT / "visual-assets/fifa17-identity/icons"
REPORT = ROOT / "artifacts/fifa17-identity-acquisition-report.json"

SPECIAL_CODES = {
    "Holland": "nl", "Korea Republic": "kr", "Czech Republic": "cz",
    "United States": "us", "Congo DR": "cd", "Iran": "ir", "Turkey": "tr",
    "Cape Verde Islands": "cv", "Curaçao": "cw", "New Caledonia": "nc",
    "Republic of Ireland": "ie", "England": "gb-eng", "Scotland": "gb-sct",
    "Wales": "gb-wls", "Northern Ireland": "gb-nir", "Ivory Coast": "ci",
    "Côte d'Ivoire": "ci", "Russia": "ru", "Syria": "sy", "Moldova": "md",
    "Georgia": "ge", "Macedonia": "mk", "FYR Macedonia": "mk",
    "Bosnia and Herzegovina": "ba", "China PR": "cn", "Chinese Taipei": "tw",
    "Korea DPR": "kp", "Kosovo": "xk", "Palestine": "ps", "Congo": "cg",
    "St. Kitts and Nevis": "kn", "St Kitts and Nevis": "kn",
    "St. Lucia": "lc", "St Lucia": "lc",
    "St. Vincent and the Grenadines": "vc", "St Vincent and the Grenadines": "vc",
}

# Explicit historical-name mapping, keyed by FIFA 17 club ID.
ALIASES = {
    "18":"logos/england/Tottenham.svg", "219":"logos/france/Marseille.svg",
    "234":"logos/portugal/Benfica.svg", "450":"logos/spain/Celta.svg",
    "100769":"logos/russia/Zenit.svg", "100767":"logos/russia/Spartak_Moscow.svg",
    "481":"logos/spain/Sevilla.svg", "31":"logos/germany/Cologne.svg",
    "23":"logos/germany/Borussia_Mönchengladbach.svg",
    "229":"logos/belgium/RSC_Anderlecht.svg", "247":"logos/netherlands/PSV_Eindhoven.svg",
    "101085":"logos/argentina/Racing_Club.svg", "72":"logos/france/Nice.svg",
    "59":"logos/france/Bordeaux.svg", "10029":"logos/germany/Hoffenheim.svg",
    "112828":"logos/usa/New_York_City_Football_Club.svg",
    "101059":"logos/ukraine/Shakhtar.svg", "110822":"logos/russia/Ufa.svg",
    "111575":"logos/japan/Urawa_Reds.svg", "900":"logos/switzerland/Young_Boys.svg",
    "702":"logos/sweden/Norrköping.svg", "110231":"logos/russia/Rostov.svg",
    "315":"logos/russia/CSKA_Moscow.svg", "467":"logos/spain/Eibar.svg",
    "1881":"logos/mexico/UNAM_Pumas.svg", "113142":"logos/turkey/Alanyaspor.svg",
    "1028":"logos/mexico/Club_Atlético_Morelia.svg",
    "111678":"logos/mexico/Club_Tijuana.svg", "819":"logos/denmark/F.C._Copenhagen.svg",
    "393":"logos/greece/PAOK.svg", "1879":"logos/mexico/Club_America.svg",
    "101014":"logos/turkey/Başakşehir.svg", "1906":"logos/netherlands/AZ_Alkmaar.svg",
    "1853":"logos/spain/Levante.svg", "19":"logos/england/West_Ham.svg",
    "1808":"logos/england/Brighton.svg", "110569":"logos/france/Dijon_FCO.svg",
    "479":"logos/spain/Osasuna.svg", "65":"logos/france/Lille.svg",
    "175":"logos/germany/Wolfsburg.svg", "100888":"logos/spain/Leganés.svg",
    "896":"logos/switzerland/Basel.svg", "74":"logos/france/Rennes.svg",
    "1530":"logos/france/Angers.svg", "110150":"logos/mexico/Queretaro_FC.svg",
    "112885":"logos/usa/Atlanta_United.svg", "452":"logos/spain/Espanyol.svg",
    "573":"logos/spain/Málaga.svg", "169":"logos/germany/Mainz_05.svg",
    "101101":"logos/colombia/Atlético_Junior.svg", "110832":"logos/spain/Granada.svg",
    "1477":"logos/south-korea/Jeonbuk.svg", "191":"logos/austria/Salzburg.svg",
    "242":"logos/spain/Deportivo_La_Coruña.svg",
    "210":"logos/france/Stade_Malherbe_Caen.svg", "62":"logos/france/EA_Guingamp.svg",
    "280":"logos/greece/Olympiacos.svg", "271":"logos/denmark/AGF.svg",
    "449":"logos/spain/Real_Betis.svg", "710":"logos/sweden/Djurgården.svg",
    "113173":"logos/sweden/Östersund.svg", "459":"logos/spain/Sporting_Gijón.svg",
    "322":"logos/switzerland/Grasshoppers.svg", "71":"logos/france/Nantes.svg",
    "111239":"logos/germany/Ingolstadt.svg", "110781":"logos/mexico/Club_Leon.svg",
    "217":"logos/france/Lorient_FC.svg", "897":"logos/switzerland/Luzern.svg",
    "1439":"logos/sweden/Kalmar.svg", "101024":"logos/turkey/Gaziantep.svg",
    "64":"logos/france/RC_Lens.svg", "110770":"logos/switzerland/Sion.svg",
    "110827":"logos/spain/Oviedo.svg", "111264":"logos/russia/Ural.svg",
    "111657":"logos/italy/Frosinone_Calcio.svg", "101033":"logos/turkey/Konyaspor.svg",
    "1861":"logos/spain/Almería.svg", "1860":"logos/spain/Getafe.svg",
    "101088":"logos/argentina/Vélez_Sarsfield.svg",
    "112398":"logos/italy/FC_Pro_Vercelli_1892.svg", "57":"logos/france/Auxerre.svg",
    "820":"logos/denmark/AaB.svg", "111395":"logos/australia/Brisbane_Roar_FC.svg",
    "453":"logos/spain/Mallorca.svg", "29":"logos/germany/FC_Kaiserslautern.svg",
    "100831":"logos/spain/Alcorcón.svg", "110145":"logos/mexico/CD_Veracruz.svg",
    "696":"logos/usa/Sporting_Kansas_City.svg",
    "665":"logos/portugal/Vitória_de_Setúbal.svg", "111715":"logos/argentina/Tigre.svg",
    "110062":"logos/spain/Girona.svg", "111399":"logos/australia/Perth_Glory_FC.svg",
    "112224":"logos/australia/Melbourne_City_FC.svg", "113160":"logos/japan/Sagan_Tosu.svg",
    "101146":"logos/japan/Vissel_Kobe.svg", "110930":"logos/south-africa/Orlando_Pirates.svg",
    "110929":"logos/south-africa/Kaizer_Chiefs.svg",
    "112122":"logos/turkey/Kardemir_Karabükspor.svg",
    "898":"logos/switzerland/St._Gallen.svg",
    "1891":"logos/portugal/Nacional_da_Madeira.svg",
    "1862":"logos/switzerland/Lausanne-Sport.svg",
    "1878":"logos/mexico/Cruz_Azul.svg",
    "111140":"logos/usa/Portland_Timbers.svg",
    "25":"logos/germany/Freiburg.svg",
    "32":"logos/germany/Bayer_Leverkusen.svg",
    "34":"logos/germany/Schalke_04.svg",
    "38":"logos/germany/Werder_Bremen.svg",
    "70":"logos/france/Montpellier.svg",
    "73":"logos/france/Paris_Saint-Germain_(PSG).svg",
    "86":"logos/scotland/Rangers.svg",
    "95":"logos/england/Leicester.svg",
    "192":"logos/italy/AC_ChievoVerona.svg",
    "240":"logos/spain/Atletico_Madrid.svg",
    "241":"logos/spain/Barcelona.svg",
    "298":"logos/norway/Rosenborg.svg",
    "448":"logos/spain/Athletic_Club_Bilbao.svg",
    "461":"logos/spain/Valencia.svg",
    "472":"logos/spain/Las_Palmas.svg",
    "483":"logos/spain/Villarreal.svg",
    "673":"logos/belgium/KRC_Genk.svg",
    "674":"logos/belgium/KAA_Gent.svg",
    "687":"logos/usa/Columbus_Crew.svg",
    "693":"logos/usa/Chicago_Fire_FC.svg",
    "1809":"logos/france/Toulouse.svg",
    "1876":"logos/argentina/River_Plate.svg",
    "1880":"logos/mexico/CD_Guadalajara.svg",
    "1884":"logos/greece/Panathinaikos.svg",
    "1887":"logos/portugal/Vitória_de_Guimarães.svg",
    "1889":"logos/portugal/Os_Belenenses.svg",
    "1896":"logos/portugal/SC_Braga.svg",
    "100409":"logos/germany/Augsburg.svg",
    "100765":"logos/russia/Lokomotiv_Moscow.svg",
    "101112":"logos/usa/Vancouver_Whitecaps_FC.svg",
    "110975":"logos/chile/Universidad_Católica.svg",
    "111139":"logos/usa/CF_Montréal.svg",
    "111144":"logos/usa/Seattle_Sounders_FC.svg",
    "111397":"logos/australia/Melbourne_Victory_FC.svg",
    "112218":"logos/russia/Krasnodar.svg",
    "112261":"logos/russia/Orenburg.svg",
    "112387":"logos/saudi-arabia/Al_Ahli.svg",
    "112606":"logos/usa/Orlando_City.svg",
}

EXTRA_ALIASES = {
    "76": "logos/france/RC_Strasbourg_Alsace.svg",
    "94": "logos/england/Ipswich.svg",
    "171": "logos/germany/FC_Nürnberg.svg",
    "180": "logos/scotland/Dundee.svg",
    "254": "logos/austria/Rapid_Vienna.svg",
    "260": "logos/spain/Tenerife.svg",
    "294": "logos/france/Troyes.svg",
    "299": "logos/norway/Lillestrøm.svg",
    "305": "logos/republic-of-ireland/Bohemian.svg",
    "320": "logos/sweden/Malmö.svg",
    "378": "logos/france/Brest.svg",
    "417": "logos/norway/Molde.svg",
    "418": "logos/norway/Tromsø.svg",
    "432": "logos/sweden/Helsingborg.svg",
    "468": "logos/spain/Elche.svg",
    "477": "logos/spain/Numancia.svg",
    "506": "logos/germany/Erzgebirge.svg",
    "670": "logos/belgium/Royal_Charleroi_S.C..svg",
    "680": "logos/belgium/Sint-Truidense_VV.svg",
    "681": "logos/belgium/KVC_Westerlo.svg",
    "698": "logos/usa/Houston_Dynamo_FC.svg",
    "700": "logos/sweden/Elfsborg.svg",
    "705": "logos/sweden/Örebro.svg",
    "708": "logos/sweden/Hammarby.svg",
    "711": "logos/sweden/Häcken.svg",
    "780": "logos/austria/Ried.svg",
    "917": "logos/norway/Stabæk.svg",
    "918": "logos/norway/BodøGlimt.svg",
    "919": "logos/norway/Brann.svg",
    "922": "logos/norway/Strømsgodset.svg",
    "1445": "logos/denmark/Esbjerg.svg",
    "1446": "logos/denmark/Horsens.svg",
    "1447": "logos/denmark/Sonderjyske.svg",
    "1463": "logos/norway/Haugesund.svg",
    "1473": "logos/south-korea/Ulsan_HD_FC.svg",
    "1571": "logos/republic-of-ireland/Galway_United_FC.svg",
    "1715": "logos/switzerland/Thun.svg",
    "1755": "logos/norway/Aalesund.svg",
    "1813": "logos/france/Chamois_Niortais.svg",
    "1814": "logos/france/Stade_Lavallois.svg",
    "1831": "logos/germany/Union_Berlin.svg",
    "1867": "logos/spain/Córdoba.svg",
    "1892": "logos/portugal/Paços_Ferreira.svg",
    "1908": "logos/netherlands/Twente.svg",
    "1928": "logos/england/Port_Vale_FC.svg",
    "2013": "logos/belgium/KAS_Eupen.svg",
    "2038": "logos/italy/US_Avellino_1912.svg",
    "10032": "logos/switzerland/Lugano.svg",
    "15001": "logos/denmark/Lyngby.svg",
    "15005": "logos/belgium/Zulte_Waregem.svg",
    "15009": "logos/austria/Altach.svg",
    "15019": "logos/spain/Gimnàstic_de_Tarragona.svg",
    "100764": "logos/russia/Krylya_Sovetov.svg",
    "101084": "logos/argentina/Gimnasia_y_Esgrima.svg",
    "101114": "logos/mexico/Atlas.svg",
    "110069": "logos/spain/Mirandés.svg",
    "110234": "logos/russia/Amkar.svg",
    "110329": "logos/germany/St_Pauli.svg",
    "110576": "logos/france/Bourg-en-Bresse_Péronnas_01.svg",
    "110747": "logos/poland/Cracovia.svg",
    "110831": "logos/spain/Lugo.svg",
    "110839": "logos/spain/Huesca.svg",
    "110915": "logos/italy/Cesena_FC.svg",
    "111138": "logos/usa/Orlando_City.svg",
    "111235": "logos/germany/FC_Heidenheim.svg",
    "111277": "logos/sweden/Gefle.svg",
    "111393": "logos/australia/Adelaide_United_FC.svg",
    "111396": "logos/australia/Central_Coast_Mariners_FC.svg",
    "111398": "logos/australia/Newcastle_Jets_FC.svg",
    "111711": "logos/argentina/CA_Huracán.svg",
    "111713": "logos/argentina/San_Martín_San_Juan.svg",
    "111766": "logos/new-zealand/Wellington_Phoenix_FC.svg",
    "111822": "logos/austria/Wolfsberg.svg",
    "111968": "logos/republic-of-ireland/Wexford.svg",
    "112075": "logos/austria/St_Pölten.svg",
    "112169": "logos/sweden/Falkenberg.svg",
    "112199": "logos/norway/Sarpsborg_08.svg",
    "112345": "logos/japan/RB_Omiya_Ardija.svg",
    "112391": "logos/saudi-arabia/Al_Qadsiah.svg",
    "112409": "logos/italy/AC_Carpi.svg",
    "112427": "logos/australia/Western_Sydney_Wanderers_FC.svg",
}

# These clubs have no suitable file in the primary collection. Use a documented
# historical or page-image fallback rather than substituting another club.
FALLBACKS = {
    "100766": "https://www.sportslogos.net/logos/list_by_team/4313/Anzhi-Makhachkala-Logos/",
    "110109": "https://www.sportslogos.net/logos/list_by_team/4329/Terek-Grozny-Logos/",
    "111139": "https://commons.wikimedia.org/wiki/Special:Redirect/file/MLS_crest_logo_RGB_-_Montreal_Impact_2015.svg",
}

def slug(value: str) -> str:
    import unicodedata
    value = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", value.lower()).strip("-")

def norm(value: str) -> str:
    import unicodedata
    value = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "", value.lower())

def fetch(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": "PackGame-FIFA17-IdentityAssets/1.0 (non-commercial game project; contact: pack-game)"})
    with urllib.request.urlopen(req, timeout=20) as response:
        return response.read()

def save_raster(data: bytes, target: Path) -> None:
    target.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(BytesIO(data)) as im:
        im.convert("RGBA").save(target, format="PNG", optimize=True)

def source_index():
    entries = []
    for path in SOURCE_LOGOS.rglob("*.svg"):
        entries.append((path, norm(path.stem)))
    return entries

def pick_source(club, entries):
    cid = str(club["id"])
    alias = ALIASES.get(cid) or EXTRA_ALIASES.get(cid)
    if alias:
        candidate = SOURCE_LOGOS.parent / alias
        if candidate.is_file():
            return candidate
    name = club.get("name") or ""
    target = norm(name)
    exact = [path for path, key in entries if target and key == target]
    if len(exact) == 1:
        return exact[0]
    if exact:
        league = club.get("league") or ""
        country = league.split(" ")[0].lower()
        preferred = [p for p in exact if country and country in p.parts]
        if len(preferred) == 1:
            return preferred[0]
    return None

def sportslogos_image(url: str, target: Path, keyword: str) -> None:
    html = fetch(url).decode("utf-8", errors="ignore")
    candidates = re.findall(r"""<(?:img|source)[^>]+(?:src|data-src)=["']([^"']+)["']""", html, flags=re.I)
    candidates += re.findall(r"""<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']""", html, flags=re.I)
    candidates = [urllib.parse.urljoin(url, item.replace("&amp;", "&")) for item in candidates]
    preferred = [item for item in candidates if keyword.lower() in item.lower()]
    if not preferred:
        preferred = [item for item in candidates if "logo" in item.lower()]
    for image_url in preferred + candidates:
        try:
            data = fetch(image_url)
            if data.startswith(b"<svg") or b"<svg" in data[:1000]:
                cairosvg.svg2png(bytestring=data, write_to=str(target), output_width=160)
            else:
                save_raster(data, target)
            return
        except Exception:
            continue
    raise ValueError("No usable club-logo image found on SportsLogos page")

def convert_svg(source: Path, target: Path) -> None:
    target.parent.mkdir(parents=True, exist_ok=True)
    cairosvg.svg2png(url=str(source), write_to=str(target), output_width=160)

def sofifa_team_image(club_id: str, target: Path) -> str:
    """Fetch a FIFA 17 team crest from SoFIFA when the SVG collection has no match."""
    urls = [
        f"https://cdn.sofifa.com/teams/{club_id}/light_30.png",
        f"https://cdn.sofifa.com/teams/{club_id}/60.png",
        f"https://cdn.sofifa.com/teams/{club_id}/light_60.png",
    ]
    errors = []
    for url in urls:
        try:
            data = fetch(url)
            save_raster(data, target)
            return url
        except Exception as exc:
            errors.append(f"{url}: {exc}")
    raise RuntimeError("SoFIFA team-image fallback failed: " + " | ".join(errors))

SPORTSDB_NAMES = {
    "80": "Heart of Midlothian",
    "226": "Sochaux",
    "272": "Odense BK",
    "286": "FC Vaduz",
    "518": "GD Chaves",
    "1456": "Odds BK",
    "1823": "AS Nancy Lorraine",
    "1910": "NEC Nijmegen",
    "1971": "Excelsior Rotterdam",
    "2007": "KSC Lokeren",
    "2055": "Sangju Sangmu",
    "110233": "Tom Tomsk",
    "110316": "Gazélec Ajaccio",
    "110326": "Tours FC",
    "110398": "Olimpo",
    "110406": "Colon de Santa Fe",
    "110554": "Quilmes",
    "110913": "Waasland-Beveren",
    "111022": "Belgrano de Cordoba",
    "111560": "Royal Excel Mouscron",
    "111716": "Union Santa Fe",
    "111821": "Admira Wacker",
    "112487": "Latina Calcio",
    "112527": "Patriotas Boyaca",
    "112578": "Aguilas Doradas",
    "112579": "Alianza Petrolera",
    "112670": "Talleres de Cordoba",
    "112679": "Jaguares de Chiapas",
    "112904": "Temperley",
    "112934": "Cortulua",
    "112992": "Atletico Bucaramanga",
    "1478": "Jeju United",
}

def thesportsdb_badge(club: dict, target: Path) -> str:
    """Use the public TheSportsDB v1 team search as a last-resort real club-badge source."""
    cid = str(club["id"])
    queries = [SPORTSDB_NAMES.get(cid), club.get("name")]
    errors = []
    for query in dict.fromkeys(q for q in queries if q):
        time.sleep(6.5)  # Conservative pacing for the shared public test key.
        endpoint = "https://www.thesportsdb.com/api/v1/json/123/searchteams.php?" + urllib.parse.urlencode({"t": query})
        try:
            payload = None
            for attempt in range(2):
                try:
                    payload = json.loads(fetch(endpoint).decode("utf-8"))
                    break
                except Exception as exc:
                    if getattr(exc, "code", None) == 429 and attempt == 0:
                        time.sleep(65)
                        continue
                    raise
            teams = (payload or {}).get("teams") or []
            if not teams:
                errors.append(f"{query}: no team result")
                continue
            wanted = norm(query)
            teams.sort(key=lambda team: (
                0 if norm(team.get("strTeam") or "") == wanted else
                1 if wanted in norm(team.get("strTeam") or "") or norm(team.get("strTeamAlternate") or "") == wanted else 2
            ))
            team = teams[0]
            badge_url = team.get("strBadge") or team.get("strLogo")
            if not badge_url:
                errors.append(f"{query}: no badge URL for {team.get('strTeam')}")
                continue
            data = fetch(badge_url)
            if b"<svg" in data[:1200]:
                cairosvg.svg2png(bytestring=data, write_to=str(target), output_width=160)
            else:
                save_raster(data, target)
            return badge_url
        except Exception as exc:
            errors.append(f"{query}: {exc}")
            if getattr(exc, "code", None) == 429:
                break
    raise RuntimeError("TheSportsDB badge fallback failed: " + " | ".join(errors))

def create_icon_mark(path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    im = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.polygon([(64,5),(116,22),(108,82),(64,122),(20,82),(12,22)],
              fill=(18,24,38,255), outline=(218,177,91,255), width=5)
    import math
    star=[]
    for i in range(10):
        r=27 if i%2==0 else 12
        a=-math.pi/2+i*math.pi/5
        star.append((64+r*math.cos(a),47+r*math.sin(a)))
    d.polygon(star, fill=(238,205,126,255))
    d.rounded_rectangle((31,78,97,101), radius=5, fill=(238,205,126,255))
    try:
        f=ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",15)
    except OSError:
        f=ImageFont.load_default()
    d.text((64,89),"ICON",anchor="mm",font=f,fill=(18,24,38,255))
    im.save(path,optimize=True)

def main() -> int:
    manifest=json.loads(MANIFEST.read_text(encoding="utf-8"))
    results={"clubDownloaded":[],"clubFailed":[],"flagDownloaded":[],"flagFailed":[]}
    entries=source_index()
    for club in manifest["clubs"]:
        cid=str(club["id"])
        target=CLUB_DIR/(cid+".png")
        if target.exists() and target.stat().st_size>100:
            results["clubDownloaded"].append({"id":cid,"name":club["name"],"cached":True})
            continue
        source=pick_source(club,entries)
        try:
            if source:
                convert_svg(source,target)
                results["clubDownloaded"].append({"id":cid,"name":club["name"],"source":str(source.relative_to(SOURCE_LOGOS.parent))})
            elif cid in FALLBACKS:
                url=FALLBACKS[cid]
                if "commons.wikimedia.org/wiki/Special:Redirect/file/" in url:
                    data=fetch(url)
                    # SVG response: render through CairoSVG; PNG/JPEG response uses Pillow.
                    if b"<svg" in data[:2000]:
                        target.parent.mkdir(parents=True,exist_ok=True)
                        cairosvg.svg2png(bytestring=data,write_to=str(target),output_width=160)
                    else:
                        save_raster(data,target)
                else:
                    sportslogos_image(url,target,"anzhi" if cid == "100766" else "terek")
                results["clubDownloaded"].append({"id":cid,"name":club["name"],"source":url})
            else:
                try:
                    url=sofifa_team_image(cid,target)
                    source_name="SoFIFA"
                except Exception as sofifa_error:
                    try:
                        url=thesportsdb_badge(club,target)
                        source_name="TheSportsDB"
                    except Exception as sportsdb_error:
                        raise RuntimeError(f"SoFIFA failed ({sofifa_error}); TheSportsDB failed ({sportsdb_error})")
                results["clubDownloaded"].append({"id":cid,"name":club["name"],"source":url,"sourceName":source_name})
        except Exception as exc:
            results["clubFailed"].append({"id":cid,"name":club["name"],"error":str(exc)})
    for nation in manifest["nationalities"]:
        name=nation["name"]
        code=SPECIAL_CODES.get(name)
        if not code:
            try:
                import pycountry
                code=pycountry.countries.lookup(name).alpha_2.lower()
            except Exception:
                code=None
        if not code:
            results["flagFailed"].append({"name":name,"error":"No verified ISO code"})
            continue
        target=NATION_DIR/(slug(name)+".png")
        try:
            if target.exists() and target.stat().st_size>100:
                results["flagDownloaded"].append({"name":name,"code":code,"cached":True})
            else:
                data=fetch("https://flagcdn.com/w160/"+code+".png")
                save_raster(data,target)
                results["flagDownloaded"].append({"name":name,"code":code,"source":"FlagCDN/Flagpedia"})
        except Exception as exc:
            results["flagFailed"].append({"name":name,"code":code,"error":str(exc)})
    create_icon_mark(ICON_DIR/"icon-legend.png")
    results["iconMark"]="visual-assets/fifa17-identity/icons/icon-legend.png"
    results["expectedClubCount"]=len(manifest["clubs"])
    results["expectedFlagCount"]=len(manifest["nationalities"])
    results["complete"]=not results["clubFailed"] and not results["flagFailed"] and len(results["clubDownloaded"])==len(manifest["clubs"]) and len(results["flagDownloaded"])==len(manifest["nationalities"])
    REPORT.parent.mkdir(parents=True,exist_ok=True)
    REPORT.write_text(json.dumps(results,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("Club crests: "+str(len(results["clubDownloaded"]))+"/"+str(len(manifest["clubs"]))+"; flags: "+str(len(results["flagDownloaded"]))+"/"+str(len(manifest["nationalities"]))+"; complete="+str(results["complete"]))
    if not results["complete"]:
        print(REPORT.read_text(encoding="utf-8"))
        return 1
    return 0

if __name__=="__main__":
    raise SystemExit(main())

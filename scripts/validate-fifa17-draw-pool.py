#!/usr/bin/env python3
"""Validate the provisional FIFA 17 75+ FUT item pool without collapsing versions."""
import json
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data" / "fifa17"
POOL_FILE = DATA / "fifa17-75plus-draw-pool-candidate.json"
AUDIT_FILE = DATA / "fifa17-75plus-draw-pool-candidate-audit.json"
SOURCE_FILE = DATA / "fifa17-fut-items-reconciled.json"
CAMPAIGN_MAP_FILE = DATA / "fifa17-75plus-campaign-template-map.json"
TEMPLATE_MANIFEST_FILE = ROOT / "visual-assets" / "fifa17-card-templates" / "manifest.json"

def fail(message):
    print(f"ERROR: {message}")
    sys.exit(1)

pool = json.loads(POOL_FILE.read_text(encoding="utf-8"))
audit = json.loads(AUDIT_FILE.read_text(encoding="utf-8"))
source = json.loads(SOURCE_FILE.read_text(encoding="utf-8"))
campaign_map_doc = json.loads(CAMPAIGN_MAP_FILE.read_text(encoding="utf-8"))
campaign_map = {x["campaign"]: x["templateKey"] for x in campaign_map_doc["campaignMappings"]}
template_manifest = json.loads(TEMPLATE_MANIFEST_FILE.read_text(encoding="utf-8"))
template_keys = {asset["key"] for asset in template_manifest["assets"]}
if set(campaign_map.values()) - template_keys:
    fail("campaign map references template keys missing from the SVG manifest: %s" % sorted(set(campaign_map.values()) - template_keys))
if not isinstance(source, list) or len(source) != 18780:
    fail("complete source detail archive must contain exactly 18,780 item versions")
source_by_id = {str(x.get("sourceItemId")): x for x in source}
if len(source_by_id) != len(source):
    fail("source detail archive contains duplicate FUT item IDs")
expected_source_ids = {str(x["sourceItemId"]) for x in source if isinstance(x.get("overall"), (int, float)) and x["overall"] >= 75}
if not isinstance(pool, list) or not pool:
    fail("candidate pool must be a non-empty array")

ids = [str(x.get("sourceItemId", "")) for x in pool]
if any(not x for x in ids):
    fail("one or more records have no sourceItemId")
if len(ids) != len(set(ids)):
    fail("duplicate sourceItemId values; distinct FUT versions must remain distinct records")

pool_id_set = set(ids)
if pool_id_set != expected_source_ids:
    missing = sorted(expected_source_ids - pool_id_set)
    extra = sorted(pool_id_set - expected_source_ids)
    fail("candidate pool is not the exact source-archive OVR>=75 set; missing=%s (%s total); extra=%s (%s total)" % (missing[:10], len(missing), extra[:10], len(extra)))

players = Counter(str(x.get("playerId", "")) for x in pool)
if "" in players:
    fail("one or more records have no playerId")

campaigns = Counter()
unknown_campaigns = set()
for index, item in enumerate(pool):
    prefix = f"item[{index}] ({item.get('sourceItemId')})"
    if item.get("fifaVersion") != 17:
        fail(f"{prefix}: fifaVersion is not 17")
    overall = item.get("overall")
    if not isinstance(overall, (int, float)) or overall < 75:
        fail(f"{prefix}: item OVR is below 75 or invalid")
    for field in ("playerId", "playerName", "sourceItemId", "position", "cardFamily", "detailUrl"):
        if not item.get(field):
            fail(f"{prefix}: missing required field {field}")
    if "fifarosters.com" not in item["detailUrl"].lower():
        fail(f"{prefix}: detailUrl is not a FifaRosters item detail URL")
    if item["position"] == "GK":
        stats = item.get("goalkeeperStats") or {}
        required = {"DIV", "HAN", "KIC", "REF", "SPD", "POS"}
    else:
        stats = item.get("faceStats") or {}
        required = {"PAC", "SHO", "PAS", "DRI", "DEF", "PHY"}
    missing = sorted(required - set(stats))
    if missing:
        fail(f"{prefix}: missing item stats {missing}")
    campaigns[item["cardFamily"]] += 1
    if item["cardFamily"] not in campaign_map:
        unknown_campaigns.add(item["cardFamily"])
    source_item = source_by_id[str(item["sourceItemId"])]
    comparisons = {
        "playerId": str(item["playerId"]) == str(source_item.get("playerId")),
        "overall": item["overall"] == source_item.get("overall"),
        "position": item["position"] == source_item.get("position"),
        "campaign": item["cardFamily"] == source_item.get("campaignLabel"),
        "detailUrl": item["detailUrl"] == source_item.get("detailUrl"),
        "faceStats": item.get("faceStats") == source_item.get("faceStats"),
        "goalkeeperStats": item.get("goalkeeperStats") == source_item.get("goalkeeperStats"),
    }
    mismatches = [field for field, matches in comparisons.items() if not matches]
    if mismatches:
        fail("%s: differs from exact source archive fields %s" % (prefix, mismatches))

if unknown_campaigns:
    fail("candidate contains unmapped campaign labels: %s" % sorted(unknown_campaigns))
source_campaigns = {str(x.get("cardFamily")) for x in pool}
if source_campaigns != set(campaign_map):
    fail("campaign map labels do not exactly match candidate source labels; missing=%s; extra=%s" % (sorted(source_campaigns - set(campaign_map)), sorted(set(campaign_map) - source_campaigns)))
expected = audit.get("drawPoolItems")
if expected != len(pool):
    fail(f"audit drawPoolItems={expected} but pool has {len(pool)}")
if audit.get("distinctPlayers") != len(players):
    fail("audit distinctPlayers does not match pool")
if audit.get("playersWithMultipleEligibleItems") != sum(1 for n in players.values() if n > 1):
    fail("audit multi-version player count does not match pool")
if audit.get("byCampaign") != dict(campaigns):
    fail("audit campaign counts do not match pool")
if audit.get("all75PlusIncluded") is not True or audit.get("below75Excluded") is not True:
    fail("audit does not assert complete >=75 inclusion and below-75 exclusion")
if audit.get("productionApproved") is not True:
    fail("candidate pool must have explicit owner approval before production use")
if audit.get("productionApprovalEvidence") != "docs/STAGE2_OWNER_ARTWORK_APPROVAL.md":
    fail("candidate pool owner approval evidence is missing")

print(f"PASS: {len(pool)} unique FIFA 17 FUT item versions, all rated 75+.")
print(f"PASS: candidate IDs exactly equal all {len(expected_source_ids)} source-archive item IDs with OVR >=75; no missing or extra versions.")
print("PASS: each candidate record matches the exact source archive player, OVR, position, campaign, URL and stats.")
print(f"PASS: {len(players)} players; {sum(1 for n in players.values() if n > 1)} retain multiple eligible versions.")
print(f"PASS: all item records have campaign, player, position, detail URL and six position-appropriate stats.")
print(f"PASS: all {len(campaign_map)} exact source campaign labels map to existing manifest templates.")
print(f"PASS: campaign totals match audit; pool remains provisional (not production-approved).")

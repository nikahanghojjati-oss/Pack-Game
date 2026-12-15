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

def fail(message):
    print(f"ERROR: {message}")
    sys.exit(1)

pool = json.loads(POOL_FILE.read_text(encoding="utf-8"))
audit = json.loads(AUDIT_FILE.read_text(encoding="utf-8"))
if not isinstance(pool, list) or not pool:
    fail("candidate pool must be a non-empty array")

ids = [str(x.get("sourceItemId", "")) for x in pool]
if any(not x for x in ids):
    fail("one or more records have no sourceItemId")
if len(ids) != len(set(ids)):
    fail("duplicate sourceItemId values; distinct FUT versions must remain distinct records")

players = Counter(str(x.get("playerId", "")) for x in pool)
if "" in players:
    fail("one or more records have no playerId")

campaigns = Counter()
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
if audit.get("productionApproved") is not False:
    fail("candidate pool must remain explicitly provisional until manual gates pass")

print(f"PASS: {len(pool)} unique FIFA 17 FUT item versions, all rated 75+.")
print(f"PASS: {len(players)} players; {sum(1 for n in players.values() if n > 1)} retain multiple eligible versions.")
print(f"PASS: all item records have campaign, player, position, detail URL and six position-appropriate stats.")
print(f"PASS: campaign totals match audit; pool remains provisional (not production-approved).")

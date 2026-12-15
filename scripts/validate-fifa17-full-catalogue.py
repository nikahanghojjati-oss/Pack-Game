#!/usr/bin/env python3
"""Validate the complete extracted FIFA 17 FUT item catalogue and Pack Game rating tiers."""
import json, sys
from collections import Counter
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
DATA=ROOT/"data/fifa17"
ITEMS=DATA/"fifa17-fut-items-reconciled.json"
AUDIT=DATA/"fifa17-fut-detail-audit.json"
LIST_AUDIT=DATA/"fifa17-fut-items-list-audit.json"
def fail(message):
 print("ERROR:",message);sys.exit(1)
items=json.loads(ITEMS.read_text(encoding="utf-8"))
audit=json.loads(AUDIT.read_text(encoding="utf-8"))
list_audit=json.loads(LIST_AUDIT.read_text(encoding="utf-8"))
if not isinstance(items,list) or len(items)!=18780:
 fail("complete FUT catalogue must contain exactly 18,780 item versions")
ids=[str(x.get("sourceItemId","")) for x in items]
if any(not x for x in ids) or len(ids)!=len(set(ids)):
 fail("source item IDs must be present and unique")
if list_audit.get("pagesSucceeded")!=753 or len(list_audit.get("pagesFailed",[]))!=0:
 fail("list extraction audit must confirm all 753 pages and zero failures")
if list_audit.get("rowsParsed")!=18805 or list_audit.get("uniqueSourceItemIds")!=18780:
 fail("list extraction row/unique item totals do not reconcile")
duplicates=list_audit.get("duplicateSourceItemIds",[])
if len(duplicates)!=25 or any(x.get("occurrences")!=2 for x in duplicates):
 fail("expected exactly 25 repeated list appearances, each occurring twice")
tiers=Counter()
campaigns=Counter()
for i,x in enumerate(items):
 prefix="item[%s] (%s)"%(i,x.get("sourceItemId"))
 if x.get("fifaVersion")!=17: fail(prefix+": not FIFA 17")
 if x.get("detailStatus")!="ok": fail(prefix+": detail extraction not successful")
 for field in ("playerId","playerName","overall","position","campaignLabel","detailTitle","detailUrl"):
  if x.get(field) in (None,""): fail(prefix+": missing "+field)
 if "FIFA 17" not in x["detailTitle"]: fail(prefix+": detail title does not identify FIFA 17")
 if "fifarosters.com" not in x["detailUrl"].lower(): fail(prefix+": invalid detail URL")
 rating=x["overall"]
 if not isinstance(rating,(int,float)) or not 45<=rating<=99: fail(prefix+": invalid OVR")
 # User-confirmed Pack Game tier bands: 64 is Bronze.
 if rating<=64: tiers["bronze"]+=1
 elif rating<=74: tiers["silver"]+=1
 else: tiers["gold"]+=1
 campaigns[x["campaignLabel"]]+=1
 if x["position"]=="GK":
  stats=x.get("goalkeeperStats") or {}
  keys=("DIV","HAN","KIC","REF","SPD","POS")
 else:
  stats=x.get("faceStats") or {}
  keys=("PAC","SHO","PAS","DRI","DEF","PHY")
 for key in keys:
  value=stats.get(key)
  if not isinstance(value,(int,float)) or not 0<=value<=99:
   fail(prefix+": missing/invalid "+key)
if any(str(x["sourceItemId"]) not in set(ids) for x in duplicates): fail("a repeated list appearance does not resolve to a unique detailed item record")
if audit.get("detailPagesAttempted")!=len(items) or audit.get("detailPagesSucceeded")!=len(items) or audit.get("detailPagesFailed")!=0:
 fail("detail audit does not confirm 18,780/18,780 successful extractions")
if audit.get("missingCampaignLabel")!=0: fail("detail audit reports missing campaign labels")
if audit.get("campaignLabelCounts")!=dict(campaigns): fail("campaign label counts differ from detail audit")
expected={"bronze":5806,"silver":8930,"gold":4044}
if dict(tiers)!=expected: fail("rating tier counts differ from locked expected bands: %s"%dict(tiers))
if tiers["gold"]!=audit.get("qualifying75PlusCount"): fail("75+ gold count differs from detail audit")
print("PASS: list archive: 753/753 pages; 18,805 rows reconcile to 18,780 unique item IDs and 25 repeated appearances.")
print("PASS: all 25 repeated list appearances resolve to one unique detailed item; no duplicate draw entries.")
print("PASS: 18,780 unique FIFA 17 FUT item versions; every detail extraction succeeded.")
print("PASS: every record has player, OVR, position, campaign, exact detail title/URL and six valid stats.")
print("PASS: all 30 campaign-label counts match the exhaustive detail audit.")
print("PASS: Pack Game rating tiers (64 is Bronze): Bronze 5,806; Silver 8,930; Gold 4,044.")

#!/usr/bin/env python3
"""Validate the structured FIFA 17 cross-source discrepancy dispositions."""
import json,sys
from collections import Counter
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
DATA=ROOT/"data/fifa17"
REVIEW=json.loads((DATA/"fifa17-cross-source-discrepancy-review.json").read_text(encoding="utf-8"))
ITEMS=json.loads((DATA/"fifa17-fut-items-reconciled.json").read_text(encoding="utf-8"))
POOL=json.loads((DATA/"fifa17-75plus-draw-pool-candidate.json").read_text(encoding="utf-8"))
def fail(s):
 print("ERROR:",s);sys.exit(1)
by_id={str(x["sourceItemId"]):x for x in ITEMS}
if len(by_id)!=18780: fail("source archive must have 18,780 unique item IDs")
dual=[x for x in REVIEW["fifaRostersUnmatchedItems"] if x.get("eaExactItemIdStatus")=="not_found_in_EA_index"]
if len(dual)!=47: fail("expected 47 dual-source-gap FUT items")
live=sum(x.get("liveDetailPageReviewStatus")=="opened_item_OVR_and_campaign_confirmed" for x in dual)
archived=sum(x.get("liveDetailPageReviewStatus")=="browser_unavailable_archive_detail_verified" for x in dual)
if live!=30 or archived!=17: fail("dual-source-gap evidence split should be 30 live + 17 archive-only")
for x in dual:
 item=by_id.get(str(x["sourceItemId"]))
 if not item or item.get("detailStatus")!="ok": fail("dual-source-gap item missing from successful detail archive")
 if item["overall"]!=x["overall"] or item["campaignLabel"]!=x["campaignLabel"] or item["position"]!=x["position"]:
  fail("dual-source-gap record conflicts with exact detail archive")
 if x.get("disposition")!="retain_confirmed_by_exact_item_detail_archive": fail("dual-source-gap item lacks retain disposition")
rating=REVIEW["eaRatingFieldDifferences"]
if len(rating)!=13: fail("expected 13 EA rating-field discrepancies")
for x in rating:
 item=by_id.get(str(x["sourceItemId"]))
 if not item or item.get("detailStatus")!="ok": fail("rating discrepancy item missing from detail archive")
 if item["overall"]!=x["itemDetailEvidence"]["itemOverall"]: fail("EA rating discrepancy item OVR conflicts with exact detail archive")
k=REVIEW["kagafyUnmatchedRows"]
if len(k)!=405: fail("expected 405 Kagafy unmatched rows")
refined=REVIEW["kagafyRowTriage"]["refined"]
if refined.get("totalRows")!=405 or refined.get("totalRowsWithUsefulItemPairing")!=303 or refined.get("unresolvedRows")!=102:
 fail("Kagafy refined summary totals do not reconcile")
classes=Counter(x.get("reconciliationReview",{}).get("classification") for x in k)
resolved={
 "exact_resource_rating_position_match",
 "exact_FUT_item_ID_match_resolved_from_multiple_EA_candidates",
 "strong_name_OVR_position_club_league_match_without_EA_candidate"
}
resolved_count=sum(v for key,v in classes.items() if key in resolved)
if resolved_count!=303: fail("per-row Kagafy resolved classes do not sum to 303")
if len(k)-resolved_count!=102: fail("per-row Kagafy unresolved rows do not sum to 102")
if len(POOL)!=4044: fail("candidate pool count changed unexpectedly")
pool_ids={str(x["sourceItemId"]) for x in POOL}
if any(str(x["sourceItemId"]) not in pool_ids for x in dual): fail("dual-source-gap disposition points outside candidate pool")
print("PASS: all 47 dual-source-gap items are retained and supported by exact detail archive evidence (30 live + 17 archive-only).")
print("PASS: all 13 EA rating-field differences match exact item OVRs in the archive.")
print("PASS: all 405 Kagafy unmatched rows reconcile to 303 useful pairings and 102 explicitly unresolved rows.")
print("PASS: no dual-source-gap item was removed from the 4,044-item candidate pool.")

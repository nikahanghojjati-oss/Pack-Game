#!/usr/bin/env python3
"""Validate exact FIFA 17 campaignLabel -> Pack Game template mapping."""
import json, sys
from collections import Counter
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
DATA=ROOT/"data/fifa17"
MAP=DATA/"fifa17-75plus-campaign-template-map.json"
POOL=DATA/"fifa17-75plus-draw-pool-candidate.json"
AUDIT=DATA/"fifa17-75plus-draw-pool-candidate-audit.json"
MANIFEST=ROOT/"visual-assets/fifa17-card-templates/manifest.json"
def fail(s):
 print("ERROR:",s);sys.exit(1)
m=json.loads(MAP.read_text()); pool=json.loads(POOL.read_text()); audit=json.loads(AUDIT.read_text()); manifest=json.loads(MANIFEST.read_text())
counts=Counter(x["cardFamily"] for x in pool)
templates={x["key"]:x for x in manifest["assets"]}
entries=m.get("campaignMappings",[])
if len(entries)!=m.get("distinctCampaignLabels"): fail("campaign mapping count metadata mismatch")
if len(entries)!=len({x["campaign"] for x in entries}): fail("duplicate source campaign label")
if set(x["campaign"] for x in entries)!=set(counts): fail("mapping labels do not exactly equal pool campaign labels")
for e in entries:
 if e["templateKey"] not in templates: fail(f'{e["campaign"]}: missing template {e["templateKey"]}')
 if e["itemCount"]!=counts[e["campaign"]]: fail(f'{e["campaign"]}: count mismatch')
 if e["mappingStatus"]!="mapped": fail(f'{e["campaign"]}: mapping status not mapped')
 if templates[e["templateKey"]]["file"] is None: fail(f'{e["campaign"]}: template file missing')
 if not (ROOT/templates[e["templateKey"]]["file"]).is_file(): fail(f'{e["campaign"]}: template file not found')
if m.get("eligibleItemCount")!=len(pool) or audit.get("drawPoolItems")!=len(pool): fail("pool count metadata mismatch")
if len(entries)!=22: fail(f"expected 22 eligible campaign labels, found {len(entries)}")
# Critical families must not collapse into each other.
for a,b in [("Man of the Match","Int'l Man of the Match"),("Squad Builder Reward","Squad Builder Premium"),("Futties","Futties Winner")]:
 if next(x for x in entries if x["campaign"]==a)["templateKey"]==next(x for x in entries if x["campaign"]==b)["templateKey"]:
  fail(f"distinct campaign families collapsed: {a} / {b}")
if next(x for x in entries if x["campaign"]=="Team of the Tournaments")["templateKey"]!="tott":
 fail("Team of the Tournaments must map to TOTT, not TOGS")
print(f"PASS: all {len(entries)} exact FIFA 17 campaign labels map to existing dedicated templates.")
print(f"PASS: mapping counts reconcile to all {len(pool)} item versions.")
if next(x for x in entries if x["campaign"]=="Confederation MOTM")["templateKey"] != "motm":
 fail("Confederation MOTM must use the standard historical FIFA 17 MOTM design family")
print("PASS: domestic/iMOTM, SBC tiers and FUTTIES nominee/winner are correctly classified.")
print("PASS: Confederation MOTM event items use the standard MOTM card design family.")
print("PASS: Team of the Tournaments maps to TOTT, while TOGS remains separate.")
print(f"INFO: {len(m.get('unusedTemplates',[]))} supplemental templates are not used by the current 75+ pool.")

#!/usr/bin/env python3
"""Probe historical FIFA 17 EA headshot coverage for the committed sample only.

This deliberately tests player headshots, not AI-generated faces or card renders.
EA's historical headshot endpoint is keyed by player ID, so it can provide one
base portrait per player, not a guaranteed different portrait per FUT item version.
"""
from __future__ import annotations
import hashlib, json, time, urllib.error, urllib.request
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
SAMPLE=ROOT/"data/fifa17/portrait-source-coverage-sample.json"
OUT=ROOT/"artifacts/portrait-source-coverage-report.json"
EA_BASE=("https://fifa17.content.easports.com/fifa/fltOnlineAssets/"
         "CC8267B6-0817-4842-BB6A-A20F88B05418/2017/fut/items/images/"
         "players/html5/120x120/{player_id}.png")
def png_dimensions(data):
    if len(data)<24 or data[:8]!=b"\\x89PNG\\r\\n\\x1a\\n" or data[12:16]!=b"IHDR":
        return None
    return {"width":int.from_bytes(data[16:20],"big"),"height":int.from_bytes(data[20:24],"big")}
def main():
    sample=json.loads(SAMPLE.read_text())
    by_player={}
    for item in sample["items"]:
        by_player.setdefault(item["playerId"],[]).append(item)
    results=[]
    for pid,items in by_player.items():
        url=EA_BASE.format(player_id=pid)
        row={"playerId":pid,"playerName":items[0]["playerName"],
             "itemIds":[x["sourceItemId"] for x in items],
             "campaigns":sorted({x["campaign"] for x in items}),"url":url}
        try:
            req=urllib.request.Request(url,headers={"User-Agent":"PackGame-FIFA17-Portrait-Coverage/1.0"})
            with urllib.request.urlopen(req,timeout=20) as response:
                data=response.read()
                row.update({"httpStatus":response.status,"contentType":response.headers.get("Content-Type"),
                            "bytes":len(data),"dimensions":png_dimensions(data),
                            "sha256":hashlib.sha256(data).hexdigest()})
                row["validPng"]=row["dimensions"] is not None
        except Exception as exc:
            row.update({"validPng":False,"error":str(exc)})
        results.append(row)
        time.sleep(0.25)
    valid=sum(1 for x in results if x.get("validPng"))
    report={"sampleItems":len(sample["items"]),"uniquePlayers":len(results),
            "playersWithMultipleVersions":sum(1 for x in results if len(x["itemIds"])>1),
            "eaBasePortraitsValid":valid,"eaBasePortraitCoverage":round(valid/len(results),4) if results else 0,
            "source":"EA FIFA 17 historical 120x120 player headshot CDN",
            "versionSpecificity":"This endpoint is keyed by playerId. Versions for the same player necessarily resolve to the same base portrait URL; it cannot prove distinct version-specific portraits.",
            "results":results}
    OUT.parent.mkdir(parents=True,exist_ok=True)
    OUT.write_text(json.dumps(report,indent=2,ensure_ascii=False)+"\\n")
    print(json.dumps({k:v for k,v in report.items() if k!="results"},indent=2))
    if valid==0: raise SystemExit("No valid EA portraits found in sample; do not bulk-download.")
if __name__=="__main__": main()

# Diagnostic sans donnees personnelles : pour chaque foyer, cle chiffree + date + resume.
import json, urllib.request
SB0 = "https://nkepglboqgkcwbxvkztf.supabase.co/rest/v1/"
SB = SB0 + "foyers?select=code,updated_at,data&order=updated_at.desc&limit=200"
KEY = "sb_publishable_bXayxzX_5Bt9jZ0aTcocrQ_KLg5j_aA"
def fh(c):
    h = 2166136261
    for ch in c:
        h ^= ord(ch); h = (h * 16777619) & 0xffffffff
    return "h%x" % h
r = urllib.request.Request(SB, headers={"apikey": KEY})
import urllib.error
try:
    rows = json.loads(urllib.request.urlopen(r, timeout=30).read())
except urllib.error.HTTPError as e:
    print("ERREUR", e.code, e.read().decode()[:400]); rows = []
for x in rows:
    c = x["code"]; d = x.get("data") or {}
    if c.startswith("a2-"): pre, cle = "a2(appareil)", c[:12]
    elif c.startswith("f2-"): pre, cle = "f2(princesse)", fh(c[3:])
    else: pre, cle = "recette", fh(c)
    M = d.get("M"); o = d.get("o") or {}
    print(pre, cle, x["updated_at"], "M:", (sum(1 for k in M if k) if isinstance(M, list) else repr(M)[:20]),
          "H:", len(o.get("H") or []), "L:", bool(d.get("L")), "ok:", len(o.get("ok") or {}), "cles:", sorted(d.keys())[:8])
for t in ["signalements?select=id&limit=1"]:
    try:
        urllib.request.urlopen(urllib.request.Request(SB0 + t, headers={"apikey": KEY}), timeout=30); print("OK", t)
    except Exception as e: print("ERREUR", t, e)
# relance 2026-12-13T19:53:47Z

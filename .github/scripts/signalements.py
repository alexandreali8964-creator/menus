# Lit les nouveaux signalements Supabase et ouvre un ticket GitHub par signalement.
import json, os, re, urllib.request

SB = "https://nkepglboqgkcwbxvkztf.supabase.co/rest/v1/signalements"
KEY = "sb_publishable_bXayxzX_5Bt9jZ0aTcocrQ_KLg5j_aA"  # cle publique, deja dans les applis
GH = "https://api.github.com/repos/" + os.environ["REPO"]
TOK = os.environ["GH_TOKEN"]

def req(url, headers, data=None, method=None):
    r = urllib.request.Request(url, data=json.dumps(data).encode() if data is not None else None,
                               headers=headers, method=method)
    with urllib.request.urlopen(r, timeout=30) as f:
        return json.loads(f.read() or b"null")

gh = {"Authorization": "Bearer " + TOK, "Accept": "application/vnd.github+json",
      "Content-Type": "application/json"}
sb = {"apikey": KEY, "Authorization": "Bearer " + KEY}

deja = set()
page = 1
while True:
    lot = req(f"{GH}/issues?labels=signalement&state=all&per_page=100&page={page}", gh)
    for it in lot:
        m = re.search(r"#(\d+)\]", it["title"])
        if m: deja.add(int(m.group(1)))
    if len(lot) < 100: break
    page += 1

import urllib.error
try:
    rows = req(SB + f"?select=*&id=gt.{max(deja, default=0)}&order=id.asc&limit=50", sb)
except urllib.error.HTTPError as e:
    print("Table signalements pas encore prete :", e.code); raise SystemExit
if not rows:
    print("Aucun nouveau signalement"); raise SystemExit


for r in rows:
    if r["id"] in deja: continue
    if r.get("plat_id") == "demande":
        titre = f"[signalement #{r['id']}] {r.get('appli','?')} : {r.get('plat_nom') or 'Demande de plats'}"
        corps = ("Demande de nouveaux plats envoyee depuis l'appli.\n\n"
                 "A faire : trouver de vraies recettes sourcees (aucun plat du Maghreb, du Moyen-Orient ni turc), les ajouter a valider "
                 "dans « Nouveaux plats a decouvrir » : princesse/decouvrir.js (RP, cles y…) si Appli = princesse, "
                 "recette/decouvrir.js (RN, cles z…) si Appli = recette, "
                 "cuisine/decouvrir.js (RP, cles y…) si Appli = cuisine (appli de la voisine, a ne modifier que dans cuisine/) ; jamais directement dans les menus.\n\n"
                 f"- Appli : {r.get('appli')}\n- Personnes : {r.get('personnes')}\n- Date : {r.get('created_at')}\n\n"
                 f"### Message\n\n{r.get('message') or '(vide)'}\n\n"
                 "### Donnees completes\n\n```json\n" + json.dumps(r, ensure_ascii=False, indent=1) + "\n```\n")
        req(GH + "/issues", gh, {"title": titre[:250], "body": corps, "labels": ["signalement", "demande"]}, "POST")
        print("Ticket demande cree :", titre)
        continue
    titre = f"[signalement #{r['id']}] {r.get('appli','?')} : {r.get('plat_nom') or r.get('plat_id')}"
    corps = ("Signalement envoye depuis l'appli.\n\n"
             + ("Appli = cuisine (voisine) : corriger UNIQUEMENT les fichiers du dossier cuisine/.\n\n" if r.get("appli") == "cuisine" else "")
             + 
             f"- Appli : {r.get('appli')}\n- Id du plat : `{r.get('plat_id')}`\n- Plat : {r.get('plat_nom')}\n"
             f"- Personnes : {r.get('personnes')}\n- Corrige par l'utilisateur : {r.get('corrige_par_user')}\n"
             f"- Date : {r.get('created_at')}\n\n### Message\n\n{r.get('message') or '(vide)'}\n\n"
             "### Donnees completes\n\n```json\n" + json.dumps(r, ensure_ascii=False, indent=1) + "\n```\n")
    req(GH + "/issues", gh, {"title": titre[:250], "body": corps, "labels": ["signalement"]}, "POST")
    print("Ticket cree :", titre)

# Envoie par mail la liste de courses actuelle de Princesse (lue dans Supabase, table foyers, codes "f2-").
# La liste est calculée par l'appli elle-même (champ data.L), donc identique à l'onglet Courses.
# Adresse et mot de passe : uniquement dans les secrets GitHub (jamais dans ce dépôt public).
import json, os, re, smtplib, ssl, time, urllib.request, urllib.parse, html
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
from zoneinfo import ZoneInfo

SB = "https://nkepglboqgkcwbxvkztf.supabase.co/rest/v1/foyers"
KEY = "sb_publishable_bXayxzX_5Bt9jZ0aTcocrQ_KLg5j_aA"  # clé publique, déjà dans les applis
BXL = ZoneInfo("Europe/Brussels")

evt = os.environ.get("EVT", "")
sched = os.environ.get("SCHED", "")
now = datetime.now(BXL)
essai = evt != "schedule"

if not essai:
    # Deux horaires UTC (heure d'hiver / d'été) : on ne garde que celui qui tombe à 23 h à Bruxelles.
    off = int(now.utcoffset().total_seconds() // 3600)
    voulu = {"7 21 * * 0": 2, "7 22 * * 0": 1}.get(sched)
    if voulu != off:
        print("Pas le bon horaire pour l'heure actuelle à Bruxelles, rien à faire."); raise SystemExit
    cible = now.replace(hour=23, minute=59, second=0, microsecond=0)
    if now.weekday() != 6:  # déjà lundi (gros retard de GitHub) : envoyer tout de suite
        cible = now
    attente = (cible - now).total_seconds()
    if attente > 0:
        print(f"Attente de {int(attente)} s jusqu'à 23 h 59 (Bruxelles)"); time.sleep(attente)

# Uniquement le foyer de la femme d'Alex (secret PRINCESSE_FOYER) : d'autres foyers utilisent
# aussi Princesse (ex. la voisine), leur liste ne doit jamais partir sur ce mail.
foyer = re.sub(r"[^a-z0-9-]", "", os.environ.get("FOYER", "").strip().lower())
if foyer.startswith("f2-"): foyer = foyer[3:]
rows = []
if foyer:
    url = f"{SB}?select=code,data,updated_at&code=eq." + urllib.parse.quote("f2-" + foyer) + "&limit=1"
    r = urllib.request.Request(url, headers={"apikey": KEY, "Authorization": "Bearer " + KEY})
    try:
        with urllib.request.urlopen(r, timeout=30) as f:
            rows = json.loads(f.read() or b"[]")
    except Exception as e:
        print("Lecture Supabase impossible :", e)

L = (rows[0].get("data") or {}).get("L") if rows else None
jour = datetime.now(BXL)
titre = f"🛒 Liste de courses Princesse – {jour.day:02d}/{jour.month:02d}" + (" (essai)" if essai else "")

txt, htm = [], []
if not foyer:
    msg = ("Le code foyer de Princesse n'est pas encore réglé (secret PRINCESSE_FOYER sur GitHub) : "
           "aucune liste n'est envoyée tant qu'il manque.")
    txt.append(msg); htm.append(f"<p>{html.escape(msg)}</p>")
elif not L:
    msg = ("La liste de courses n'a pas encore été envoyée par l'appli. "
           "Ouvrez Princesse sur le téléphone (avec la synchronisation activée dans Réglages) : "
           "la liste sera disponible au prochain envoi.")
    txt.append(msg); htm.append(f"<p>{html.escape(msg)}</p>")
else:
    maj = L.get("at")
    if maj:
        d = datetime.fromisoformat(maj.replace("Z", "+00:00")).astimezone(BXL)
        info = f"Liste à jour du {d.day:02d}/{d.month:02d} à {d.hour}h{d.minute:02d}, pour {L.get('pp',1)} personne(s)."
        txt.append(info); htm.append(f"<p style='color:#666'>{html.escape(info)}</p>")
    if L.get("plats"):
        txt.append("\nMENU\n" + "\n".join("- " + p for p in L["plats"]))
        htm.append("<h3>Menu</h3><ul>" + "".join(f"<li>{html.escape(p)}</li>" for p in L["plats"]) + "</ul>")
    pris = []
    for ry in L.get("r", []):
        a = [x for x in ry["a"] if not x.get("ok")]
        pris += [x["n"] for x in ry["a"] if x.get("ok")]
        if not a: continue
        txt.append("\n" + ry["t"].upper() + "\n" + "\n".join("☐ " + x["n"] + (" (mon article)" if x.get("mine") else "") for x in a))
        htm.append(f"<h3>{html.escape(ry['t'])}</h3><ul>" + "".join(
            f"<li>{html.escape(x['n'])}" + (" <small style='color:#888'>· mon article</small>" if x.get("mine") else "") + "</li>" for x in a) + "</ul>")
    if not any(not x.get("ok") for ry in L.get("r", []) for x in ry["a"]):
        txt.append("\nRien à acheter : la liste est vide ou tout est coché."); htm.append("<p>Rien à acheter : la liste est vide ou tout est coché.</p>")
    if L.get("hm"):
        s = f"{L['hm']} ingrédient(s) déjà à la maison, non mis sur la liste."
        txt.append("\n" + s); htm.append(f"<p style='color:#666'>🏠 {html.escape(s)}</p>")
    if pris:
        s = "Déjà cochés dans l'appli : " + ", ".join(pris) + "."
        txt.append("\n" + s); htm.append(f"<p style='color:#666'>✔ {html.escape(s)}</p>")
    if L.get("mi"):
        s = "Recette à venir, non incluse : " + ", ".join(L["mi"]) + "."
        txt.append("\n" + s); htm.append(f"<p style='color:#a60'>{html.escape(s)}</p>")

m = EmailMessage()
m["Subject"] = titre
m["From"] = "Princesse <" + os.environ["MAIL_USER"] + ">"
m["To"] = os.environ["MAIL_TO"]
m.set_content("\n".join(txt))
m.add_alternative("<div style='font-family:sans-serif;font-size:15px'><h2>" + html.escape(titre) + "</h2>" + "".join(htm) + "</div>", subtype="html")
with smtplib.SMTP_SSL("smtp.gmail.com", 465, context=ssl.create_default_context()) as s:
    s.login(os.environ["MAIL_USER"], os.environ["MAIL_PASS"].replace(" ", ""))
    s.send_message(m)
print("Mail envoyé :", titre)

"""Écrit recette/version.js et princesse/version.js.

Numéro = nombre de commits qui ont modifié le dossier de l'appli
(sans compter version.js lui-même). Date = date de la dernière
modification, heure de Bruxelles. Lancé par .github/workflows/version.yml
à chaque push : aucune tâche n'a besoin d'y toucher à la main.
"""
import subprocess
from datetime import datetime
from zoneinfo import ZoneInfo

def git(*a):
    return subprocess.check_output(("git",) + a, text=True).strip()

for app in ("recette", "princesse"):
    spec = ("--", app, ":(exclude)%s/version.js" % app)
    n = len(git("rev-list", "HEAD", *spec).split())
    sha, ts = git("log", "-1", "--format=%h %ct", *spec).split()
    d = datetime.fromtimestamp(int(ts), ZoneInfo("Europe/Brussels"))
    txt = ('var APPV={n:%d,d:"%s",c:"%s"};\n'
           % (n, d.strftime("%d/%m/%Y %H:%M"), sha))
    with open("%s/version.js" % app, "w") as f:
        f.write(txt)
    print(app, txt.strip())

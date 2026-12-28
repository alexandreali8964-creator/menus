// Corrections PROPRES À UN FOYER (code de synchronisation saisi dans ⚙️ Paramètres).
// La clé de chaque foyer est un code chiffré (FNV-1a, voir FH dans index.html) : on n'écrit jamais le vrai code ici (dépôt public).
//   Appareil sans code = clé de "" = h811c9dc5 ; foyer de la femme d'Alex = h24ad5c8a.
// Dans RF[clé] : clé de plat EXISTANTE = correction de recette pour ce foyer seulement (mettre seulement les champs changés : t, i, s, src…).
// Les NOUVEAUX plats ne vont plus ici mais dans decouvrir.js : ils sont proposés à tous les foyers (règle d'Alex, 28/12).
// Foyers qui gardent tous les plats de base sans les choisir : foyer de la femme d'Alex + appareils sans code.
// Tout AUTRE foyer (ex. la voisine) doit choisir chaque plat dans « Nouveaux plats à découvrir » (❤️ Je garde).
var RF_TOUS=["h24ad5c8a","h811c9dc5"];
var RF={
};

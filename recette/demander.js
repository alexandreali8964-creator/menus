/* Demander de nouveaux plats : un plat précis, ou 10 plats d'une variété (pays, temps, genre).
   La demande part dans la table Supabase « signalements » (plat_id "demande"), comme un signalement :
   le relais GitHub en fait un ticket, et Claude ajoute les plats dans decouvrir.js → « Nouveaux plats à découvrir » (à cocher avant d'entrer dans les menus).
   Version Recette 1.0 (copie de princesse/demander.js) : pays Belgique, France, Italie, Asie, Espagne, Mexique ; jamais Maghreb, Moyen-Orient ni Turquie.
   Demandes envoyées gardées dans st.o.dm [{at,t}] (synchronisé), affichées dans Paramètres pendant 30 jours. */
(function(){
function E(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
var GEN=[["","Peu importe"],["viande","Viande"],["mer","Produits de la mer"],["vege","Végétarien"],["qui","Quiches et tartes"],["sou","Soupes"],["pates","Pâtes"]];
var TPS=[[20,"20 min"],[40,"40 min"],[60,"60 min"],[999,"60+"]];
var dlg=null,F=null;
var PKD=["be","fr","it","as","es","mx"].filter(function(x){return PN[x]});
function DM(){st.o.dm=st.o.dm||[];return st.o.dm}
function recent(){var n=Date.now();return DM().filter(function(d){return n-d.at<30*864e5})}
function close(){if(dlg){dlg.remove();dlg=null}}
function chips(list,key,multi){return '<div class="ch dmc">'+list.map(function(x){var on=multi?F[key].indexOf(x[0])>=0:F[key]===x[0];return '<button data-dk="'+key+'" data-dv="'+x[0]+'" aria-pressed="'+on+'">'+(multi&&on?'✓ ':'')+x[1]+'</button>'}).join("")+'</div>'}
function form(){var lot=F.mode=="lot";
 return '<h2>Demander de nouveaux plats</h2>'
 +'<div class="ch dmc dmm"><button data-dk="mode" data-dv="plat" aria-pressed="'+!lot+'">Un plat précis</button><button data-dk="mode" data-dv="lot" aria-pressed="'+lot+'">10 plats d’un coup</button></div>'
 +(lot
  ?'<h3>Quels pays ?</h3>'+chips(PKD.map(function(x){return [x,PN[x]]}),"pays",true)+(F.pays.length?'':'<p class="mt dms">Aucun pays coché : tous les pays.</p>')
   +'<h3>Temps maximum</h3>'+chips(TPS,"tps",false)
   +'<h3>Quel genre de plats ?</h3>'+chips(GEN,"gen",false)
   +'<h3>Une autre envie ? <small>(facultatif)</small></h3><textarea id="dmx" rows="2" maxlength="400" placeholder="ex. avec des produits surgelés, sans champignons, plats d’hiver">'+E(F.txt)+'</textarea>'
  :'<h3>Quel plat ?</h3><input id="dmn" type="text" maxlength="120" autocomplete="off" value="'+E(F.nom)+'" placeholder="ex. lasagnes, poulet coco, wok de crevettes">'
   +'<h3>Précisions <small>(facultatif)</small></h3><textarea id="dmx" rows="2" maxlength="400" placeholder="ex. version rapide, sans crème, comme chez ma maman">'+E(F.txt)+'</textarea>')
 +'<p class="mt dms">Claude cherche '+(lot?'10 vraies recettes':'une vraie recette')+' sur des sites de cuisine. '+(lot?'Les plats arriveront':'Le plat arrivera')+' dans « Nouveaux plats à découvrir » : rien n’entre dans les menus sans que vous l’ayez coché.</p>'
 +'<div class="ppr"><button class="g" data-dx="close">Annuler</button><button class="b" data-dx="send">Envoyer</button></div>'}
function keep(){if(!dlg)return;var n=dlg.querySelector("#dmn"),x=dlg.querySelector("#dmx");if(n)F.nom=n.value;if(x)F.txt=x.value}
function draw(){dlg.querySelector(".dme").innerHTML=form()}
function body(h){if(dlg)dlg.querySelector(".dme").innerHTML=h}
function open(nom){close();var P=st.o.p||{};
 F={mode:"plat",nom:nom||"",txt:"",pays:CPK.filter(function(x){return PKD.indexOf(x)>=0&&P[x]!==0}),tps:20,gen:""};
 if(F.pays.length==PKD.length)F.pays=[];
 dlg=document.createElement("div");dlg.className="pp";dlg.setAttribute("role","dialog");dlg.setAttribute("aria-modal","true");
 dlg.innerHTML='<div class="ppb fxe dme"></div>';document.body.appendChild(dlg);draw();
 dlg.addEventListener("click",function(e){if(e.target===dlg){close();return}var b=e.target.closest("button");if(!b)return;e.stopPropagation();
  if(b.dataset.dk){keep();var k=b.dataset.dk,v=b.dataset.dv;if(k=="tps")v=+v;
   if(k=="pays"){var i=F.pays.indexOf(v);if(i>=0)F.pays.splice(i,1);else F.pays.push(v)}else F[k]=v;draw();return}
  var x=b.dataset.dx;if(x=="close"){close();return}if(x=="send"){keep();send();return}});
 var n=dlg.querySelector("#dmn");if(n&&!nom)setTimeout(function(){try{n.focus()}catch(e){}},50)}
function lab(l,v){for(var i=0;i<l.length;i++)if(l[i][0]===v)return l[i][1];return v}
function resume(){if(F.mode=="plat")return F.nom.trim();
 var p=F.pays.length?F.pays.map(function(x){return PN[x]}).join(", "):"tous pays";
 return "10 plats · "+p+" · "+(F.tps>=999?"plus de 60 min":"max "+F.tps+" min")+(F.gen?" · "+lab(GEN,F.gen):"")}
function send(){if(F.mode=="plat"&&!F.nom.trim()){var n=dlg.querySelector("#dmn");if(n){n.focus();n.style.borderColor="var(--och)"}return}
 var t=resume(),txt=F.txt.trim(),msg=(F.mode=="plat"?"Plat demandé : "+t:"Demande de "+t)+(txt?"\nPrécisions : "+txt:"");
 var det=F.mode=="plat"?{type:"plat",nom:F.nom.trim(),precisions:txt}:{type:"lot",nombre:10,pays:F.pays.length?F.pays:PKD.slice(),temps_max:F.tps,genre:F.gen||null,precisions:txt};
 var row={appli:APP,plat_id:"demande",plat_nom:("Demande : "+t).slice(0,200),message:msg,recette:det,personnes:PP,corrige_par_user:false,foyer:(typeof code=="string"&&code)?code:null};
 body('<div style="text-align:center"><div class="fxspin" aria-hidden="true">📨</div><h2>Envoi…</h2></div>');
 function done(ok){if(!dlg)return;
  if(ok){DM().unshift({at:Date.now(),t:t});st.o.dm=DM().slice(0,20);save();if(st.v==4)view();
   body('<div style="text-align:center"><div style="font-size:46px">✅</div><h2>Demande envoyée</h2><p class="mt">Merci ! Claude va chercher '+(F.mode=="plat"?'« '+E(t)+' »':'10 plats ('+E(t.replace(/^10 plats · /,""))+')')+'. Ils apparaîtront dans « Nouveaux plats à découvrir » (bandeau en haut de l’appli) : vous cocherez ceux qui vous tentent.</p></div><div class="ppr"><button class="b" data-dx="close">OK</button></div>')}
  else body('<h2>Envoi impossible</h2><p class="mt">La demande n’est pas partie (pas de connexion, ou appli ouverte hors du site installé). Réessayez plus tard.</p><div class="ppr"><button class="g" data-dx="close">Fermer</button><button class="b" data-dx="retry">Réessayer</button></div>')}
 if(typeof sb=="undefined"||!sb){done(false);return}
 try{sb.from("signalements").insert(row).then(function(r){done(r&&!r.error)},function(){done(false)})}catch(e){done(false)}}
var APP="recette";
/* bouton dans la recherche de plat (« Choisir ») */
var opick=pick;window.pick=function(i){opick.apply(this,arguments);var d=document.querySelector(".pp .pk");if(!d)return;
 var z=document.createElement("div");z.className="dmz";z.innerHTML='<button class="g dmb" data-dm="pick">➕ Demander un nouveau plat</button>';
 var r=d.querySelector(".ppr");d.insertBefore(z,r);
 var inp=d.querySelector("#pk"),L=d.querySelector(".pl");
 function hint(){var em=L&&!L.querySelector(".pi");z.querySelector("button").textContent=em&&inp.value.trim()?"➕ Demander « "+inp.value.trim().slice(0,40)+" »":"➕ Demander un nouveau plat"}
 if(inp){inp.addEventListener("input",hint);hint()}};
/* section dans Paramètres */
if(typeof prm=="function"){var oprm=prm;window.prm=function(){var h=oprm.apply(this,arguments),l=recent();
 var s='<div class="pm"><h2>Demander de nouveaux plats</h2><p class="mt">Un plat précis, ou 10 plats d’un coup selon vos envies (pays, temps, genre). Ils arrivent dans « Nouveaux plats à découvrir », à cocher avant d’entrer dans vos menus.</p><p><button class="g" data-dm="prm">➕ Faire une demande</button></p>'
  +(l.length?'<p class="mt" style="margin-bottom:4px">Demandes envoyées :</p><ul class="dml">'+l.map(function(d){return '<li>'+E(d.t)+' <small>· '+new Date(d.at).toLocaleDateString("fr-BE")+'</small></li>'}).join("")+'</ul>':'')+'</div>';
 var k=h.indexOf('<div class="pm"><h2>Affichage');return k>=0?h.slice(0,k)+s+h.slice(k):h+s}}
document.addEventListener("click",function(e){var b=e.target.closest("[data-dm]");if(b){e.stopPropagation();var nm="";
 if(b.dataset.dm=="pick"){var inp=document.querySelector("#pk"),L=document.querySelector(".pk .pl");if(inp&&L&&!L.querySelector(".pi"))nm=inp.value.trim();var o=document.querySelector(".pp");if(o)o.remove()}
 open(nm);return}
 var r=e.target.closest("[data-dx='retry']");if(r&&dlg){e.stopPropagation();send()}},true);
var cs=document.createElement("style");cs.textContent='.dmz{margin:10px 0 0}.dmz .dmb{width:100%}.dme h2{margin-top:0}.dme .dmc{flex-wrap:wrap;padding:0;gap:6px}.dme .dmc button{min-height:40px;padding:6px 12px;font-size:15px}.dme .dmm{flex-wrap:nowrap}.dme .dmm button{flex:1;white-space:normal;line-height:1.2}'
+'.dme #dmn,.dme #dmx{width:100%}.dme .dms{font-size:14px;margin:12px 0 0}.dml{margin:0 0 6px;padding-left:20px}.dml li{margin:2px 0}.dml small{color:var(--mut)}';
document.head.appendChild(cs);
})();

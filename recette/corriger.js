/* Signaler une recette erronée : le signalement part dans la table Supabase « signalements » (lue par Claude), et l'utilisateur peut corriger lui-même.
   Corrections stockées dans st.o.rc {clé: {i,s,t,src,fp,by,at}} : synchronisées avec le reste du foyer. */
(function(){
var ORIG={},CUR_FP=0;
function E(t){return String(t==null?"":t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function cp(x){return JSON.parse(JSON.stringify(x))}
function RC(){st.o.rc=st.o.rc||{};return st.o.rc}
function fixAll(){var F=(st&&st.o&&st.o.rc)||{};
 Object.keys(F).forEach(function(k){if(R[k]&&!ORIG[k]&&k!="dim")ORIG[k]={i:cp(R[k].i),s:cp(R[k].s),t:R[k].t,src:R[k].src,nr:R[k].nr}});
 Object.keys(ORIG).forEach(function(k){var r=R[k],f=F[k],o=ORIG[k];if(!r)return;
  if(f){r.i=f.i;r.s=f.s;r.t=f.t||o.t;r.src=f.src||o.src;r.fp=f.fp||0;r.fby=f.by;r.fat=f.at;delete r.nr}
  else{r.i=o.i;r.s=o.s;r.t=o.t;r.src=o.src;delete r.fp;delete r.fby;delete r.fat;if(o.nr)r.nr=1}})}
/* quantités : une recette corrigée garde les quantités tapées pour le nombre de personnes d'alors */
var osc=sc;window.sc=function(k,a){if(a[1]==null)return null;var r=R[k];if(r&&r.fp){if(PP==r.fp)return a[1];if(r.fp==1){var v=a[1]*2;return Math.round(v*100)/100}}return osc(k,a)};
var oq=q;window.q=function(n,u){if(n==null||n===0||isNaN(n))return "selon besoin";return oq(n,u)};
if(typeof qq=="function"){var oqq=qq;window.qq=function(n,u){if(!n)return "selon besoin";return oqq(n,u)}}
if(typeof hs=="function"){var ohs=hs;window.hs=function(t){if(CUR_FP&&CUR_FP==PP)return t;return ohs(t)}}
var oview=view;window.view=function(){fixAll();if(check())save();var k=st.M&&st.M[st.d],r=k&&R[k];CUR_FP=st.v==2&&r&&r.fp||0;oview.apply(this,arguments);if(st.v==2&&k&&k!="dim"&&r)addUI(k,r)};
function addUI(k,r){var m=document.getElementById("m");if(!m)return;var h2=m.querySelector("h2:not(.pm h2)");
 if(r.fby){var b=document.createElement("div");b.className="fxb";b.innerHTML=('✏️ Recette corrigée par vous.')+' <button class="g" data-fx="orig">Revenir à l’originale</button>';var p=h2&&h2.nextElementSibling;if(p)p.parentNode.insertBefore(b,p.nextSibling);else m.insertBefore(b,m.firstChild)}
 var g=(st.o.sg||{})[k];if(g&&!g.mine){var w=document.createElement("div");w.className="fxb";w.innerHTML='⏳ Recette signalée le '+new Date(g.at).toLocaleDateString("fr-BE")+' : Claude va la corriger.';var p2=h2&&h2.nextElementSibling;if(p2)p2.parentNode.insertBefore(w,p2.nextSibling);else m.insertBefore(w,m.firstChild)}
 var d=document.createElement("div");d.className="fxs";d.innerHTML='<button class="g fxbtn" data-fx="sig">⚠️ Signaler une recette erronée</button>';
 var nts=m.querySelectorAll(".nt"),last=nts.length?nts[nts.length-1]:null;if(last&&/vraie appli/.test(last.textContent))m.insertBefore(d,last);else m.appendChild(d)}
function shown(k){return R[k].i.map(function(a){var v=sc(k,a);return [a[0],v==null?"":String(Math.round(v*100)/100).replace(".",","),a[2]||"",a[3]]})}
var CURK=null,dlg=null;
function close(){if(dlg){dlg.remove();dlg=null}}
function open(html){close();dlg=document.createElement("div");dlg.className="pp";dlg.setAttribute("role","dialog");dlg.setAttribute("aria-modal","true");dlg.innerHTML='<div class="ppb fxe">'+html+'</div>';document.body.appendChild(dlg);
 dlg.addEventListener("click",function(e){if(e.target===dlg){cancel();return}var b=e.target.closest("button");if(!b)return;e.stopPropagation();act(b)});return dlg}
function body(html){if(dlg)dlg.querySelector(".fxe").innerHTML=html}
function irow(a){return '<div class="fxr"><input class="fq" inputmode="decimal" value="'+E(a[1])+'" aria-label="Quantité" placeholder="Qté"><input class="fu" value="'+E(a[2])+'" aria-label="Unité" placeholder="unité"><input class="fn" value="'+E(a[0])+'" aria-label="Ingrédient" placeholder="Ingrédient" data-r="'+E(a[3]||"")+'"><button class="xd" data-x="del" aria-label="Retirer">✕</button></div>'}
function srow(s){return '<div class="fxr"><textarea class="fs" rows="3" aria-label="Étape">'+E(s)+'</textarea><button class="xd" data-x="del" aria-label="Retirer">✕</button></div>'}
var SNAP="";
function edit(k){CURK=k;var r=R[k];
 open('<h2>Corriger la recette</h2><p class="mt" style="margin:0 0 8px">'+E(r.n)+'<br>Changez quelques mots, une quantité, ajoutez ou retirez une ligne.</p>'
 
 +'<div class="fxsc"><h3>Ingrédients <small>(pour '+PN2()+')</small></h3><div class="fxi">'+shown(k).map(irow).join("")+'</div><button class="g" data-x="addi">+ Ajouter un ingrédient</button>'
 +'<h3>Étapes</h3><div class="fxt">'+r.s.map(function(s){return srow(s[0])}).join("")+'</div><button class="g" data-x="adds">+ Ajouter une étape</button>'
 +'<h3>Durée totale</h3><p style="margin:0"><input class="ft" inputmode="numeric" value="'+E(r.t||"")+'" aria-label="Durée en minutes"> min</p></div>'
 +'<div class="ppr"><button class="g" data-x="cancel">Annuler</button><button class="b" data-x="save">Enregistrer</button></div>');
 SNAP=formSig()}
function formSig(){if(!dlg)return "";return Array.prototype.map.call(dlg.querySelectorAll("input,textarea"),function(x){return x.value}).join("|")+dlg.querySelectorAll(".fxr").length}
function num(v){v=String(v||"").trim().replace(",",".");var F={"½":0.5,"¼":0.25,"¾":0.75};if(F[v])return F[v];var m=v.match(/^(\d+)\s*\/\s*(\d+)$/);if(m)return +m[1]/+m[2];m=v.match(/^\d+(\.\d+)?/);return m?parseFloat(m[0]):null}
function mins(t){var m=t.match(/(\d+)\s*(?:min|minutes?)\b/i),h=t.match(/(\d+)\s*h(?:eures?)?\b/i);return (m?+m[1]:0)+(h?60*h[1]:0)||0}
function saveEdit(){var k=CURK,i=[],s=[];
 dlg.querySelectorAll(".fxi .fxr").forEach(function(r){var n=r.querySelector(".fn").value.trim();if(!n)return;i.push([n,num(r.querySelector(".fq").value),r.querySelector(".fu").value.trim(),r.querySelector(".fn").dataset.r||ray(n)])});
 dlg.querySelectorAll(".fxt textarea").forEach(function(t){var v=t.value.trim();if(!v)return;var m=mins(v);s.push(m?[v,m]:[v])});
 if(!i.length&&!s.length){alert("La recette est vide.");return}
 var o=ORIG[k]||{src:R[k].src},F=RC();F[k]={i:i,s:s,t:+(dlg.querySelector(".ft").value||0)||R[k].t,src:R[k].src||o.src,fp:PP,by:"moi",at:Date.now()};
 save();close();view();toast("✏️ Correction enregistrée");if(!SG()[k])send(k,"(corrigée par l’utilisateur dans l’appli)",true,function(id){if(id){SG()[k]={at:Date.now(),h:hb(k),mine:1};save()}})}
function cancel(){if(dlg&&dlg.querySelector(".fxi")&&formSig()!=SNAP&&!confirm("Abandonner vos modifications ?"))return;close()}
var APP=/princesse/i.test(location.pathname+" "+document.title)?"princesse":"recette";
function SG(){st.o.sg=st.o.sg||{};return st.o.sg}
function sig(k){CURK=k;open('<h2>Signaler une recette erronée</h2><p class="mt" style="margin:0 0 8px"><b>'+E(R[k].n)+'</b></p><label class="mt" for="fxm">Qu’est-ce qui ne va pas ? Quelques mots suffisent.</label><textarea id="fxm" rows="3" maxlength="600" placeholder="ex. il manque les oignons, cuisson trop courte, trop salé"></textarea>'
 +'<p class="mt" style="font-size:14px;margin:6px 0 0">Claude reçoit le signalement et corrige la recette ; la version corrigée arrive ensuite dans l’appli.</p>'
 +'<div class="ppr"><button class="g" data-x="close">Annuler</button><button class="b" data-x="send">Envoyer</button></div>'
 +'<p style="text-align:center;margin:12px 0 0"><button class="lk" data-x="edit">Corriger moi-même, ligne par ligne</button></p>')}
function cur(k){var r=R[k];return {n:r.n,t:r.t,i:r.i.map(function(a){var v=sc(k,a);return [a[0],v==null?null:Math.round(v*100)/100,a[2]||"",a[3]]}),s:r.s,src:r.src||null}}
function send(k,msg,mine,cb){var row={appli:APP,plat_id:k,plat_nom:R[k].n,message:msg||"",recette:cur(k),personnes:PP,corrige_par_user:!!mine,foyer:(typeof code=="string"&&code)?code:null};
 if(typeof sb=="undefined"||!sb){cb(null);return}
 try{sb.from("signalements").insert(row).then(function(r){cb(r&&!r.error?1:null)},function(){cb(null)})}catch(e){cb(null)}}
function doSend(k){var m=(dlg.querySelector("#fxm").value||"").trim();body('<div style="text-align:center"><div class="fxspin" aria-hidden="true">📨</div><h2>Envoi…</h2></div>');
 send(k,m,false,function(id){if(!dlg)return;if(id){SG()[k]={at:Date.now(),h:hb(k)};save();view();
  body('<div style="text-align:center"><div style="font-size:46px">✅</div><h2>Signalement envoyé</h2><p class="mt">Merci ! Claude va corriger « '+E(R[k].n)+' ». En attendant, vous pouvez la corriger vous-même.</p></div><div class="ppr"><button class="g" data-x="edit">Corriger moi-même</button><button class="b" data-x="close">OK</button></div>')}
  else body('<h2>Envoi impossible</h2><p class="mt">Le signalement n’est pas parti (pas de connexion, ou appli ouverte hors du site installé). Réessayez plus tard, ou corrigez la recette vous-même.</p><div class="ppr"><button class="g" data-x="close">Fermer</button><button class="b" data-x="edit">Corriger moi-même</button></div>')})}
/* une recette signalée redevient normale dès que sa version de base change (correction de Claude publiée) */
function hb(k){var o=ORIG[k]||R[k],s=JSON.stringify([o.i,o.s]),h=0;for(var j=0;j<s.length;j++)h=(h*31+s.charCodeAt(j))|0;return h}
function check(){var S=(st&&st.o&&st.o.sg)||{},ch=0;Object.keys(S).forEach(function(k){if(!R[k]||S[k].h!=hb(k)||Date.now()-S[k].at>30*864e5){delete S[k];ch=1}});return ch}
function ray(n){n=n.toLowerCase();if(/surgel/.test(n))return "s";if(/\b(pain|baguette|brioche|pita|tortilla|wrap)/.test(n))return "a";
 if(/(beurre|lait|crème|creme|fromage|œuf|oeuf|yaourt|parmesan|gruy|mozza|emmental|comt|ricotta|mascarpone|reblochon|chèvre|feta|cheddar|maroilles)/.test(n))return "c";
 if(/(viande|poulet|volaille|bœuf|boeuf|porc|veau|agneau|lard|jambon|saucisse|poisson|saumon|cabillaud|crevette|gambas|moule|thon|dinde|canard|lapin|chorizo|bacon|steak|haché|escalope|merlu|lieu|truite|pancetta|magret|boudin)/.test(n))return "b";
 if(/(oignon|échalote|ail\b|carotte|poireau|céleri|tomate|courgette|aubergine|poivron|pomme|citron|salade|épinard|chou|brocoli|champignon|haricot vert|persil|ciboulette|basilic|thym|laurier|romarin|coriandre|gingembre|courge|potiron|potimarron|navet|panais|légume|patate|cerfeuil|sauge)/.test(n))return "v";return "e"}
function toast(t){var d=document.createElement("div");d.className="fxto";d.textContent=t;document.body.appendChild(d);setTimeout(function(){d.remove()},2600)}
function act(b){var x=b.dataset.x,k=CURK;
 if(x=="close"){close();return}if(x=="cancel"){cancel();return}if(x=="save"){saveEdit();return}if(x=="send"){doSend(k);return}if(x=="edit"){edit(k);return}
 if(x=="del"){b.parentNode.remove();return}
 if(x=="addi"){var w=document.createElement("div");w.innerHTML=irow(["","","",""]);var r=w.firstChild;dlg.querySelector(".fxi").appendChild(r);r.querySelector(".fn").focus();return}
 if(x=="adds"){var w2=document.createElement("div");w2.innerHTML=srow("");var r2=w2.firstChild;dlg.querySelector(".fxt").appendChild(r2);r2.querySelector("textarea").focus();return}
}
document.addEventListener("click",function(e){var b=e.target.closest("[data-fx]");if(!b)return;var k=st.M&&st.M[st.d];if(!k||!R[k])return;CURK=k;
 if(b.dataset.fx=="sig")sig(k);
 else if(b.dataset.fx=="orig"){if(confirm("Revenir à la recette d’origine ? Votre correction sera effacée.")){delete RC()[k];save();view();toast("Recette d’origine remise")}}},true);
var cs=document.createElement("style");cs.textContent='.fxs{margin:22px 0 6px;text-align:center}.fxbtn{width:100%}.fxb{margin:8px 0;padding:10px 12px;border-radius:10px;background:var(--tint);border-left:4px solid var(--acc);font-size:15px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between}.fxb button{padding:4px 12px;min-height:36px;font-size:14px}'
+'.ppb.fxe{max-width:520px;max-height:90vh;overflow:auto;-webkit-overflow-scrolling:touch}.fxe h3{font-size:16px;color:var(--acc);margin:16px 0 6px}.fxe h3 small{color:var(--mut);font-weight:400}.fxw{width:100%;margin:4px 0 4px}'
+'.fxr{display:flex;gap:6px;align-items:flex-start;margin:0 0 6px}.fxe input,.fxe textarea{font:16px "Nunito Sans",system-ui,sans-serif;padding:8px 9px;border:1px solid var(--ln);border-radius:9px;background:var(--bg);color:var(--ink);min-width:0;box-sizing:border-box}'
+'.fxr .fq{width:58px;flex:none}.fxr .fu{width:70px;flex:none}.fxr .fn{flex:1}.fxr textarea{flex:1;width:100%;resize:vertical}.fxr .xd{flex:none;min-width:40px;min-height:40px;border:0;background:none;color:var(--mut);font-size:18px}.fxe .ft{width:80px}#fxm{width:100%;margin:6px 0 0}.fxor{text-align:center;margin:18px 0 6px}.lk{background:none;border:0;color:var(--acc);text-decoration:underline;font:inherit;font-size:15px;padding:6px;min-height:0}'
+'.fxa{display:inline-block;text-decoration:none;padding:10px 16px;border-radius:999px}.fxe .ppr{position:sticky;bottom:-22px;background:var(--card);padding:10px 0 4px}.fxe .ppr button{flex:1}'
+'.fxspin{font-size:46px;display:inline-block;animation:fxp 1s ease-in-out infinite alternate}@keyframes fxp{from{transform:scale(.85)}to{transform:scale(1.15)}}'
+'.fxto{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:var(--sl,#24302b);color:#fff;padding:10px 18px;border-radius:999px;z-index:60;font-size:15px;box-shadow:0 4px 14px rgba(0,0,0,.3)}'
+'@media (max-width:600px){.fxi .fxr{flex-wrap:wrap;padding-bottom:6px;border-bottom:1px dashed var(--ln)}.fxi .fxr .fn{flex:1 1 100%;order:-1}.fxi .fxr .fu{flex:1}}';
document.head.appendChild(cs);
if(check())save();view();
})();

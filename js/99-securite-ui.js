/* ---------- 99. Sécurité — écrans (activation, connexion), page « Sécurité & utilisateurs », bandeau de droits ---------- */
const SECUI=(function(){
const $=id=>document.getElementById(id),E=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const css=document.createElement('style');css.textContent=`
html:not([data-auth]) body>*:not(#seclock):not(#toast){display:none!important}
#seclock{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto;background:linear-gradient(160deg,#101b2b,#1d2f47);font-family:inherit}
#seclock .sbox{width:min(440px,100%);background:#fff;color:#1b2631;border-radius:14px;padding:22px 22px 18px;box-shadow:0 20px 60px rgba(0,0,0,.45)}
html[data-theme=dark] #seclock .sbox{background:#152234;color:#e6edf5}
#seclock h2{margin:6px 0 4px;font-size:20px}#seclock p{margin:6px 0;line-height:1.45;font-size:14px}#seclock .mut{color:#6b7a89;font-size:12.5px}
#seclock .logo{width:44px;height:44px;border-radius:10px;background:var(--accent,#d9531e);color:#fff;display:grid;place-items:center;font-weight:800;font-size:18px}
#seclock label{display:block;margin:10px 0 3px;font-size:12.5px;font-weight:700}
#seclock input,#seclock select,#seclock textarea{width:100%;box-sizing:border-box;padding:10px 11px;border:1px solid #c3ccd5;border-radius:8px;font-size:16px;background:#fff;color:#1b2631;font-family:inherit}
html[data-theme=dark] #seclock input,html[data-theme=dark] #seclock select,html[data-theme=dark] #seclock textarea{background:#0e1826;color:#e6edf5;border-color:#34465c}
#seclock textarea{min-height:64px;font-family:Consolas,monospace;letter-spacing:.5px}
#seclock .btn{display:block;width:100%;margin-top:14px;padding:11px;border:0;border-radius:9px;background:var(--accent,#d9531e);color:#fff;font-weight:700;font-size:15px;cursor:pointer}
#seclock .lnk{background:none;border:0;color:var(--accent,#d9531e);cursor:pointer;padding:6px 0;font-size:13px;text-decoration:underline;display:block;margin:2px 0}
#seclock .err{color:#c0392b;font-size:13.5px;min-height:18px;margin-top:8px;font-weight:600}#seclock .ok{color:#1e8449;font-weight:600}
#seclock .warn{background:#fff4e0;color:#8a5a00;border:1px solid #f0c36d;border-radius:8px;padding:8px 10px;font-size:13px;margin:8px 0}
#seclock .code{font-family:Consolas,monospace;font-size:20px;letter-spacing:2px;text-align:center;background:#f1f4f7;color:#1b2631;border-radius:8px;padding:12px;margin:10px 0;user-select:all}
#secwho{display:flex;align-items:center;gap:4px;margin:6px 8px 2px;font-size:12px}#secwho .n{flex:1;min-width:0;line-height:1.25}#secwho .n b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#secwho .n span{opacity:.65;font-size:11px}
#secwho button{min-height:0!important;padding:3px 7px!important;font-size:13px}
html[data-dev=tablet] #secwho{flex-direction:column;margin:6px 0}html[data-dev=tablet] #secwho .n{display:none}
#secrights{font-size:12px;margin:-4px 0 10px;display:flex;flex-wrap:wrap;gap:4px;align-items:center}#secrights i{font-style:normal;padding:2px 8px;border-radius:99px;background:rgba(30,132,73,.14);color:#1e8449;font-weight:600}#secrights i.off{background:rgba(128,128,128,.14);color:#7b8794;text-decoration:line-through;font-weight:400}
html[data-theme=dark] #secrights i{color:#5fd08d}
.sect-tabs{display:flex;gap:4px;flex-wrap:wrap;margin-bottom:10px}.sect-tabs button.on{background:var(--accent,#d9531e);color:#fff;border-color:var(--accent,#d9531e)}
.sect-t{width:100%;border-collapse:collapse;font-size:13px}.sect-t th,.sect-t td{padding:6px 8px;border-bottom:1px solid rgba(128,128,128,.25);text-align:left;vertical-align:middle}
.sect-t .c{text-align:center;padding:6px 4px}.scrollx{overflow-x:auto}.sect-t input[type=checkbox]{width:18px;height:18px}.sect-badge{display:inline-block;padding:1px 8px;border-radius:99px;background:rgba(128,128,128,.2);font-size:11.5px}.sect-badge.bad{background:rgba(192,57,43,.18);color:#c0392b}
html:not([data-role=admin]) header .filebtn,html:not([data-role=admin]) #sideacts .filebtn{display:none!important}
@media print{#seclock,#secwho{display:none!important}}`;
document.head.appendChild(css);
let box=null,PREV=null,MSG='';
function ov(html){if(!box){box=document.createElement('div');box.id='seclock';document.body.appendChild(box)}box.style.display='flex';box.innerHTML='<div class="sbox"><div class="logo">FC</div>'+html+'</div>';const f=box.querySelector('input,textarea,select');if(f)setTimeout(()=>{try{f.focus()}catch(e){}},50)}
const hide=()=>{if(box)box.style.display='none'};
const err=t=>{const e=$('secerr');if(e){e.className='err';e.textContent=t}};
const lic=()=>{const l=SEC.licStatus();return l.lic?`Clé n°${l.lic.serial} — valable jusqu’au ${SEC.fmtN(l.lic.exp)}${l.ok?' ('+l.left+' j restants)':''}`:''};
const enter=(id,fn)=>{const e=$(id);if(e)e.onkeydown=ev=>{if(ev.key==='Enter'&&!(ev.target.tagName==='TEXTAREA'&&!ev.ctrlKey&&!ev.metaKey&&false)){ev.preventDefault();fn()}}};

/* ----- Écran 1 : clé d'utilisation ----- */
function sLicence(expired){ov(`<h2>${expired?'Clé d’utilisation expirée':'Activer le site'}</h2>
 <p>${expired?'La clé de ce site est périmée. Entrez une nouvelle clé pour continuer. Vos données sont conservées.':'Ce site s’ouvre avec une <b>clé d’utilisation</b> personnelle.'}</p>
 <label>Clé d’utilisation</label><textarea id="seckey" placeholder="FCH-XXXXXX-XXXXXX-XXXXXX-XXXXXX" autocomplete="off" autocapitalize="characters" spellcheck="false"></textarea>
 <div class="err" id="secerr"></div><button class="btn" onclick="SECUI.doLicence(${expired?1:0})">Activer</button>
 <button class="lnk" onclick="SECUI.pickConfig()">Importer une configuration de sécurité (autre appareil)</button>${expired?'<button class="lnk" onclick="SECUI.boot()">Retour</button>':''}
 <input type="file" id="secfile" accept=".json,application/json" style="display:none" onchange="SECUI.doConfig(event)">`);}
function doLicence(){const r=SEC.activate($('seckey').value);if(!r.ok)return err(r.err);boot()}
function pickConfig(){$('secfile').click()}
function doConfig(ev){const f=ev.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{let o;try{o=JSON.parse(r.result)}catch(e){return err('Fichier illisible.')}
 if(SEC.S.users.length&&!confirm('Remplacer les comptes et droits de cet appareil par ceux du fichier ?'))return;const x=SEC.importConfig(o);if(!x.ok)return err(x.err);boot()};r.readAsText(f);ev.target.value=''}

/* ----- Écran 2 : premier administrateur ----- */
function sFirst(){if(SEC.S.cfg.nopw){SEC.seedProfiles();return boot()}ov(`<h2>Créer l’administrateur</h2><p>Premier lancement : créez le compte <b>Administrateur</b> (tous les droits, gestion des utilisateurs).</p>
 <label>Nom</label><input id="secn" autocomplete="off"><label>Code PIN (4 caractères minimum)</label><input id="secp1" type="password" autocomplete="new-password"><label>Confirmer le code PIN</label><input id="secp2" type="password" autocomplete="new-password">
 <div class="err" id="secerr"></div><button class="btn" onclick="SECUI.doFirst()">Créer et continuer</button><p class="mut">${E(lic())}</p>`);enter('secp2',doFirst)}
function doFirst(){if($('secp1').value!==$('secp2').value)return err('Les deux codes PIN sont différents.');const pin=$('secp1').value,r=SEC.addUser($('secn').value,'admin',pin);if(!r.ok)return err(r.err);
 const code=SEC.newRecovery();FIRST={id:r.u.id,pin};ov(`<h2>Code de secours</h2><p>Notez ce code <b>sur papier</b> et gardez-le en lieu sûr : il permet de réinitialiser le PIN administrateur si vous l’oubliez. Il ne sera plus affiché.</p><div class="code">${code}</div>
 <label style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" id="secck" style="width:auto"> J’ai noté le code de secours</label><div class="err" id="secerr"></div><button class="btn" onclick="if(!document.getElementById('secck').checked)return SECUI.err('Cochez la case après avoir noté le code.');SECUI.openAs()">Continuer</button>`)}
function openAs(){const r=SEC.login(FIRST.id,FIRST.pin);FIRST=null;if(!r.ok)return boot();after()}

/* ----- Écran 3 : connexion ----- */
function pickP(id){const r=SEC.login(id,'');if(!r.ok)return err(r.err);after()}
function sLogin(){const L=SEC.licStatus(),us=SEC.S.users.filter(u=>u.on!==false).sort((a,b)=>SEC.ROLES.findIndex(r=>r[0]===a.role)-SEC.ROLES.findIndex(r=>r[0]===b.role)||a.name.localeCompare(b.name,'fr'));
 if(SEC.S.cfg.nopw){ov(`<h2>Qui utilise le site ?</h2>${MSG?`<div class="warn">${E(MSG)}</div>`:''}<p class="mut">Choisissez votre profil (sans mot de passe). Il détermine ce que vous pouvez saisir, modifier ou supprimer.</p>
  <div style="display:grid;gap:8px;margin:8px 0">${us.map(u=>`<button class="btn sprof" data-role="${u.role}" data-uid="${u.id}" onclick="SECUI.pickP('${u.id}')" style="text-align:left;${PREV===u.id?'outline:2px solid #ffb04a':''}"><b>${E(u.name)}</b><br><small>${E(SEC.roleName(u.role))}</small></button>`).join('')}</div><div class="err" id="secerr"></div>`);MSG='';return}
 ov(`<h2>Connexion</h2>${MSG?`<div class="warn">${E(MSG)}</div>`:''}${L.warn?`<div class="warn">Votre clé expire dans ${L.left} jour(s) (${SEC.fmtN(L.lic.exp)}). Prévoyez une nouvelle clé.</div>`:''}
 <label>Utilisateur</label><select id="secu">${us.map(u=>`<option value="${u.id}" ${PREV===u.id?'selected':''}>${E(u.name)} — ${E(SEC.roleName(u.role))}</option>`).join('')}</select>
 <label>Code PIN</label><input id="secpin" type="password" autocomplete="current-password" inputmode="text"><div class="err" id="secerr"></div>
 <button class="btn" onclick="SECUI.doLogin()">Ouvrir</button><button class="lnk" onclick="SECUI.sRecovery()">Code PIN administrateur oublié</button><button class="lnk" onclick="SECUI.sLicence(0)">Entrer une nouvelle clé d’utilisation</button><p class="mut">${E(lic())}</p>`);enter('secpin',doLogin);MSG=''}
function doLogin(){const r=SEC.login($('secu').value,$('secpin').value);if(!r.ok){$('secpin').value='';return err(r.err)}after()}
function sRecovery(){const ad=SEC.S.users.filter(u=>u.role==='admin');ov(`<h2>PIN administrateur oublié</h2><p>Saisissez le code de secours noté à la création de l’administrateur.</p>
 <label>Compte administrateur</label><select id="secu">${ad.map(u=>`<option value="${u.id}">${E(u.name)}</option>`).join('')}</select><label>Code de secours</label><input id="seccode" autocomplete="off" autocapitalize="characters">
 <label>Nouveau code PIN</label><input id="secp1" type="password" autocomplete="new-password"><div class="err" id="secerr"></div><button class="btn" onclick="SECUI.doRecovery()">Réinitialiser</button><button class="lnk" onclick="SECUI.boot()">Retour</button>`)}
function doRecovery(){const r=SEC.recover($('seccode').value,$('secu').value,$('secp1').value);if(!r.ok)return err(r.err);
 ov(`<h2>PIN réinitialisé</h2><p>Nouveau code de secours (l’ancien n’est plus valable) — à noter :</p><div class="code">${r.newCode}</div><button class="btn" onclick="SECUI.boot()">Se connecter</button>`)}

function after(){hide();PREV=null;chip();try{buildNav();show(active||'dashboard')}catch(e){}}
function boot(){const L=SEC.licStatus();if(!L.ok)return sLicence(L.why==='expired');if(!SEC.S.users.length)return sFirst();SEC.S.maxSeen=Math.max(SEC.S.maxSeen||0,SEC.todayN());SEC.save();sLogin()}
function lock(why){PREV=SEC.user&&SEC.user.id;MSG=why||'';SEC.logout(why||'Verrouillage');const w=$('secwho');if(w)w.style.display='none';boot()}

/* ----- Pastille utilisateur (haut du menu) ----- */
function chip(){let w=$('secwho');if(!w){w=document.createElement('div');w.id='secwho';const a=document.querySelector('aside');a.insertBefore(w,a.firstChild)}
 const u=SEC.user;w.style.display='';w.innerHTML=`<span title="${E(u.name)}">👤</span><div class="n"><b>${E(u.name)}</b><span>${E(SEC.roleName(u.role))}</span></div><button title="Mon compte" onclick="SECTAB_SET('compte');show('secu')">⚙</button><button title="Verrouiller" onclick="SECUI.lock('Session verrouillée')">🔒</button><button title="Changer d’utilisateur" onclick="SECUI.lock('')">⎋</button>`}

/* ----- Bandeau « vos droits » ----- */
function banner(id){let b=$('secrights');if(!b){const t=document.querySelector('.topline');if(!t)return;b=document.createElement('div');b.id='secrights';t.insertAdjacentElement('afterend',b)}
 const gs=SEC.MODGRP[id];if(!SEC.user||!gs){b.style.display='none';return}b.style.display='flex';
 b.innerHTML='<span style="opacity:.7">Vos droits ici :</span>'+gs.map(g=>{const nm=SEC.GROUPS.find(x=>x[0]===g)[1];return(gs.length>1?`<span style="opacity:.7;margin-left:6px">${E(nm)} →</span>`:'')+`<i>👁 consulter</i><i class="${SEC.can(g,'C')?'':'off'}">＋ saisir</i><i class="${SEC.can(g,'U')?'':'off'}">✎ modifier</i><i class="${SEC.can(g,'D')?'':'off'}">🗑 supprimer</i>`}).join('')}

/* ----- Page « Sécurité & utilisateurs » ----- */
let SECTAB='compte',JF={u:'',k:'',deny:false};
window.SECTAB_SET=t=>{SECTAB=t};
function tabs(){const adm=SEC.isAdmin(),mgr=adm||SEC.user.role==='resp',T=[['compte','Mon compte']];if(mgr)T.push(['users','Utilisateurs']);T.push(['droits','Droits par rôle']);if(mgr)T.push(['journal','Journal']);if(!SEC.S.cfg.nopw)T.push(['licence','Licence']);if(adm)T.push(['config','Configuration']);return T}
function render(){const mv=$('modview'),T=tabs();if(!T.some(t=>t[0]===SECTAB))SECTAB='compte';
 mv.innerHTML=`<div class="v2panel"><div class="sect-tabs">${T.map(t=>`<button class="${SECTAB===t[0]?'on':''}" onclick="SECTAB_SET('${t[0]}');SECUI.render()">${t[1]}</button>`).join('')}</div><div id="sectab">${({compte,users,droits,journal,licence,config})[SECTAB]()}</div></div>`}
function compte(){const u=SEC.user;if(SEC.S.cfg.nopw)return`<h3>${E(u.name)} <span class="sect-badge">${E(SEC.roleName(u.role))}</span></h3><p class="muted">Mode local sans mot de passe : le profil se choisit à l’ouverture. Vous pouvez consulter tous les éléments du site ; les droits de saisie, de modification et de suppression dépendent de votre rôle (onglet « Droits par rôle »).</p><div class="toolbar"><button onclick="SECUI.lock('Changement de profil')">⇄ Changer de profil</button></div>`;
 return`<h3>${E(u.name)} <span class="sect-badge">${E(SEC.roleName(u.role))}</span></h3><p class="muted">Vous pouvez consulter tous les éléments du site ; les droits de saisie, de modification et de suppression dépendent de votre rôle (onglet « Droits par rôle »).</p>
 <h3>Changer mon code PIN</h3><div class="dashgrid" style="max-width:420px"><label class="muted">Code PIN actuel<input id="pa" type="password" class="search" style="width:100%"></label><label class="muted">Nouveau code PIN<input id="pb" type="password" class="search" style="width:100%"></label><label class="muted">Confirmer<input id="pc" type="password" class="search" style="width:100%"></label></div>
 <div class="toolbar"><button class="primary" onclick="SECUI.chgPin()">Enregistrer le nouveau PIN</button><button onclick="SECUI.lock('Session verrouillée')">🔒 Verrouiller maintenant</button></div>`}
function chgPin(){const me=SEC.S.users.find(x=>x.id===SEC.user.id);if(SEC.hashPin($('pa').value,me.salt)!==me.hash)return alert('Code PIN actuel incorrect.');if($('pb').value!==$('pc').value)return alert('Les deux nouveaux codes sont différents.');const r=SEC.setPin(me.id,$('pb').value);if(!r.ok)return alert(r.err);toast('Code PIN modifié ✓');render()}
function users(){const adm=SEC.isAdmin(),U=SEC.S.users;
 return`<p class="muted">${adm?'Ajoutez, désactivez ou supprimez les personnes autorisées à utiliser le site.':'Liste des personnes autorisées (modification réservée à l’administrateur).'} Un compte désactivé ne peut plus se connecter mais reste dans le journal.</p>
 <table class="sect-t"><thead><tr><th>Nom</th><th>Rôle</th><th class="c">Actif</th><th>Dernière connexion</th>${adm?'<th></th>':''}</tr></thead><tbody>${U.map(u=>`<tr><td><b>${E(u.name)}</b></td><td>${adm?`<select onchange="SECUI.setRole('${u.id}',this.value)">${SEC.ROLES.map(r=>`<option value="${r[0]}" ${u.role===r[0]?'selected':''}>${r[1]}</option>`).join('')}</select>`:E(SEC.roleName(u.role))}</td><td class="c"><input type="checkbox" ${u.on!==false?'checked':''} ${adm?'':'disabled'} onchange="SECUI.setOn('${u.id}',this.checked)"></td><td>${u.last?new Date(u.last).toLocaleString('fr-FR'):'—'}</td>${adm?`<td style="white-space:nowrap">${SEC.S.cfg.nopw?'':`<button onclick="SECUI.resetPin('${u.id}')">Nouveau PIN</button>`} <button class="danger" onclick="SECUI.delUser('${u.id}')">Supprimer</button></td>`:''}</tr>`).join('')}</tbody></table>
 ${adm?`<h3 style="margin-top:14px">Ajouter une personne</h3><div class="toolbar"><input id="nn" class="search" placeholder="Nom Prénom"><select id="nr">${SEC.ROLES.map(r=>`<option value="${r[0]}" ${r[0]==='op'?'selected':''}>${r[1]}</option>`).join('')}</select>${SEC.S.cfg.nopw?'':'<input id="np" class="search" type="password" placeholder="Code PIN (4 car. min.)">'}<button class="primary" onclick="SECUI.addU()">Ajouter</button></div>`:''}`}
const lastAdmin=id=>{const u=SEC.S.users.find(x=>x.id===id);return u&&u.role==='admin'&&u.on!==false&&SEC.adminsLeft().length<=1};
function addU(){const r=SEC.addUser($('nn').value,$('nr').value,$('np')?$('np').value:'');if(!r.ok)return alert(r.err);toast('Compte créé ✓');render()}
function setRole(id,v){const u=SEC.S.users.find(x=>x.id===id);if(lastAdmin(id)&&v!=='admin'){alert('Il doit rester au moins un administrateur actif.');return render()}SEC.logAdd({t:'sec',m:'Rôle de '+u.name+' : '+SEC.roleName(u.role)+' → '+SEC.roleName(v)});u.role=v;SEC.save();render()}
function setOn(id,v){const u=SEC.S.users.find(x=>x.id===id);if(!v&&lastAdmin(id)){alert('Il doit rester au moins un administrateur actif.');return render()}if(!v&&id===SEC.user.id){alert('Vous ne pouvez pas désactiver votre propre compte.');return render()}u.on=v;SEC.save();SEC.logAdd({t:'sec',m:'Compte '+(v?'activé':'désactivé')+' : '+u.name});render()}
function resetPin(id){const u=SEC.S.users.find(x=>x.id===id),p=prompt('Nouveau code PIN pour '+u.name+' (4 caractères minimum) :');if(p===null)return;const r=SEC.setPin(id,p);if(!r.ok)return alert(r.err);toast('Code PIN modifié ✓')}
function delUser(id){const u=SEC.S.users.find(x=>x.id===id);if(id===SEC.user.id)return alert('Vous ne pouvez pas supprimer votre propre compte.');if(lastAdmin(id))return alert('Il doit rester au moins un administrateur actif.');if(!confirm('Supprimer le compte de '+u.name+' ?\nSon historique reste dans le journal.'))return;SEC.S.users=SEC.S.users.filter(x=>x.id!==id);SEC.save();SEC.logAdd({t:'sec',m:'Compte supprimé : '+u.name});render()}
function droits(){const adm=SEC.isAdmin(),M=SEC.S.matrix,cf=SEC.S.cfg;
 return`<p class="muted">Tous les rôles peuvent <b>consulter</b> tous les éléments. Les cases ci-dessous définissent ce que chaque rôle peut <b>saisir</b> (créer de nouveaux éléments), <b>modifier</b> (éléments existants) et <b>supprimer</b>.${adm?'':' Seul l’administrateur peut changer ces droits.'}</p>
 <div class="scrollx"><table class="sect-t"><thead><tr><th rowspan="2">Rôle</th>${SEC.GROUPS.map(g=>`<th colspan="3" class="c" title="${E(g[2])}">${g[1]}</th>`).join('')}</tr><tr>${SEC.GROUPS.map(()=>'<th class="c">＋</th><th class="c">✎</th><th class="c">🗑</th>').join('')}</tr></thead><tbody>
 ${SEC.ROLES.map(r=>`<tr><td><b>${r[1]}</b></td>${SEC.GROUPS.map(g=>['C','U','D'].map(t=>`<td class="c"><input type="checkbox" ${((M[r[0]]||{})[g[0]]||'').includes(t)||r[0]==='admin'?'checked':''} ${adm&&r[0]!=='admin'?'':'disabled'} onchange="SECUI.setM('${r[0]}','${g[0]}','${t}',this.checked)"></td>`).join('')).join('')}</tr>`).join('')}</tbody></table></div>
 <p class="muted" style="margin-top:8px">＋ saisir · ✎ modifier · 🗑 supprimer. ${SEC.GROUPS.map(g=>`<br><b>${g[1]}</b> : ${E(g[2])}`).join('')}</p>
 <h3>Règles complémentaires</h3><ul class="muted"><li>Un rôle qui ne peut que <b>saisir</b> (opérateur) peut compléter et corriger <b>ce qu’il vient lui-même de créer</b> pendant <input type="number" min="1" max="72" class="search" style="width:70px" value="${cf.ownH}" ${adm?'':'disabled'} onchange="SECUI.setCfg('ownH',this.value)"> heure(s), puis la fiche devient non modifiable pour lui.</li>
 <li>Mode local : <label><input type="checkbox" ${cf.nopw?'checked':''} ${adm?'':'disabled'} onchange="SECUI.setNopw(this.checked)"> sans mot de passe (choix du profil à l’ouverture, pas de clé ni de code PIN)</label>.</li>
 <li>Importer une sauvegarde, réinitialiser un module, gérer les comptes et les droits : <b>administrateur</b> uniquement.</li>
 <li>Verrouillage automatique après <input type="number" min="0" max="240" class="search" style="width:70px" value="${cf.lockMin}" ${adm?'':'disabled'} onchange="SECUI.setCfg('lockMin',this.value)"> minute(s) sans activité (0 = jamais).</li></ul>
 ${adm?'<div class="toolbar"><button onclick="SECUI.resetM()">Rétablir les droits par défaut</button></div>':''}`}
function setM(r,g,t,on){const M=SEC.S.matrix;let s=(M[r]||{})[g]||'';s=s.replace(t,'');if(on)s+=t;s=['C','U','D'].filter(x=>s.includes(x)).join('');M[r]=Object.assign({},M[r],{[g]:s});SEC.save();SEC.logAdd({t:'sec',m:'Droits modifiés : '+SEC.roleName(r)+' / '+g+' = '+(s||'consultation seule')})}
function setNopw(on){if(!SEC.isAdmin())return;if(on){SEC.S.cfg.nopw=true;SEC.save();SEC.logAdd({t:'sec',m:'Mode sans mot de passe activé'});return render()}
 const p=prompt('Pour exiger un code PIN, choisissez d’abord le PIN de votre compte (4 caractères minimum). Les autres comptes devront recevoir un nouveau PIN (onglet Utilisateurs). Une clé d’utilisation sera aussi demandée.');if(p===null)return render();
 const r=SEC.setPin(SEC.user.id,p);if(!r.ok){alert(r.err);return render()}SEC.S.cfg.nopw=false;SEC.save();SEC.logAdd({t:'sec',m:'Mode sans mot de passe désactivé'});toast('Code PIN exigé à la prochaine ouverture');render()}
function setCfg(k,v){SEC.S.cfg[k]=Math.max(0,+v||0);SEC.save();SEC.logAdd({t:'sec',m:'Réglage '+k+' = '+SEC.S.cfg[k]})}
function resetM(){if(!confirm('Rétablir les droits par défaut ?'))return;SEC.S.matrix=SEC.DEFMAT();SEC.save();SEC.logAdd({t:'sec',m:'Droits par défaut rétablis'});render()}
function licence(){const L=SEC.licStatus(),l=L.lic;return`<h3>Clé d’utilisation</h3>${l?`<p>Clé n° <b>${l.serial}</b> — émise le ${SEC.fmtN(l.issued)} — <b>expire le ${SEC.fmtN(l.exp)}</b> ${L.ok?`<span class="sect-badge">${L.left} j restants</span>`:'<span class="sect-badge bad">périmée</span>'}</p>`:'<p>Aucune clé.</p>'}
 ${L.warn?'<p class="warn" style="color:#c0392b"><b>Votre clé expire bientôt.</b> Entrez une nouvelle clé ci-dessous avant l’échéance.</p>':''}
 <div class="toolbar"><input id="lk" class="search" style="min-width:300px" placeholder="Nouvelle clé : FCH-XXXXXX-XXXXXX-XXXXXX-XXXXXX"><button class="primary" onclick="SECUI.newKey()">Remplacer la clé</button></div>
 <p class="muted">Le site ne peut pas vérifier hors connexion qu’une clé n’est pas utilisée sur plusieurs appareils : suivez l’attribution dans votre fichier de clés (numéro de clé ci-dessus).</p>`}
function newKey(){const r=SEC.activate($('lk').value);if(!r.ok)return alert(r.err);toast('Clé enregistrée ✓');render()}
const JK=()=>[...new Set(SEC.LOG.map(e=>e.k).filter(Boolean))].sort();
function jrows(){return SEC.LOG.slice().reverse().filter(e=>(!JF.u||e.u===JF.u)&&(!JF.k||e.k===JF.k)&&(!JF.deny||e.t==='deny')).slice(0,400)}
const jtxt=e=>e.t==='sec'?e.m:`${e.t==='deny'?'REFUSÉ — ':''}${[e.c?'+'+e.c+' ajout(s)':'',e.m?'~'+e.m+' modif.':'',e.d?'−'+e.d+' suppr.':''].filter(Boolean).join(' ')} ${(e.p||[]).slice(0,2).join(', ')}`;
function journal(){const R=jrows(),us=[...new Set(SEC.LOG.map(e=>e.u))].sort();
 return`<div class="toolbar"><select onchange="SECUI.jf('u',this.value)"><option value="">Tous les utilisateurs</option>${us.map(u=>`<option ${JF.u===u?'selected':''}>${E(u)}</option>`).join('')}</select><select onchange="SECUI.jf('k',this.value)"><option value="">Tous les modules</option>${JK().map(k=>`<option ${JF.k===k?'selected':''}>${E(k)}</option>`).join('')}</select><label class="muted"><input type="checkbox" ${JF.deny?'checked':''} onchange="SECUI.jf('deny',this.checked)"> Refus seulement</label><button onclick="SECUI.jx()">⬇ Excel</button>${SEC.isAdmin()?'<button class="danger" onclick="SECUI.jpurge()">Purger</button>':''}</div>
 <p class="muted">${SEC.LOG.length} événement(s) enregistré(s) sur cet appareil. Les modifications successives d’une même personne sur un module sont regroupées par minute.</p>
 <div class="scrollx"><table class="sect-t"><thead><tr><th>Date</th><th>Utilisateur</th><th>Rôle</th><th>Module</th><th>Événement</th></tr></thead><tbody>${R.map(e=>`<tr><td style="white-space:nowrap">${new Date(e.ts).toLocaleString('fr-FR')}</td><td>${E(e.u)}</td><td>${E(SEC.roleName(e.r))}</td><td>${E(e.k||'')}</td><td>${e.t==='deny'?'<span class="sect-badge bad">refusé</span> ':''}${E(jtxt(e).replace('REFUSÉ — ',''))}</td></tr>`).join('')||'<tr><td colspan="5">Aucun événement.</td></tr>'}</tbody></table></div>`}
function jf(k,v){JF[k]=v;render()}
function jx(){const R=jrows().reverse();if(typeof xlsxSave!=='function')return;xlsxSave('Journal_securite_'+todayS(),[{name:'Journal',rows:[['Date','Utilisateur','Rôle','Module','Type','Détail'].map(H)].concat(R.map(e=>[new Date(e.ts).toLocaleString('fr-FR'),e.u,SEC.roleName(e.r),e.k||'',e.t==='deny'?'refusé':e.t==='sec'?'sécurité':'modification',jtxt(e)].map(B))),merges:[],freeze:1,cols:[20,22,20,14,14,70]}])}
function jpurge(){if(!confirm('Purger tout le journal ? Cette action est irréversible (elle sera elle-même enregistrée).'))return;SEC.clearLog();SEC.logAdd({t:'sec',m:'Journal purgé'});SEC.flushLog();render()}
function config(){return`<h3>Configuration de sécurité portable</h3><p class="muted">Les comptes, droits et la clé sont enregistrés <b>sur chaque appareil</b>. Pour avoir les mêmes utilisateurs sur l’iPhone, l’iPad et le PC : exportez la configuration ici, puis importez-la depuis l’écran d’activation de l’autre appareil. Le fichier contient les codes PIN sous forme chiffrée (non lisibles) : gardez-le comme une sauvegarde.</p>
 <div class="toolbar"><button class="primary" onclick="SECUI.cfgOut()">⬇ Exporter la configuration</button><label class="filebtn" style="display:inline-flex">⬆ Importer une configuration<input type="file" accept=".json" onchange="SECUI.cfgIn(event)"></label></div>`}
function cfgOut(){dlFile('FCH_securite_'+todayS()+'.json',SEC.exportConfig());SEC.logAdd({t:'sec',m:'Configuration de sécurité exportée'})}
function cfgIn(ev){readJSON(ev,o=>{if(!confirm('Remplacer les comptes et droits de cet appareil par ceux du fichier ?\nVous serez déconnecté.'))return;const r=SEC.importConfig(o);if(!r.ok)return alert(r.err);lock('Configuration importée : reconnectez-vous.')})}

/* ----- Restrictions sur les fonctions « globales » ----- */
const adminOnly=n=>{const f=window[n];window[n]=function(){if(!SEC.isAdmin()){alert('Réservé à l’administrateur.');return}return f.apply(this,arguments)}};
['importAnyEv','modImport','modReset'].forEach(n=>{if(typeof window[n]==='function')adminOnly(n)});
{const dr=dataRender;dataRender=function(){dr();if(!SEC.isAdmin()){document.querySelectorAll('#modview .filebtn,#modview .danger').forEach(e=>e.remove())}};VIEWS.data=dataRender}

/* ----- Branchement ----- */
NEWV.secu=['Sécurité & utilisateurs','Comptes, droits par rôle, journal de traçabilité, clé d’utilisation. Les rôles : administrateur, responsable qualité, maîtrise qualité, maîtrise atelier, opérateur.'];
VIEWS.secu=render;
{const i=menu.findIndex(m=>m[0]==='aide');menu.splice(i<0?menu.length:i,0,['secu','Sécurité & utilisateurs','🔐']);NAVGRP.secu='Administration'}
{const s=show;show=function(id){s(id);banner(id)}}
return{pickP,setNopw,boot,lock,render,err,doLicence,pickConfig,doConfig,doFirst,openAs,doLogin,sLicence,sRecovery,doRecovery,chgPin,addU,setRole,setOn,resetPin,delUser,setM,setCfg,resetM,newKey,jf,jx,jpurge,cfgOut,cfgIn,chip}})();
window.SECUI=SECUI;
SECUI.boot();

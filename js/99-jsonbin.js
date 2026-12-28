/* ---------- 97. Sauvegarde / partage de la base JSON via JSONBin.io ----------
   Principe : la base (tous les modules choisis) est sérialisée en JSON, compressée (gzip + base64), découpée en morceaux
   (1 morceau = 1 « bin » JSONBin, privé). Le bin principal contient le sommaire (date, appareil, modules, liste des autres bins).
   Un « code de partage » (identifiant du bin principal + clé) permet de brancher un autre appareil en un seul collage.
   Aucune clé n'est dans le programme : elle est saisie par l'utilisateur et gardée dans ce navigateur uniquement.            */
const JBK='fch_jsonbin_v1',JBAPI='https://api.jsonbin.io/v3/b';
const JBDEF=()=>({kt:'access',key:'',bin:'',ids:[],dev:'',sel:null,kb:80,last:'',lastDir:'',withKey:true});
let JB=(()=>{const b=JBDEF();try{const d=JSON.parse(localStorage.getItem(JBK)||'null');if(d&&typeof d==='object')Object.assign(b,d)}catch(e){}if(!b.dev)b.dev=(/iPhone/.test(navigator.userAgent)?'iPhone':/iPad|Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1?'iPad':'PC');return b})();
const JBS={busy:false,msg:'',err:'',sizes:null,remote:null,chk:false};
function jbSave(){try{localStorage.setItem(JBK,JSON.stringify(JB))}catch(e){}}
const jbDemo=()=>!!window.FCH_DEMO;
/* ----- compression ----- */
const jbB64=u8=>{let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)};
const jbU8=b=>{const s=atob(b),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
async function jbGz(str){if(typeof CompressionStream==='undefined')return {enc:'raw',s:str};
 const buf=await new Response(new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer();return {enc:'gz',s:jbB64(new Uint8Array(buf))}}
async function jbUngz(s,enc){if(enc!=='gz')return s;if(typeof DecompressionStream==='undefined')throw Error('Ce navigateur ne sait pas décompresser (mettre à jour iOS / navigateur).');
 return await new Response(new Blob([jbU8(s)]).stream().pipeThrough(new DecompressionStream('gzip'))).text()}
/* ----- données locales ----- */
async function jbLocal(keys){const modules={};for(const k of keys){if(k==='melt'){const m=await MELTDB.get();if(m)modules.melt=m}else if(MODS[k]){try{modules[k]=MODS[k].get()}catch(e){}}}return modules}
async function jbSizes(){const out={};for(const [k] of DATAMODS()){try{const m=await jbLocal([k]);if(!(k in m)){out[k]=0;continue}const g=await jbGz(JSON.stringify(m[k]));out[k]=g.s.length}catch(e){out[k]=0}}JBS.sizes=out;return out}
const jbSel=()=>{const all=DATAMODS().map(x=>x[0]);return (JB.sel&&Array.isArray(JB.sel)?JB.sel.filter(k=>all.includes(k)):all)};
/* ----- API ----- */
const jbHdr=(extra)=>Object.assign({'Content-Type':'application/json',[JB.kt==='master'?'X-Master-Key':'X-Access-Key']:JB.key},extra||{});
async function jbCall(method,url,body,extra){if(!JB.key)throw Error('Clé JSONBin non renseignée.');
 let r;try{r=await fetch(url,{method,headers:jbHdr(extra),body:body?JSON.stringify(body):undefined})}catch(e){throw Error('Connexion impossible (réseau, ou fichier ouvert sans accès à api.jsonbin.io) : '+e.message)}
 let j=null;try{j=await r.json()}catch(e){}
 if(!r.ok)throw Error('JSONBin '+r.status+' : '+((j&&j.message)||r.statusText||'erreur')+(r.status===401||r.status===403?' — vérifiez la clé et ses droits (Read / Update / Create).':r.status===413?' — bin trop gros : réduisez « Taille max par bin » ou les modules.':r.status===429?' — quota de requêtes atteint.':''));
 return j}
const jbCreate=(rec,name)=>jbCall('POST',JBAPI,rec,{'X-Bin-Private':'true','X-Bin-Name':name}).then(j=>j&&j.metadata&&j.metadata.id);
const jbPut=(id,rec)=>jbCall('PUT',JBAPI+'/'+id,rec);
const jbGet=id=>jbCall('GET',JBAPI+'/'+id+'/latest').then(j=>j&&j.record);
/* ----- envoi ----- */
async function jbPush(){if(JBS.busy)return;if(!JB.key){JBS.err='Renseignez d’abord la clé JSONBin.';return jbRender()}
 const keys=jbSel();if(!keys.length){JBS.err='Aucun module sélectionné.';return jbRender()}
 if(!confirm('Envoyer '+keys.length+' module(s) vers JSONBin ?\nLes données de la base partagée seront remplacées par celles de cet appareil.'))return;
 JBS.busy=true;JBS.err='';JBS.msg='Préparation…';jbRender();
 try{const modules=await jbLocal(keys),at=new Date().toISOString(),g=await jbGz(JSON.stringify({modules})),N=Math.max(20,Math.min(95,+JB.kb||80))*1000,parts=[];
  for(let i=0;i<g.s.length;i+=N)parts.push(g.s.slice(i,i+N));if(!parts.length)parts.push('');
  const ids=(JB.ids||[]).slice();let main=JB.bin;
  for(let i=1;i<parts.length;i++){JBS.msg='Envoi '+(i+1)+' / '+parts.length+'…';jbRender();const rec={fch:'jsonbin',v:1,part:i,at,data:parts[i-1+1]};
   if(ids[i-1])await jbPut(ids[i-1],rec);else ids[i-1]=await jbCreate(rec,'FCH part '+(i+1))}
  const head={fch:'jsonbin',v:1,part:0,of:parts.length,enc:g.enc,at,dev:JB.dev||'?',mods:keys,bytes:g.s.length,ids:ids.slice(0,parts.length-1),data:parts[0]};
  JBS.msg='Envoi du bin principal…';jbRender();
  if(main)await jbPut(main,head);else{main=await jbCreate(head,'Fonderie Control Hub');if(!main)throw Error('Création du bin sans identifiant en retour.')}
  JB.bin=main;JB.ids=ids.slice(0,parts.length-1);JB.last=at;JB.lastDir='push';jbSave();JBS.remote={at,dev:head.dev,mods:keys,bytes:g.s.length,of:parts.length};
  JBS.msg='✔ Envoyé : '+keys.length+' module(s), '+Math.round(g.s.length/1024)+' Ko compressés en '+parts.length+' bin(s).'}
 catch(e){JBS.err=e.message;JBS.msg=''}
 JBS.busy=false;jbRender()}
/* ----- lecture ----- */
async function jbFetch(){const head=await jbGet(JB.bin);if(!head||head.fch!=='jsonbin')throw Error('Ce bin ne contient pas une base Fonderie Control Hub.');
 let s=head.data||'';for(let i=0;i<(head.ids||[]).length;i++){JBS.msg='Lecture '+(i+2)+' / '+head.of+'…';jbRender();const p=await jbGet(head.ids[i]);if(!p||p.at!==head.at)throw Error('Les morceaux ne sont pas à la même version : une synchronisation est en cours ailleurs, réessayez dans un instant.');s+=p.data}
 const txt=await jbUngz(s,head.enc);return {head,obj:JSON.parse(txt)}}
async function jbCheck(quiet){if(!JB.bin||!JB.key||JBS.busy)return;try{const h=await jbGet(JB.bin);if(h&&h.fch==='jsonbin')JBS.remote={at:h.at,dev:h.dev,mods:h.mods,bytes:h.bytes,of:h.of};JBS.err=''}catch(e){if(!quiet)JBS.err=e.message}JBS.chk=true;jbRender()}
async function jbPull(mode){if(JBS.busy)return;if(!JB.bin||!JB.key){JBS.err='Renseignez la clé et l’identifiant du bin (ou collez un code de partage).';return jbRender()}
 JBS.busy=true;JBS.err='';JBS.msg='Lecture de JSONBin…';jbRender();
 try{const {head,obj}=await jbFetch(),keys=jbSel().filter(k=>obj.modules&&k in obj.modules);JBS.busy=false;
  if(!keys.length){JBS.msg='';JBS.err='Aucun des modules sélectionnés n’est présent dans la base distante.';return jbRender()}
  const when=(head.at||'').replace('T',' ').slice(0,16);
  if(!confirm((mode==='merge'?'FUSIONNER':'REMPLACER')+' sur cet appareil les modules suivants par la base JSONBin du '+when+' (envoyée par « '+(head.dev||'?')+' ») ?\n\n'+keys.join(', ')+'\n\n'+(mode==='merge'?'Seuls les éléments manquants sont ajoutés (CSR, audits, séries, ILFC…). Les autres modules ne sont pas modifiés.':'Une copie de sécurité JSON de vos données actuelles va d’abord être téléchargée.')))return jbRender();
  await exportAll();
  if(mode==='merge'){const sub={};keys.forEach(k=>sub[k]=obj.modules[k]);const rep=mergeApply({modules:sub},'local');buildNav();alert('Fusion terminée :\n'+(rep.join('\n')||'rien à fusionner (modules non fusionnables : utilisez « Remplacer »)'))}
  else{const P=keys.map(k=>[k,obj.modules[k]]);await applyPlan(P)}
  JB.last=head.at;JB.lastDir='pull';jbSave();JBS.remote={at:head.at,dev:head.dev,mods:head.mods,bytes:head.bytes,of:head.of};JBS.msg='✔ Récupéré ('+keys.length+' module(s)) — base du '+when+'.';
 }catch(e){JBS.err=e.message;JBS.msg=''}
 JBS.busy=false;if(active==='data')jbRender()}
async function jbNew(){if(JBS.busy)return;if(!JB.key){JBS.err='Renseignez d’abord la clé JSONBin.';return jbRender()}
 if(JB.bin&&!confirm('Une base est déjà liée à cet appareil. Créer une NOUVELLE base partagée (l’ancienne n’est pas supprimée) ?'))return;
 JB.bin='';JB.ids=[];jbSave();await jbPush()}
/* ----- code de partage ----- */
const jbCode=()=>{if(!JB.bin)return '';const o={b:JB.bin,t:JB.kt};if(JB.withKey)o.k=JB.key;return 'FCHJB1.'+btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
function jbParse(c){c=String(c||'').trim();const m=c.match(/FCHJB1\.[A-Za-z0-9_-]+/);if(!m)return null;let s=m[0].slice(7).replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';try{const o=JSON.parse(decodeURIComponent(escape(atob(s))));return o&&o.b?o:null}catch(e){return null}}
function jbLink(){const c=jbCode();if(!c)return '';return /^https?:/.test(location.protocol)?location.origin+location.pathname+'#jb='+c:c}
function jbUse(c){const o=jbParse(c);if(!o){JBS.err='Code de partage non reconnu.';return jbRender()}
 JB.bin=o.b;JB.ids=[];if(o.t)JB.kt=o.t;if(o.k)JB.key=o.k;jbSave();JBS.err='';JBS.msg='✔ Base liée'+(o.k?'':' — il reste à saisir la clé JSONBin.');JBS.remote=null;jbRender();if(JB.key)jbCheck()}
function jbCopy(id){const e=document.getElementById(id);if(!e)return;e.select&&e.select();try{navigator.clipboard.writeText(e.value).then(()=>toast('Copié'),()=>{document.execCommand('copy');toast('Copié')})}catch(x){try{document.execCommand('copy');toast('Copié')}catch(y){}}}
function jbSet(f,v){JB[f]=v;jbSave()}
function jbTog(k,on){const s=jbSel().filter(x=>x!==k);if(on)s.push(k);JB.sel=s;jbSave();jbRender()}
function jbUnlink(){if(!confirm('Délier cet appareil de la base JSONBin ? (la base distante n’est pas supprimée)'))return;JB.bin='';JB.ids=[];JB.last='';jbSave();JBS.remote=null;JBS.msg='';jbRender()}
function jbForget(){if(!confirm('Effacer la clé JSONBin enregistrée sur cet appareil ?'))return;JB.key='';jbSave();jbRender()}
/* ----- affichage ----- */
const jbKo=n=>n?(n<1024?n+' o':Math.round(n/1024)+' Ko'):'—';
function jbHtml(){
 if(jbDemo())return `<div class="v2panel" id="jbpanel"><h3>Sauvegarde et partage JSONBin</h3><p class="muted">Indisponible dans la version de démonstration (les données ne sont pas conservées). Utilisez le fichier complet.</p></div>`;
 const mods=DATAMODS(),sel=jbSel(),sz=JBS.sizes,tot=sz?sel.reduce((a,k)=>a+(sz[k]||0),0):0,nb=tot?Math.ceil(tot/((+JB.kb||80)*1000)):0,R=JBS.remote,code=jbCode(),link=jbLink();
 const rem=R?`<p>Base distante : <b>${esc((R.at||'').replace('T',' ').slice(0,16))}</b> · envoyée par <b>${esc(R.dev||'?')}</b> · ${jbKo(R.bytes)} compressés (${R.of||1} bin) · ${(R.mods||[]).length} module(s)${JB.last&&R.at&&R.at>JB.last?' · <b style="color:#ffb04a">plus récente que votre dernière synchronisation</b>':(R.at&&R.at===JB.last?' · <span style="color:#6fd38a">identique à votre copie</span>':'')}</p>`:'';
 return `<div class="v2panel" id="jbpanel"><h3>Sauvegarde et partage via JSONBin.io</h3>
 <p class="muted">Envoie la base (JSON compressé) vers votre compte <a href="https://jsonbin.io" target="_blank" rel="noopener">JSONBin.io</a> et génère un <b>code / lien unique</b> à coller sur un autre appareil (PC, iPhone, iPad) pour récupérer la même base. Seul ce panneau accède à Internet ; le reste du Hub reste hors ligne.</p>
 <div class="muted" style="border:1px solid #ffb04a;border-radius:8px;padding:8px;margin:6px 0">⚠ La base contient des données professionnelles et parfois personnelles (noms, clients, audits). Les bins créés sont <b>privés</b>, mais quiconque possède le code avec la clé peut lire et modifier la base. N’utilisez <b>pas la Master Key</b> pour partager : créez dans JSONBin une <b>Access Key</b> limitée (Create, Read, Update) et partagez celle-ci. Pour une base partagée, vérifiez l’accord de votre société (hébergement externe).</div>
 <div class="toolbar" style="flex-wrap:wrap;gap:8px"><label class="muted">Type de clé <select onchange="jbSet('kt',this.value)"><option value="access"${JB.kt==='access'?' selected':''}>Access Key (recommandé)</option><option value="master"${JB.kt==='master'?' selected':''}>Master Key</option></select></label>
 <label class="muted">Clé <input type="password" id="jbkey" value="${escAttr(JB.key)}" placeholder="$2a$10$…" style="min-width:230px" onchange="jbSet('key',this.value.trim())" autocomplete="off"></label>
 <label class="muted">Cet appareil <input value="${escAttr(JB.dev)}" style="width:90px" onchange="jbSet('dev',this.value.trim())"></label>
 <label class="muted">Taille max / bin (Ko) <input type="number" min="20" max="95" value="${JB.kb}" style="width:64px" onchange="jbSet('kb',+this.value||80);jbRender()"></label>
 ${JB.key?'<button onclick="jbForget()">Oublier la clé</button>':''}</div>
 <p class="muted">Bin lié : <b>${JB.bin?esc(JB.bin):'aucun'}</b>${JB.last?' · dernière synchronisation : '+esc(JB.last.replace('T',' ').slice(0,16))+' ('+(JB.lastDir==='push'?'envoi':'récupération')+')':''} ${JB.bin?'<button onclick="jbUnlink()">Délier</button>':''}</p>
 <details${sel.length&&!sz?'':' open'} style="margin:6px 0"><summary style="cursor:pointer;font-weight:700">Modules à synchroniser (${sel.length}/${mods.length})${tot?' — ≈ '+jbKo(tot)+' compressés, '+nb+' bin(s)':''}</summary>
 <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:2px 10px;margin-top:6px">${mods.map(([k,n])=>`<label class="muted" style="display:flex;gap:6px;align-items:flex-start"><input type="checkbox" ${sel.includes(k)?'checked':''} onchange="jbTog('${k}',this.checked)"><span><b>${esc(k)}</b>${sz&&sz[k]?' <i>('+jbKo(sz[k])+')</i>':''}</span></label>`).join('')}</div>
 <div class="toolbar" style="margin-top:6px"><button onclick="jbSizes().then(jbRender)">Calculer les tailles</button><button onclick="JB.sel=null;jbSave();jbRender()">Tout cocher</button><button onclick="JB.sel=['csr','audit','ilfc'].filter(k=>MODS[k]);jbSave();jbRender()">Léger : CSR, audits, ILFC</button></div></details>
 <div class="toolbar" style="flex-wrap:wrap"><button class="primary" ${JBS.busy?'disabled':''} onclick="${JB.bin?'jbPush()':'jbNew()'}">⬆ ${JB.bin?'Envoyer vers JSONBin':'Créer la base partagée et envoyer'}</button>
 ${JB.bin?`<button ${JBS.busy?'disabled':''} onclick="jbPull('replace')">⬇ Récupérer (remplacer)</button><button ${JBS.busy?'disabled':''} onclick="jbPull('merge')">⇄ Récupérer et fusionner</button><button ${JBS.busy?'disabled':''} onclick="jbCheck()">↻ Vérifier la base distante</button><button ${JBS.busy?'disabled':''} onclick="jbNew()">Nouvelle base</button>`:''}</div>
 ${JBS.msg?`<p style="color:#6fd38a">${esc(JBS.msg)}</p>`:''}${JBS.err?`<p style="color:#ff7a7a">⚠ ${esc(JBS.err)}</p>`:''}${rem}
 ${JB.bin?`<h4>Lien / code de partage</h4><label class="muted"><input type="checkbox" ${JB.withKey?'checked':''} onchange="jbSet('withKey',this.checked);jbRender()"> inclure la clé dans le code (un seul collage suffit ; sinon l’autre appareil devra saisir la clé)</label>
 <div class="toolbar"><input id="jbcode" readonly value="${escAttr(link)}" style="flex:1;min-width:220px"><button onclick="jbCopy('jbcode')">Copier</button></div>
 <p class="muted">${/^https?:/.test(location.protocol)?'Ouvrir ce lien sur un autre appareil branche directement la base.':'Fichier ouvert en local : copiez le code et collez-le dans « Brancher un code » sur l’autre appareil.'}</p>`:''}
 <h4>Brancher un code reçu</h4><div class="toolbar"><input id="jbin" placeholder="FCHJB1.…" style="flex:1;min-width:220px"><button onclick="jbUse(document.getElementById('jbin').value)">Brancher</button></div>
 <p class="muted">Conseil d’usage : « Récupérer » en arrivant, « Envoyer » en partant. Les deux appareils ne doivent pas saisir en même temps : le dernier envoi remplace la base partagée (« Récupérer et fusionner » complète CSR, audits, séries, ILFC sans rien effacer). Les limites du plan gratuit (taille d’un bin, nombre de requêtes) sont fixées par JSONBin : si l’envoi est refusé, réduisez la taille par bin ou les modules.</p></div>`}
function jbRender(){const e=document.getElementById('jbpanel');if(!e)return;const ae=document.activeElement;if(ae&&e.contains(ae)&&/INPUT/.test(ae.tagName)&&ae.type!=='checkbox'&&ae.id!=='jbin')try{ae.blur()}catch(x){}const v=(document.getElementById('jbin')||{}).value;e.outerHTML=jbHtml();const n=document.getElementById('jbin');if(n&&v)n.value=v}
{const d0=dataRender;dataRender=function(){d0();const mv=document.getElementById('modview');if(mv)mv.insertAdjacentHTML('beforeend',jbHtml());if(!jbDemo()&&JB.bin&&JB.key&&!JBS.chk)jbCheck(true)};VIEWS.data=dataRender}
/* lien reçu (#jb=CODE) : proposition de brancher la base après connexion */
(function(){const m=(location.hash||'').match(/jb=(FCHJB1\.[A-Za-z0-9_-]+)/);if(!m||jbDemo())return;let n=0;const t=setInterval(()=>{n++;const logged=typeof SEC==='undefined'||!!(SEC&&SEC.user);if(logged){clearInterval(t);try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
  if(confirm('Brancher cet appareil sur la base partagée JSONBin du lien reçu ?\n(Rien n’est modifié tant que vous ne cliquez pas sur « Récupérer ».)')){const o=jbParse(m[1]);if(o){JB.bin=o.b;JB.ids=[];if(o.t)JB.kt=o.t;if(o.k)JB.key=o.k;jbSave();JBS.chk=false;show('data')}}}else if(n>240)clearInterval(t)},1000)})();

/* ---------- 99. Import / export uniformisés (tout le site) ---------- */
/* Un seul geste : « Exporter tout » et « Importer » (le type de fichier est détecté : sauvegarde globale, un module, ou export MeltAnalytics). */
const MELTDB={
 open:()=>new Promise((ok,ko)=>{const q=indexedDB.open('meltanalytics3',1);q.onupgradeneeded=()=>q.result.createObjectStore('s');q.onsuccess=()=>ok(q.result);q.onerror=()=>ko(q.error)}),
 async get(){try{const db=await this.open();return await new Promise((ok,ko)=>{const r=db.transaction('s').objectStore('s').get('D');r.onsuccess=()=>ok(r.result||null);r.onerror=()=>ko(r.error)})}catch(e){return null}},
 async set(d){const db=await this.open();await new Promise((ok,ko)=>{const t=db.transaction('s','readwrite');d===null?t.objectStore('s').delete('D'):t.objectStore('s').put(d,'D');t.oncomplete=ok;t.onerror=()=>ko(t.error)});
  if(d===null)try{FCHPUB.del('fch_melt_sum');FCHPUB.del('fch_melt_prod')}catch(e){}
  Object.keys(MELT).forEach(k=>{const f=document.getElementById('if_'+k);if(f){f.srcdoc='';f.remove()}})}};
const DATAMODS=()=>Object.keys(MODS).map(k=>[k,MODS[k].n]).concat([['melt','MeltAnalytics — coulées, rebuts, OF, temps (Rebut / Avancement OF / Temps)']]);
const dnow=()=>new Date().toISOString();
async function exportAll(){const modules={};for(const k in MODS)modules[k]=MODS[k].get();const m=await MELTDB.get();if(m)modules.melt=m;
 dlFile(`FCH_complet_${today()}.json`,{app:'Fonderie Control Hub',version:5,format:'bundle',exportedAt:dnow(),modules});toast('Sauvegarde complète téléchargée'+(m?' (avec MeltAnalytics)':''))}
async function modExport(k){const d=k==='melt'?await MELTDB.get():MODS[k].get();if(k==='melt'&&!d){toast('MeltAnalytics : aucune donnée à exporter');return}
 dlFile(`FCH_${k}_${today()}.json`,{app:'Fonderie Control Hub',version:5,module:k,exportedAt:dnow(),data:d});toast('Export « '+k+' » téléchargé')}
/* détection : renvoie [[module, données], …] */
function planOf(o,only){const P=[];
 if(o&&o.modules){for(const k in o.modules)if(k==='melt'||MODS[k])P.push([k,o.modules[k]])}
 else if(o&&o.module&&(o.module==='melt'||MODS[o.module]))P.push([o.module,o.data]);
 else if(o&&o.app==='MeltAnalytics'&&o.data)P.push(['melt',o.data]);
 else if(o&&(Array.isArray(o)||o.sheets))P.push(['hub',o]);
 else if(o&&(o.circ||o.ALL))P.push(['spc',o]);
 else if(o&&(o.observations||o.mesures))P.push(['defectlab',o]);
 return only?P.filter(p=>p[0]===only):P}
async function applyPlan(P){const ok=[],ko=[];for(const [k,d] of P){try{if(k==='melt'){if(!d||typeof d!=='object'||!('C' in d||'O' in d||'S' in d))throw Error('format MeltAnalytics inconnu');await MELTDB.set(d)}else MODS[k].set(d);ok.push(k)}catch(e){ko.push(k+' ('+e.message+')')}}
 if(ko.length)alert('Non importé : '+ko.join(', '));toast(ok.length?'Import terminé : '+ok.join(', '):'Aucun module importé');buildNav();show(active)}
function importAnyEv(ev,only){readJSON(ev,o=>{const P=planOf(o,only);if(!P.length)throw new Error(only?'Ce fichier ne contient pas le module « '+only+' »':'Format JSON non reconnu');
 if(!confirm('Remplacer les données actuelles de : '+P.map(p=>p[0]).join(', ')+' ?\n\nPensez à exporter d’abord si vous n’êtes pas sûr.'))return;applyPlan(P)})}
function modImport(k,ev){importAnyEv(ev,k)}
{const reset=k=>{if(!confirm('Effacer les données du module « '+k+' » ?'))return;if(k==='melt'){MELTDB.set(null).then(()=>{toast('MeltAnalytics réinitialisé');show(active)})}else{MODS[k].reset();toast('Module réinitialisé');show(active)}};window.modReset=reset}
dataRender=function(){const row=([k,n])=>`<tr><td><b>${k}</b></td><td>${n}</td><td style="white-space:nowrap"><button onclick="modExport('${k}')" title="Exporter ce module">⬇</button> <label class="filebtn" title="Importer dans ce module">⬆<input type="file" accept=".json" onchange="modImport('${k}',event)"></label> <button class="danger" onclick="modReset('${k}')" title="Réinitialiser">✕</button></td></tr>`;
 document.getElementById('modview').innerHTML=`<div class="v2panel"><h3>Sauvegarde et restauration</h3>
 <p class="muted">Tout est enregistré dans ce navigateur, hors ligne. Une sauvegarde = un fichier JSON qui contient <b>tous les modules, MeltAnalytics compris</b>. Pour restaurer ou changer d’appareil : « Importer » (le type de fichier est reconnu automatiquement).</p>
 <div class="toolbar"><button class="primary" onclick="exportAll()">⬇ Exporter tout</button><label class="filebtn">⬆ Importer un fichier<input type="file" accept=".json,application/json" onchange="importAnyEv(event)"></label></div>
 <details style="margin-top:12px"><summary style="cursor:pointer;font-weight:700">Par module (export / import / remise à zéro)</summary><table style="width:100%;margin-top:6px"><tbody>${DATAMODS().map(row).join('')}</tbody></table></details>
 <details style="margin-top:8px"><summary style="cursor:pointer;font-weight:700">Exports Excel</summary><div class="toolbar" style="margin-top:6px"><button onclick="exportXlsx('cp')">Plan de surveillance</button><button onclick="exportXlsx('amdec')">AMDEC</button><button onclick="exportXlsx('flow')">Process Flow</button><button onclick="exportXlsx('ilfc')">ILFC</button><button class="primary" onclick="exportXlsx('all')">Classeur unique</button><button onclick="exportXlsx('allv5')">Suivis : CSR, audits, mesures</button></div></details>
 <p class="muted" style="margin-top:12px">Confidentialité : une politique de sécurité interdit toute requête réseau ; rien ne quitte cet ordinateur.</p></div>`};
VIEWS.data=dataRender;
/* libellés uniformes dans l'en-tête */
document.querySelectorAll('header .actions button,header .actions label,#sideacts button,#sideacts label').forEach(e=>{const t=e.textContent;if(/Export global/.test(t))e.childNodes[0].textContent='⬇ Exporter tout';if(/Import JSON/.test(t))e.childNodes[0].textContent='⬆ Importer'});

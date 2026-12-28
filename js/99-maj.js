/* ---------- 99. « Mises à jour » : un seul écran pour tous les imports ----------
   Dépose de plusieurs fichiers à la fois (Excel, CSV, JSON) : le type est reconnu et dirigé vers le bon module.
   Les sources qui demandent un réglage (colonnes à associer) s'ouvrent dans leur module. */
const MAJK='fch_maj_v1';
let MAJ=(()=>{try{const d=JSON.parse(localStorage.getItem(MAJK)||'null');if(d&&Array.isArray(d.log))return d}catch(e){}return {log:[]}})();
const majSave=()=>{MAJ.log=MAJ.log.slice(0,40);try{localStorage.setItem(MAJK,JSON.stringify(MAJ))}catch(e){}};
const MAJS={busy:false,res:[]};
const majNow=()=>new Date().toISOString().slice(0,16).replace('T',' ');
const majLog=(src,f,msg)=>{MAJ.log.unshift({t:majNow(),src,f,msg:String(msg).split('\n')[0].slice(0,160)});majSave()};
const majAgo=t=>{if(!t)return '—';const d=typeof t==='number'?new Date(t):new Date(t);if(isNaN(d))return '—';const n=Math.floor((Date.now()-d)/864e5);return d.toISOString().slice(0,10).split('-').reverse().join('/')+(n>0?' (il y a '+n+' j)':' (aujourd’hui)')};
const majLS=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
/* appel d'un import existant sans qu'il redessine son module ni ouvre de fenêtre */
async function majQuiet(fn){const al=window.alert,r1=window.emRender,r2=window.vrRender,r3=window.rgRender,msgs=[];window.alert=m=>msgs.push(String(m));window.emRender=()=>{};window.vrRender=()=>{};window.rgRender=()=>{};
 try{const out=await fn();return {out,msgs}}finally{window.alert=al;window.emRender=r1;window.vrRender=r2;window.rgRender=r3}}
/* reconnaissance d'un fichier */
async function majDetect(f){const n=f.name;
 if(/\.json$/i.test(n)){let o=null;try{o=JSON.parse(await f.text())}catch(e){}return o&&o.app==='MeltAnalytics'?{k:'melt'}:{k:'json',o}}
 if(!/\.xls[xm]$/i.test(n))return {k:'melt?'};
 const buf=await f.arrayBuffer(),names=await ofReadXlsx(buf,{list:1});
 if(names.some(x=>typeof vrRegSector==='function'&&vrRegSector(x))&&names.some(x=>/fusion|parach|noy/i.test(x)))return {k:'vrs',buf,names};
 if(names.some(x=>/^tableau synth/i.test(x.trim())))return {k:'rf',buf,names};
 if(names.some(x=>/^saisie$/i.test(x.trim())))return {k:'emec',buf,names};
 if(names.some(x=>x.trim().toUpperCase()==='OP'))return {k:'mx',buf,names};
 if(names.some(x=>/^bdd|^base[ _]/i.test(x.trim())))return {k:'melt',names};
 return {k:'melt?',names};}
async function majOne(f){const d=await majDetect(f),R={f:f.name,k:d.k,ok:false,msg:''};
 try{
  if(d.k==='json'){const o=d.o||JSON.parse(await f.text()),P=planOf(o);if(!P.length)throw Error('format JSON non reconnu');
   if(!confirm('« '+f.name+' » : remplacer les données actuelles de\n'+P.map(p=>p[0]).join(', ')+' ?'))throw Error('annulé');
   await applyPlan(P);R.ok=true;R.msg='Sauvegarde JSON appliquée : '+P.map(p=>p[0]).join(', ');R.k='JSON'}
  else if(d.k==='vrs'){const q=await majQuiet(()=>vrRegImport(d.buf,d.names));R.ok=true;R.msg=q.out;R.k='Registre VRS'}
  else if(d.k==='emec'){const q=await majQuiet(()=>emImpFile({files:[f],value:''}));R.ok=true;R.msg=q.msgs.join('\n')||'Essais importés';R.k='Essais mécaniques'}
  else if(d.k==='rf'){const q=await majQuiet(()=>rgImportFile(f,new Date().getFullYear()-2));R.ok=true;R.msg=q.out;R.k='Registre des remarques fab.'}
  else if(d.k==='mx'){const q=await majQuiet(()=>mxImportFile(f));R.ok=true;R.msg=q.out;R.k='Matrice de polyvalence'}
  else if(d.k==='melt'||d.k==='melt?'){const m=await majMelt([f]);if(d.k==='melt?'&&/^0 nouveaux, 0 modifiés, 0 inchangés/.test(m))throw Error('fichier non reconnu (ni MeltAnalytics ni autre module) — utilisez la tuile du module concerné (colonnes à associer)');R.ok=true;R.msg='Bilan : '+m;R.k='MeltAnalytics'}
 }catch(e){R.msg=e.message}
 majLog(R.k,f.name,(R.ok?'✔ ':'✖ ')+R.msg);return R}
async function majFiles(list){const fl=[...(list||[])];if(!fl.length||MAJS.busy)return;MAJS.busy=true;MAJS.res=[];majRender();
 for(const f of fl){await new Promise(r=>setTimeout(r,20));MAJS.res.push(await majOne(f));majRender()}
 MAJS.busy=false;try{buildNav()}catch(e){}majRender()}
/* MeltAnalytics : l'import passe par une instance cachée de Melt (mêmes règles que son bouton « Importer Excel / JSON ») */
async function majMelt(files){const f=document.createElement('iframe');f.style.cssText='position:fixed;left:-9999px;top:0;width:1200px;height:800px;border:0';f.srcdoc=srcOf('ofav');document.body.appendChild(f);
 try{let n=0;while(!(f.contentWindow&&f.contentWindow.fchImport)){await new Promise(r=>setTimeout(r,100));if(++n>150)throw Error('MeltAnalytics n’a pas démarré')}
  const m=await f.contentWindow.fchImport(files);
  try{Object.keys(MELT).forEach(k=>{const x=document.getElementById('if_'+k);if(x){x.srcdoc='';x.remove()}})}catch(e){}try{_mp=null}catch(e){}
  return m||'terminé'}finally{try{f.remove()}catch(e){}}}
/* tuile d'une source : état, fichier à déposer, bouton d'ouverture */
function majTiles(){const mp=(()=>{try{return JSON.parse(FCHPUB.get('fch_melt_prod')||'null')||{}}catch(e){return {}}})(),mx=(majLS('fch_comp_v1')||{}).mx,vr=window.VR&&VR.recs?VR.recs:[],em=window.EM&&EM.rows?EM.rows:[];
 const lastVr=vr.length?vr.reduce((a,r)=>r.d>a?r.d:a,''):'',lastEm=em.length?em[em.length-1].d:'';
 const T=[
 ['Registre VRS (Excel .xlsm)',`${vr.length} audit(s) · dernier : ${lastVr||'—'}`,'Fichier Registre_VRS… (une feuille par secteur) : nouveaux audits ajoutés, modifiés mis à jour, aucun doublon.','file','vrs'],
 ['Essais mécaniques (Excel, feuille Saisie)',`${em.length} essai(s) · dernier : ${lastEm||'—'} · import : ${majAgo(window.EM&&EM.upd)}`,'Classeur Essais_mecaniques : ajoute les nouveaux essais (déjà présents ignorés).','file','emec'],
 ['MeltAnalytics (rebuts, OF, temps)',`Dernière synchro parachèvement / contrôle : ${majAgo(mp.upd)}`,'Déposez ici les exports IFS / QAD (Excel, CSV) ou le JSON Melt : importés comme dans MeltAnalytics (nouveaux / modifiés / inchangés). Le Hub en déduit parachèvement, contrôle qualité, rebuts et temps.','melt','ofav'],
 ['Registre des remarques de fabrication',`${(window.RG&&RG.rows||[]).length} remarque(s) · import : ${majAgo(window.RG&&RG.ts)}`,'Fichier registre, feuille « Tableau synthèse » (soldées des 2 dernières années conservées).','file','rf'],
 ['Matrice de polyvalence (feuille OP)',mx?`${mx.ppl.length} personne(s), ${mx.postes.length} poste(s) · ${majAgo(mx.ts)}`:'Aucune matrice importée','Données personnelles : réservé aux personnes habilitées.','file','mx'],
 ['Suivi des OF (pièces type / pré-série)','Import Excel / CSV avec association des colonnes','S’ouvre dans le module (choix des colonnes).','open',['ofdev','ofImportStart']],
 ['Remarques de fabrication (saisies)','Import Excel / CSV avec association des colonnes','S’ouvre dans le module (choix des colonnes).','open',['rfab','rfImportStart']],
 ['Fusion / coulée',`${(window.FU&&FU.fus||[]).length} fiche(s)`,'Import des fiches de coulée (glisser-déposer dans l’onglet Import).','open',['fusion']],
 ['Comité qualité · livraisons mensuelles','Suivis, actions, pièces livrées par client','Import Excel / CSV dans les onglets du comité.','open',['comite']],
 ['Demandes de prix, Trial, Issulab','Outils intégrés (DDPlab, Trial, Issulab)','Leurs exports JSON se déposent ci-dessus ou dans le module.','open',['ddplab']],
 ['Base partagée JSONBin',jbOn()?'Dernière synchro : '+majAgo(JB.last):'Non configurée','Récupérer la base d’un autre appareil (PC / iPhone / iPad).','open',['data']]];
 return T.map((t,i)=>{const [n,st,h,kind,arg]=t;let btn='';
  if(kind==='file'||kind==='melt')btn=`<label class="filebtn">⬆ Choisir le fichier<input type="file" accept="${kind==='melt'?'.xlsx,.xlsm,.csv,.json':'.xlsx,.xlsm'}" ${kind==='melt'?'multiple ':''}hidden onchange="majFiles(this.files);this.value=''"></label>`;
  else btn=`<button onclick="majGo(${i})">Ouvrir →</button>`;
  return `<div class="dashbox"><h3>${esc(n)}</h3><p><b>${esc(st)}</b></p><p class="muted">${esc(h)}</p><div class="toolbar">${btn}</div></div>`}).join('')+''}
const jbOn=()=>typeof JB!=='undefined'&&!!JB.bin;
function majGo(i){const t=[null,null,['ofav'],null,null,['ofdev','ofImportStart'],['rfab','rfImportStart'],['fusion'],['comite'],['ddplab'],['data']][i];if(!t)return;show(t[0]);if(t[1]&&typeof window[t[1]]==='function')try{window[t[1]]()}catch(e){}}
function majStore(){let tot=0;const L=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i),n=(k.length+(localStorage.getItem(k)||'').length)*2;tot+=n;L.push([k,n])}}catch(e){}L.sort((a,b)=>b[1]-a[1]);const mb=x=>(x/1048576).toFixed(2).replace('.',',')+' Mo',pc=Math.round(tot/5242880*100);
 return `<h3 style="margin-top:14px">Espace de stockage du navigateur</h3><p class="muted">≈ <b>${mb(tot)}</b> utilisés sur ≈ 5 Mo (${pc} %)${pc>80?' — <b style="color:#ffb04a">presque plein : exportez une sauvegarde JSON puis réduisez les plus gros éléments ci-dessous</b>':''}. Plus gros éléments : ${L.slice(0,5).map(x=>esc(x[0])+' ('+mb(x[1])+')').join(' · ')||'—'}.${Object.keys(FCHPUB.mem).length?' Les résumés Melt ('+Object.keys(FCHPUB.mem).join(', ')+') sont gardés hors de cet espace.':''}</p>`}
function majRender(){const res=MAJS.res.map(r=>`<tr><td>${esc(r.f)}</td><td>${esc(r.k)}</td><td style="color:${r.ok?'#6fd38a':'#ff7a7a'}">${r.ok?'✔':'✖'}</td><td style="white-space:pre-wrap">${esc(r.msg)}</td></tr>`).join('');
 document.getElementById('modview').innerHTML=`<div class="v2panel"><h3>Mises à jour — tous les imports au même endroit</h3>
 <p class="muted">Déposez d’un coup tous vos fichiers (exports MeltAnalytics, registre VRS, essais mécaniques, registre des remarques, matrice, sauvegardes JSON). Chaque fichier est reconnu et envoyé au bon module ; les doublons sont ignorés. Un Excel / CSV non reconnu est tenté dans MeltAnalytics. Pour les exports qui demandent d’associer des colonnes (OF, remarques, comité), utilisez la tuile correspondante.</p>
 <div id="majdrop" ondragover="event.preventDefault();this.style.background='rgba(255,176,74,.12)'" ondragleave="this.style.background=''" ondrop="event.preventDefault();this.style.background='';majFiles(event.dataTransfer.files)" style="border:2px dashed var(--line,#8a97a8);border-radius:12px;padding:22px;text-align:center;margin:8px 0">
 ${MAJS.busy?'<b>Import en cours…</b>':'<b>Glissez vos fichiers ici</b><br><span class="muted">ou</span><br><label class="filebtn primary">⬆ Choisir des fichiers<input type="file" multiple accept=".xlsx,.xlsm,.csv,.json" hidden onchange="majFiles(this.files);this.value=\'\'"></label>'}</div>
 ${res?`<table style="width:100%"><thead><tr><th>Fichier</th><th>Reconnu comme</th><th></th><th>Résultat</th></tr></thead><tbody>${res}</tbody></table>`:''}
 ${majStore()}<h3 style="margin-top:14px">État des sources</h3><div class="dashgrid">${majTiles()}</div>
 <details style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">Journal des imports (${MAJ.log.length})</summary><table style="width:100%;margin-top:6px"><tbody>${MAJ.log.map(l=>`<tr><td>${esc(l.t)}</td><td>${esc(l.src||'')}</td><td>${esc(l.f||'')}</td><td>${esc(l.msg)}</td></tr>`).join('')||'<tr><td class="muted">Aucun import pour le moment.</td></tr>'}</tbody></table></details></div>`}
VIEWS.maj=majRender;

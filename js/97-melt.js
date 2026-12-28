/* ---------- 97. MeltAnalytics intégré : Rebut / Avancement OF / Temps (3 entrées, 1 jeu de données partagé) ---------- */
const MELT={
 rebut:{title:'Rebut — suivi mensuel, taux par référence, lots',tabs:[0,1,2,3,4,5,7,11]},
 ofav:{title:'Avancement atelier des OF — pièces types et pré-séries',tabs:[6,8,9,11]},
 temps:{title:'Temps — opérateurs et évolutions',tabs:[10,12,9,11]}};
MODS.comp={n:'Habilitations / polycompétence (niveaux 1 à 4 par opérateur et poste)',get:()=>{try{return JSON.parse(localStorage.getItem('fch_comp_v1')||'null')||{lv:{},log:[]}}catch(e){return{lv:{},log:[]}}},set:d=>{if(!d||typeof d.lv!=='object')throw new Error('Format habilitations invalide');localStorage.setItem('fch_comp_v1',JSON.stringify(d))},reset:()=>{localStorage.removeItem('fch_comp_v1')}};
Object.keys(MELT).forEach(k=>{FRAMES.push(k);NEWV[k]=[MELT[k].title,'MeltAnalytics intégré — données stockées localement (IndexedDB), partagées entre Rebut, Avancement OF et Temps. Import Excel / CSV depuis l’écran.']});
{const s0=srcOf;srcOf=function(k){if(!MELT[k])return s0(k);
 const b=atob(MODSRC.meltanalytics),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
 let h=new TextDecoder().decode(u);const acc=getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()||'#d9531e';
 const cfg='<script>window.MA='+JSON.stringify({key:k,title:MELT[k].title,tabs:MELT[k].tabs,light:THM.get()==='light',accent:acc})+'<\/script>';
 return h.replace(/<head[^>]*>/i,m=>m+cfg)}}
{const s=show;show=function(id){s(id);if(MELT[id]){const b=document.getElementById('countbadge');if(b)b.textContent='Données locales partagées'}}}
/* tableau de bord : on masque l'en-tête résiduel « Dashboard / Résumé des documents… » et on le remplace par une vraie carte « État du contenu » */
{const s=show;show=function(id){s(id);const d=id==='dashboard';['.topline','.workspace','.foot'].forEach(q=>{const e=document.querySelector(q);if(e)e.classList.toggle('hidden',d||(q!=='.topline'&&e.classList.contains('hidden')))});
 if(!d){const t=document.querySelector('.topline');if(t)t.classList.remove('hidden')}}}
function meltSum(){try{return JSON.parse(FCHPUB.get('fch_melt_sum')||'null')}catch(e){return null}}
function dashMelt(){const m=meltSum(),n=v=>v==null||v===''?'—':Number(v).toLocaleString('fr-FR',{maximumFractionDigits:1}),p=v=>v==null?'—':n(v)+' %';
 if(!m)return dsec('Rebut — MeltAnalytics','rebut','<div class="muted" style="padding:8px">Aucune donnée : ouvrez « Rebut » puis importez le fichier Excel de suivi des coulées (le résumé se met à jour automatiquement ici).</div>','');
 const us=m.us||{o:0,f:0},mt=m.mt||{o:0,f:0};
 return dsec('Rebut — MeltAnalytics','rebut',`<div class="xg"><div class="xc"><span class="muted">Coulé (t)</span><b>${n(m.c/1000)}</b></div><div class="xc"><span class="muted">Rebuté (t)</span><b>${n(m.s/1000)}</b></div><div class="xc ${m.txApp>5?'x':''}"><span class="muted">Taux de rebut apparent</span><b>${p(m.txApp)}</b></div><div class="xc"><span class="muted">Taux sur lots</span><b>${p(m.txLots)}</b></div></div>
 <div class="xg" style="margin-top:8px"><div class="xc" onclick="show('ofav')"><span class="muted">OF en cours</span><b>${n(m.wip)}</b></div><div class="xc w" onclick="show('ofav')"><span class="muted">Ultrason — OF ouverts / fermés</span><b>${n(us.o)} / ${n(us.f)}</b></div><div class="xc w" onclick="show('ofav')"><span class="muted">Magnétoscopie — OF ouverts / fermés</span><b>${n(mt.o)} / ${n(mt.f)}</b></div><div class="xc" onclick="show('temps')"><span class="muted">Temps opérateurs</span><b>→</b></div>${m.ha&&m.ha.lv?`<div class="xc ${m.ha.n?'x':''}" onclick="show('temps')"><span class="muted">Déclarations hors habilitation</span><b>${n(m.ha.n)}</b><span class="muted">${n(m.ha.o)} opérateur(s)</span></div>`:''}</div>`,m.upd?'maj '+m.upd:'')}
function dashRM(){try{const L=RM.recs.map(r=>({r,i:rmInfo(r)})),o=L.filter(x=>x.i.st!=='Clôturée');
 return dsec('Remarques de fabrication','rfab',`<div class="xg"><div class="xc"><span class="muted">Ouvertes</span><b>${o.length}</b></div><div class="xc w"><span class="muted">À analyser</span><b>${L.filter(x=>x.i.st==='À analyser').length}</b></div><div class="xc x"><span class="muted">Actions en retard</span><b>${L.filter(x=>x.i.late).length}</b></div><div class="xc"><span class="muted">À vérifier (efficacité)</span><b>${L.filter(x=>x.i.st==='À vérifier').length}</b></div></div>`,RM.recs.length+' remarque(s)')}catch(e){return ''}}
function dashEtat(){try{const rows=[['Référentiels (feuilles)',sheets.length,'11_AUDIT_CHECKLIST'],['Sous-traitants',SS.subs.length,'sst'],['OF pièces types / pré-séries / essais',OFD.ofs.length,'ofdev'],['Dossiers PPAP / VDA 2',PP.dos.length,'ppap'],['Processus (revue)',PR.procs.length,'procrev'],['Remarques de fabrication',RM.recs.length,'rfab'],['Coulées reprise soudure',RF.recs.length,'remfab'],['Fiches de contrôle (modèles)',FC.tpl.length,'fiches']];
 return dsec('État du contenu — nombre d’éléments par module','data',`<div class="xg">${rows.map(r=>`<div class="xc" onclick="show('${r[2]}')"><span class="muted">${r[0]}</span><b>${r[1]}</b></div>`).join('')}</div>`,'')}catch(e){return ''}}
{const d0=dashHTML;dashHTML=function(){return d0()+dashEtat()}}
show('dashboard');

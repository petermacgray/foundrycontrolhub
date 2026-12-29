/* ===== V4 : menu réorganisé, SPC (UT → contrôle), sous-traitants VDA 6.3, logigramme, fiches de contrôle ===== */
const $$=id=>document.getElementById(id);
const LSg=(k,d)=>{try{const s=localStorage.getItem(k);return s?JSON.parse(s):d}catch(e){return d}};
const LSs=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){toast('Stockage local indisponible')}};
const dFR=d=>{if(!d)return '—';const x=new Date(d);return isNaN(x)?String(d):x.toLocaleDateString('fr-FR')};
const nowIso=()=>new Date().toISOString();
const pct1=v=>v==null?'—':(Math.round(v*10)/10).toString().replace('.',',')+' %';
function rptShow(html,landscape){let el=$$('rpt');if(!el){el=document.createElement('div');el.id='rpt';document.body.appendChild(el)}
 el.innerHTML='<div class="noprint rbar"><button onclick="window.print()">🖨 Imprimer / PDF</button><button onclick="rptClose()">✕ Fermer</button></div>'+html;
 document.body.classList.add('rptmode');el.scrollTop=0;
 let st=$$('pgl');if(st)st.remove();
 if(landscape){st=document.createElement('style');st.id='pgl';st.media='print';st.textContent='@page{size:A4 landscape;margin:8mm}';document.head.appendChild(st)}}
const rptClose0=rptClose;rptClose=function(){rptClose0();const st=$$('pgl');if(st)st.remove()};
function dlBlob(name,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
const l1b=v=>String(v??'').split('\n')[0].trim();

/* ---------- 1. Menu ---------- */
const NAVGRP={'11_AUDIT_CHECKLIST':'Audit & validation','meltquote':'Développement produit & OF','csr':'Système qualité','01_PROCESS_FLOW':'Exigences & process','04_DEFECT_MATRIX':'Défauts & réaction','fusion':'Fonderie / parachèvement / usinage','10_MSA_SPC':'Mesure & SPC','fiches':'Suivi terrain','rfab':'Méthodes industrielles & processus'};
menu.length=0;
menu.push(['dashboard','Dashboard','▦'],['maj','Mises à jour (tous les imports)','⟳'],
 ['csr','CSR clients (IATF)','📑'],['procrev','Revue des processus ISO / IATF','🗂'],['vrs','Audit VRS (respect des standards)','✅'],['comite','Suivis du comité qualité','🗒'],['rapport','Rapport mensuel / comité qualité','📄'],
 ['11_AUDIT_CHECKLIST','Audit Checklist','☑'],['audit','Audits / PSCR','🛡'],['sst','Validation sous-traitants','🏭'],
 ['meltquote','Meltquote — analyse des demandes de prix','📐'],['ddplab','Demandes de prix (DDPlab)','💶'],['ppap','PPAP / VDA 2 — développement produit','📦'],['ofav','Avancement atelier des OF (Melt)','⏱'],['ofdev','Suivi OF PT / pré-série / essais','🧪'],
 ['rfab','Remarques de fabrication','📝'],['remfab','Réparation','🔧'],['rebut','Rebut (Melt)','♻'],['temps','Temps opérateurs (Melt)','⏲'],['trial','Carnet d’essais TTT / TRC (Trial)','🔥'],['defectlab','DefectLab','🔬'],['issulab','Suivi développement produit (Issulab)','🧬'],['top10','Réunion Top 10 rebut','🎯'],
 ['01_PROCESS_FLOW','Process Flow','⇢'],['02_CONTROL_PLAN','Control Plan','✓'],['ilfc','ILFC par produit','▣'],['03_PFMEA','PFMEA','⚠'],['relations','Relations dynamiques','↔'],['coh','Contrôle de cohérence','✔'],
 ['04_DEFECT_MATRIX','Defect Matrix','◈'],['05_REACTION_PLAN','Reaction Plan','↯'],
 ['fusion','Fusion / coulée','🔥'],['para','Suivi du parachèvement','🛠'],['ctlq','Suivi du contrôle qualité','🔬'],
 ['10_MSA_SPC','MSA / SPC','⌁'],['spc','SPC sablerie / noyautage','📈'],['fspc','SPC fusion (chimie, températures, charges)','📉'],['spth','SPC traitement thermique','🌡'],['tt','SPC mécaniques (essais importés + séries)','⚙'],['emec','Essais mécaniques (import, bilan, SPC par nuance)','🧪'],['dim','SPC dimensionnel','📐'],['mtrep','SPC contrôle','🎯'],
 ['fiches','Fiches de contrôle','📋'],['atelier','Affichage atelier (SQCDP)','📺'],['rev','Révisions figées','📌'],['cal','Échéances','📅'],['history','Historique révisions','◷'],['data','Données & confidentialité','🔒']);
buildNav=function(){let h='';menu.forEach(([id,label,ico])=>{if(NAVGRP[id])h+=`<div class="navgrp">${NAVGRP[id]}</div>`;
 h+=`<button class="${active===id?'active':''}" title="${label}" onclick="show('${id}')"><span class="ni">${ico}</span><span class="nl">${label}</span></button>`});$$('nav').innerHTML=h};

/* ---------- 2. SPC : l'ultrason passe de « mécaniques » à « contrôle » (+ radiographie, contrôle visuel) ---------- */
(function(){if(LSg('fch_v4_spc',0))return;let ch=false;
 const ut=X.tt.series.filter(s=>s.grp==='Ultrason');
 if(ut.length){const ids=new Set(ut.map(s=>s.id));X.mtrep.series.push(...ut);X.mtrep.pts.push(...X.tt.pts.filter(p=>ids.has(p.s)));
  X.tt.series=X.tt.series.filter(s=>!ids.has(s.id));X.tt.pts=X.tt.pts.filter(p=>!ids.has(p.s));ch=true}
 MMOD.mtrep.seed.forEach(sd=>{if(!X.mtrep.series.some(s=>s.grp===sd.grp)){X.mtrep.series.push(Object.assign({id:uid('S'),prod:'',unit:'',ti:'',ts:'',tgt:'',type:'var',rp:RP0},sd));ch=true}});
 if(ch){persist('tt');persist('mtrep')}LSs('fch_v4_spc',1)})();

/* ---------- 3. Ancien menu « Sous-traitants » : reprise éventuelle des lignes, puis retrait ---------- */
RM_SHEETS.push('09_SUBCONTRACTORS');
function sstMigrateLegacy(src){try{const arr=Array.isArray(src)?src:(src&&src.sheets)||[];const s=arr.find(x=>x&&x.id==='09_SUBCONTRACTORS');
 if(s&&Array.isArray(s.rows)){let n=0;s.rows.forEach(r=>{if(!r||!(r[1]||r[0]))return;SS.subs.push(sstBlank({name:String(r[1]||r[0]),proc:'Autre',notes:['Exigence : '+(r[2]||''),'Fréquence : '+(r[3]||''),'Preuve : '+(r[4]||''),'Responsable : '+(r[5]||''),'Réaction : '+(r[7]||'')].filter(x=>x.replace(/^[^:]+:\s*/,'')).join('\n')}));n++});if(n){sstSave();toast(n+' ancien(s) sous-traitant(s) repris dans la validation VDA 6.3')}}}catch(e){}}


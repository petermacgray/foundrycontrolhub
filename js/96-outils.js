/* ---------- 96. Outils intégrés : Meltquote, DDPlab (développement produit) • Trial, Issulab (méthodes industrielles) ----------
   Chaque outil est un module autonome (iframe, modules-src/*.html) ; ses données restent dans le stockage local sous ses clés d'origine
   → inclus dans « Exporter tout / Importer », protégés par le module de sécurité (droits SAISIE). */
const OUT={
 ddplab:{t:'Demandes de prix (DDPlab)',d:'Suivi des demandes de prix : délais standard / estimés, sous-traitance, offres ST, remise commerce / client, tableau de bord et planning. Alimente la section « Demandes de prix » du rapport mensuel si le suivi du comité est vide.',ic:'💶',keys:['sm-devis']},
 meltquote:{t:'Meltquote — analyse des demandes de prix',d:'Analyseur de demandes de prix acier moulé (devis, offre imprimable, plusieurs langues).',ic:'📐',keys:['meltquote-lang','meltquote-offre','meltquote-secteur']},
 trial:{t:'Carnet d’essais — traitements thermiques (TTT / TRC)',d:'Carnet d’essais aciers moulés : dossiers d’essai, traitements (four, n°, position), statut des contrôles, pièces jointes, export PDF.',ic:'🔥',keys:['carnet-essais-acier-html','carnet-essais-acier-lang']},
 issulab:{t:'Suivi de développement produit (Issulab)',d:'Suivi de développement produit MeltConnect : jalons, problèmes, actions.',ic:'🧬',keys:['mc_store','mc_lang']}};
const outJl=k=>{try{const v=localStorage.getItem(k);if(v===null)return null;try{return JSON.parse(v)}catch(e){return v}}catch(e){return null}};
Object.keys(OUT).forEach(k=>{const o=OUT[k];FRAMES.push(k);NEWV[k]=[o.t,o.d];
 MODS[k]={n:o.t,get:()=>{const r={};o.keys.forEach(x=>{const v=outJl(x);if(v!==null)r[x]=v});return r},
  set:d=>{if(!d||typeof d!=='object'||!o.keys.some(x=>x in d))throw new Error('Format '+o.t+' invalide');o.keys.forEach(x=>{if(x in d)localStorage.setItem(x,typeof d[x]==='string'?d[x]:JSON.stringify(d[x]))});outReload(k)},
  reset:()=>{o.keys.forEach(x=>localStorage.removeItem(x));outReload(k)}}});
function outReload(k){const f=document.getElementById('if_'+k);if(f){try{f.srcdoc=srcOf(k)}catch(e){}}}
{const s=show;show=function(id){s(id);if(OUT[id]){const b=document.getElementById('countbadge');if(b)b.textContent='Stockage local séparé'}}}
/* DDPlab → rapport mensuel (demandes de prix) quand le suivi du comité est vide */
function outDdpRecs(){const d=outJl('sm-devis');return d&&Array.isArray(d.demandes)?d.demandes.filter(x=>x.dateReception).map(x=>({date:x.dateReception,dch:x.dateClient||'',st:x.dateClient?'Chiffrée':'Reçue',ca:(x.estimation&&+x.estimation.montant)||0})):[]}
function outDdpN(){return typeof CM!=='undefined'&&!CM.ddp.length?outDdpRecs().length:0}
{const f0=cmDdpM;cmDdpM=function(m){if(CM.ddp.length)return f0(m);const R=outDdpRecs();if(!R.length)return f0(m);CM.ddp=R;try{return f0(m)}finally{CM.ddp=[]}}}
/* le stockage local est la référence : pas de restauration d'un instantané périmé quand on revient sur un outil (sinon écrasement des saisies faites depuis un autre outil) */
{const mf=modFrame;modFrame=function(k){if(OUT[k])delete SNAP[k];return mf(k)}}

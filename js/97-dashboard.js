/* ---------- 97. Dashboard réorganisé comme le menu + indicateurs Meltquote / DDPlab / Trial / Issulab ----------
   • sections du Dashboard : même ordre, mêmes groupes et mêmes noms que le menu de gauche
   • panneaux dédiés : Meltquote, DDPlab, Trial, Issulab, Parachèvement, Contrôle qualité, Audit VRS
   • outils intégrés : bandeau Hub (indicateurs + actions) à la place des pastilles flottantes                          */
const dsc=(l,v,k,go)=>`<div class="xc ${k||''}" onclick="show('${go}')"><span class="muted">${l}</span><b>${v}</b></div>`;
const dDays=(a,b)=>Math.round((new Date(b+'T12:00:00Z')-new Date(a+'T12:00:00Z'))/864e5);
const dEmpty=t=>`<div class="muted" style="padding:8px">${t}</div>`;
const dN=(v,d)=>v==null||isNaN(v)?'—':(+v).toLocaleString('fr-FR',{maximumFractionDigits:d==null?0:d});
const dEur=v=>(+v||0).toLocaleString('fr-FR',{maximumFractionDigits:0})+' €';
const dMont=d=>{const m=+String((d.estimation||{}).montant||'').replace(/\s/g,'').replace(',','.');return m>0?m:0};
function dLbl(mod){const m=menu.find(x=>x[0]===mod);return m?m[2]+' '+m[1]:mod}
function dPanel(mod,body){return dsec(dLbl(mod),mod,body,'')}
/* --- Meltquote : chiffrage des demandes --- */
function dpMq(){const D=olDDP().demandes;if(!D.length)return dEmpty('Aucune demande : analysez une demande dans Meltquote puis créez-la dans DDPlab (bouton ➕ du bandeau). Les indicateurs de chiffrage apparaissent ici.');
 const open=D.filter(d=>!d.dateClient),aCh=open.filter(d=>!dMont(d)),ch=D.filter(d=>dMont(d)),dc=D.filter(d=>d.dateCommerce&&d.dateReception),
 avg=dc.length?dc.reduce((s,d)=>s+dDays(d.dateReception,d.dateCommerce),0)/dc.length:null;
 return `<div class="xg">${dsc('Demandes à chiffrer',aCh.length,aCh.length?'w':'','meltquote')}${dsc('Demandes chiffrées',ch.length,'','meltquote')}${dsc('Montant chiffré cumulé',dEur(ch.reduce((s,d)=>s+dMont(d),0)),'n','meltquote')}${dsc('Délai moyen de chiffrage',avg==null?'—':dN(avg,1)+' j','','meltquote')}${dsc('Dossiers incomplets',D.filter(d=>d.docStatut==='incomplet').length,D.some(d=>d.docStatut==='incomplet')?'w':'','meltquote')}${dsc('Créées depuis Meltquote',D.filter(d=>/meltquote/i.test(d.notes||'')).length,'n','meltquote')}</div>`}
/* --- DDPlab : délais --- */
function dpDdp(){const D=olDDP().demandes;if(!D.length)return dEmpty('Aucune demande de prix : ouvrez DDPlab pour en saisir.');
 const I=D.map(d=>({d,i:olDdpInfo(d)})),open=I.filter(x=>!x.i.done),late=I.filter(x=>x.i.late),warn=I.filter(x=>x.i.warn),dn=I.filter(x=>x.i.done&&x.d.dateReception),
 avg=dn.length?dn.reduce((s,x)=>s+dDays(x.d.dateReception,x.d.dateClient),0)/dn.length:null,inT=dn.filter(x=>!x.i.lim||x.d.dateClient<=x.i.lim).length,
 st=I.filter(x=>!x.i.done&&x.d.dateEnvoiST&&!(x.d.offresST||[]).length).length;
 return `<div class="xg">${dsc('Demandes en cours',open.length,'','ddplab')}${dsc('En retard',late.length,late.length?'r':'','ddplab')}${dsc('Échéance ≤ 5 jours',warn.length,warn.length?'w':'','ddplab')}${dsc('Offres remises au client',dn.length,'','ddplab')}${dsc('Délai moyen réalisé',avg==null?'—':dN(avg,1)+' j','','ddplab')}${dsc('Remises dans les délais',dn.length?dN(100*inT/dn.length)+' %':'—',dn.length&&inT/dn.length<.8?'w':'','ddplab')}${dsc('En attente d’offre sous-traitant',st,st?'w':'','ddplab')}</div>`}
/* --- Trial : carnet d'essais TTT / TRC --- */
function dpTr(){const X=olTR();if(!X.length)return dEmpty('Aucun essai : ouvrez le carnet d’essais pour en saisir.');
 const I=X.map(x=>({x,i:olTrInfo(x)})),m=todayS().slice(0,7);let ok=0,nok=0;X.forEach(x=>Object.keys(x.ctrl||{}).forEach(k=>{const s=(x.ctrl[k]||{}).statut;if(s==='ok')ok++;else if(s==='nok')nok++}));
 const late=I.reduce((s,y)=>s+y.i.late,0);
 return `<div class="xg">${dsc('Essais au carnet',X.length,'n','trial')}${dsc('Essais ce mois',X.filter(x=>(x.date||'').slice(0,7)===m).length,'','trial')}${dsc('Essais en cours',I.filter(y=>!y.i.fin).length,'','trial')}${dsc('Contrôlés, non expédiés',late,late?'w':'','trial')}${dsc('Contrôles NOK',nok,nok?'r':'','trial')}${dsc('Contrôles conformes',ok+nok?dN(100*ok/(ok+nok))+' %':'—',ok+nok&&nok/(ok+nok)>.1?'w':'','trial')}</div>`}
/* --- Issulab : suivi de développement produit --- */
function dpIs(){const P=olISS();if(!P.length)return dEmpty('Aucun projet : ouvrez Issulab pour en créer un.');
 const t=todayS();let tot=0,done=0,open=0,late=0,gap=0;P.forEach(p=>{(p.actions||[]).forEach(a=>{tot++;if(a.status==='done')done++;else{open++;if(a.status==='late'||(a.due&&a.due<t))late++}});(p.quality||[]).forEach(q=>{if(q.status==='q_ecart')gap++})});
 const risk=P.filter(p=>/élev|haut|high|fort/i.test((p.meta||{}).risk||'')).length;
 return `<div class="xg">${dsc('Projets de développement',P.length,'n','issulab')}${dsc('Risque élevé',risk,risk?'r':'','issulab')}${dsc('Actions ouvertes',open,'','issulab')}${dsc('Actions en retard',late,late?'r':'','issulab')}${dsc('Actions soldées',tot?dN(100*done/tot)+' %':'—','','issulab')}${dsc('Écarts qualité ouverts',gap,gap?'w':'','issulab')}</div>`}
/* --- Parachèvement / Contrôle qualité (Melt) --- */
function dpPara(){const m=fpSummary();if(!m)return dEmpty('Pas encore de données : ouvrez « Rebut (Melt) » ou « Avancement atelier des OF (Melt) » et importez le fichier Excel.');
 return `<div class="xg">${dsc('OF parachèvement en cours',m.open,'','para')}${dsc('OF en retard (délai de sortie)',m.late,m.late?'r':'','para')}${dsc('Heures réel / prévu (mois)',dN(m.para.h)+' / '+dN(m.para.st)+' h',m.para.st>0&&m.para.h>m.para.st*1.05?'w':'','para')}${dsc('Soudure h / t',m.sou.t>0?dN(m.sou.h/m.sou.t,2):'—','','para')}${dsc('Fin de parachèvement (mois)',dN(m.exit.t,1)+' t','','para')}${dsc('Charge max des postes',m.wmax?dN(m.wmax,1)+' sem.':'—',m.wmax>FP.sWarn?'r':'','para')}</div>`}
function dpCtl(){const m=fpSummary();if(!m)return dEmpty('Pas encore de données Melt (voir Suivi du parachèvement).');
 return `<div class="xg">${dsc('Heures contrôles réel / prévu (mois)',dN(m.ctl.h)+' / '+dN(m.ctl.st)+' h','','ctlq')}${dsc('Tonnage contrôlé (mois)',dN(m.ctl.t,1)+' t','','ctlq')}${dsc('OF en attente de contrôle',m.ctlWait,'','ctlq')}${dsc('dont en retard',m.ctlLate,m.ctlLate?'r':'','ctlq')}</div>`}
/* --- Audit VRS --- */
function dpVrs(){const A=vrBil(todayS().slice(0,7)),T=A.T;if(!VR.recs.length)return dEmpty('Aucun audit saisi : ouvrez Audit VRS pour enregistrer les audits terrain.');
 const tx=T.ok+T.nok?100*T.ok/(T.ok+T.nok):null;
 return `<div class="xg">${dsc('Audits du mois / objectif à date',T.n+' / '+dN(T.obj),T.n<T.obj?'w':'','vrs')}${dsc('Taux OK',tx==null?'—':dN(tx,1)+' %',tx!=null&&tx<90?'w':'','vrs')}${dsc('Écarts NOK',T.nok,T.nok?'w':'','vrs')}${VSEC.map(s=>dsc(s,A.S[s].n+' / '+dN(A.S[s].obj),A.S[s].n<A.S[s].obj?'w':'','vrs')).join('')}</div>`}
/* --- SPC fusion --- */
function dpFspc(){if(!FU.fus.length)return dEmpty('Aucune fiche de coulée : importez-les dans Fusion / coulée.');
 const R=[];fsVars().forEach(v=>{const P=fsData(v);if(P.length<5)return;const C=fsCalc(P,v);if(C)R.push(C)});if(!R.length)return dEmpty('Pas assez de données (au moins 5 valeurs par variable).');
 const cp=R.filter(c=>c.cpk!=null),lo=cp.filter(c=>c.cpk<1.33).length,vlo=cp.filter(c=>c.cpk<1).length,oos=R.reduce((s,c)=>s+(c.oos||0),0),sig=R.filter(c=>c.last20).length;
 const d=new Date(Date.now()-30*864e5).toISOString().slice(0,10),F=FU.fus.filter(f=>f.date>=d&&Object.keys(f.an||{}).length),bad=F.filter(f=>FU.cfg.el.some(e=>fuOut(f,e,(f.an||{})[e]))).length;
 return `<div class="xg">${dsc('Variables suivies',R.length,'n','fspc')}${dsc('Cpk < 1,33',lo,lo?'w':'','fspc')}${dsc('Cpk < 1',vlo,vlo?'r':'','fspc')}${dsc('Valeurs hors tolérance',oos,oos?'w':'','fspc')}${dsc('Variables avec signal (20 dernières)',sig,sig?'w':'','fspc')}${dsc('Fusions hors spéc. chimique (30 j)',F.length?bad+' / '+F.length:'—',bad?'r':'','fspc')}</div>`}
const DPAN={fspc:dpFspc,vrs:dpVrs,meltquote:dpMq,ddplab:dpDdp,trial:dpTr,issulab:dpIs,para:dpPara,ctlq:dpCtl};
/* --- Réorganisation finale du Dashboard --- */
{const d0=dashHTML;dashHTML=function(){const s=d0();try{
 const t=document.createElement('template');t.innerHTML=s;const kids=[...t.content.children],head=[],panels=[];let grid=null;
 kids.forEach(e=>{if(e.classList.contains('dashgrid'))grid=e;else if(e.classList.contains('v2panel')&&e.querySelector('.dsh')){const b=e.querySelector('.dsh button'),m=/show\('([^']+)'\)/.exec((b&&b.getAttribute('onclick'))||'');panels.push({el:e,mod:m?m[1]:'',h:(e.querySelector('.dsh h3')||{}).textContent||''})}else head.push(e)});
 const keep=panels.filter(p=>!(p.mod==='ddplab'&&/^Développement & essais/.test(p.h))&&!(p.mod==='para'&&/^Parachèvement & contrôle/.test(p.h)));
 const mk=(mod,html)=>{const w=document.createElement('template');w.innerHTML=html;const el=w.content.firstElementChild;return{el,mod,h:''}};
 Object.keys(DPAN).forEach(mod=>{if(!keep.some(p=>p.mod===mod))keep.push(mk(mod,dPanel(mod,DPAN[mod]())))});
 const idx={},grp={};let g='',gi=-1;menu.forEach((m,i)=>{if(NAVGRP[m[0]]){g=NAVGRP[m[0]];gi++}idx[m[0]]=i;grp[m[0]]=g});
 const seen={};keep.forEach(p=>{const m=menu.find(x=>x[0]===p.mod);p.i=m?idx[p.mod]:9999;p.g=m?grp[p.mod]:'Autres';if(m&&p.mod!=='data'&&!seen[p.mod]){const h3=p.el.querySelector('.dsh h3');if(h3)h3.textContent=dLbl(p.mod);seen[p.mod]=1}if(p.mod&&!p.el.id)p.el.id='dp_'+p.mod+(seen[p.mod]>1?'2':'')});
 keep.sort((a,b)=>a.i-b.i);
 const out=document.createElement('div');head.forEach(e=>out.appendChild(e));
 let cur='';const hd=n=>{const h=document.createElement('div');h.className='dgrp';h.style.cssText='margin:26px 0 4px;padding:6px 0;border-bottom:2px solid var(--orange);color:var(--orange);font-weight:700;font-size:13px;letter-spacing:1.3px;text-transform:uppercase';h.textContent=n;out.appendChild(h)};
 keep.forEach(p=>{if(p.g!==cur){cur=p.g;hd(cur);if(cur==='Exigences & process'&&grid){out.appendChild(grid);grid=null}}out.appendChild(p.el)});
 if(grid)out.appendChild(grid);
 return out.innerHTML}catch(e){console.error(e);return s}}}
/* --- Outils intégrés : bandeau Hub (indicateurs + actions) --- */
function mkDdpHub(){const ref=prompt('Référence de la demande (ex : DEV-2026-010)');if(!ref)return;const cl=prompt('Client')||'',ty=confirm('Pièce usinée ? (OK = usiné, Annuler = brut de fonderie)')?'usine':'brut',o=olDDP();if(!o.version)Object.assign(o,{version:1});o.demandes.push({id:'d'+Date.now().toString(36),ref,client:cl,type:ty,dateReception:todayS(),dateDocs:'',docStatut:'non',docManquants:'',sousTraitance:'non',dateEnvoiST:'',offresST:[],dateCommerce:'',dateClient:'',estimation:{montant:'',delaiSemaines:''},reserves:'',notes:'Créée depuis Meltquote'});localStorage.setItem('sm-devis',JSON.stringify(o));outReload('ddplab');show('ddplab')}
function olBar(id){let bar=document.getElementById('oltb');if(bar)bar.remove();if(!OUT[id])return;
 const chip=(t,k)=>`<span class="xs ${k||'n'}">${t}</span>`;let ch='';
 try{if(id==='meltquote'||id==='ddplab'){const D=olDDP().demandes,I=D.map(olDdpInfo);ch=chip(D.length+' demande(s)')+chip(I.filter(x=>!x.done).length+' en cours')+chip(I.filter(x=>x.late).length+' en retard',I.some(x=>x.late)?'r':'g')}
  else if(id==='trial'){const S=olStats().tr;ch=chip(S.n+' essai(s)')+chip(S.enc+' en cours')+chip(S.nok+' contrôle(s) NOK',S.nok?'r':'g')}
  else if(id==='issulab'){const S=olStats().iss;ch=chip(S.n+' projet(s)')+chip(S.late+' action(s) en retard',S.late?'r':'g')+chip(S.risk+' à risque élevé',S.risk?'o':'g')}}catch(e){}
 const b=document.createElement('div');b.id='oltb';b.className='toolbar noprint';b.style.cssText='display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0';
 b.innerHTML=ch+'<span style="flex:1"></span>'+(id==='meltquote'?'<button onclick="mkDdpHub()">➕ Créer la demande dans DDPlab</button>':'')+`<button onclick="show('dashboard');setTimeout(()=>{const e=document.getElementById('dp_${id}');e&&e.scrollIntoView({behavior:'smooth'})},80)">▦ Indicateurs du Dashboard</button><button onclick="show('rapport')">📄 Rapport mensuel</button>`;
 const h=document.getElementById('modhost');if(h&&h.parentNode)h.parentNode.insertBefore(b,h)}
{const s=show;show=function(id){s(id);try{olBar(id)}catch(e){}}}

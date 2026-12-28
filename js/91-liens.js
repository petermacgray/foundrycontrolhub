/* ---------- 91. Liens entre modules : OF PT / pré-série ↔ MeltAnalytics ↔ remarques, reprise soudure, PPAP ---------- */
/* Principe : une information n'est saisie qu'à un seul endroit.
   - MeltAnalytics (import ERP / IFS) = vérité pour l'avancement atelier : entrée, coupe, traitement thermique, contrôle, sorties, CND ultrason / magnétoscopie.
   - Suivi OF PT / PS / essais = fiche de développement (objectif, délai, sous-traitance, décision) qui LIT l'avancement Melt par le n° d'OF.
   - Remarques de fabrication, reprise soudure, PPAP : se retrouvent par n° d'OF ou par référence, depuis chaque fiche.                         */
const nk=s=>String(s==null?'':s).replace(/\s+/g,'').replace(/^0+(?=\d)/,'').toUpperCase();
const artMatch=(a,b)=>{a=nk(a);b=nk(b);return !!a&&!!b&&(a===b||(a.length>=6&&b.length>=6&&a.slice(0,6)===b.slice(0,6)))};
const MPOS=['Entrée atelier (WM3)','Coupe / meulage','Traitement thermique','Contrôle','Sorties partielles','Terminé'];
let _mo=null;
function MO(){let raw=null;try{raw=FCHPUB.get('fch_melt_of')}catch(e){}if(!raw)return{list:[],map:new Map(),upd:''};
 if(_mo&&_mo.raw===raw)return _mo;let d={list:[]};try{d=JSON.parse(raw)}catch(e){}
 _mo={raw,upd:d.upd||'',n:d.n||0,list:d.list||[],map:new Map((d.list||[]).map(o=>[nk(o.of),o]))};return _mo}
/* actualisation : un cadre MeltAnalytics invisible relit la base locale et écrit le résumé des OF */
function meltSync(){return new Promise(res=>{const before=MO().upd;let f=document.getElementById('if_sync');if(f)f.remove();
 f=document.createElement('iframe');f.id='if_sync';f.style.cssText='position:fixed;width:1px;height:1px;left:-99px;top:-99px;border:0;visibility:hidden';f.srcdoc=srcOf('ofav');document.body.appendChild(f);
 let n=0;const t=setInterval(()=>{n++;if(MO().upd!==before||n>40){clearInterval(t);try{f.srcdoc='';f.remove()}catch(e){}res(MO().upd!==before)}},250)})}
async function ofResync(){toast('Lecture des données MeltAnalytics…');const ok=await meltSync();toast(ok?'Données Melt actualisées ✓':'Aucune donnée MeltAnalytics à lire (importez d’abord dans Rebut / Avancement OF)');if(typeof active!=='undefined')show(active)}

/* ----- recherche des éléments liés ----- */
function linksFor(c,skip){const out=[],of=nk(c.of),ofs=String(c.ofs||'').split(/[,;\s]+/).map(nk).filter(Boolean);const hasOf=x=>of?nk(x)===of:false;
 const add=(mod,id,label,sub,same)=>out.push({mod,id,label,sub,same});
 if(skip!=='ofdev')OFD.ofs.forEach(o=>{if(hasOf(o.of)||ofs.includes(nk(o.of)))add('ofdev',o.id,'OF '+o.of,o.type,0);else if(c.art&&artMatch(o.art,c.art))add('ofdev',o.id,'OF '+(o.of||'?'),o.type+' · même réf.',1)});
 if(skip!=='rfab')RM.recs.forEach(r=>{let st='';try{st=rmInfo(r).st}catch(e){}if(hasOf(r.of)||ofs.includes(nk(r.of)))add('rfab',r.id,r.num,st,0);else if(c.art&&artMatch(r.art,c.art))add('rfab',r.id,r.num,(st?st+' · ':'')+'même réf.',1)});
 if(skip!=='remfab')RF.recs.forEach(r=>{if(hasOf(r.of)||ofs.includes(nk(r.of)))add('remfab',r.id,'Coulée '+(r.coul||'?'),dFR(r.date),0);else if(c.coul&&nk(r.coul)===nk(c.coul)&&skip!=='remfab')add('remfab',r.id,'Coulée '+r.coul,dFR(r.date),0);else if(c.art&&artMatch(r.art,c.art))add('remfab',r.id,'Coulée '+(r.coul||'?'),'même réf.',1)});
 if(skip!=='ppap')PP.dos.forEach(d=>{const dofs=String(d.ofs||'').split(/[,;\s]+/).map(nk).filter(Boolean);if((of&&dofs.includes(of))||(c.plan&&d.plan&&nk(c.plan)===nk(d.plan)))add('ppap',d.id,'PPAP '+(d.art||'?'),d.ref+' niv.'+d.niv,0);else if(c.art&&artMatch(d.art,c.art))add('ppap',d.id,'PPAP '+(d.art||'?'),d.ref+' · même réf.',1)});
 return out}
const LMOD={ofdev:'Suivi OF',rfab:'Remarque de fabrication',remfab:'Réparation',ppap:'PPAP / VDA 2'};
function goRec(mod,id){show(mod);const f={ofdev:window.ofOpen,rfab:window.rmOpen,remfab:window.rfOpen,ppap:window.ppOpen}[mod];if(f)f(id)}
function linkStrip(c,skip){const L=linksFor(c,skip),m=c.of?MO().map.get(nk(c.of)):null;if(!L.length&&!m&&!c.of)return'';
 const grp={};L.forEach(x=>(grp[x.mod]=grp[x.mod]||[]).push(x));
 const chips=Object.keys(grp).map(k=>`<span class="lk-g"><b>${LMOD[k]}</b> ${grp[k].slice(0,6).map(x=>`<button class="lk ${x.same?'same':''}" onclick="goRec('${x.mod}','${x.id}')" title="${esc(x.sub||'')}">${esc(x.label)}${x.sub?` <small>${esc(x.sub)}</small>`:''}</button>`).join('')}${grp[k].length>6?` +${grp[k].length-6}`:''}</span>`).join('');
 const mel=m?`<span class="lk-g"><b>Melt</b> <button class="lk" onclick="show('ofav')" title="Ouvrir l’avancement atelier">${MPOS[m.pos]}${m.inn?` — ${m.out||0}/${m.inn} sorties`:''}</button></span>`:'';
 return `<div class="lk-strip noprint">🔗 <b>Liens</b> ${chips||''}${mel}${!chips&&!mel?'<span class="muted">aucun lien trouvé (liés par n° d’OF ou par référence)</span>':''}</div>`}
const lkCss=document.createElement('style');lkCss.textContent='.lk-strip{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin:8px 0 12px;padding:8px 10px;border:1px dashed rgba(128,128,128,.45);border-radius:8px;font-size:12.5px}.lk-g{display:inline-flex;flex-wrap:wrap;gap:4px;align-items:center}.lk{min-height:0!important;padding:2px 9px!important;font-size:12px!important;border-radius:99px!important}.lk.same{opacity:.7;border-style:dashed}.lk small{opacity:.7}.mp{margin:8px 0 14px;padding:10px 12px;border:1px solid rgba(128,128,128,.35);border-radius:10px}.mp h3{margin:0 0 6px}.mp table{width:100%;border-collapse:collapse;font-size:13px}.mp th,.mp td{padding:4px 8px;border-bottom:1px solid rgba(128,128,128,.2);text-align:left}.mp .bar{height:8px;border-radius:6px;background:rgba(128,128,128,.25);overflow:hidden;margin:4px 0}.mp .bar i{display:block;height:100%;background:var(--accent,#d9531e)}.mp .tags{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.mp .tags span{padding:2px 10px;border-radius:99px;font-size:12px;background:rgba(128,128,128,.18)}.mp .tags .g{background:rgba(30,132,73,.18);color:#1e8449}.mp .tags .o{background:rgba(230,126,34,.2);color:#b9650f}.mp .tags .r{background:rgba(192,57,43,.18);color:#c0392b}';document.head.appendChild(lkCss);

/* ----- panneau « données MeltAnalytics » dans la fiche OF ----- */
const CNDN={us:'Ultrason',mt:'Magnétoscopie',rt:'Radiographie',pt:'Ressuage'};
function meltPanel(o){const m=MO().map.get(nk(o.of)),upd=MO().upd?new Date(MO().upd).toLocaleString('fr-FR'):'jamais';
 const btn=`<button onclick="ofResync()">↻ Actualiser depuis Melt</button>`;
 if(!o.of)return`<div class="mp noprint"><h3>Avancement atelier (MeltAnalytics)</h3><p class="muted">Renseignez le n° d’OF pour lire automatiquement l’avancement atelier.</p></div>`;
 if(!m)return`<div class="mp noprint"><h3>Avancement atelier (MeltAnalytics)</h3><p class="muted">OF ${esc(o.of)} non trouvé dans les données Melt (dernière lecture : ${upd}). Importez les données dans « Rebut » ou « Avancement OF », puis actualisez.</p><div class="toolbar">${btn}</div></div>`;
 const pc=m.inn?Math.min(100,Math.round(100*(m.out||0)/m.inn)):0,cn=Object.keys(m.cnd||{}).map(k=>{const c=m.cnd[k];return`<span class="${c.c?'g':m.open?'o':'r'}">${CNDN[k]||k} : ${c.d}/${c.b} — ${c.c?'fermé':m.open?'ouvert, reste '+(c.b-c.d):'OF terminé sans contrôle complet'}</span>`}).join('');
 return`<div class="mp noprint"><h3>Avancement atelier (MeltAnalytics) <small class="muted">— lu automatiquement, dernière lecture ${upd}</small></h3>
 <div class="tags"><span class="${m.open?'o':'g'}">${m.open?'OF ouvert (en cours en atelier)':'OF fermé'}</span><span>Étape actuelle : <b>${MPOS[m.pos]}</b></span><span>Dernière opération : ${m.d?dFR(m.d):'—'}</span>${(m.al||[]).map(a=>`<span class="r">${esc(a)}</span>`).join('')}</div>
 <table><thead><tr><th>Entrée (WM3)</th><th>Coupe / meulage</th><th>Traitement thermique</th><th>Contrôle</th><th>Sorties</th><th>Reste</th></tr></thead><tbody><tr><td><b>${m.inn||0}</b></td><td>${m.cut||0}</td><td>${m.tt||0}</td><td>${m.ctl||0}</td><td><b>${m.out||0}</b></td><td>${m.rest||0}</td></tr></tbody></table>
 <div class="bar"><i style="width:${pc}%"></i></div><small class="muted">${pc} % de l’OF sorti</small>
 ${cn?`<div class="tags">${cn}</div>`:''}
 <div class="toolbar">${btn}<button onclick="ofFromMeltFill('${o.id}')" title="Remplit uniquement les cases vides : quantité demandée, pièces bonnes">⇩ Reporter les quantités dans la fiche</button><button onclick="show('ofav')">Ouvrir l’avancement détaillé ›</button></div></div>`}
function ofFromMeltFill(id){const o=OFD.ofs.find(x=>x.id===id),m=o&&MO().map.get(nk(o.of));if(!m)return;let n=0;
 if(!o.q.dem&&(m.size||m.inn)){o.q.dem=String(m.size||m.inn);n++}if(!o.q.bon&&m.out){o.q.bon=String(m.out);n++}if(!o.art&&m.art){o.art=m.art;n++}
 ofSave();toast(n?n+' champ(s) renseigné(s) depuis Melt':'Rien à reporter (cases déjà remplies)');ofRender()}

/* ----- fiche OF : panneau Melt + liens ----- */
{const d0=ofDetail;ofDetail=function(){d0();const o=ofCur(),h=document.querySelector('#modview .dsh');if(!o||!h)return;h.insertAdjacentHTML('afterend',meltPanel(o)+linkStrip({of:o.of,art:o.art,plan:o.plan},'ofdev'))}}
/* ----- liste OF : avancement Melt dans chaque ligne + création depuis Melt ----- */
let OFMEL=null;
{const l0=ofList;ofList=function(){l0();const mv=document.getElementById('modview'),M=MO();if(!mv)return;
 mv.querySelectorAll('tr.clk').forEach(tr=>{const m=(tr.getAttribute('onclick')||'').match(/ofOpen\('([^']+)'\)/),o=m&&OFD.ofs.find(x=>x.id===m[1]),mm=o&&M.map.get(nk(o.of));if(mm){const td=tr.children[4];if(td)td.insertAdjacentHTML('beforeend',`<small>Melt : ${MPOS[mm.pos]}${mm.inn?' · '+(mm.out||0)+'/'+mm.inn:''}${Object.keys(mm.cnd||{}).map(k=>' · '+(CNDN[k]||k).slice(0,2)+' '+mm.cnd[k].d+'/'+mm.cnd[k].b).join('')}</small>`)}});
 const known=new Set(OFD.ofs.map(o=>nk(o.of))),nw=M.list.filter(o=>o.t&&!known.has(nk(o.of)));
 const bar=document.createElement('div');bar.className='xnote noprint';bar.innerHTML=`🔗 <b>MeltAnalytics</b> : ${M.map.size?`${M.list.filter(o=>o.t).length} OF pièce type / pré-série vus dans Melt, <b>${nw.length}</b> sans fiche de suivi.`:'aucune donnée lue.'} <button onclick="ofMeltStart()">＋ Créer des fiches depuis Melt</button> <button onclick="ofResync()">↻ Actualiser</button>`;
 const p=mv.querySelector('.v2panel');if(p){const tb=p.querySelector('.toolbar');tb?tb.insertAdjacentElement('afterend',bar):p.prepend(bar)}}}
function ofMeltStart(){OFMEL={sel:{},type:''};ofRender()}
function ofMeltUI(){const M=MO(),known=new Set(OFD.ofs.map(o=>nk(o.of))),L=M.list.filter(o=>!known.has(nk(o.of))&&(!OFMEL.type||o.t===OFMEL.type)).sort((a,b)=>(b.t?1:0)-(a.t?1:0)||b.d.localeCompare(a.d)).slice(0,300);
 $$('modview').innerHTML=`<div class="v2panel"><div class="toolbar noprint"><button onclick="OFMEL=null;ofRender()">← Liste</button><button class="primary" onclick="ofMeltRun()">Créer les fiches cochées</button><select onchange="OFMEL.type=this.value;ofRender()"><option value="">Tous les OF Melt non suivis</option><option ${OFMEL.type==='Pièce type'?'selected':''}>Pièce type</option><option ${OFMEL.type==='Pré-série'?'selected':''}>Pré-série</option></select></div>
 <p class="muted">OF lus dans MeltAnalytics (libellé « PT » / « PS », ou OF ouvert) qui n’ont pas encore de fiche de suivi. Cochez ceux à suivre : la fiche est créée avec le n° d’OF, l’article et les quantités ; l’avancement reste lu automatiquement dans Melt.</p>
 ${L.length?`<div class="tablewrap"><table class="lt"><thead><tr><th></th><th>OF</th><th>Article</th><th>Libellé Melt</th><th>Type</th><th>Étape</th><th>Entrée / sorties</th><th>Dernière op.</th></tr></thead><tbody>${L.map(o=>`<tr><td><input type="checkbox" ${OFMEL.sel[o.of]?'checked':''} onchange="OFMEL.sel['${esc(o.of)}']=this.checked"></td><td><b>${esc(o.of)}</b></td><td>${esc(o.art)}</td><td>${esc(o.l)}</td><td>${esc(o.t||'—')}</td><td>${MPOS[o.pos]}</td><td>${o.inn||0} / ${o.out||0}</td><td>${o.d?dFR(o.d):'—'}</td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">Aucun OF à créer (tout est déjà suivi, ou Melt est vide : importez et actualisez).</div>'}</div>`}
function ofMeltRun(){const M=MO(),ch=Object.keys(OFMEL.sel).filter(k=>OFMEL.sel[k]);if(!ch.length){alert('Cochez au moins un OF.');return}
 ch.forEach(k=>{const m=M.list.find(o=>o.of===k);if(!m)return;const o=ofBlank({of:m.of,type:m.t||'Pièce type',art:m.art,des:m.l,cree:todayS()});o.q.dem=String(m.size||m.inn||'');if(m.out)o.q.bon=String(m.out);OFD.ofs.unshift(o)});
 ofSave();OFMEL=null;toast(ch.length+' fiche(s) OF créée(s) depuis Melt');ofRender()}
{const r0=ofRender;ofRender=function(){if(OFMEL)return ofMeltUI();return r0()}}

/* ----- liens depuis les autres fiches ----- */
const addStrip=(sel,ctx,skip)=>{const mv=document.getElementById('modview');if(!mv||!sel())return;const tb=mv.querySelector('.toolbar');const h=linkStrip(ctx(),skip);if(h&&tb)tb.insertAdjacentHTML('afterend',h)};
{const r0=rmRender;rmRender=function(){r0();addStrip(()=>RMSEL&&rmCur(),()=>{const r=rmCur();return{of:r.of,art:r.art,coul:r.coulee}},'rfab')}}
{const r0=rfRender;rfRender=function(){r0();addStrip(()=>RFSEL&&!RFIMP&&RF.recs.find(x=>x.id===RFSEL),()=>{const r=RF.recs.find(x=>x.id===RFSEL);return{of:r.of,art:r.art,coul:r.coul}},'remfab')}}
{const r0=ppRender;ppRender=function(){r0();addStrip(()=>PPSEL&&ppCur(),()=>{const d=ppCur();return{art:d.art,plan:d.plan,ofs:d.ofs}},'ppap')}}

/* ----- tableau de bord : OF PT / PS vus par Melt ----- */
function dashLiens(){const M=MO();if(!M.map.size)return'';const known=new Set(OFD.ofs.map(o=>nk(o.of))),pts=M.list.filter(o=>o.t),open=pts.filter(o=>o.open),nw=pts.filter(o=>!known.has(nk(o.of))),cn=k=>open.filter(o=>o.cnd&&o.cnd[k]&&!o.cnd[k].c).length;
 return dsec('OF pièces types / pré-séries — vus par MeltAnalytics','ofdev',`<div class="xg"><div class="xc"><span class="muted">PT / PS vus dans Melt</span><b>${pts.length}</b></div><div class="xc"><span class="muted">Ouverts en atelier</span><b>${open.length}</b></div><div class="xc w"><span class="muted">Ultrason à finir</span><b>${cn('us')}</b></div><div class="xc w"><span class="muted">Magnétoscopie à finir</span><b>${cn('mt')}</b></div><div class="xc ${nw.length?'x':''}" onclick="show('ofdev');ofMeltStart()"><span class="muted">Sans fiche de suivi</span><b>${nw.length}</b></div></div>`,M.upd?'lu '+new Date(M.upd).toLocaleDateString('fr-FR'):'')}
/* l'état « non lancé » est corrigé par ce que Melt voit en atelier */
{const i0=ofInfo;ofInfo=function(o){const i=i0(o);if(i.st==='Non lancé'){const m=MO().map.get(nk(o.of));if(m&&(m.inn||m.out)){i.st='En cours';i.loc=(m.open?'En atelier : ':'Atelier (OF fermé) : ')+MPOS[m.pos]}}return i}}

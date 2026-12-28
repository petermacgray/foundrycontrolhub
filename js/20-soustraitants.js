
/* ---------- 4. Validation sous-traitants — audit VDA 6.3, notes A / B / C / D ---------- */
const SSKEY='fch_sst_v1';
const SSEL=[['P2','Gestion de projet'],['P3','Planification produit / process'],['P4','Réalisation produit / process'],['P5','Gestion des sous-sous-traitants'],['P6','Production — analyse de process'],['P7','Service client / satisfaction']];
const SSP6=['6.1 Entrées process','6.2 Management du process','6.3 Ressources','6.4 Efficacité et résultats'];
const SSPROC=['Fonderie / moulage','Usinage','Traitement thermique','CND (MT, PT, UT, RT)','Peinture / traitement de surface','Soudage / réparation','Parachèvement','Laboratoire / essais','Logistique / emballage','Autre'];
const SSDEC={A:'Validé',B:'Validé sous conditions',C:'Non validé — plan d’actions et ré-audit',D:'Rejeté — sourcing suspendu'};
const SSQ0=[
['P2','Une organisation projet (responsabilités, jalons, équipe pluridisciplinaire) est définie pour chaque nouveau produit.'],
['P2','Les exigences client (plans, cahier des charges, CSR, caractéristiques spéciales) sont recensées, revues et intégrées au projet.'],
['P2','La faisabilité technique est étudiée et validée avant l’engagement.'],
['P2','Les ressources (personnel, moyens, outillages, budget) sont planifiées et leur disponibilité suivie.'],
['P2','Les risques du projet sont identifiés, évalués et les actions suivies.'],
['P2','Les modifications produit / process / outillage sont gérées, validées et communiquées au client.'],
['P3','Un flux de process, un plan de surveillance et une AMDEC process sont établis à partir des exigences client.'],
['P3','Les caractéristiques spéciales sont identifiées et déclinées en maîtrises dédiées (SPC, détrompeurs, contrôles renforcés).'],
['P3','Les moyens de contrôle et d’essai sont définis ; la capabilité de mesure (MSA) est planifiée.'],
['P3','Les instructions de travail et de contrôle sont rédigées avec le personnel concerné et disponibles au poste.'],
['P4','Les moyens de production, outillages et jauges sont qualifiés avant la série (capabilité machine / process).'],
['P4','Une série pilote ou un lancement validé couvre process, emballage et logistique.'],
['P4','Les pièces ou échantillons initiaux sont réalisés et approuvés avant la première livraison.'],
['P4','Le dossier de validation (AMDEC, plan de surveillance, gammes) est complet et à jour.'],
['P5','Les sous-sous-traitants sont sélectionnés et évalués selon des critères définis (qualité, délai, système de management).'],
['P5','Les exigences client et spécifications sont transmises aux sous-sous-traitants et leur prise en compte est vérifiée.'],
['P5','Les produits achetés sont contrôlés à réception selon un plan, avec certificats matière / process.'],
['P5','La performance des sous-sous-traitants (PPM, retards) est suivie, avec actions en cas d’écart.'],
['P6','Les modifications de process, matière ou site sont validées avant mise en œuvre.',false,SSP6[0]],
['P6','Les matières et composants (charge, sable, liants, ferro-alliages, pièces brutes) sont identifiés, stockés et contrôlés.',false,SSP6[0]],
['P6','Les documents de production (gamme, instructions, plans, ILFC) sont à jour et disponibles au poste.',false,SSP6[0]],
['P6','Stockage, manutention et préservation des produits sont maîtrisés (FIFO, marquage, protection).',false,SSP6[0]],
['P6','Le personnel est qualifié, formé et habilité (process spéciaux : CND, TT, soudage, peinture) ; la polyvalence est suivie.',true,SSP6[1]],
['P6','Les exigences client et les caractéristiques spéciales sont connues et appliquées aux postes concernés.',true,SSP6[1]],
['P6','Le flux est suivi (OF, traçabilité lot / coulée, identification de l’état de contrôle).',true,SSP6[1]],
['P6','Les paramètres de process sont définis, surveillés et enregistrés conformément au plan de surveillance.',false,SSP6[1]],
['P6','Les pièces non conformes sont identifiées, isolées et traitées (zone dédiée, décision documentée).',true,SSP6[1]],
['P6','Les autocontrôles et contrôles en cours de process sont réalisés à la fréquence prévue et enregistrés.',false,SSP6[1]],
['P6','Le plan de réaction en cas d’écart est connu et appliqué.',false,SSP6[1]],
['P6','Machines, installations et outillages sont maintenus (maintenance préventive, suivi d’usure).',false,SSP6[2]],
['P6','Les moyens de mesure et d’essai sont identifiés, étalonnés et valides à l’emploi.',false,SSP6[2]],
['P6','Postes de travail, environnement et sécurité (5S, EPI) sont adaptés et tenus.',false,SSP6[2]],
['P6','Les process spéciaux (TT, CND, peinture, soudage) sont qualifiés et leurs paramètres maîtrisés (étalonnage des fours, procédures).',true,SSP6[2]],
['P6','Des objectifs qualité (PPM, rebuts, livraisons) sont définis et suivis par des indicateurs.',false,SSP6[3]],
['P6','Les écarts déclenchent des actions correctives avec vérification d’efficacité.',false,SSP6[3]],
['P6','La capabilité / le SPC est exploité sur les caractéristiques spéciales.',false,SSP6[3]],
['P6','Le retour d’expérience (réclamations, audits) alimente l’AMDEC et le plan de surveillance.',false,SSP6[3]],
['P7','Emballage, étiquetage, expédition et délais répondent aux exigences logistiques du client.'],
['P7','Les réclamations sont traitées dans les délais avec analyse des causes et vérification d’efficacité.'],
['P7','La satisfaction client et les indicateurs de performance sont suivis.'],
['P7','Un plan de continuité / de secours existe en cas de défaillance (équipement, personnel, énergie).']];
const SSDEF=()=>{const n={};return {subs:[],cfg:{A:90,B:80,C:70,elB:80,elC:60,star:true,freq:{A:36,B:24,C:12,D:6}},qs:SSQ0.map(([el,t,star,sub])=>{n[el]=(n[el]||0)+1;return {id:'Q'+el+'-'+n[el],el,t,star:!!star,sub:sub||''}})}};
let SS=(()=>{const d=SSDEF(),s=LSg(SSKEY,null);if(!s)return d;const c=s.cfg||{};return {subs:Array.isArray(s.subs)?s.subs:[],cfg:Object.assign(d.cfg,c,{freq:Object.assign(d.cfg.freq,c.freq||{})}),qs:Array.isArray(s.qs)&&s.qs.length?s.qs:d.qs}})();
const sstSave=()=>LSs(SSKEY,SS);
const sstBlank=o=>Object.assign({id:uid('ST'),name:'Nouveau sous-traitant',proc:SSPROC[1],site:'',contact:'',prods:'',crit:'Standard',plan:{date:'',aud:''},notes:'',audits:[]},o||{});
MODS.sst={n:'Validation sous-traitants — audits VDA 6.3',get:()=>SS,set:d=>{if(!d||!Array.isArray(d.subs))throw new Error('Format sous-traitants invalide');SS=Object.assign(SSDEF(),d);sstSave()},reset:()=>{SS=SSDEF();localStorage.removeItem(SSKEY)}};
NEWV.sst=['Validation des sous-traitants — audit VDA 6.3','Liste des sous-traitants, audit VDA 6.3 à réaliser et note A / B / C / D selon le résultat.'];
VIEWS.sst=()=>sstRender();

function sstCalc(a){const c=SS.cfg,ans=(a&&a.ans)||{},els={};
 SS.qs.forEach(q=>{const x=ans[q.id];if(!x||x.s===''||x.s==null||x.s==='na')return;const e=els[q.el]=els[q.el]||{n:0,sum:0,s0:0};e.n++;e.sum+=+x.s;if(+x.s===0&&q.star)e.s0++});
 const rows=SSEL.filter(([id])=>els[id]).map(([id,l])=>({id,l,n:els[id].n,pct:100*els[id].sum/(10*els[id].n),s0:els[id].s0}));
 const total=SS.qs.filter(q=>!(ans[q.id]&&ans[q.id].s==='na')).length,answered=rows.reduce((s,r)=>s+r.n,0);
 if(!rows.length)return {rows,pct:null,grade:'',answered:0,total,reasons:[]};
 const pct=rows.reduce((s,r)=>s+r.pct,0)/rows.length;let gi=pct>=c.A?0:pct>=c.B?1:pct>=c.C?2:3;const base=gi,reasons=[],mn=Math.min(...rows.map(r=>r.pct));
 if(mn<c.elC&&gi<2){gi=2;reasons.push('Un élément est sous '+c.elC+' % : note limitée à C')}else if(mn<c.elB&&gi<1){gi=1;reasons.push('Un élément est sous '+c.elB+' % : note limitée à B')}
 if(c.star&&rows.some(r=>r.s0)&&gi<3){gi++;reasons.push('Question ★ notée 0 : note abaissée d’un niveau')}
 return {rows,pct,grade:'ABCD'[gi],base:'ABCD'[base],answered,total,reasons}}
const sstLast=s=>(s.audits||[]).filter(a=>a.done&&a.date).sort((a,b)=>b.date.localeCompare(a.date))[0];
function sstInfo(s){const a=sstLast(s),r=a?sstCalc(a):null,g=r&&r.grade||'';let nxt='';
 if(a&&g)nxt=addM(a.date,SS.cfg.freq[g]);if(s.plan&&s.plan.date&&(!nxt||s.plan.date>a.date))nxt=s.plan.date;
 return {a,r,grade:g,pct:r?r.pct:null,next:nxt,late:!!nxt&&nxt<todayS()}}
const sstCur=()=>SS.subs.find(s=>s.id===SSSEL);
let SSSEL=null,SSAUD=null,SSF='',SSTAB='P2';
function sstRender(){if(SSSEL&&sstCur())return sstDetail();SSSEL=null;SSAUD=null;sstList()}
function sstNew(){const s=sstBlank();SS.subs.unshift(s);sstSave();SSSEL=s.id;SSAUD=null;sstRender()}
function sstOpen(id){SSSEL=id;SSAUD=null;sstRender()}
function sstFilter(f){SSF=SSF===f?'':f;sstRender()}
function sstDel(){const s=sstCur();if(!s||!confirm('Supprimer « '+s.name+' » et tous ses audits ?'))return;SS.subs=SS.subs.filter(x=>x!==s);sstSave();SSSEL=null;SSAUD=null;sstRender()}
function sstF(k,v){const s=sstCur();if(!s)return;if(k==='pdate')s.plan.date=v;else if(k==='paud')s.plan.aud=v;else s[k]=v;sstSave();if(k==='name')document.querySelector('#modview h3.sstname').textContent=v||'Sous-traitant'}
function gradeBadge(g,big){return `<span class="gr ${g||'N'} ${big?'lg':''}">${g||'—'}</span>`}
const SSXC={A:'',B:'w',C:'w',D:'x'};

function sstList(){const list=SS.subs.map(s=>({s,i:sstInfo(s)})),f=SSF,
 vis=list.filter(x=>!f||(f==='L'?x.i.late:f==='N'?!x.i.grade:x.i.grade===f)),cnt=g=>list.filter(x=>x.i.grade===g).length;
 vis.sort((a,b)=>(b.i.late-a.i.late)||String(a.s.name).localeCompare(b.s.name));
 $$('modview').innerHTML=`<div class="v2panel">
 <div class="xtabs toolbar noprint"><button class="primary" onclick="sstNew()">＋ Sous-traitant</button><button onclick="sstXlsx()">⬇ Excel</button><button onclick="sstReport()">🖨 Synthèse</button><button onclick="sstToggleCfg()">⚙ Barème et questionnaire</button>${f?`<button onclick="sstFilter('${f}')">✕ Filtre : ${f==='L'?'en retard':f==='N'?'à auditer':'note '+f}</button>`:''}</div>
 <p class="muted">Chaque sous-traitant fait l’objet d’un audit process selon le VDA 6.3 (éléments P2 à P7). La note A / B / C / D est calculée à partir du taux de satisfaction ; barème, règles de déclassement et questionnaire sont modifiables (⚙).</p>
 <div class="xg">${['A','B','C','D'].map(g=>`<div class="xc ${SSXC[g]} ${f===g?'sel':''}" onclick="sstFilter('${g}')"><span class="muted">Note ${g} — ${SSDEC[g].split(' — ')[0]}</span><b>${cnt(g)}</b></div>`).join('')}
 <div class="xc n ${f==='N'?'sel':''}" onclick="sstFilter('N')"><span class="muted">À auditer</span><b>${list.filter(x=>!x.i.grade).length}</b></div>
 <div class="xc x ${f==='L'?'sel':''}" onclick="sstFilter('L')"><span class="muted">Audit en retard</span><b>${list.filter(x=>x.i.late).length}</b></div></div>
 <div id="sstcfg" class="hidden">${sstCfgHTML()}</div>
 ${vis.length?`<div class="tablewrap"><table class="lt"><thead><tr><th>Sous-traitant</th><th>Process</th><th>Criticité</th><th>Dernier audit</th><th>Note</th><th>Taux</th><th>Décision</th><th>Prochain audit</th></tr></thead><tbody>${vis.map(({s,i})=>`<tr class="clk" onclick="sstOpen('${s.id}')"><td><b>${esc(s.name)}</b><small>${esc(s.site||'')}</small></td><td>${esc(s.proc)}</td><td>${esc(s.crit)}</td><td>${i.a?dFR(i.a.date):'—'}</td><td>${gradeBadge(i.grade)}</td><td>${pct1(i.pct)}</td><td>${i.grade?esc(SSDEC[i.grade]):'<span class="xs n">À auditer</span>'}</td><td>${i.next?`<span class="xs ${i.late?'r':'g'}">${dFR(i.next)}${i.late?' — en retard':''}</span>`:'<span class="muted">—</span>'}</td></tr>`).join('')}</tbody></table></div>`
 :`<div class="empty">${SS.subs.length?'Aucun sous-traitant pour ce filtre.':'Aucun sous-traitant. Ajoutez le premier avec « ＋ Sous-traitant », puis lancez son audit VDA 6.3.'}</div>`}</div>`}

/* --- barème et questionnaire --- */
function sstCfgHTML(){const c=SS.cfg,n=(k,l,v)=>`<label>${l}<input type="number" min="0" max="100" value="${v}" onchange="sstCfg('${k}',this.value)"></label>`;
 return `<div class="v2panel"><h3>Barème de notation</h3><p class="muted">Taux de satisfaction = somme des points ÷ (10 × questions évaluées), par élément puis moyenne des éléments (réponses : 10 conforme, 8 presque, 4 partiel, 0 non conforme, N.A. exclu). Les seuils et règles de déclassement ci-dessous sont des valeurs par défaut à aligner sur votre référentiel VDA 6.3 en vigueur.</p>
 <div class="xf">${n('A','Note A à partir de (%)',c.A)}${n('B','Note B à partir de (%)',c.B)}${n('C','Note C à partir de (%) — en dessous : D',c.C)}${n('elB','Un élément sous (%) → note max B',c.elB)}${n('elC','Un élément sous (%) → note max C',c.elC)}
 <label>Question ★ notée 0<select onchange="sstCfg('star',this.value)"><option value="1" ${c.star?'selected':''}>Abaisse la note d’un niveau</option><option value="0" ${c.star?'':'selected'}>Sans effet</option></select></label></div>
 <h3>Fréquence de ré-audit (mois)</h3><div class="xf">${['A','B','C','D'].map(g=>`<label>Note ${g}<input type="number" min="1" max="60" value="${c.freq[g]}" onchange="sstCfg('f${g}',this.value)"></label>`).join('')}</div>
 <details><summary>Questionnaire (${SS.qs.length} questions) — modifier, ajouter, supprimer</summary>
 <div class="noprint"><button onclick="sstQAdd()">＋ Question</button><button onclick="sstQReset()">↺ Questionnaire type</button></div>
 ${SS.qs.map((q,i)=>`<div class="sstqe"><select onchange="sstQ(${i},'el',this.value)">${SSEL.map(([id])=>`<option ${id===q.el?'selected':''}>${id}</option>`).join('')}</select><input value="${esc(q.t)}" onchange="sstQ(${i},'t',this.value)"><label class="chk"><input type="checkbox" ${q.star?'checked':''} onchange="sstQ(${i},'star',this.checked)"> ★</label><button class="danger" onclick="sstQDel(${i})">×</button></div>`).join('')}
 <p class="muted">Questions rédigées en termes génériques pour sous-traitants de fonderie ; à remplacer ou compléter par votre catalogue VDA 6.3 officiel.</p></details></div>`}
function sstToggleCfg(){$$('sstcfg').classList.toggle('hidden')}
function sstCfg(k,v){const c=SS.cfg;if(k==='star')c.star=v==='1';else if(k[0]==='f'&&k.length===2)c.freq[k[1]]=Math.max(1,+v||1);else c[k]=+v;sstSave()}
function sstQ(i,k,v){SS.qs[i][k]=v;sstSave()}
function sstQAdd(){const n=SS.qs.filter(q=>q.el==='P6').length+1;SS.qs.push({id:uid('Q'),el:'P6',t:'Nouvelle question',star:false,sub:SSP6[1]});sstSave();sstRender();$$('sstcfg').classList.remove('hidden');document.querySelector('#sstcfg details').open=true}
function sstQDel(i){if(!confirm('Supprimer cette question ?'))return;SS.qs.splice(i,1);sstSave();sstRender();$$('sstcfg').classList.remove('hidden');document.querySelector('#sstcfg details').open=true}
function sstQReset(){if(!confirm('Remplacer le questionnaire par le questionnaire type ? Les notes déjà saisies sur des questions supprimées ne seront plus comptées.'))return;SS.qs=SSDEF().qs;sstSave();sstRender()}

/* --- fiche sous-traitant + audits --- */
function sstDetail(){const s=sstCur(),inf=sstInfo(s),inp=(k,l,v,t)=>`<label>${l}<input ${t?`type="${t}"`:''} value="${esc(v)}" onchange="sstF('${k}',this.value)"></label>`;
 $$('modview').innerHTML=`<div class="v2panel"><div class="toolbar noprint"><button onclick="SSSEL=null;SSAUD=null;sstRender()">← Liste</button><button class="danger" onclick="sstDel()">🗑 Supprimer</button></div>
 <div class="dsh"><h3 class="sstname">${esc(s.name)||'Sous-traitant'}</h3><span>${gradeBadge(inf.grade,1)} <b>${pct1(inf.pct)}</b> ${inf.grade?'— '+esc(SSDEC[inf.grade]):'— à auditer'}</span></div>
 <div class="xf">${inp('name','Raison sociale',s.name)}<label>Process sous-traité<select onchange="sstF('proc',this.value)">${SSPROC.map(p=>`<option ${p===s.proc?'selected':''}>${p}</option>`).join('')}</select></label>${inp('site','Site / ville',s.site)}${inp('contact','Contact qualité',s.contact)}${inp('prods','Produits / références concernés',s.prods)}
 <label>Criticité pour le client<select onchange="sstF('crit',this.value)">${['Critique','Majeure','Standard'].map(p=>`<option ${p===s.crit?'selected':''}>${p}</option>`).join('')}</select></label>${inp('pdate','Prochain audit planifié',s.plan.date,'date')}${inp('paud','Auditeur prévu',s.plan.aud)}</div>
 <label class="blk">Notes<textarea rows="2" onchange="sstF('notes',this.value)">${esc(s.notes)}</textarea></label>
 <h3>Audits VDA 6.3</h3><div class="toolbar noprint"><button class="primary" onclick="sstNewAudit()">＋ Nouvel audit VDA 6.3</button></div>
 ${s.audits.length?`<div class="tablewrap"><table class="lt"><thead><tr><th>Date</th><th>Auditeur</th><th>Périmètre</th><th>Taux</th><th>Note</th><th>Statut</th><th></th></tr></thead><tbody>${[...s.audits].sort((a,b)=>String(b.date).localeCompare(String(a.date))).map(a=>{const r=sstCalc(a);return `<tr class="clk ${SSAUD===a.id?'sel':''}" onclick="sstOpenAudit('${a.id}')"><td>${dFR(a.date)}</td><td>${esc(a.auditor)}</td><td>${esc(a.scope)}</td><td>${pct1(r.pct)}</td><td>${gradeBadge(r.grade)}</td><td><span class="xs ${a.done?'g':'o'}">${a.done?'Clôturé':'En cours'}</span></td><td><button class="danger" onclick="event.stopPropagation();sstDelAudit('${a.id}')">×</button></td></tr>`}).join('')}</tbody></table></div>`:'<div class="empty">Aucun audit réalisé. Lancez le premier audit VDA 6.3.</div>'}
 </div><div id="sstaud"></div>`;if(SSAUD)sstAuditRender()}
function sstNewAudit(){const s=sstCur(),a={id:uid('AU'),date:todayS(),auditor:s.plan.aud||'',scope:s.prods||'',notes:'',ans:{},done:false};s.audits.push(a);sstSave();SSAUD=a.id;SSTAB='P2';sstDetail();$$('sstaud').scrollIntoView({behavior:'smooth'})}
function sstOpenAudit(id){SSAUD=id;SSTAB='P2';sstDetail();$$('sstaud').scrollIntoView({behavior:'smooth'})}
function sstDelAudit(id){if(!confirm('Supprimer cet audit ?'))return;const s=sstCur();s.audits=s.audits.filter(a=>a.id!==id);sstSave();if(SSAUD===id)SSAUD=null;sstDetail()}
const sstAud=()=>{const s=sstCur();return s&&s.audits.find(a=>a.id===SSAUD)};
function sstAuditRender(){const a=sstAud(),s=sstCur();if(!a)return;
 $$('sstaud').innerHTML=`<div class="v2panel"><div class="dsh"><h3>Audit VDA 6.3 — ${esc(s.name)} — ${dFR(a.date)}</h3><span class="xs ${a.done?'g':'o'}">${a.done?'Clôturé':'En cours'}</span></div>
 <div class="xf"><label>Date de l’audit<input type="date" value="${esc(a.date)}" onchange="sstA('date',this.value)"></label><label>Auditeur(s)<input value="${esc(a.auditor)}" onchange="sstA('auditor',this.value)"></label><label>Périmètre / produits audités<input value="${esc(a.scope)}" onchange="sstA('scope',this.value)"></label></div>
 <div id="sstres" class="xnote"></div><div id="ssttabs" class="xtabs toolbar noprint"></div><div id="sstqs"></div>
 <label class="blk">Conclusion / décisions<textarea rows="3" onchange="sstA('notes',this.value)">${esc(a.notes)}</textarea></label>
 <div class="toolbar noprint">${a.done?'<button onclick="sstDone(false)">↩ Rouvrir l’audit</button>':'<button class="primary" onclick="sstDone(true)">✓ Clôturer l’audit</button>'}<button onclick="sstAuditReport()">🖨 Rapport d’audit</button><button onclick="sstAuditXlsx()">⬇ Excel</button><button onclick="sstPac()">⚑ Créer un plan d’actions (PAC)</button></div></div>`;sstTabs();sstQs();sstRes()}
function sstA(k,v){const a=sstAud();a[k]=v;sstSave()}
function sstDone(v){const a=sstAud();if(v&&!a.date){alert('Renseignez la date de l’audit.');return}const r=sstCalc(a);if(v&&r.answered<r.total&&!confirm('Il reste '+(r.total-r.answered)+' question(s) sans réponse (non comptées). Clôturer quand même ?'))return;a.done=v;sstSave();sstDetail();if(v)toast('Audit clôturé — note '+r.grade)}
function sstTabs(){const a=sstAud(),r=sstCalc(a);$$('ssttabs').innerHTML=SSEL.map(([id,l])=>{const x=r.rows.find(y=>y.id===id);return `<button class="${SSTAB===id?'on':''}" onclick="SSTAB='${id}';sstTabs();sstQs()">${id}${x?` · ${Math.round(x.pct)} %`:''}</button>`}).join('')}
function sstQs(){const a=sstAud(),qs=SS.qs.filter(q=>q.el===SSTAB),name=(SSEL.find(x=>x[0]===SSTAB)||[])[1];let sub='',n=0,h=`<h3>${SSTAB} — ${esc(name||'')}</h3>`;
 qs.forEach(q=>{if(q.sub&&q.sub!==sub){sub=q.sub;h+=`<div class="dg">${esc(sub)}</div>`}n++;h+=sstQRow(a,q,SSTAB+'.'+n)});$$('sstqs').innerHTML=h||'<div class="empty">Aucune question pour cet élément.</div>'}
function sstQRow(a,q,num){const x=a.ans[q.id]||{};return `<div class="sstq" id="sq_${q.id}"><div class="sstqt"><b>${num}</b> ${q.star?'<span class="xr" title="Question éliminatoire">★</span> ':''}${esc(q.t)}</div><div class="seg">${[['10','10'],['8','8'],['4','4'],['0','0'],['na','N.A.']].map(([v,l])=>`<button class="${String(x.s)===v?'on s'+v:''}" onclick="sstAns('${q.id}','${v}')">${l}</button>`).join('')}</div><input class="sstc" placeholder="Constat / preuve observée" value="${esc(x.c||'')}" onchange="sstCom('${q.id}',this.value)"></div>`}
function sstAns(qid,v){const a=sstAud();const x=a.ans[qid]=a.ans[qid]||{};x.s=x.s===v?'':v;sstSave();const q=SS.qs.find(y=>y.id===qid),el=$$('sq_'+qid);if(el)el.outerHTML=sstQRow(a,q,el.querySelector('b').textContent);sstTabs();sstRes()}
function sstCom(qid,v){const a=sstAud();(a.ans[qid]=a.ans[qid]||{}).c=v;sstSave()}
function sstRes(){const a=sstAud(),r=sstCalc(a),el=$$('sstres');if(!el)return;
 el.innerHTML=r.grade?`<div class="sstres"><div>${gradeBadge(r.grade,1)}</div><div><b>${pct1(r.pct)}</b> — ${esc(SSDEC[r.grade])}<div class="muted">${r.answered} / ${r.total} questions évaluées${r.base!==r.grade?` • note de base ${r.base}`:''}</div>${r.reasons.map(x=>`<div class="xr">↓ ${esc(x)}</div>`).join('')}</div></div><div class="sstbars">${r.rows.map(x=>`<div><span>${x.id}</span><i style="width:${Math.round(x.pct)}%;background:${x.pct>=SS.cfg.A?'#46c38a':x.pct>=SS.cfg.elB?'#e8d44d':x.pct>=SS.cfg.elC?'#f49b35':'#e87979'}"></i><em>${Math.round(x.pct)} %</em></div>`).join('')}</div>`:'<span class="muted">Notez les questions (10 / 8 / 4 / 0 ou N.A.) : le taux et la note s’affichent ici en direct.</span>'}
function sstPac(){const s=sstCur(),a=sstAud(),r=sstCalc(a);const bad=SS.qs.filter(q=>a.ans[q.id]&&['0','4'].includes(String(a.ans[q.id].s)));
 pacCreate('Plan d’actions suite à l’audit VDA 6.3 de '+s.name+' ('+dFR(a.date)+', note '+(r.grade||'—')+') : traiter '+bad.length+' écart(s) notés 0 ou 4, puis ré-audit.','Audit sous-traitant '+s.name+' '+a.date)}

/* --- rapports --- */
function sstAuditReport(){const s=sstCur(),a=sstAud(),r=sstCalc(a),bad=SS.qs.filter(q=>a.ans[q.id]&&['0','4','8'].includes(String(a.ans[q.id].s))).sort((x,y)=>(+a.ans[x.id].s)-(+a.ans[y.id].s));
 rptShow(`<h1>Rapport d’audit VDA 6.3 — ${esc(s.name)}</h1><p class="rn">${esc(s.proc)} • ${esc(s.site||'')} • Audit du ${dFR(a.date)} • Auditeur(s) : ${esc(a.auditor||'—')} • Périmètre : ${esc(a.scope||'—')}</p>
 <h2>Résultat</h2><p><b>Note ${r.grade||'—'}</b> — ${pct1(r.pct)} — ${esc(SSDEC[r.grade]||'')}${r.reasons.length?'<br>'+r.reasons.map(esc).join('<br>'):''}</p>
 <table><thead><tr><th>Élément</th><th>Questions évaluées</th><th>Taux</th></tr></thead><tbody>${r.rows.map(x=>`<tr><td>${x.id} — ${esc(x.l)}</td><td>${x.n}</td><td>${pct1(x.pct)}</td></tr>`).join('')}</tbody></table>
 <h2>Écarts et points faibles (notes 0, 4 et 8)</h2>${bad.length?`<table><thead><tr><th>Question</th><th>Note</th><th>Constat</th></tr></thead><tbody>${bad.map(q=>`<tr><td>${q.el} — ${esc(q.t)}${q.star?' ★':''}</td><td>${a.ans[q.id].s}</td><td>${esc(a.ans[q.id].c||'')}</td></tr>`).join('')}</tbody></table>`:'<p class="rn">Aucun écart.</p>'}
 <h2>Conclusion</h2><p>${esc(a.notes||'—').replace(/\n/g,'<br>')}</p><p class="rn">Signatures : auditeur ____________  sous-traitant ____________</p>`)}
function sstReport(){const rows=SS.subs.map(s=>({s,i:sstInfo(s)}));
 rptShow(`<h1>Validation des sous-traitants — synthèse VDA 6.3</h1><p class="rn">Édité le ${new Date().toLocaleDateString('fr-FR')}</p>${rows.length?`<table><thead><tr><th>Sous-traitant</th><th>Process</th><th>Dernier audit</th><th>Note</th><th>Taux</th><th>Décision</th><th>Prochain audit</th></tr></thead><tbody>${rows.map(({s,i})=>`<tr><td>${esc(s.name)}</td><td>${esc(s.proc)}</td><td>${i.a?dFR(i.a.date):'—'}</td><td>${i.grade||'—'}</td><td>${pct1(i.pct)}</td><td>${i.grade?esc(SSDEC[i.grade]):'À auditer'}</td><td>${dFR(i.next)}</td></tr>`).join('')}</tbody></table>`:'<p class="rn">Aucun sous-traitant.</p>'}`)}
function sstXlsx(){const L=[['Sous-traitant','Process','Site','Criticité','Dernier audit','Note','Taux (%)','Décision','Prochain audit','Contact'].map(H),...SS.subs.map(s=>{const i=sstInfo(s);return [s.name,s.proc,s.site,s.crit,i.a?i.a.date:'',i.grade,i.pct==null?'':+i.pct.toFixed(1),i.grade?SSDEC[i.grade]:'À auditer',i.next,s.contact].map(B)})];
 const D=[['Sous-traitant','Date audit','Auditeur','Élément','Question','★','Note','Constat'].map(H)];
 SS.subs.forEach(s=>s.audits.forEach(a=>SS.qs.forEach(q=>{const x=a.ans[q.id];if(x&&x.s!==''&&x.s!=null)D.push([s.name,a.date,a.auditor,q.el,q.t,q.star?'★':'',x.s==='na'?'N.A.':+x.s,x.c||''].map(B))})));
 xlsxSave('Sous_traitants_VDA63',[{name:'Sous-traitants',rows:L,merges:[],freeze:1,cols:[30,26,18,12,14,8,10,34,14,24]},{name:'Détail audits',rows:D,merges:[],freeze:1,cols:[26,12,18,8,70,5,8,50]}])}
function sstAuditXlsx(){const s=sstCur(),a=sstAud(),r=sstCalc(a);const D=[['Élément','N°','Question','★','Note','Constat'].map(H)];let n={};
 SS.qs.forEach(q=>{n[q.el]=(n[q.el]||0)+1;const x=a.ans[q.id]||{};D.push([q.el,q.el+'.'+n[q.el],q.t,q.star?'★':'',x.s==='na'?'N.A.':(x.s===''||x.s==null?'':+x.s),x.c||''].map(B))});
 xlsxSave('Audit_VDA63_'+s.name.replace(/[^\w]+/g,'_'),[{name:'Synthèse',rows:[[H('Sous-traitant'),B(s.name)],[H('Date'),B(a.date)],[H('Auditeur'),B(a.auditor)],[H('Note'),B(r.grade)],[H('Taux (%)'),B(r.pct==null?'':+r.pct.toFixed(1))],[H('Décision'),B(SSDEC[r.grade]||'')],...r.rows.map(x=>[H(x.id+' — '+x.l),B(+x.pct.toFixed(1))])],merges:[],freeze:0,cols:[44,40]},{name:'Questions',rows:D,merges:[],freeze:1,cols:[8,8,80,5,8,50]}])}


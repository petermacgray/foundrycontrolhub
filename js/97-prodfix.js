/* ---------- 97. Parachèvement / Contrôle qualité : lecture automatique de Melt + diagnostic + données des autres modules ---------- */
const FPH={busy:false,done:false,diag:null};
{const f0=fpData;fpData=function(){const d=f0();if(!d)return null;if(d.empty||d.err){FPH.diag=d;return null}FPH.diag=null;return d}}
function fpRaw(){try{return JSON.parse(FCHPUB.get('fch_melt_prod')||'null')}catch(e){return null}}
function fpHydrate(force,cb){if(FPH.busy)return;const d=fpRaw(),fresh=d&&d.v===2&&(Date.now()-new Date(d.upd))<6*36e5;if(!force&&(FPH.done||fresh))return;
 FPH.busy=true;FPH.done=true;const before=FCHPUB.get('fch_melt_prod')||'';
 try{const f=document.createElement('iframe');f.style.cssText='position:fixed;left:-9999px;top:0;width:1200px;height:800px;border:0';f.srcdoc=srcOf('ofav');document.body.appendChild(f);
  let n=0;const iv=setInterval(()=>{n++;const now=FCHPUB.get('fch_melt_prod')||'';if((now&&now!==before)||n>50){clearInterval(iv);try{f.remove()}catch(e){}FPH.busy=false;_mp=null;if(cb)cb();if(active==='para'||active==='ctlq')VIEWS[active]();else if(active==='dashboard')show('dashboard')}},300)}catch(e){FPH.busy=false}}
function fpMsg(){const d=FPH.diag||fpRaw();if(FPH.busy)return '⏳ Lecture des données de Melt en cours…';
 if(d&&d.err)return `<b>Erreur pendant le calcul des données Melt :</b> ${esc(d.err)}.<br>Envoyez-moi cette erreur pour correction.`;
 if(d&&d.cnt)return `<b>Melt ne contient pas encore de données de production.</b> Déclarations : ${d.cnt.o} • OF en cours : ${d.cnt.q} • poids : ${d.cnt.w}.<br>Importez dans « Avancement atelier des OF (Melt) » ou « Temps opérateurs (Melt) » : le fichier des <b>déclarations</b> (heures par opération) et celui des <b>OF en cours</b> (QAD). Ce suivi se remplit ensuite tout seul.`;
 return 'Aucune donnée Melt trouvée. Importez les déclarations et les OF dans « Avancement atelier des OF (Melt) » ou « Temps opérateurs (Melt) » : ce suivi se remplit ensuite tout seul.'}
function fpOther(){const t=FPP.t==='a'?String(FPP.y):FPP.m,c=(a,l,v,k,go)=>`<div class="xc ${k||''}" onclick="show('${go}')"><span class="muted">${l}</span><b>${v}</b></div>`,pc=v=>v==null?'—':String(Math.round(v*10)/10).replace('.',',')+' %';let h='';
 try{const [f,to]=vrRange(FPP),A=vrAgg(f,to),s=A.S[FPK0==='para'?'Parachèvement':'Qualité produit'],x=s.ok+s.nok?100*s.ok/(s.ok+s.nok):null;h+=c('','Audit VRS — '+(FPK0==='para'?'parachèvement':'qualité produit'),s.n+' audit(s) • '+pc(x)+' OK',x!=null&&x<90?'w':'','vrs')}catch(e){}
 if(FPK0==='para'){try{const L=RF.recs.filter(r=>r.date.slice(0,t.length)===t),a=rfAgg(L);h+=c('','Réparation (reprise soudure)',a.qc?pc(a.rep):'—','','remfab')+c('','Rebut (reprise / rebut)',a.qc?pc(a.reb):'—','','remfab')+c('','Heures de soudure saisies',Math.round(a.hs),'','remfab')}catch(e){}
  try{const o=RM.recs.filter(r=>rmInfo(r).st!=='Clôturée').length;h+=c('','Remarques de fabrication ouvertes',o,o?'w':'','rfab')}catch(e){}
  try{const m=meltSum();if(m&&m.txApp!=null)h+=c('','Taux de rebut apparent (Melt)',pc(m.txApp),m.txApp>5?'w':'','rebut')}catch(e){}}
 else{try{const m=typeof emSum==='function'&&emSum(t);if(m&&m.n)h+=c('','Essais mécaniques — conformité',pc(m.pc)+' ('+m.n+' essais)',m.pc<95?'w':'','emec')+c('','Essais non conformes',m.nc,m.nc?'x':'','emec')}catch(e){}
  try{const m=meltSum();if(m){const us=m.us||{o:0,f:0},mt=m.mt||{o:0,f:0};h+=c('','Ultrason — OF ouverts / fermés',us.o+' / '+us.f,'','ofav')+c('','Magnétoscopie — OF ouverts / fermés',mt.o+' / '+mt.f,'','ofav')}}catch(e){}}
 return h?`<div class="xnote" style="margin:8px 0"><b>Autres modules du Hub</b> (même période)</div><div class="xg" style="margin-bottom:10px">${h}</div>`:''}
{const r0=fpRender;fpRender=function(){fpHydrate();r0();const mv=$$('modview');if(!mv)return;
 const e=mv.querySelector('.empty');if(e){e.innerHTML=fpMsg()+`<div style="margin-top:10px"><button class="primary" onclick="fpHydrate(true)">↻ Actualiser depuis Melt</button></div>`;return}
 const tb=mv.querySelectorAll('.toolbar.noprint')[1];if(tb)tb.insertAdjacentHTML('beforeend','<button onclick="fpHydrate(true)">↻ Actualiser depuis Melt</button>');
 if(FPT==='ind'){const x=mv.querySelector('.xtabs');if(x)x.insertAdjacentHTML('afterend',fpOther())}}}

/* ---------- 96. Liens des outils intégrés (DDPlab, Meltquote, Trial, Issulab) avec le reste du Hub ----------
   • fiches OF / PPAP / remarques : bandeau « Liens » (par n° d'OF, référence, projet, n° d'essai)
   • dashboard : tuile « Développement & essais » • Affichage atelier : indicateurs + panneau • rapport mensuel : section dédiée
   • entre outils : barre de navigation + création d'une demande DDPlab depuis Meltquote                                              */
const olDDP=()=>{const d=outJl('sm-devis');return d&&Array.isArray(d.demandes)?d:{settings:{},demandes:[]}};
const olISS=()=>{const s=outJl('mc_store');return s&&s.projects?Object.values(s.projects):[]};
const olTR=()=>{const a=outJl('carnet-essais-acier-html');return Array.isArray(a)?a:[]};
const olAdd=(s,n)=>{const d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
function olDdpInfo(d){const S=Object.assign({delaiBrut:14,delaiUsine:28},olDDP().settings||{}),t=todayS(),lim=d.dateReception?olAdd(d.dateReception,d.type==='brut'?S.delaiBrut:S.delaiUsine):'',done=!!d.dateClient,late=!done&&lim&&lim<t,warn=!done&&!late&&lim&&lim<=olAdd(t,5);return{lim,done,late,warn}}
function olIssInfo(p){const t=todayS(),A=(p.actions||[]),late=A.filter(a=>a.status!=='done'&&(a.status==='late'||(a.due&&a.due<t))).length,open=A.filter(a=>a.status!=='done').length;return{late,open,risk:(p.meta||{}).risk||'',st:(p.meta||{}).status||'',rev:(p.meta||{}).review||''}}
function olTrInfo(x){const t=todayS(),D=x.dates||{},fin=!!D.expedition,late=(!fin&&D.controle&&D.controle<t)?1:0,nok=Object.keys(x.ctrl||{}).filter(k=>(x.ctrl[k]||{}).statut==='nok').length;return{late,nok,fin}}
function olStats(){const D=olDDP().demandes,di=D.map(olDdpInfo),I=olISS().map(olIssInfo),T=olTR().map(olTrInfo);
 return{ddp:{n:D.length,enc:di.filter(x=>!x.done).length,late:di.filter(x=>x.late).length,warn:di.filter(x=>x.warn).length},iss:{n:I.length,late:I.reduce((s,x)=>s+x.late,0),risk:I.filter(x=>/élev|haut|high|fort/i.test(x.risk)).length},tr:{n:T.length,enc:T.filter(x=>!x.fin).length,late:T.reduce((s,x)=>s+x.late,0),nok:T.reduce((s,x)=>s+x.nok,0)}}}
/* ---- liens dans les fiches ---- */
Object.assign(LMOD,{ddplab:'Demande de prix (DDPlab)',issulab:'Projet développement (Issulab)',trial:'Essai TTT / TRC (Trial)'});
{const lf0=linksFor;linksFor=function(c,skip){const out=lf0(c,skip),add=(mod,label,sub,same)=>out.push({mod,id:'',label,sub,same}),keys=[c.of,c.ref,c.num,c.plan,c.essai].filter(Boolean).map(nk),art=c.art;
 try{olDDP().demandes.forEach(d=>{if(keys.includes(nk(d.ref)))add('ddplab',d.ref,d.client||'',0);else if(art&&artMatch(d.ref,art))add('ddplab',d.ref,(d.client||'')+' · même réf.',1)});
 olISS().forEach(p=>{const m=p.meta||{};if(keys.includes(nk(m.project))||(art&&(artMatch(m.project,art)||artMatch(m.product,art))))add('issulab',m.project||p.name,m.status||'',keys.includes(nk(m.project))?0:1)});
 olTR().forEach(x=>{if([x.essai,x.batch,x.ttRef].some(v=>v&&keys.includes(nk(v)))||(art&&artMatch(x.essai,art)))add('trial',x.essai||x.batch||'Essai',x.nuance||'',0)})}catch(e){}
 return out}}
{const g0=goRec;goRec=function(mod,id){if(OUT[mod]){show(mod);return}g0(mod,id)}}
/* ---- dashboard ---- */
{const dh=dashHTML;dashHTML=function(){const s=dh();try{const S=olStats();if(!S.ddp.n&&!S.iss.n&&!S.tr.n)return s;
 const c=(l,v,k,go)=>`<div class="xc ${k||''}" onclick="show('${go}')"><span class="muted">${l}</span><b>${v}</b></div>`,
 body=`<div class="xg">${c('Demandes de prix en cours',S.ddp.enc,'','ddplab')}${c('DDP en retard',S.ddp.late,S.ddp.late?'r':'','ddplab')}${c('Projets développement (Issulab)',S.iss.n,'','issulab')}${c('Actions dév. en retard',S.iss.late,S.iss.late?'r':'','issulab')}${c('Essais TTT en cours',S.tr.enc,'','trial')}${c('Contrôles essais NOK',S.tr.nok,S.tr.nok?'r':'','trial')}</div>`,
 a=dsec('Développement & essais — DDPlab, Issulab, Trial','ddplab',body,''),i=s.indexOf('<div class="v2panel"><div class="dsh"><h3>Exigences spécifiques clients');return i>=0?s.slice(0,i)+a+s.slice(i):s+a}catch(e){return s}}}
/* ---- Affichage atelier ---- */
{const c0=atCatalog;atCatalog=function(){const L=c0();
 L.push({id:'ddpl',n:'Demandes de prix en retard (DDPlab)',cat:'D',u:'nb',s:'≤',c:'0',f:()=>{const S=olStats().ddp;return S.n?{v:S.late,det:S.enc+' en cours'}:{v:null}}},
  {id:'issl',n:'Actions de développement en retard (Issulab)',cat:'D',u:'nb',s:'≤',c:'0',f:()=>{const S=olStats().iss;return S.n?{v:S.late,det:S.risk+' projet(s) à risque élevé'}:{v:null}}},
  {id:'trl',n:'Essais : contrôles NOK / essais contrôlés non expédiés (Trial)',cat:'D',u:'nb',s:'≤',c:'0',f:()=>{const S=olStats().tr;return S.n?{v:S.nok+S.late,det:S.enc+' essai(s) en cours'}:{v:null}}});return L}}
function atDev(){const S=olStats();if(!S.ddp.n&&!S.iss.n&&!S.tr.n)return '';const r=(l,v,bad)=>`<div class="atl-r ${bad?'late':''}"><b>${l}</b> ${v}</div>`;
 return atPanel('Développement & essais',r('Demandes de prix',S.ddp.enc+' en cours • '+S.ddp.late+' en retard',S.ddp.late)+r('Projets développement',S.iss.n+' • actions en retard : '+S.iss.late,S.iss.late)+r('Essais TTT / TRC',S.tr.enc+' en cours • NOK : '+S.tr.nok+' • jalons en retard : '+S.tr.late,S.tr.nok||S.tr.late))}
{const p0=atPanels.n1;atPanels.n1=()=>[...p0(),atDev()]}
/* ---- rapport mensuel ---- */
{const i=RPS.findIndex(x=>x[0]==='cao');RPS.splice(i<0?RPS.length:i+1,0,['dev','Développement produit & essais (DDPlab, Issulab, Trial)',(m)=>{const S=olStats();if(!S.ddp.n&&!S.iss.n&&!S.tr.n)return '';
 const I=olISS().map(p=>({p,i:olIssInfo(p)})),T=olTR().map(x=>({x,i:olTrInfo(x)})).filter(y=>!y.i.fin||y.i.nok);
 return rpKpi([['Demandes de prix en cours',S.ddp.enc],['DDP en retard',S.ddp.late,S.ddp.late?'r':''],['Projets développement',S.iss.n],['Actions dév. en retard',S.iss.late,S.iss.late?'r':''],['Essais en cours',S.tr.enc],['Contrôles essais NOK',S.tr.nok,S.tr.nok?'r':'']])+
 (I.length?rpTbl(['Projet','Produit','Client','Statut','Risque','Actions ouvertes / retard','Revue'],I.map(({p,i})=>{const m=p.meta||{};return [esc(m.project||p.name||''),esc(m.product||''),esc(m.customer||''),esc(i.st),esc(i.risk),i.open+' / '+i.late,esc(i.rev?dFR(i.rev):'')]})):'')+
 (T.length?rpTbl(['Essai','Lot','Nuance','Contrôlé, non expédié','Contrôles NOK'],T.map(({x,i})=>[esc(x.essai||''),esc(x.batch||''),esc(x.nuance||''),i.late,i.nok])):'')}])}
/* ---- passerelles entre outils (barre dans chaque outil) ---- */
{const s0=srcOf;srcOf=function(k){const h=s0(k);if(!OUT[k])return h;
 const nav='';
 const mk='';
 const js=`<style>#olnav{position:fixed;right:8px;bottom:8px;z-index:99999;display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end;max-width:92vw;font:600 11px system-ui}#olnav button{padding:5px 9px;border:1px solid #8a97a5;border-radius:14px;background:#fff;color:#1c2733;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.25)}@media print{#olnav{display:none}}</style><div id="olnav">${mk}${nav}</div><script>function mkDdp(){var ref=prompt('Référence de la demande (ex : DEV-2026-010)');if(!ref)return;var cl=prompt('Client')||'';var ty=confirm('Pièce usinée ? (OK = usiné, Annuler = brut de fonderie)')?'usine':'brut';var o;try{o=JSON.parse(localStorage.getItem('sm-devis')||'null')}catch(e){}if(!o||!Array.isArray(o.demandes))o={version:1,settings:{},demandes:[]};o.demandes.push({id:'d'+Date.now().toString(36),ref:ref,client:cl,type:ty,dateReception:new Date().toISOString().slice(0,10),dateDocs:'',docStatut:'non',docManquants:'',sousTraitance:'non',dateEnvoiST:'',offresST:[],dateCommerce:'',dateClient:'',estimation:{montant:'',delaiSemaines:''},reserves:'',notes:'Créée depuis Meltquote'});localStorage.setItem('sm-devis',JSON.stringify(o));parent.show('ddplab')}<\/script>`;
 return h.lastIndexOf('</body>')>=0?h.slice(0,h.lastIndexOf('</body>'))+js+h.slice(h.lastIndexOf('</body>')):h+js}}

#!/usr/bin/env python3
"""Intègre un fichier MeltAnalytics (HTML) dans le Hub : python3 tools/integrer_meltanalytics.py <meltanalytics.html>
Produit modules-src/meltanalytics.html (lecteur xlsx hors ligne, onglets pilotés par le Hub, indicateur CND,
évolution des temps, résumé pour le dashboard). Puis lancer tools/build.py."""
import sys,re,os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src=open(sys.argv[1],encoding='utf-8').read()
def rep(old,new,count=1,rx=False):
    global src
    if rx:
        n=len(re.findall(old,src,re.S))
        if n<1: raise SystemExit('motif introuvable : '+old[:70])
        src=re.sub(old,lambda m:new,src,count=count,flags=re.S)
    else:
        if old not in src: raise SystemExit('texte introuvable : '+old[:70])
        src=src.replace(old,new,count)
shim=open(os.path.join(R,'tools','xlsx_shim.js'),encoding='utf-8').read()
css=open(os.path.join(R,'tools','melt_light.css'),encoding='utf-8').read()
# 1. plus de bibliothèque externe : lecteur / écrivain xlsx intégré
rep('<script src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"></script>','')
rep('</style></head>','</style><style id="malight">'+css+'</style></head>')
rep('<h1>MeltAnalytics</h1>','<h1 id="mah1">MeltAnalytics</h1>')
rep('<script>\nconst $=i=>','<script>'+shim+'</script>\n<script>\nif(window.MA&&MA.light)document.documentElement.classList.add("light");if(window.MA&&MA.accent)document.documentElement.style.setProperty("--accent",MA.accent);\nconst $=i=>')
rep("if(window.MA","if(window.MA",1) if False else None
# 2. onglets pilotés par le Hub
rep("tab=0,X='ref'","tab=((window.MA&&MA.tabs)||[0])[0],X='ref'")
rep("TABS.map((t,i)=>`<button data-t=\"${i}\" class=\"${i==tab?'on':''}\">${t}</button>`).join('')","TABS.map((t,i)=>(!window.MA||!MA.tabs||MA.tabs.includes(i))?`<button data-t=\"${i}\" class=\"${i==tab?'on':''}\">${t}</button>`:'').join('')")
rep("function render(){warning();","function render(){warning();if(window.MA&&MA.title)document.getElementById('mah1').textContent=MA.title;setTimeout(maSum,0);setTimeout(maProd,60);")
# 3. lecture xlsx asynchrone (le lecteur intégré est asynchrone)
rep("names=XLSX.read(buf,{bookSheets:true}).SheetNames","names=(await XLSX.read(buf,{bookSheets:true})).SheetNames")
rep("const wb=XLSX.read(buf,","const wb=await XLSX.read(buf,")
# 4. indicateur contrôles non destructifs (ultrason, magnétoscopie…) : OF ouverts / fermés, pièces contrôlées
cnd=r'''
/* ---------- Contrôles non destructifs réalisés après traitement : ouverts / fermés ---------- */
const CND=[['us','Ultrason',/ULTRASON/i],['mt','Magnétoscopie',/MAGNETO/i],['rt','Radiographie',/RADIO/i],['pt','Ressuage',/RESSUAGE/i]];
let fC='';
// pour chaque OF suivi : par type de contrôle présent dans la gamme, pièces contrôlées / pièces entrées au WM3
function cndOf(o){const r={};for(const [k,,re] of CND){const S=steps(o).filter(p=>re.test(p.op));if(!S.length)continue;const base=o.inn||o.size||0,done=Math.min(base||1e9,Math.max(0,...S.map(p=>p.q)));r[k]={done,base,todo:Math.max(0,base-done),rest:Math.max(0,...S.map(p=>p.rest||0)),closed:base>0&&done>=base,sans:!o.open&&base>0&&done<base}}return r}
function cndTiles(A){A.forEach(o=>o.cnd=cndOf(o));return CND.map(([k,t])=>{const it=A.filter(o=>o.cnd[k]);if(!it.length)return '';
 const op=it.filter(o=>o.open&&!o.cnd[k].closed),cl=it.filter(o=>o.cnd[k].closed),sans=it.filter(o=>o.cnd[k].sans),b=sum(it,o=>o.cnd[k].base),d=sum(it,o=>o.cnd[k].done);
 return `<div class="card kpi" data-cnd="${k}" style="cursor:pointer${fC===k?';outline:2px solid #f97316':''}">${t} — contrôle après traitement<b>${nf(op.length)} OF ouverts · ${nf(cl.length)} fermés</b><small>${nf(d)} / ${nf(b)} pièces contrôlées (${b?nf(100*d/b):0} %)${sans.length?' · <span style="color:#f87171">'+nf(sans.length)+' OF terminés sans contrôle complet</span>':''}</small><div class="bar" style="width:${b?100*d/b:0}%;margin-top:6px"></div></div>`}).join('')}
const cndCell=(x,k)=>{const c=x.cnd&&x.cnd[k];if(!c)return '·';return `<span style="padding:2px 8px;border-radius:4px;color:#fff;background:${c.closed?'#047857':c.sans?'#b91c1c':c.done?'#b45309':'#334155'}">${nf(c.done)}</span> <small>reste ${nf(c.todo)}</small>`};
const cndCols=x=>{x.cnd=x.cnd||cndOf(x);return ['us','mt'].flatMap(k=>x.cnd[k]?[x.cnd[k].done,x.cnd[k].todo]:['',''])};
'''
rep("function ofView(){",cnd+"function ofView(){")
rep(r"function filtered\(A\)\{const ok=o=>",r"function filtered(A){A.forEach(o=>o.cnd=o.cnd||cndOf(o));const ok1=o=>!fC||(o.cnd[fC]&&!o.cnd[fC].closed),ok0=o=>",rx=True)
rep(r";\s*return A.filter\(ok\)\.sort",";const ok=o=>ok1(o)&&ok0(o);return A.filter(ok).sort",rx=True)
rep("return`<div class=\"grid\">${tiles}</div><div class=\"row\">${pick('mode'","return`<div class=\"grid\">${tiles}</div><div class=\"grid\">${cndTiles(A)}</div><div class=\"row\">${pick('mode'")
rep("'Soudage','Redressage'","'Soudage','Redressage'")
rep("'CND / dureté'","'Ultrason (fait / reste)','Magnétoscopie (fait / reste)'")
rep("nf(x.cnd),nf(x.sou)","cndCell(x,'us'),cndCell(x,'mt'),nf(x.sou)")
rep("'Dernière activité'],","'Dernière activité','Ultrason fait','Ultrason reste','Magnéto fait','Magnéto reste'],")
rep("x.al.join(', '),x.d])","x.al.join(', '),x.d,...cndCols(x)])")
rep("if(box){fS=box.dataset.pos;render();return}","if(box){fS=box.dataset.pos;render();return}const cb=t.closest('[data-cnd]');if(cb){fC=fC===cb.dataset.cnd?'':cb.dataset.cnd;render();return}")
rep("<option value=\"${a}\"","<option value=\"${a}\"") if False else None
# 5. évolution des temps par mois et par opérateur
evol=r'''
function evolT(L){if(!L.length)return '';const M=[...new Set(L.map(x=>x.d.slice(0,7)))].filter(m=>/^\d{4}-\d\d$/.test(m)).sort(),perf=a=>{const h=sum(a,x=>x.h),s=sum(a,x=>x.st);return h?100*s/h:null},
 bg=p=>p>=100?'#047857':p>=85?'#b45309':'#b91c1c',chip=p=>p==null?'':`<span style="padding:2px 6px;border-radius:4px;color:#fff;background:${bg(p)}">${nf(p)} %</span>`,nm=m=>MOIS[+m.slice(5)-1].slice(0,4)+' '+m.slice(2,4);
 const ops=group(L,x=>x.emp||'Non renseigné',x=>x.h).slice(0,12).map(a=>a[0]);
 return card('Évolution mensuelle du temps réel comparé au standard',table(['Mois','Déclarations','Réel h','Standard h','Gain (+) / perte (−) h','Performance (standard ÷ réel)'],M.map(m=>{const a=L.filter(x=>x.d.startsWith(m));return[nm(m),nf(a.length),nf(sum(a,x=>x.h),1),nf(sum(a,x=>x.st),1),gap({st:sum(a,x=>x.st),h:sum(a,x=>x.h)}),chip(perf(a))]}))+'<p><small>100 % = temps conforme au standard ; au-dessus : plus rapide que prévu. Hors fours, pour les déclarations avec temps et standard.</small></p>')+
 card('Performance par opérateur et par mois (12 opérateurs les plus actifs, selon les filtres choisis)',table(['Opérateur',...M.map(nm),'Période'],ops.map(o=>{const a=L.filter(x=>(x.emp||'Non renseigné')==o);return[esc(o),...M.map(m=>chip(perf(a.filter(x=>x.d.startsWith(m))))),chip(perf(a))]})))}
'''
rep("const OVEN=",evol+"const OVEN=")
rep("gap(x)])))}","gap(x)])))+evolT(L)}")
# 5b. onglet Compétences (matrice de polycompétence / habilitations)
skills=open(os.path.join(R,'tools','melt_skills.js'),encoding='utf-8').read()
rep("const OVEN=",skills+"const OVEN=")
rep("'Temps','Préférences']","'Temps','Préférences','Compétences']")
rep("views[11],views[8]];","views[11],views[8],skills];")
rep("$('view').innerHTML=V[tab](data())}","$('view').innerHTML=V[tab](data());if(tab==12)skWire(data())}")
# 6. résumé lu par le dashboard du Hub
summ=r'''
function maSum(){try{const d=data(),c=T(d.C);if(!c&&!T(d.S)&&!T(d.P)&&!Object.keys(D.O||{}).length)return;const nat=group(d.S,x=>dim(x,'nature')).slice(0,3),ref=group(d.S,x=>dim(x,'ref')).slice(0,3),A=tracked();A.forEach(o=>o.cndx=cndOf(o));
 const cn=k=>{const it=A.filter(o=>o.cndx[k]);return{o:it.filter(o=>o.open&&!o.cndx[k].closed).length,f:it.filter(o=>o.cndx[k].closed).length}};
 fchPut('fch_melt_sum',JSON.stringify({upd:new Date().toISOString(),p:[$('d1').value,$('d2').value],c:c,pe:T(d.P),s:T(d.S),qc:sum(d.C),qs:sum(d.S),txApp:c?100*T(d.S)/c:null,txLots:c?100*T(d.T)/c:null,nat,ref,wip:A.filter(o=>o.open&&o.pos<5).length,us:cn('us'),mt:cn('mt'),ha:(()=>{try{const t=skStats(d),b=Object.values(t.M).filter(g=>g.bad);return{n:sum(b,g=>g.n),o:new Set(b.map(g=>g.e)).size,lv:Object.keys(t.S.lv).length}}catch(e){return null}})()}));
 /* liste des OF (PT / PS / ouverts) lue par le Hub : suivi OF, liens entre modules */
 const all=ofs().map(track).filter(Boolean),keep=all.filter(o=>o.open||/\bP[TS]\b/.test(o.l||'')).sort((a,b)=>b.d.localeCompare(a.d)).slice(0,600);
 fchPut('fch_melt_of',JSON.stringify({upd:new Date().toISOString(),n:all.length,list:keep.map(o=>{const c=cndOf(o),k={};for(const x in c)k[x]={d:c[x].done,b:c[x].base,c:c[x].closed?1:0,s:c[x].sans?1:0};
  return{of:String(o.of),art:o.art,ref:o.ref,l:o.l||'',t:/\bPT\b/.test(o.l||'')?'Pièce type':/\bPS\b/.test(o.l||'')?'Pré-série':'',d:o.d,open:o.open?1:0,size:o.size||0,inn:o.inn,cut:o.cut,tt:o.tt,ctl:o.ctl,out:o.out,pos:o.pos,rest:o.rest,al:o.al,cnd:k}})}))}catch(e){}}
'''
prod=open(os.path.join(R,'tools','melt_prod.js'),encoding='utf-8').read()
rep("function render(){warning();",summ+prod+"function render(){warning();")
open(os.path.join(R,'modules-src','meltanalytics.html'),'w',encoding='utf-8').write(src)
print('OK modules-src/meltanalytics.html',len(src)//1024,'Ko')

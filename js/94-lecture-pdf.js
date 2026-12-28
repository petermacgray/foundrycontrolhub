/* ---------- 94. Lecture de PDF hors ligne (pdf.js embarqué, chargé à la demande) + analyseurs des fiches Fusion / Coulée ---------- */
let PDFJS_P=null;
async function pdfGunzip(b64){const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return new TextDecoder().decode(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())}
function pdfLoad(){if(PDFJS_P)return PDFJS_P;PDFJS_P=(async()=>{if(window.pdfjsLib)return window.pdfjsLib;if(typeof PDFJS_GZ==='undefined')throw new Error('bibliothèque PDF non embarquée dans cette version');
  if(typeof DecompressionStream==='undefined')throw new Error('navigateur trop ancien pour lire les PDF');
  const add=(code,mark)=>new Promise((ok,ko)=>{window[mark]=ok;const s=document.createElement('script');s.type='module';s.textContent=code+'\n;window.'+mark+'&&window.'+mark+'();';s.onerror=()=>ko(new Error('chargement PDF impossible'));document.head.appendChild(s)});
  const w=await pdfGunzip(PDFJS_GZ.worker),m=await pdfGunzip(PDFJS_GZ.main);
  await add(w.replace(/export\s*\{[^}]*\}\s*;?\s*$/,'').replace(/\/\/# sourceMappingURL.*$/,'')+'\n','__pdfw');
  await add(m.replace(/export\s*\{[^}]*\}\s*;?\s*$/,'').replace(/\/\/# sourceMappingURL.*$/,'')+'\n;window.pdfjsLib={getDocument,GlobalWorkerOptions};','__pdfm');
  if(!window.pdfjsLib)throw new Error('bibliothèque PDF indisponible');return window.pdfjsLib})();PDFJS_P.catch(()=>{PDFJS_P=null});return PDFJS_P}
/* items [{s,x,y,w}] -> lignes [{y,c:[{x,x1,s}]}] */
function pdfLinesOf(items){const L=[];items.filter(t=>t.s.trim()!=='').sort((a,b)=>b.y-a.y||a.x-b.x).forEach(t=>{let l=L.find(l=>Math.abs(l.y-t.y)<4);if(!l)L.push(l={y:t.y,c:[]});l.c.push({x:t.x,x1:t.x+(t.w||0),s:t.s.trim()})});
 L.forEach(l=>{l.c.sort((a,b)=>a.x-b.x);const m=[];l.c.forEach(c=>{const p=m[m.length-1];if(p&&c.x-p.x1<2.2){p.s+=(c.x-p.x1>0.8?' ':'')+c.s;p.x1=c.x1}else m.push({...c})});l.c=m});return L.sort((a,b)=>b.y-a.y)}
async function pdfPages(buf){const lib=await pdfLoad(),doc=await lib.getDocument({data:new Uint8Array(buf),isEvalSupported:false,useSystemFonts:false,disableFontFace:true,verbosity:0}).promise,out=[];
 for(let i=1;i<=doc.numPages;i++){const pg=await doc.getPage(i),tc=await pg.getTextContent();out.push(pdfLinesOf(tc.items.map(t=>({s:t.str,x:t.transform[4],y:t.transform[5],w:t.width}))))}return out}
const plTxt=l=>l.c.map(c=>c.s).join(' ');
const pdfNum=s=>{const m=String(s??'').replace(/\s/g,'').replace(',','.').match(/-?\d+(\.\d+)?/);return m?m[0]:''};
function pdfNear(heads,x){let b=-1,d=1e9;heads.forEach((h,i)=>{const dd=Math.abs(h.x-x);if(dd<d){d=dd;b=i}});return d<60?b:-1}
function pdfBand(heads,x){let b=-1;heads.forEach((h,i)=>{if(h.x<=x+30)b=i});return b}
/* type de document : 'fusion' | 'coulee' | '' */
function pdfKind(pages){const t=pages.slice(0,2).map(p=>p.map(plTxt).join('\n')).join('\n');return /CERTIFICAT de CONFORMIT/i.test(t)?'fusion':/Date\/Heure de moulage|Numero de Poche/i.test(t)?'coulee':''}
function pdfFusion(pages){const L=pages[0]||[],T=L.map(plTxt),find=(re,from=0)=>{for(let i=from;i<L.length;i++)if(re.test(T[i]))return i;return -1};
 const F={charges:[],an:{},an1:{},spec:{},eff:{}};
 const top=L[0]?L[0].c:[];const h0=(top[0]||{}).s||'',mh=h0.match(/(\d{4})\.(\d\d)\.(\d\d)\.(\d+)/);if(mh){F.date=`${mh[1]}-${mh[2]}-${mh[3]}`;F.num=mh[4]}
 const h1=(top[top.length-1]||{}).s||'';const m1=h1.match(/^([\d.]+)\s+(\S+)$/);if(m1){F.code=m1[1];F.rep=m1[2]}
 const row3=(re,keys)=>{const i=find(re);if(i<0)return;const H=L[i].c,V=(L[i+1]||{c:[]}).c;V.forEach(v=>{const b=pdfBand(H,v.x);if(b>=0&&keys[b])F[keys[b]]=v.s})};
 row3(/^Client/,['client','art','outil']);row3(/^R[ée]f[ée]rence/,['refc','desc']);row3(/^Nuance/,['nuance','deox']);row3(/^Quantit[ée] Grappes/,['nG','nP']);
 {const i=find(/Conducteur de four.*Couleur/);if(i>=0){const H=L[i].c,keys=['cond','prep','charg','coul'];for(let j=i+1;j<i+4&&j<L.length;j++){const V=L[j].c.filter(c=>!/^Effectifs/.test(c.s));if(V.length&&!/ELABORATION|ÉLABORATION/.test(T[j])){V.forEach(v=>{const b=pdfBand(H,v.x);if(b>=0)F.eff[keys[b]]=v.s});break}}}}
 {const a=find(/LABORATION/),b=find(/Heure d[ée]but/,a);if(a>=0&&b>a)for(let i=a+1;i<b;i++){const C=L[i].c;
   const colv=(x0,x1)=>C.filter(c=>c.x>=x0&&c.x<x1);const c1=colv(140,235),c2=colv(245,335),c3=colv(345,455),c4=colv(455,700);
   const lab=(c)=>{const k=c.findIndex(z=>/:\s*$/.test(z.s));return k>=0?{l:c[k].s.replace(/\s*:\s*$/,''),v:(c[k+1]||{}).s||''}:null};
   if(c1.length>=2&&/:\s*$/.test(c1[0].s)){const v=pdfNum(c1[1].s);if(v!==''&&/\d/.test(v))F.charges.push({t:c1[0].s.replace(/\s*:\s*$/,''),kg:+v})}
   if(c2.length){if(/Retours/i.test(c2[0].s)){F.retPct=pdfNum((c2[1]||{}).s)}else if(c2.length>=2&&/kg/i.test(c2[c2.length-1].s)&&/\d/.test(c2[1].s)&&!/^kg$/i.test(c2[0].s)){F.charges.push({t:c2[0].s,kg:+pdfNum(c2[1].s),r:1})}}
   const p3=lab(c3);if(p3){const k=p3.l.toLowerCase();if(/installation/.test(k))F.inst=p3.v;else if(/^four/.test(k))F.four=p3.v;else if(/^passages/.test(k))F.passages=p3.v;else if(/frittage/.test(k))F.frit=p3.v}
   const p4=lab(c4);if(p4){const k=p4.l.toLowerCase();if(/poche/.test(k))F.poche=p4.v;else if(/nbre/.test(k))F.nbPass=p4.v;else if(/cumul/.test(k))F.cumul=p4.v;else if(/quenouille/.test(k))F.quen=p4.v}}}
 {const i=find(/Heure d[ée]but/);if(i>=0){const H=L[i].c,V=(L[i+1]||{c:[]}).c,keys=['hdeb','tFondu','tTot','tLiq','tBasc','tMax'];V.forEach(v=>{const b=pdfNear(H,v.x);if(b>=0)F[keys[b]]=keys[b]==='tBasc'||keys[b]==='tMax'?pdfNum(v.s):v.s})}}
 /* analyses spectrométriques : deux blocs d'éléments */
 {let i=find(/ANALYSES/);const blocks=[];while(i>=0){const hi=L.findIndex((l,k)=>k>i&&l.c.length>=5&&l.c.every(c=>/%$/.test(c.s)||/^N\s*₂?\s*%?$/.test(c.s)||/^N/.test(c.s)));if(hi<0)break;blocks.push(hi);i=hi}
  blocks.forEach((hi,bi)=>{const H=L[hi].c.map(c=>({x:c.x,e:c.s.replace(/\s*%\s*$/,'').replace(/₂/,'2').replace(/\s/g,'')})),end=blocks[bi+1]||L.length;
   for(let j=hi+1;j<end&&j<hi+8;j++){const t=T[j];let kind=/^%\s*mini/i.test(t)?'mini':/^%\s*maxi/i.test(t)?'maxi':/^1\s*er lingotin/i.test(t)?'an1':/^Lingotin final/i.test(t)?'an':'';if(!kind)continue;
    L[j].c.forEach(v=>{if(v.x<125)return;const b=pdfNear(H,v.x);if(b<0)return;const el=H[b].e,n=pdfNum(v.s);if(n==='')return;if(kind==='mini'||kind==='maxi'){(F.spec[el]=F.spec[el]||{})[kind==='mini'?'min':'max']=n}else F[kind][el]=n})}})}
 {const i=find(/Temp\.\s*°\s*C P2/);if(i>=0){const H=L[i].c.map(c=>({x:c.x,s:c.s}));const mo=L.find(l=>/^Temps moyen/.test(plTxt(l))&&Math.abs(l.y-L[i].y)<30);if(mo)H.push({x:mo.c[0].x,s:'moy'});const V=(L[i+2]||{c:[]}).c.length?L[i+2].c:(L[i+1]||{c:[]}).c;const keys=['tP2','tAvC','tBul','argon','tCoul','tMoy'];
  const start=L.findIndex((l,k)=>k>i&&/^\d/.test(l.c[0]?l.c[0].s:'')&&l.c.length>=4);const VV=start>=0?L[start].c:V;VV.forEach(v=>{const b=pdfNear(H,v.x);if(b>=0&&b<keys.length)F[keys[b]]=v.s})}}
 {const i=find(/Mode bullage/);if(i>=0){const v=(L[i+1]||{c:[]}).c[0];if(v)F.bulM=v.s}}
 const sec=s=>{const m=String(s||'').match(/(\d+)\s*min(?:\s*(\d+)\s*s)?/);return m?(+m[1])*60+(+m[2]||0):null};F.tCoulS=sec(F.tCoul);
 F.tMoyS=F.tMoy?+pdfNum(F.tMoy):null;F.tBulS=F.tBul?+pdfNum(F.tBul):null;F.argonN=F.argon?+pdfNum(F.argon):null;return F}
function pdfCoulee(pages){const head={},rows=[],B=[],C=[],A=[];
 pages.forEach(p=>p.forEach(l=>{const t=plTxt(l);let m;
  if((m=t.match(/Numero de Poche\s*:\s*(\d+).*Depart P2\s*:\s*(\d\d\/\d\d\/\d{4} [\d:]+).*Poids de depart\s*:\s*(\d+)/i))){head.poche=m[1];head.depP2=m[2];head.pDep=m[3]}
  if((m=t.match(/Temperature de depart\s*:\s*(\d+).*Numero fusion\s*:\s*(\d+)(?:.*premiere temperature P2\s*(\d\d\/\d\d\/\d{4} [\d:]+))?/i))){head.tDep=m[1];head.num=m[2]}
  if((m=t.match(/Temperature apres basculement\s*:?\s*(\d+)/i)))head.tBasc=m[1];
  if((m=t.match(/^(\d\d\/\d\d\/\d{4} \d\d:\d\d)\s+(\d\d\/\d\d\/\d{4} \d\d:\d\d:\d\d)\s+(\d+)\s+(\S+)\s+(\d+)\s+(\d+)$/)))A.push({dm:m[1],dc:m[2],couche:m[3],rep:m[4],pm:+m[5],pc:+m[6]});
  else if((m=t.match(/^([\d.,]+)\s*≈\s*([\d.,]+)\s+(\d+)\s+(\d+)\s+(\d+)\s+(\d+)$/)))B.push({t:m[1].replace(',','.'),temp:m[2].replace(',','.'),lig:m[3],rg:m[4]});
  else if((m=t.match(/^(MANU|AUTO)\w*\s+(\S+)/i)))C.push({mode:m[1].toUpperCase(),pos:m[2]})}));
 A.forEach((a,i)=>rows.push(Object.assign({},a,B[i]||{},C[i]||{})));head.nB=B.length;head.nC=C.length;head.nA=A.length;return{head,rows}}

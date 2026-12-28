/* ---------- 95. Import de la matrice de polyvalence usine (Excel, feuille « OP ») ---------- */
/* Les niveaux bruts du fichier sont stockés dans fch_comp_v1.mx (chaîne par personne) ; l'application les convertit
   selon une correspondance modifiable (voir onglet Compétences > Import / export). */
function mxParse(rows){
 const H1=rows[0]||[],H3=rows[2]||[],V=/^[0-4F]$/,start=20,col={};let fam='';
 const width=Math.max(...rows.map(r=>r.length));
 for(let c=9;c<width;c++){if(String(H1[c]??'').trim())fam=String(H1[c]).trim();const h=String(H3[c]??'').trim();if(!h)continue;
  const vals=[];for(let r=start;r<rows.length;r++){const v=String((rows[r]||[])[c]??'').trim().toUpperCase().replace(/\.0$/,'');if(v!=='')vals.push(v)}
  if(!vals.length||vals.filter(v=>V.test(v)).length<.8*vals.length)continue;
  const k=fam+'|'+h;if(!col[k]||vals.length>col[k].n)col[k]={c,fam,n:vals.length,h}}
 const cols=Object.values(col).sort((a,b)=>a.c-b.c);if(!cols.length)throw new Error('aucune colonne de niveaux détectée dans la feuille OP');
 const postes=cols.map(x=>({n:x.h,fam:x.fam||'Divers'})),ppl=[];
 for(let r=start;r<rows.length;r++){const R=rows[r]||[],n=String(R[1]??'').trim();if(!n)continue;
  ppl.push({id:String(R[0]??'').trim(),n,sv:String(R[3]??'').trim(),pr:/^non/i.test(String(R[4]??'').trim())?'Non':'Oui',l:cols.map(x=>{const v=String(R[x.c]??'').trim().toUpperCase().replace(/\.0$/,'');return V.test(v)?v:'.'}).join('')})}
 if(!ppl.length)throw new Error('aucune personne trouvée (colonne B de la feuille OP)');
 return{postes,ppl}}
async function mxImportFile(file){
 const rows=await ofReadXlsx(await file.arrayBuffer(),{sheet:'OP',keep:true}),m=mxParse(rows);
 let S;try{S=JSON.parse(localStorage.getItem('fch_comp_v1')||'null')}catch(e){S=null}S=S&&S.lv?S:{lv:{},log:[]};
 const prev=S.mx,mx={file:file.name,ts:Date.now(),postes:m.postes,ppl:m.ppl};
 S.mx=mx;(S.log=S.log||[]).push({ts:Date.now(),u:(()=>{try{return SEC.user.name}catch(e){return''}})(),e:'(matrice usine)',p:file.name,v:0});S.log=S.log.slice(-500);S.ts=Date.now();
 localStorage.setItem('fch_comp_v1',JSON.stringify(S));
 const np=m.postes.length,pp=m.ppl.length,diff=prev?` (avant : ${prev.ppl.length} personnes, ${prev.postes.length} postes)`:'';
 return `Matrice importée : ${pp} personnes, ${np} postes${diff}.`}

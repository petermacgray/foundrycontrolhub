/* Lecteur / écrivain xlsx minimal, hors ligne (remplace SheetJS) — fonctions utilisées par MeltAnalytics */
window.XLSX=(()=>{
 const TD=new TextDecoder(),unq=s=>s.replace(/&#(\d+);/g,(_,n)=>String.fromCharCode(+n)).replace(/&#x([0-9a-f]+);/gi,(_,n)=>String.fromCharCode(parseInt(n,16))).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&');
 async function unzip(buf){const u=new Uint8Array(buf),dv=new DataView(buf);let e=u.length-22;while(e>=0&&dv.getUint32(e,true)!==0x06054b50)e--;if(e<0)throw Error('fichier xlsx illisible');
  const n=dv.getUint16(e+10,true);let p=dv.getUint32(e+16,true);const F={};
  for(let i=0;i<n;i++){if(dv.getUint32(p,true)!==0x02014b50)break;const nl=dv.getUint16(p+28,true),el=dv.getUint16(p+30,true),cl=dv.getUint16(p+32,true);F[TD.decode(u.subarray(p+46,p+46+nl))]={m:dv.getUint16(p+10,true),s:dv.getUint32(p+20,true),o:dv.getUint32(p+42,true)};p+=46+nl+el+cl}
  return async name=>{const f=F[name];if(!f)return null;const ln=dv.getUint16(f.o+26,true),le=dv.getUint16(f.o+28,true),st=f.o+30+ln+le,data=u.subarray(st,st+f.s);if(f.m===0)return TD.decode(data);
   if(typeof DecompressionStream==='undefined')throw Error('navigateur trop ancien pour lire .xlsx : exportez en CSV');
   return await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()}}
 const colIdx=L=>{let c=0;for(let i=0;i<L.length;i++)c=c*26+L.charCodeAt(i)-64;return c-1};
 function parseSheet(xml,ss){const rows=[],rr=/<row\b[^>]*?(?:\/>|>([\s\S]*?)<\/row>)/g;let m;
  while((m=rr.exec(xml))){const body=m[1];if(!body){rows.push([]);continue}const row=[],cr=/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;let c,k=0;
   while((c=cr.exec(body))){const a=c[1],inner=c[2]||'',r=/\br="([A-Z]+)\d+"/.exec(a),t=/\bt="(\w+)"/.exec(a),ci=r?colIdx(r[1]):k;k=ci+1;let v='';
    if(inner){const vm=/<v>([\s\S]*?)<\/v>/.exec(inner),ty=t?t[1]:'n';
     if(ty==='s')v=vm?ss[+vm[1]]:'';else if(ty==='inlineStr'){v=[...inner.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(x=>unq(x[1])).join('')}else if(ty==='str')v=vm?unq(vm[1]):'';else if(ty==='b')v=vm&&vm[1]==='1';else if(ty==='e')v='';else v=vm&&vm[1]!==''?Number(vm[1]):''}
    row[ci]=v}
   rows.push(row)}
  return rows}
 function csv(t){t=t.replace(/^\uFEFF/,'');const first=t.split(/\r?\n/,1)[0],sep=(first.match(/;/g)||[]).length>=(first.match(/,/g)||[]).length?';':',',rows=[];let row=[],cur='',q=false;
  for(let i=0;i<t.length;i++){const ch=t[i];if(q){if(ch==='"'){if(t[i+1]==='"'){cur+='"';i++}else q=false}else cur+=ch}else if(ch==='"')q=true;else if(ch===sep){row.push(cur);cur=''}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&t[i+1]==='\n')i++;row.push(cur);rows.push(row);row=[];cur=''}else cur+=ch}
  if(cur!==''||row.length){row.push(cur);rows.push(row)}return rows.map(r=>r.map(v=>v!==''&&/^-?\d+([.,]\d+)?$/.test(v.trim())&&!/^0\d/.test(v.trim())?Number(v.trim().replace(',','.')):v))}
 async function read(buf,o){o=o||{};const u=new Uint8Array(buf);
  if(!(u[0]===0x50&&u[1]===0x4b)){const ws={__rows:csv(TD.decode(u))};return {SheetNames:['Feuille1'],Sheets:{Feuille1:ws}}}
  const rd=await unzip(buf),wb=await rd('xl/workbook.xml'),rel=await rd('xl/_rels/workbook.xml.rels'),map={};
  for(const m of rel.matchAll(/<Relationship\b[^>]*>/g)){const id=/\bId="([^"]+)"/.exec(m[0]),tg=/\bTarget="([^"]+)"/.exec(m[0]);if(id&&tg)map[id[1]]=tg[1].replace(/^\//,'').replace(/^(?!xl\/)/,'xl/')}
  const sheets=[...wb.matchAll(/<sheet\b[^>]*>/g)].map(m=>({n:unq(/\bname="([^"]*)"/.exec(m[0])[1]),p:map[(/\br:id="([^"]+)"/.exec(m[0])||[])[1]]}));
  const out={SheetNames:sheets.map(s=>s.n),Sheets:{}};if(o.bookSheets)return out;
  const sx=await rd('xl/sharedStrings.xml'),ss=[];if(sx)for(const m of sx.replace(/<rPh\b[\s\S]*?<\/rPh>/g,'').matchAll(/<si\b[^>]*?(?:\/>|>([\s\S]*?)<\/si>)/g))ss.push(unq([...(m[1]||'').matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(x=>x[1]).join('')));
  for(const s of sheets){if(o.sheets&&!o.sheets.includes(s.n))continue;const x=s.p&&await rd(s.p);out.Sheets[s.n]={__rows:x?parseSheet(x,ss):[]}}
  return out}
 const utils={
  sheet_to_json(ws,o){o=o||{};let R=(ws.__rows||[]);const dv=o.defval!==undefined?o.defval:undefined;
   if(o.header===1)return R.slice(o.range||0).map(r=>{const w=Math.max(r.length,0),a=[];for(let i=0;i<w;i++)a[i]=r[i]===undefined||r[i]===null?(dv===undefined?'':dv):r[i];return a});
   const h0=R[o.range||0]||[],seen={},H=[];h0.forEach((v,i)=>{let k=String(v===undefined?'':v);if(!k)k='__EMPTY'+(i?'_'+i:'');if(seen[k]!==undefined){seen[k]++;k=k+'_'+seen[k]}else seen[k]=0;H[i]=k});
   const out=[];for(let r=(o.range||0)+1;r<R.length;r++){const row=R[r];if(!row||!row.some(v=>v!==''&&v!==undefined))continue;const ob={};H.forEach((k,i)=>{const v=row[i];ob[k]=v===undefined?(dv===undefined?'':dv):v});out.push(ob)}return out},
  book_new:()=>({SheetNames:[],Sheets:{}}),aoa_to_sheet:rows=>({__rows:rows}),
  book_append_sheet(wb,ws,n){wb.SheetNames.push(n);wb.Sheets[n]=ws}};
 function writeFile(wb,name){const nm=name.replace(/\.xlsx$/i,''),P=window.parent;
  if(P&&P.xlsxSave&&P.H&&P.B){P.xlsxSave(nm,wb.SheetNames.map(n=>{const R=wb.Sheets[n].__rows,w=Math.max(1,...R.map(r=>(r||[]).length));return {name:n.slice(0,31),rows:R.map((r,i)=>(r||[]).map(v=>i===0||(R.length&&i===1&&R[0].length<2)?P.H(v):P.B(v))),merges:[],freeze:0,cols:Array(w).fill(18)}}));return}
  const R=wb.Sheets[wb.SheetNames[0]].__rows,t=R.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\n'),a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+t],{type:'text/csv'}));a.download=nm+'.csv';a.click()}
 return {read,utils,writeFile}})();

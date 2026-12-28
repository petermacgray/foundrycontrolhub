
/* ---------- 5. Process Flow : vue logigramme (SVG) + exports ---------- */
let PFV=LSg('fch_pfv','table'),PFC=LSg('fch_pfc','auto'),PFZ=LSg('fch_pfz','fit'),PFDIM={W:0,H:0};
const PFCTL=/contr[ôo]le|inspection|v[ée]rif|magn[ée]to|ressuage|radio|ultrason|duret[ée]|spectro|analyse|essai|dimension|visuel|CND|billage|\b(MT|UT|RT|PT)\b/i,PFLOG=/stock|r[ée]ception|exp[ée]dition|transport|livraison|emball/i;
const pfType=r=>{const o=l1b(r[2]);return PFCTL.test(o)?'c':PFLOG.test(o)?'l':'o'};
const PFSYM={o:'Opération',c:'Contrôle',l:'Flux logistique'};
const PFTPL=[['Réception matières',['Réception et contrôle des matières (charge, ferro-alliages)','Réception sable, liants et réfractaires','Stockage matières']],
['Fusion et élaboration',['Chargement et fusion','Contrôle analyse chimique (spectro)','Ajustement, affinage et désoxydation']],
['Moulage',['Préparation du sable à vert','Moulage (modèle, châssis, serrage)','Mise en place des noyaux','Contrôle avant fermeture du moule','Fermeture du moule']],
['Noyautage',['Fabrication des noyaux (sable-liant)','Enduit et séchage des noyaux','Contrôle visuel et dimensionnel des noyaux']],
['Coulée',['Préparation de la poche','Coulée','Refroidissement']],
['Décochage et parachèvement',['Décochage','Ébarbage et meulage','Grenaillage','Contrôle visuel 100 %']],
['Soudure et réparation',['Réparation par soudage (si autorisée)','Contrôle après réparation (MT)']],
['Traitement thermique',['Traitement thermique','Contrôle dureté (billage Hb)','Essais mécaniques (Rm, Rp0,2, A %, KV)']],
['Contrôles non destructifs',['Magnétoscopie (MT)','Ultrason (UT)','Radiographie (RT)','Contrôle dimensionnel']],
['Usinage (sous-traitance)',['Usinage','Contrôle dimensionnel final']],
['Peinture et expédition',['Peinture / protection','Contrôle final et emballage','Expédition']]];
function pfSeed(){const sh=getSheet('01_PROCESS_FLOW');if(sh.rows.length&&!confirm('Ajouter le flux type à la suite des opérations existantes ?'))return;let n=sh.rows.length?(Math.max(0,...sh.rows.map(r=>parseInt(r[0])||0))+10):10;
 PFTPL.forEach(([ph,ops])=>ops.forEach(o=>{sh.rows.push([String(n),ph,o,'','','',ph]);n+=10}));logRevision('Flux type inséré','Process Flow','Flux type fonderie acier');saveLocal(false);pfHook('01_PROCESS_FLOW');toast('Flux type inséré — adaptez-le à votre process')}
function pfData(){const lanes=[];getSheet('01_PROCESS_FLOW').rows.forEach(r=>{if(!l1b(r[2])&&!l1b(r[0]))return;const lab=String(r[6]||r[1]||'Sans phase').trim();let L=lanes[lanes.length-1];if(!L||L.lab!==lab){L={lab,ops:[]};lanes.push(L)}L.ops.push(r)});return lanes}
function pfWrap(t,max,lines){const w=String(t).split(/\s+/),out=[];let cur='';for(const x of w){if((cur+' '+x).trim().length>max&&cur){out.push(cur);cur=x}else cur=(cur+' '+x).trim()}if(cur)out.push(cur);if(out.length>lines){out.length=lines;out[lines-1]=out[lines-1].replace(/.{0,2}$/,'')+'…'}return out}
const pfCols=()=>PFC==='auto'?(innerWidth<=600?1:innerWidth<1000?2:innerWidth<1300?3:4):(+PFC||3);
function pfSvg(cols,standalone){const lanes=pfData();if(!lanes.length)return '';
 const bw=224,bh=76,gy=28,pad=14,hh=36,lw=bw+2*pad,gx=44,top=58,gr=64,rl=[];
 for(let i=0;i<lanes.length;i+=cols)rl.push(lanes.slice(i,i+cols));
 let y=top;rl.forEach((r,ri)=>{const h=Math.max(...r.map(L=>hh+pad+L.ops.length*(bh+gy)-gy+pad));r.forEach((L,ci)=>{L.x=ci*(lw+gx)+20;L.y=y;L.h=h;L.ri=ri});r.h=h;r.y=y;y+=h+gr});
 const W=Math.min(cols,lanes.length)*(lw+gx)-gx+40,last=lanes[lanes.length-1],H=last.y+last.h+18+30+16;
 const ink='#2b3a4e',arr=(d)=>`<path d="${d}" fill="none" stroke="${ink}" stroke-width="1.6" marker-end="url(#pfar)"/>`;
 let s=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" ${standalone?`width="${W}" height="${H}"`:''} font-family="Segoe UI,Arial,sans-serif" id="pfsvg"><defs><marker id="pfar" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0,0 L9,4.5 L0,9 z" fill="${ink}"/></marker></defs><rect width="${W}" height="${H}" fill="#fff"/>`;
 const f0=lanes[0],cx0=f0.x+lw/2;
 s+=`<rect x="${cx0-48}" y="10" width="96" height="30" rx="15" fill="#2b3a4e"/><text x="${cx0}" y="30" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">DÉBUT</text>`+arr(`M${cx0},40 V${f0.y}`);
 lanes.forEach((L,li)=>{const row=rl[L.ri];
  s+=`<rect x="${L.x}" y="${L.y}" width="${lw}" height="${row.h}" rx="10" fill="#f4f7fb" stroke="#b6c3d4"/><rect x="${L.x}" y="${L.y}" width="${lw}" height="${hh}" rx="10" fill="#24374d"/><rect x="${L.x}" y="${L.y+hh-10}" width="${lw}" height="10" fill="#24374d"/>`+
   `<text x="${L.x+12}" y="${L.y+23}" font-size="13" font-weight="700" fill="#fff">${esc(pfWrap(L.lab,30,1)[0]||'')}</text><text x="${L.x+lw-10}" y="${L.y+23}" text-anchor="end" font-size="10" fill="#f49b35">${li+1}</text>`;
  const cx=L.x+lw/2;s+=arr(`M${cx},${L.y+hh} V${L.y+hh+pad}`);
  L.ops.forEach((r,i)=>{const nx=L.x+pad,ny=L.y+hh+pad+i*(bh+gy),t=pfType(r),ocx=nx+bw/2;
   if(t==='c')s+=`<polygon points="${nx+18},${ny} ${nx+bw-18},${ny} ${nx+bw},${ny+bh/2} ${nx+bw-18},${ny+bh} ${nx+18},${ny+bh} ${nx},${ny+bh/2}" fill="#fff6e6" stroke="#d97706" stroke-width="1.6"/>`;
   else if(t==='l')s+=`<rect x="${nx}" y="${ny}" width="${bw}" height="${bh}" rx="22" fill="#eaf3ff" stroke="#3b82f6" stroke-width="1.6"/>`;
   else s+=`<rect x="${nx}" y="${ny}" width="${bw}" height="${bh}" rx="5" fill="#fff" stroke="${ink}" stroke-width="1.6"/>`;
   const ix=nx+(t==='o'?10:22);
   s+=`<text x="${ix}" y="${ny+15}" font-size="10" fill="#6b7a8d">${PFSYM[t]}${r[0]?' · N° '+esc(l1b(r[0])):''}</text>`;
   pfWrap(l1b(r[2])||'(sans nom)',28,2).forEach((ln,k)=>{s+=`<text x="${nx+bw/2}" y="${ny+33+k*15}" text-anchor="middle" font-size="12.5" font-weight="700" fill="#1b2633">${esc(ln)}</text>`});
   const cls=(String(r[5]||'').match(/\b(CC|SC|CTQ|SPC|MSA|PS)\b/g)||[]).filter((v,k,a)=>a.indexOf(v)===k).slice(0,4),cp=(String(r[3]||'').match(/C\d{3}/g)||[]).length,am=(String(r[4]||'').match(/L\d+/g)||[]).length;
   const chips=cls.map(c=>[c,c==='CC'?['#fde2e2','#b42318']:c==='SC'?['#ffe8cc','#b45309']:c==='SPC'?['#dbeafe','#1d4ed8']:c==='MSA'?['#ede9fe','#6d28d9']:['#d1fae5','#047857']]);
   if(cp)chips.push(['CP '+cp,['#e5e9ef','#475467']]);if(am)chips.push(['AMDEC '+am,['#e5e9ef','#475467']]);
   let cxp=nx+(t==='o'?10:22);chips.forEach(([tx,[bg,fg]])=>{const w=tx.length*6.2+10;if(cxp+w>nx+bw-(t==='o'?8:20))return;s+=`<rect x="${cxp}" y="${ny+bh-20}" width="${w}" height="14" rx="7" fill="${bg}"/><text x="${cxp+w/2}" y="${ny+bh-9.5}" text-anchor="middle" font-size="9.5" font-weight="700" fill="${fg}">${esc(tx)}</text>`;cxp+=w+4});
   if(i<L.ops.length-1)s+=arr(`M${ocx},${ny+bh} V${ny+bh+gy}`);
  })});
 lanes.forEach((L,li)=>{const N=lanes[li+1];if(!N)return;const lastY=L.y+hh+pad+(L.ops.length-1)*(bh+gy),row=rl[L.ri];
  if(N.ri===L.ri)s+=arr(`M${L.x+pad+bw},${lastY+bh/2} H${L.x+lw+gx/2} V${N.y+hh/2} H${N.x}`);
  else{const ym=row.y+row.h+gr/2;s+=arr(`M${L.x+lw/2},${lastY+bh} V${ym} H${N.x+lw/2} V${N.y}`)}});
 const lcx=last.x+lw/2,ly=last.y+hh+pad+(last.ops.length-1)*(bh+gy)+bh,fy=last.y+last.h+18;
 s+=arr(`M${lcx},${ly} V${fy}`)+`<rect x="${lcx-48}" y="${fy}" width="96" height="30" rx="15" fill="#2b3a4e"/><text x="${lcx}" y="${fy+20}" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">FIN</text></svg>`;
 PFDIM={W,H};return s}
const PFLEG='<div class="pfleg"><span><i class="lg o"></i>Opération</span><span><i class="lg c"></i>Contrôle / inspection</span><span><i class="lg l"></i>Flux logistique</span><span><b class="ch cc">CC</b><b class="ch sc">SC</b><b class="ch sp">SPC</b><b class="ch ms">MSA</b><b class="ch ps">PS</b> classes et maîtrises spéciales (colonne « Classes »)</span><span><b class="ch gy">CP n</b><b class="ch gy">AMDEC n</b> liens plan de contrôle / AMDEC</span></div>';
function pfHook(id){const wsp=document.querySelector('.workspace');let bar=$$('pfbar');
 if(id!=='01_PROCESS_FLOW'){if(bar)bar.classList.add('hidden');return}
 if(!bar){bar=document.createElement('div');bar.id='pfbar';bar.className='toolbar pfbar noprint';wsp.parentNode.insertBefore(bar,wsp)}
 const flow=PFV==='flow';bar.classList.remove('hidden');
 bar.innerHTML=`<div class="seg2"><button class="${flow?'':'on'}" onclick="pfSetV('table')">▤ Tableau</button><button class="${flow?'on':''}" onclick="pfSetV('flow')">⛓ Logigramme</button></div>`+
 (flow?`<select onchange="pfSetC(this.value)" title="Phases par ligne">${[['auto','Phases/ligne : auto'],['1','1 phase / ligne'],['2','2 phases / ligne'],['3','3 phases / ligne'],['4','4 phases / ligne'],['6','6 phases / ligne']].map(([v,l])=>`<option value="${v}" ${String(PFC)===v?'selected':''}>${l}</option>`).join('')}</select><button onclick="pfZoom(-1)" title="Zoom −">−</button><button onclick="pfZoom(0)">Ajuster</button><button onclick="pfZoom(1)" title="Zoom +">+</button><button onclick="pfSvgDl()">⬇ SVG</button><button onclick="pfPngDl()">⬇ PNG</button><button onclick="pfPrint()">🖨 Imprimer</button>`:'')+
 `<button class="primary" onclick="exportXlsx('flow')">⬇ Excel (tableau + flux)</button>`;
 wsp.classList.toggle('hidden',flow);$$('modview').classList.toggle('hidden',!flow);document.querySelector('.foot').classList.toggle('hidden',flow);
 if(flow)pfRender();else $$('modview').innerHTML=''}
function pfSetV(v){PFV=v;LSs('fch_pfv',v);pfHook('01_PROCESS_FLOW')}
function pfSetC(v){PFC=v;LSs('fch_pfc',v);pfRender()}
function pfRender(){const mv=$$('modview'),sh=getSheet('01_PROCESS_FLOW');
 if(!pfData().length){mv.innerHTML='<div class="v2panel"><div class="empty">Le Process Flow est vide.<br>Ajoutez des opérations en vue Tableau (colonnes N°, Phase, Opération…) ou partez d’un flux type de fonderie d’acier moulé.<br><br><button class="primary" onclick="pfSeed()">＋ Insérer un flux type fonderie</button></div></div>';return}
 mv.innerHTML=`<div class="v2panel"><p class="muted">Logigramme généré automatiquement à partir du tableau Process Flow (une phase = un couloir, dans l’ordre des lignes). Modifiez les données en vue Tableau ; le schéma se met à jour.</p><div class="pfpaper" id="pfpaper">${pfSvg(pfCols())}</div>${PFLEG}</div>`;pfApplyZoom()}
function pfApplyZoom(){const s=$$('pfsvg');if(!s)return;s.style.height='auto';s.style.display='block';s.style.width=PFZ==='fit'?'100%':Math.round(PFDIM.W*PFZ)+'px';s.style.maxWidth=PFZ==='fit'?'100%':'none'}
function pfZoom(d){const s=$$('pfsvg');if(!s)return;if(d===0)PFZ='fit';else{const cur=PFZ==='fit'?s.getBoundingClientRect().width/PFDIM.W:PFZ;PFZ=Math.max(.4,Math.min(2.5,Math.round((cur+d*.2)*10)/10))}LSs('fch_pfz',PFZ);pfApplyZoom()}
const pfStr=()=>pfSvg(pfCols(),true);
function pfSvgDl(){const s=pfStr();if(!s)return toast('Rien à exporter');dlBlob('Process_flow_logigramme.svg',new Blob(['<?xml version="1.0" encoding="UTF-8"?>\n'+s],{type:'image/svg+xml'}))}
function pfPngDl(){const s=pfStr();if(!s)return toast('Rien à exporter');const k=Math.min(2,7000/Math.max(PFDIM.W,PFDIM.H)),W=PFDIM.W,H=PFDIM.H,url=URL.createObjectURL(new Blob([s],{type:'image/svg+xml;charset=utf-8'})),img=new Image();
 img.onload=()=>{const c=document.createElement('canvas');c.width=Math.round(W*k);c.height=Math.round(H*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);c.toBlob(b=>b?dlBlob('Process_flow_logigramme.png',b):toast('Export PNG impossible'))};
 img.onerror=()=>{URL.revokeObjectURL(url);toast('Export PNG impossible — utilisez SVG ou Imprimer')};img.src=url}
function pfPrint(){const s=pfSvg(5);if(!s)return toast('Rien à imprimer');rptShow(`<h1>Process Flow — logigramme</h1><p class="rn">Édité le ${new Date().toLocaleDateString('fr-FR')} • Fonderie Control Hub</p>${s.replace('id="pfsvg"','id="pfsvgp" style="width:100%;height:auto"')}${PFLEG}`,true)}
function pfXlsx(){const sh=getSheet('01_PROCESS_FLOW'),rows=sh.rows.filter(r=>l1b(r[2])||l1b(r[0])),F=[['Phase','N°','Opération','Symbole','Étape suivante','Classes / maîtrise spéciale','Caractéristiques CP','Lignes AMDEC'].map(H)];
 rows.forEach((r,i)=>{const n=rows[i+1];F.push([r[6]||r[1],r[0],r[2],PFSYM[pfType(r)],n?((n[0]?n[0]+' — ':'')+l1b(n[2])):'FIN',r[5],r[3],r[4]].map(B))});
 xlsxSave('Process_flow',[xTable('01_PROCESS_FLOW'),{name:'Flux (logigramme)',rows:F,merges:[],freeze:1,cols:[26,8,44,16,44,22,30,30]}])}
const ex4=exportXlsx;exportXlsx=function(w){if(w==='flow'||(w==='active'&&active==='01_PROCESS_FLOW')){try{return pfXlsx()}catch(e){return alert('Export Excel impossible : '+e.message)}}return ex4(w)};
const show4=show;show=function(id){show4(id);pfHook(id)};


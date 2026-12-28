function fchPut(k,v){try{if(parent!==window&&parent.FCHPUB)return parent.FCHPUB.set(k,v)}catch(e){}localStorage.setItem(k,v)}
/* Publication pour le Hub (suivi parachèvement / contrôle qualité) : agrégats déclarations + OF en cours + file d'attente par opération */
function maProd(){const cnt={o:Object.keys(D.O||{}).length,q:Object.keys(D.Q||{}).length,w:Object.keys(D.W||{}).length};try{if(!cnt.o&&!cnt.q){fchPut('fch_melt_prod',JSON.stringify({v:2,upd:new Date().toISOString(),cnt,empty:1,mo:[],dy:[],of:[],q:[],ops:[]}));return}
 const W=D.W||{},wt=a=>(W[String(a).slice(0,6)]||0)/1000,m18=new Date(new Date().getFullYear(),new Date().getMonth()-17,1);const lim=m18.getFullYear()+'-'+String(m18.getMonth()+1).padStart(2,'0'),dl=new Date(Date.now()-75*864e5).toISOString().slice(0,10);
 const mo={},dy={},ent={},sp={},so={},r3=v=>Math.round(v*1000)/1000;
 for(const x of Object.values(D.O)){if(!x.of||x.e||!x.d)continue;const p=(x.q||0)+(x.rp||0),t=p*wt(x.art),m=x.d.slice(0,7);
  if(ENTRY.test(x.op)&&(!ent[x.of]||x.d<ent[x.of]))ent[x.of]=x.d;
  if(x.st>0&&p>0){const k=String(x.art).slice(0,6)+'|'+x.op,a=sp[k]||(sp[k]=[0,0]);a[0]+=x.st;a[1]+=p;const b=so[x.op]||(so[x.op]=[0,0]);b[0]+=x.st;b[1]+=p}
  if(m>=lim){const k=m+'|'+x.op+'|'+(x.eq||''),a=mo[k]||(mo[k]=[m,x.op,x.eq||'',0,0,0,0,0]);a[3]++;a[4]+=p;a[5]+=t;a[6]+=x.h||0;a[7]+=x.st||0}
  if(x.d>=dl){const k=x.d+'|'+x.op,a=dy[k]||(dy[k]=[x.d,x.op,0,0,0,0,0]);a[2]++;a[3]+=p;a[4]+=t;a[5]+=x.h||0;a[6]+=x.st||0}}
 const std=(art,op)=>{const a=sp[String(art).slice(0,6)+'|'+op];if(a&&a[1])return a[0]/a[1];const b=so[op];return b&&b[1]?b[0]/b[1]:0};
 const O=[],Q=[];const A=ofs().map(track).filter(Boolean).filter(o=>o.open);
 A.forEach(o=>{o.all.forEach(s=>{if(s.rest>0)Q.push([o.of,s.op,s.no,s.rest,r3(s.rest*std(o.art,s.op)),r3(s.rest*wt(o.art))])});
  O.push([String(o.of),o.art,o.l||'',o.type,ent[o.of]||'',o.d||'',o.inn||0,o.out||0,o.rest||0,o.next||'',o.pos,r3((o.rest||0)*wt(o.art))])});
 const ops={};Object.values(mo).forEach(a=>ops[a[1]]=1);Q.forEach(a=>ops[a[1]]=1);
 fchPut('fch_melt_prod',JSON.stringify({v:2,cnt,upd:new Date().toISOString(),mo:Object.values(mo).map(a=>[a[0],a[1],a[2],a[3],Math.round(a[4]),r3(a[5]),Math.round(a[6]*10)/10,Math.round(a[7]*10)/10]),dy:Object.values(dy).map(a=>[a[0],a[1],a[2],Math.round(a[3]),r3(a[4]),Math.round(a[5]*10)/10,Math.round(a[6]*10)/10]),of:O,q:Q,ops:Object.keys(ops).sort()}))}catch(e){try{fchPut('fch_melt_prod',JSON.stringify({v:2,upd:new Date().toISOString(),cnt,err:String(e&&e.message||e),mo:[],dy:[],of:[],q:[],ops:[]}))}catch(_){}}}

/* Import depuis le Hub (page « Mises à jour ») : même traitement que le bouton « Importer Excel / JSON », sans interface. Renvoie le message de bilan. */
window.fchImport=async function(files){const b=await db;await new Promise(r=>{const q=b.transaction('s').objectStore('s').get('D');q.onsuccess=()=>r();q.onerror=()=>r()});
 const inp=$('file'),dt=new DataTransfer();[...files].forEach(f=>dt.items.add(f));inp.files=dt.files;$('msg').textContent='';
 const done=new Promise(ok=>{let n=0;const iv=setInterval(()=>{n++;const t=$('msg').textContent;if(/nouveaux/.test(t)||n>1200){clearInterval(iv);ok(t)}},100)});
 inp.dispatchEvent(new Event('change'));const t=await done;await new Promise(r=>setTimeout(r,600));try{await save()}catch(e){}return t};

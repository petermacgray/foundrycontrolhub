/* ---------- 05. Données publiées par MeltAnalytics (résumés lus par le Hub) ----------
   localStorage est limité à ≈ 5 Mo pour tout le Hub : si le résumé ne tient plus, il est gardé en mémoire et dans IndexedDB
   (rechargé au démarrage). Évite l'erreur « setting the value of fch_melt_prod exceeded the quota ». */
window.FCHPUB=(function(){const mem={},DB='fch_pub';
 const idb=()=>new Promise((ok,ko)=>{const q=indexedDB.open(DB,1);q.onupgradeneeded=()=>q.result.createObjectStore('s');q.onsuccess=()=>ok(q.result);q.onerror=()=>ko(q.error)});
 const put=(k,v)=>idb().then(d=>{const t=d.transaction('s','readwrite');v===null?t.objectStore('s').delete(k):t.objectStore('s').put(v,k)}).catch(()=>{});
 const get=k=>{let v=null;try{v=localStorage.getItem(k)}catch(e){}return v!=null?v:(mem[k]!=null?mem[k]:null)};
 const set=(k,v)=>{v=String(v);try{localStorage.setItem(k,v);if(k in mem){delete mem[k];put(k,null)}return true}catch(e){}
  try{localStorage.removeItem(k);localStorage.setItem(k,v);delete mem[k];put(k,null);return true}catch(e){}
  mem[k]=v;put(k,v);return false};
 const del=k=>{try{localStorage.removeItem(k)}catch(e){}delete mem[k];put(k,null)};
 try{idb().then(d=>{const r=d.transaction('s').objectStore('s').openCursor();r.onsuccess=()=>{const c=r.result;if(c){let has=null;try{has=localStorage.getItem(c.key)}catch(e){}if(has==null&&mem[c.key]==null)mem[c.key]=c.value;c.continue()}}}).catch(()=>{})}catch(e){}
 return {get,set,del,mem}})();

/* MODE DÉMO — stockage en mémoire (rien n'est écrit dans le navigateur) */
window.FCH_DEMO=true;
(function(){const M=new Map(),P=Storage.prototype,g=P.getItem,s=P.setItem,r=P.removeItem,c=P.clear,k=P.key,L=Object.getOwnPropertyDescriptor(P,'length');
 window.FCH_DEMOMEM=M;
 function patch(w){try{const P=w.Storage.prototype;if(P.__demo)return;P.__demo=1;const lg=Object.getOwnPropertyDescriptor(P,'length'),o={g:P.getItem,s:P.setItem,r:P.removeItem,c:P.clear,k:P.key};
  P.getItem=function(x){return this===w.localStorage?(M.has(String(x))?M.get(String(x)):null):o.g.call(this,x)};
  P.setItem=function(x,v){if(this===w.localStorage){M.set(String(x),String(v));return}return o.s.call(this,x,v)};
  P.removeItem=function(x){if(this===w.localStorage){M.delete(String(x));return}return o.r.call(this,x)};
  P.clear=function(){if(this===w.localStorage){M.clear();return}return o.c.call(this)};
  P.key=function(i){return this===w.localStorage?[...M.keys()][i]??null:o.k.call(this,i)};
  Object.defineProperty(P,'length',{get(){return this===w.localStorage?M.size:lg.get.call(this)},configurable:true});
  if(w.IDBFactory){const op=w.IDBFactory.prototype.open;w.IDBFactory.prototype.open=function(n,v){return op.call(this,'demo_'+n,v)}}}catch(e){}}
 window.FCH_DEMOPATCH=patch;patch(window)})();

/* ---------- Thème clair / sombre + couleur d'accent ---------- */
const THM={get:()=>document.documentElement.getAttribute('data-theme')||'light',
 set(t){document.documentElement.setAttribute('data-theme',t);try{localStorage.setItem('fch_theme',t)}catch(e){}
  document.querySelectorAll('#modhost iframe').forEach(f=>f.remove());/* les modules SPC / DefectLab se reconstruisent au bon thème */
  const b=document.getElementById('thmbtn');if(b)b.textContent=t==='light'?'🌙 Sombre':'☀ Clair';
  try{const cur=document.querySelector('#nav button.active');if(typeof show==='function'&&typeof active!=='undefined')show(active)}catch(e){}},
 acc(c){document.documentElement.style.setProperty('--accent',c);try{localStorage.setItem('fch_accent',c)}catch(e){}}};
/* SPC : le bloc de style sombre n'est injecté que si le thème est sombre */
const srcOfT=srcOf;srcOf=function(k){let s=srcOfT(k);if(THM.get()==='light')s=s.replace(/<style>:root\{--bg:#0d1522[\s\S]*?<\/style>/,'');return s};
(function(){const a=document.querySelector('header .actions');if(!a)return;
 const b=document.createElement('button');b.id='thmbtn';b.title='Basculer thème clair / sombre';b.onclick=()=>THM.set(THM.get()==='light'?'dark':'light');b.textContent=THM.get()==='light'?'🌙 Sombre':'☀ Clair';
 const c=document.createElement('input');c.type='color';c.id='thmacc';c.title='Couleur d’accent (boutons, repères)';c.value=(getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()||'#d9531e');c.oninput=()=>THM.acc(c.value);
 const d=document.getElementById('devsw');if(d)a.insertBefore(c,d),a.insertBefore(b,c);else a.append(b,c)})();

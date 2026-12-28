
/* ===== Multi-appareils : détection, menu, cartes mobiles ===== */
const RWD_MODS=['auto','phone','tablet','desktop'],RWD_LBL={auto:'🖥 Auto',phone:'📱 iPhone',tablet:'📲 iPad mini',desktop:'💻 PC'};
function rwdCss(){return '@media screen{html[data-touch] button,html[data-touch] select{min-height:40px}html[data-touch] input,html[data-touch] select,html[data-touch] textarea{font-size:16px!important}}'+
'@media screen and (max-width:820px){body{font-size:14px}header{padding:10px 12px!important}header h1{font-size:18px!important}nav{overflow-x:auto;flex-wrap:nowrap!important;-webkit-overflow-scrolling:touch;gap:4px!important}nav button{white-space:nowrap;min-height:40px}main{padding:10px 12px calc(24px + env(safe-area-inset-bottom,0px))!important}section{padding:10px!important}.g,.kp{grid-template-columns:repeat(2,minmax(0,1fr))!important}.bar{gap:6px}.bar>*{flex:1 1 auto}svg{min-width:520px}dialog{width:96vw!important;max-height:92dvh}dialog.w{width:98vw!important}.opg{grid-template-columns:1fr!important}}'+
'@media screen and (max-width:520px){.g,.kp{grid-template-columns:1fr 1fr!important}.k b{font-size:22px}th,td{padding:6px 6px!important}td textarea{min-width:140px!important}}'}
function rwdMod(s){const meta='<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="color-scheme" content="light dark">';
 const touch=(window.matchMedia&&matchMedia('(pointer:coarse)').matches)?'<script>document.documentElement.setAttribute("data-touch","1")<\/script>':'';
 const st='<style id="rwdm">'+rwdCss()+'</style>';
 s=s.replace(/<meta name="viewport"[^>]*>/i,'');
 if(/<head[^>]*>/i.test(s))return s.replace(/<head[^>]*>/i,m=>m+meta+touch+st);
 return s.replace(/(<meta charset[^>]*>)/i,'$1'+meta+touch+st)||(meta+touch+st+s)}
function rwdReal(){const w=Math.min(window.innerWidth,document.documentElement.clientWidth||9999);return w<=600?'phone':w<1000?'tablet':'desktop'}
function rwdForce(){try{return localStorage.getItem('fch_view')||'auto'}catch(e){return'auto'}}
function rwdApply(){const real=rwdReal(),f=rwdForce(),d=f==='auto'?real:f,de=document.documentElement;
 de.setAttribute('data-real',real);de.setAttribute('data-dev',d);if(f==='auto')de.removeAttribute('data-force');else de.setAttribute('data-force',f);
 const touch=(matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1&&/Mac|iPad|iPhone/.test(navigator.userAgent)&&real!=='desktop')||(navigator.maxTouchPoints>0&&real!=='desktop');
 if(touch)de.setAttribute('data-touch','1');else de.removeAttribute('data-touch');
 const b=document.getElementById('devsw');if(b)b.textContent=RWD_LBL[f];
 const hd=document.querySelector('header');if(hd)de.style.setProperty('--hh',hd.offsetHeight+'px');
 if(d==='desktop')rwdNav(false)}
function rwdCycle(){const f=rwdForce(),n=RWD_MODS[(RWD_MODS.indexOf(f)+1)%RWD_MODS.length];try{localStorage.setItem('fch_view',n)}catch(e){}rwdApply();rwdCards();if(typeof toast==='function')try{toast('Affichage : '+RWD_LBL[n].replace(/^\S+\s/,''))}catch(e){}}
function rwdNav(o){const de=document.documentElement,open=typeof o==='boolean'?o:!de.classList.contains('navopen');de.classList.toggle('navopen',open);const b=document.getElementById('burger');if(b)b.setAttribute('aria-expanded',open)}
function rwdCards(){document.querySelectorAll('#tablewrap table,#modview table,#dashboard table,#drawer table').forEach(t=>{
 if(t.dataset.rw==='1'&&t.dataset.rwn===String(t.rows.length))return;
 const ths=[...t.querySelectorAll('thead th')];if(!ths.length)return;
 const labels=ths.map(x=>x.textContent.trim());
 t.querySelectorAll('tbody tr').forEach(tr=>{[...tr.children].forEach((td,i)=>{if(td.tagName!=='TD')return;td.setAttribute('data-label',td.classList.contains('rowtools')?'':(labels[i]||''));
   const el=td.querySelector('textarea,input,select');const empty=!td.classList.contains('rowtools')&&(el?(!el.value&&el.tagName!=='SELECT'):!td.textContent.trim()&&!td.querySelector('button,svg,img,canvas'));td.classList.toggle('rc-empty',false)})});
 const wide=ths.length>4&&!t.querySelector('td[colspan]');
 t.classList.toggle('rcard',wide);if(!wide&&t.parentElement&&!t.parentElement.classList.contains('scrollx')&&t.parentElement.id!=='tablewrap'){t.parentElement.classList.add('scrollx')}
 if(wide)t.querySelectorAll('tbody tr').forEach(tr=>{if(tr.querySelector('td.rc-more'))return;const tds=[...tr.children].filter(x=>x.tagName==='TD'&&!x.classList.contains('rowtools'));
   if(tds.length>8){tr.classList.add('rc-fold');tds.slice(6).forEach(x=>x.classList.add('rc-x'));const m=document.createElement('td');m.className='rc-more';
    m.innerHTML='<button type="button" onclick="event.stopPropagation();const r=this.closest(\'tr\');r.classList.toggle(\'rc-open\');this.textContent=r.classList.contains(\'rc-open\')?\'Moins de champs ▲\':\'Tous les champs (\'+r.querySelectorAll(\'td.rc-x\').length+\' de plus) ▼\'">Tous les champs ('+(tds.length-6)+' de plus) ▼</button>';tr.insertBefore(m,tds[5].nextSibling)}})
 t.dataset.rw='1';t.dataset.rwn=String(t.rows.length)})}
function rwdSideActs(){const a=document.querySelector('.shell aside');if(!a||document.getElementById('sideacts'))return;const src=document.querySelector('header .actions');
 const d=document.createElement('div');d.id='sideacts';
 [...src.children].filter(x=>x.id!=='devsw').forEach(x=>{const c=x.cloneNode(true);if(c.tagName==='BUTTON'){const oc=c.getAttribute('onclick')||'';c.setAttribute('onclick',oc+';rwdNav(false)')}d.appendChild(c)});
 a.appendChild(d)}
(function(){
 rwdSideActs();rwdApply();addEventListener('load',()=>{rwdApply();rwdCards()});setTimeout(rwdApply,300);
 let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{rwdApply();rwdCards()},120)});
 addEventListener('orientationchange',()=>setTimeout(()=>{rwdApply();rwdCards()},250));
 const mo=new MutationObserver(()=>{clearTimeout(window._rwm);window._rwm=setTimeout(rwdCards,30)});
 ['tablewrap','modview','dashboard','drawer'].forEach(id=>{const e=document.getElementById(id);if(e)mo.observe(e,{childList:true,subtree:true})});
 rwdCards();
 /* fermer le menu après navigation + remonter en haut */
 const nav=document.getElementById('nav');
 nav.addEventListener('click',e=>{if(e.target.closest('button')){rwdNav(false);window.scrollTo({top:0})}});
 addEventListener('keydown',e=>{
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){e.preventDefault();if(typeof saveLocal==='function')saveLocal()}
   else if(e.key==='Escape'){rwdNav(false)}
   else if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'')){const f=document.getElementById('filter');if(f&&f.offsetParent){e.preventDefault();f.focus()}}});
 /* swipe gauche pour fermer le menu (téléphone) */
 let sx=null;addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});
 addEventListener('touchend',e=>{if(sx!==null&&document.documentElement.classList.contains('navopen')&&sx-e.changedTouches[0].clientX>60)rwdNav(false);sx=null},{passive:true});
 /* le bouton Enregistrer indique le raccourci sur PC */
 const sv=document.querySelector('header .actions button');if(sv)sv.title='Ctrl/Cmd + S';
})();

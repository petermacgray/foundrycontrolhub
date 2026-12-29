/* ---------- 99. Sécurité — cœur : licence, comptes, droits, garde des enregistrements, journal ----------
   4 niveaux : (1) clé d'utilisation datée  (2) comptes + code PIN  (3) droits par rôle et par type de données
               (4) journal de traçabilité + verrouillage automatique
   Limite : fichier HTML local, sans serveur. Ces protections dissuadent et tracent ; elles ne remplacent pas un serveur.            */
window.SEC=(function(){
const LSK='fch_sec_v1',LOGK='fch_sec_log';
const _gi=Storage.prototype.getItem,_si=Storage.prototype.setItem,_ri=Storage.prototype.removeItem;
const dec=(k,o)=>window.FCHCODEC&&FCHCODEC[k]?FCHCODEC[k].unpack(o):o;
const rd=k=>{try{return dec(k,JSON.parse(_gi.call(localStorage,k)||'null'))}catch(e){return null}};
const wr=(k,v)=>{try{_si.call(localStorage,k,JSON.stringify(v));return true}catch(e){return false}};

/* ===== SHA-256 / HMAC / PBKDF2 en JavaScript pur (fonctionne aussi hors contexte sécurisé : file://, iPad) ===== */
const PR=[];for(let n=2;PR.length<64;n++){if(PR.every(p=>n%p))PR.push(n)}
const K=new Uint32Array(PR.map(p=>Math.floor((Math.cbrt(p)%1)*4294967296)));
const H0=()=>new Uint32Array(PR.slice(0,8).map(p=>Math.floor((Math.sqrt(p)%1)*4294967296)));
function sha256(m){const l=m.length,n=((l+9+63)>>6)<<6,b=new Uint8Array(n);b.set(m);b[l]=128;const dv=new DataView(b.buffer);dv.setUint32(n-4,(l*8)>>>0);dv.setUint32(n-8,Math.floor(l/536870912));
 const H=H0(),W=new Uint32Array(64);
 for(let o=0;o<n;o+=64){for(let i=0;i<16;i++)W[i]=dv.getUint32(o+i*4);
  for(let i=16;i<64;i++){const a=W[i-15],c=W[i-2];W[i]=(W[i-16]+(((a>>>7)|(a<<25))^((a>>>18)|(a<<14))^(a>>>3))+W[i-7]+(((c>>>17)|(c<<15))^((c>>>19)|(c<<13))^(c>>>10)))>>>0}
  let a=H[0],b2=H[1],c=H[2],d=H[3],e=H[4],f=H[5],g=H[6],h=H[7];
  for(let i=0;i<64;i++){const t1=(h+(((e>>>6)|(e<<26))^((e>>>11)|(e<<21))^((e>>>25)|(e<<7)))+((e&f)^(~e&g))+K[i]+W[i])>>>0,t2=((((a>>>2)|(a<<30))^((a>>>13)|(a<<19))^((a>>>22)|(a<<10)))+((a&b2)^(a&c)^(b2&c)))>>>0;
   h=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b2;b2=a;a=(t1+t2)>>>0}
  H[0]+=a;H[1]+=b2;H[2]+=c;H[3]+=d;H[4]+=e;H[5]+=f;H[6]+=g;H[7]+=h}
 const out=new Uint8Array(32),ov=new DataView(out.buffer);for(let i=0;i<8;i++)ov.setUint32(i*4,H[i]);return out}
function hmac(key,msg){if(key.length>64)key=sha256(key);const k=new Uint8Array(64);k.set(key);const i=new Uint8Array(64+msg.length),o=new Uint8Array(96);
 for(let j=0;j<64;j++){i[j]=k[j]^0x36;o[j]=k[j]^0x5c}i.set(msg,64);o.set(sha256(i),64);return sha256(o)}
function pbkdf2(pw,salt,it){const s=new Uint8Array(salt.length+4);s.set(salt);s[salt.length+3]=1;let u=hmac(pw,s);const t=u.slice();
 for(let i=1;i<it;i++){u=hmac(pw,u);for(let j=0;j<32;j++)t[j]^=u[j]}return t}
const enc=s=>new TextEncoder().encode(s),hex=b=>[...b].map(x=>x.toString(16).padStart(2,'0')).join(''),unhex=h=>new Uint8Array(h.match(/../g).map(x=>parseInt(x,16)));
const rnd=n=>{const b=new Uint8Array(n);(window.crypto||window.msCrypto).getRandomValues(b);return b};
const ITER=30000,hashPin=(pin,saltHex)=>hex(pbkdf2(enc(String(pin)),unhex(saltHex),ITER));
const mkHash=pin=>{const s=hex(rnd(16));return{salt:s,hash:hashPin(pin,s)}};
const AL='0123456789ABCDEFGHJKMNPQRSTVWXYZ';

/* ===== Clés d'utilisation : FCH-XXXXXX-XXXXXX-XXXXXX-XXXXXX (n° + dates + signature HMAC 80 bits) ===== */
const E0=Date.UTC(2020,0,1),dayNum=d=>Math.floor((d-E0)/864e5),numDate=n=>new Date(E0+n*864e5);
const todayN=()=>{const d=new Date();return dayNum(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()))};
const fmtN=n=>{const d=numDate(n);return String(d.getUTCDate()).padStart(2,'0')+'/'+String(d.getUTCMonth()+1).padStart(2,'0')+'/'+d.getUTCFullYear()};
function parseKey(txt){let s=String(txt||'').toUpperCase().replace(/[^0-9A-Z]/g,'').replace(/[IL]/g,'1').replace(/O/g,'0');
 if(s.startsWith('FCH'))s=s.slice(3);if(s.length!==24)return{ok:false,err:'Format de clé incorrect (FCH-XXXXXX-XXXXXX-XXXXXX-XXXXXX).'};
 let n=0n;for(const ch of s){const v=AL.indexOf(ch);if(v<0)return{ok:false,err:'Caractère invalide dans la clé.'};n=(n<<5n)|BigInt(v)}
 const b=new Uint8Array(15);for(let i=14;i>=0;i--){b[i]=Number(n&255n);n>>=8n}
 const p=b.slice(0,5),mac=hex(b.slice(5)),ref=hex(hmac(unhex(SEC_SECRET),p).slice(0,10));
 if(mac!==ref)return{ok:false,err:'Clé non reconnue (vérifiez la saisie).'};
 return{ok:true,serial:p[0],issued:p[1]*256+p[2],exp:p[3]*256+p[4],key:'FCH-'+[0,6,12,18].map(i=>s.slice(i,i+6)).join('-')}}

/* ===== Stockage sécurité ===== */
const ROLES=[['admin','Administrateur'],['resp','Responsable qualité'],['mq','Maîtrise qualité'],['ma','Maîtrise atelier'],['op','Opérateur']];
const GROUPS=[['REF','Référentiels qualité','Process Flow, Control Plan, PFMEA, Defect Matrix, Reaction Plan, CSR, ILFC, Audit Checklist, révisions'],
 ['SUIVI','Suivis et pilotage','Audits / PAC, sous-traitants, PPAP, revue des processus, OF pièces types / pré-séries, modèles de fiches, configuration atelier'],
 ['SAISIE','Saisies de terrain','Fiches de contrôle remplies, remarques de fabrication, reprise soudure, points SPC, DefectLab, indicateurs atelier saisis, MeltAnalytics'],
 ['HAB','Habilitations & compétences','Niveaux de polycompétence des opérateurs par poste (1 formation, 2 apte, 3 formateur, 4 expert)']];
const DEFMAT=()=>({admin:{REF:'CUD',SUIVI:'CUD',SAISIE:'CUD',HAB:'CUD'},resp:{REF:'CUD',SUIVI:'CUD',SAISIE:'CUD',HAB:'CUD'},mq:{REF:'CU',SUIVI:'CU',SAISIE:'CU',HAB:'CU'},ma:{REF:'',SUIVI:'',SAISIE:'CU',HAB:'CU'},op:{REF:'',SUIVI:'',SAISIE:'C',HAB:''}});
const mergeMat=m=>{const d=DEFMAT();m=m||{};for(const r in d)d[r]=Object.assign(d[r],m[r]||{});return d};
const DEFCFG=()=>({lockMin:15,ownH:12,nopw:true});
let S=rd(LSK)||{v:1,lic:null,users:[],matrix:DEFMAT(),cfg:DEFCFG(),rec:null,own:{},fail:{},maxSeen:0};
S.matrix=mergeMat(S.matrix);S.cfg=Object.assign(DEFCFG(),S.cfg||{});S.own=S.own||{};S.fail=S.fail||{};
const save=()=>wr(LSK,S);

/* ===== Journal ===== */
let LOG=rd(LOGK)||[];
const flushLog=()=>wr(LOGK,LOG.slice(-3000));
function logAdd(e){e.ts=Date.now();e.u=SEC.user?SEC.user.name:(e.u||'—');e.r=SEC.user?SEC.user.role:(e.r||'');
 const l=LOG[LOG.length-1];
 if(l&&e.t==='edit'&&l.t==='edit'&&l.u===e.u&&l.k===e.k&&e.ts-l.ts<60000){l.ts=e.ts;l.c=(l.c||0)+(e.c||0);l.m=(l.m||0)+(e.m||0);l.d=(l.d||0)+(e.d||0);l.p=(l.p||[]).concat(e.p||[]).slice(0,4)}
 else LOG.push(e);
 clearTimeout(logAdd._t);logAdd._t=setTimeout(flushLog,400)}

/* ===== Licence ===== */
function licStatus(){if(S.cfg.nopw)return{ok:true,left:99999,lic:S.lic||{key:'LOCAL',serial:0,issued:0,exp:99999}};const l=S.lic;if(!l)return{ok:false,why:'none'};const now=Math.max(todayN(),S.maxSeen||0),left=l.exp-now;
 return left<0?{ok:false,why:'expired',left,lic:l}:{ok:true,left,lic:l,warn:left<=30}}
function activate(txt){const r=parseKey(txt);if(!r.ok)return r;const now=todayN();if(r.exp<now)return{ok:false,err:'Cette clé est périmée depuis le '+fmtN(r.exp)+'.'};
 if(r.issued>now+2)return{ok:false,err:'Cette clé est datée du '+fmtN(r.issued)+' : vérifiez la date de votre appareil.'};
 S.lic={key:r.key,serial:r.serial,issued:r.issued,exp:r.exp,since:Date.now()};save();logAdd({t:'sec',m:'Clé n°'+r.serial+' activée (expire le '+fmtN(r.exp)+')',u:'—'});return{ok:true,lic:S.lic}}

/* ===== Comptes ===== */
const roleName=r=>(ROLES.find(x=>x[0]===r)||[0,r])[1];
const uid=()=>'U'+Math.random().toString(36).slice(2,9);
const activeAdmins=()=>S.users.filter(u=>u.on!==false&&u.role==='admin');
function addUser(name,role,pin){name=String(name||'').trim();if(!name)return{ok:false,err:'Nom obligatoire.'};
 if(S.users.some(u=>u.name.toLowerCase()===name.toLowerCase()))return{ok:false,err:'Ce nom existe déjà.'};
 if(!String(pin||'')&&S.cfg.nopw)pin=hex(rnd(6));
 if(String(pin||'').length<4)return{ok:false,err:'Code PIN : 4 caractères minimum.'};
 const u=Object.assign({id:uid(),name,role,on:true,created:Date.now()},mkHash(pin));S.users.push(u);save();logAdd({t:'sec',m:'Compte créé : '+name+' ('+roleName(role)+')'});return{ok:true,u}}
function login(id,pin){flushPending();const u=S.users.find(x=>x.id===id);if(!u||u.on===false)return{ok:false,err:'Compte inconnu ou désactivé.'};
 const f=S.fail[id]||{n:0,until:0};if(Date.now()<f.until)return{ok:false,err:'Trop d’essais. Patientez '+Math.ceil((f.until-Date.now())/1000)+' s.'};
 if(!S.cfg.nopw&&hashPin(pin,u.salt)!==u.hash){f.n++;if(f.n>=5){f.until=Date.now()+30000*Math.min(8,f.n-4);}S.fail[id]=f;save();logAdd({t:'sec',m:'Code PIN erroné',u:u.name,r:u.role});return{ok:false,err:'Code PIN incorrect.'+(f.n>=5?' Compte temporairement bloqué.':'')}}
 delete S.fail[id];u.last=Date.now();S.maxSeen=Math.max(S.maxSeen||0,todayN());save();
 SEC.user={id:u.id,name:u.name,role:u.role};SEC.touch();document.documentElement.setAttribute('data-role',u.role);document.documentElement.setAttribute('data-auth','1');
 logAdd({t:'sec',m:'Connexion'});return{ok:true,user:SEC.user}}
/* mode local sans mot de passe : un profil par rôle, choisi sans code */
function seedProfiles(){ROLES.forEach(([r,n])=>{if(!S.users.some(u=>u.role===r&&u.name===n))addUser(n,r,'')})}
function flushPending(){try{if(typeof _pend!=='undefined'&&_pend){clearTimeout(_sv);_pend=false;saveLocal0(false)}}catch(e){}}
function logout(why){flushPending();if(SEC.user){logAdd({t:'sec',m:why||'Déconnexion'});}SEC.user=null;document.documentElement.removeAttribute('data-auth');document.documentElement.removeAttribute('data-role')}
function setPin(id,pin){const u=S.users.find(x=>x.id===id);if(!u)return{ok:false,err:'Compte introuvable.'};if(String(pin||'').length<4)return{ok:false,err:'Code PIN : 4 caractères minimum.'};
 Object.assign(u,mkHash(pin));delete S.fail[id];save();logAdd({t:'sec',m:'Code PIN modifié : '+u.name});return{ok:true}}
function newRecovery(){const r=[...rnd(16)].map(b=>AL[b&31]).join('');const c=r.match(/.{4}/g).join('-');S.rec=mkHash(c.replace(/-/g,''));save();return c}
function recover(code,id,pin){const c=String(code||'').toUpperCase().replace(/[^0-9A-Z]/g,'').replace(/[IL]/g,'1').replace(/O/g,'0');
 if(!S.rec||hashPin(c,S.rec.salt)!==S.rec.hash)return{ok:false,err:'Code de secours incorrect.'};
 const u=S.users.find(x=>x.id===id&&x.role==='admin');if(!u)return{ok:false,err:'Choisissez un compte administrateur.'};
 const r=setPin(id,pin);if(!r.ok)return r;u.on=true;save();logAdd({t:'sec',m:'PIN administrateur réinitialisé par code de secours : '+u.name,u:'—'});return{ok:true,newCode:newRecovery()}}

/* ===== Droits ===== */
const can=(g,t)=>{const u=SEC.user;if(!u)return false;if(u.role==='admin')return true;return((S.matrix[u.role]||{})[g]||'').includes(t)};
const isAdmin=()=>!!SEC.user&&SEC.user.role==='admin';
/* modules → groupe (bandeau d'information) */
const MODGRP={'11_AUDIT_CHECKLIST':['REF'],'01_PROCESS_FLOW':['REF'],'02_CONTROL_PLAN':['REF'],'03_PFMEA':['REF'],'04_DEFECT_MATRIX':['REF'],'05_REACTION_PLAN':['REF'],csr:['REF'],ilfc:['REF'],relations:['REF'],coh:['REF'],rev:['REF'],history:['REF'],
 audit:['SUIVI'],sst:['SUIVI'],ofdev:['SUIVI'],ppap:['SUIVI'],procrev:['SUIVI'],cal:['SUIVI'],
 rfab:['SAISIE'],remfab:['SAISIE'],fiches:['SAISIE','SUIVI'],atelier:['SAISIE','SUIVI'],spc:['SAISIE'],tt:['SAISIE'],dim:['SAISIE'],mtrep:['SAISIE'],spth:['SAISIE'],emec:['SAISIE'],defectlab:['SAISIE'],ddplab:['SAISIE'],meltquote:['SAISIE'],trial:['SAISIE'],issulab:['SAISIE'],rebut:['SAISIE'],ofav:['SAISIE'],temps:['SAISIE','HAB'],top10:['SUIVI','SAISIE'],rapport:['SUIVI','SAISIE'],comite:['SAISIE','SUIVI'],vrs:['SAISIE','SUIVI'],fusion:['SAISIE','SUIVI'],fspc:['SAISIE','SUIVI'],prod:['SAISIE','SUIVI'],para:['SAISIE','SUIVI'],ctlq:['SAISIE','SUIVI'],'10_MSA_SPC':['REF']};
/* clés de stockage gérées : module de restauration + groupe d'un chemin */
const IGN=/^(cur|sel|savedAt|updatedAt|cpPhase|revisionLog|ts|t0|lastSeen)$/;
const KEYMAP={
 fch_data:{mod:'hub',main:'REF',g:p=>/^operatorRecords/.test(p)?'SAISIE':'REF'},
 fch_csr_v1:{mod:'csr',main:'REF',g:()=>'REF'},fch_ilfc_v1:{mod:'ilfc',main:'REF',g:()=>'REF'},
 fch_audit_v1:{mod:'audit',main:'SUIVI',g:()=>'SUIVI'},
 fch_tt_v1:{mod:'tt',main:'SAISIE',g:p=>/^series/.test(p)?'SUIVI':'SAISIE'},fch_dim_v1:{mod:'dim',main:'SAISIE',g:p=>/^series/.test(p)?'SUIVI':'SAISIE'},fch_mt_v1:{mod:'mtrep',main:'SAISIE',g:p=>/^series/.test(p)?'SUIVI':'SAISIE'},fch_spth_v1:{mod:'spth',main:'SAISIE',g:p=>/^series/.test(p)?'SUIVI':'SAISIE'},fch_emec_v1:{mod:'emec',main:'SAISIE',g:()=>'SAISIE'},
 'suivi-sables-v1':{frame:'spc',main:'SAISIE',g:()=>'SAISIE'},'sables-op':{frame:'spc',main:'SAISIE',g:()=>'SAISIE'},fch_defectlab_v1:{frame:'defectlab',main:'SAISIE',g:()=>'SAISIE'},'sm-devis':{frame:'ddplab',main:'SAISIE',g:()=>'SAISIE'},'meltquote-lang':{frame:'meltquote',main:'SAISIE',g:()=>'SAISIE'},'meltquote-offre':{frame:'meltquote',main:'SAISIE',g:()=>'SAISIE'},'meltquote-secteur':{frame:'meltquote',main:'SAISIE',g:()=>'SAISIE'},'carnet-essais-acier-html':{frame:'trial',main:'SAISIE',g:()=>'SAISIE'},'carnet-essais-acier-lang':{frame:'trial',main:'SAISIE',g:()=>'SAISIE'},mc_store:{frame:'issulab',main:'SAISIE',g:()=>'SAISIE'},mc_lang:{frame:'issulab',main:'SAISIE',g:()=>'SAISIE'},
 fch_sst_v1:{mod:'sst',main:'SUIVI',g:()=>'SUIVI'},fch_ppap_v1:{mod:'ppap',main:'SUIVI',g:()=>'SUIVI'},fch_procrev_v1:{mod:'procrev',main:'SUIVI',g:()=>'SUIVI'},fch_ofdev_v1:{mod:'ofdev',main:'SUIVI',g:()=>'SUIVI'},
 fch_fiches_v1:{mod:'fiches',main:'SAISIE',g:p=>/^tpl/.test(p)?'SUIVI':'SAISIE'},
 fch_remfab_v1:{mod:'remfab',main:'SAISIE',g:p=>/^cfg/.test(p)?'SUIVI':'SAISIE'},fch_rfab_v1:{mod:'rfab',main:'SAISIE',g:()=>'SAISIE'},fch_rfreg_v1:{mod:'rfab',main:'SAISIE',g:()=>'SAISIE'},
 fch_atelier_v1:{mod:'atelier',main:'SUIVI',g:p=>/^man/.test(p)?'SAISIE':'SUIVI'},
 fch_comp_v1:{mod:'comp',main:'HAB',g:()=>'HAB'},
 fch_vrs_v1:{mod:'vrs',main:'SAISIE',g:p=>/^cfg/.test(p)?'SUIVI':'SAISIE'},fch_comite_v1:{mod:'comite',main:'SAISIE',g:()=>'SAISIE'},fch_rapport_v1:{mod:'rapport',main:'SUIVI',g:()=>'SUIVI'},fch_top10_v1:{mod:'top10',main:'SUIVI',g:p=>/^fiches/.test(p)?'SAISIE':'SUIVI'},
 fch_fspc_v1:{mod:'fspc',main:'SAISIE',g:()=>'SUIVI'},fch_prod_v1:{mod:'prod',main:'SAISIE',g:()=>'SUIVI'},fch_fusion_v1:{mod:'fusion',main:'SAISIE',g:p=>/^cfg/.test(p)?'SUIVI':'SAISIE'}};
const okId=a=>Array.isArray(a)&&a.length>0&&a.every(x=>x&&typeof x==='object'&&x.id!=null);
function diff(a,b,p,o){if(a===b)return;
 if(Array.isArray(a)&&Array.isArray(b)){
  if((okId(a)||!a.length)&&(okId(b)||!b.length)&&(a.length||b.length)){const ma=new Map(a.map(x=>[x.id,x])),mb=new Map(b.map(x=>[x.id,x]));
   for(const [id,x] of mb){if(!ma.has(id))o.push(['c',p+'#'+id]);else diff(ma.get(id),x,p+'#'+id,o)}for(const id of ma.keys())if(!mb.has(id))o.push(['d',p+'#'+id])}
  else{const n=Math.min(a.length,b.length);for(let i=0;i<n;i++)diff(a[i],b[i],p+'['+i+']',o);for(let i=n;i<b.length;i++)o.push(['c',p+'['+i+']']);if(a.length>b.length)o.push(['d',p+'[-'+(a.length-b.length)+']'])}return}
 if(a&&b&&typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)&&!Array.isArray(b)){const ks=new Set([...Object.keys(a),...Object.keys(b)]);
  for(const k of ks){if(IGN.test(k))continue;const q=p?p+'.'+k:k;if(!(k in a))o.push(['c',q]);else if(!(k in b))o.push(['d',q]);else diff(a[k],b[k],q,o)}return}
 o.push(['u',p])}
const within=(p,q)=>p===q||p.startsWith(q+'.')||p.startsWith(q+'[')||p.startsWith(q+'#');
function isOwn(key,p){const lim=Date.now()-S.cfg.ownH*36e5;for(const k in S.own){const e=S.own[k];if(e.u!==SEC.user.id||e.ts<lim)continue;if(k.startsWith(key+'|')&&within(p,k.slice(key.length+1)))return true}return false}
function pruneOwn(){const lim=Date.now()-S.cfg.ownH*36e5;let n=0;for(const k in S.own){if(S.own[k].ts<lim)delete S.own[k];else n++}if(n>400){Object.keys(S.own).sort((a,b)=>S.own[a].ts-S.own[b].ts).slice(0,n-400).forEach(k=>delete S.own[k])}}
const rbCount={};let BYPASS=false;
function frameReload(id){const f=document.getElementById('if_'+id);if(f){try{f.srcdoc=''}catch(e){}f.remove()}}
function revert(key,km){const n=(rbCount[key]=(rbCount[key]||[]).filter(t=>Date.now()-t<4000));n.push(Date.now());if(n.length>3)return;
 setTimeout(()=>{BYPASS=true;try{if(km.frame)frameReload(km.frame);else{const old=rd(key);if(old!==null)MODS[km.mod].set(old)}}catch(e){}BYPASS=false;try{show(active)}catch(e){}},30)}
let lastToast=0;const note=m=>{if(Date.now()-lastToast>1500){lastToast=Date.now();try{toast(m)}catch(e){}}};
function guard(key,val){if(!SEC.user||BYPASS)return true;const km=KEYMAP[key];if(!km)return true;let nv;try{nv=dec(key,JSON.parse(val))}catch(e){return true}
 const old=rd(key),ch=[];if(old===null){if(can(km.main,'C'))return true;ch.push(['c','(nouveau)'])}else diff(old,nv,'',ch);if(!ch.length)return true;
 const bad=[],role=SEC.user.role;
 for(const [t,p] of ch){const g=km.g(p),has=((S.matrix[role]||{})[g]||'')+(role==='admin'?'CUD':'');if(has.includes(t.toUpperCase()))continue;if(old!==null&&isOwn(key,p))continue;bad.push([t,p,g])}
 const cnt=t=>ch.filter(x=>x[0]===t).length,mod=(km.mod||km.frame);
 if(bad.length){logAdd({t:'deny',k:mod,c:cnt('c'),m:cnt('u'),d:cnt('d'),p:bad.slice(0,3).map(x=>x[1])});
  const b=bad[0],lab={c:'ajout',u:'modification',d:'suppression'}[b[0]];note('Refusé : votre profil ('+roleName(role)+') ne permet pas la '+lab+' ici.');revert(key,km);return false}
 let reg=false;for(const [t,p] of ch)if(t==='c'&&!can(km.g(p),'U')&&!Object.keys(S.own).some(k=>k.startsWith(key+'|')&&within(p,k.slice(key.length+1)))){S.own[key+'|'+p]={u:SEC.user.id,ts:Date.now()};reg=true}
 if(reg){pruneOwn();save()}
 logAdd({t:'edit',k:mod,c:cnt('c'),m:cnt('u'),d:cnt('d'),p:ch.slice(0,3).map(x=>x[1])});return true}
function guardRem(key){if(!SEC.user||BYPASS)return true;const km=KEYMAP[key];if(!km)return true;if(can(km.main,'D')){logAdd({t:'edit',k:km.mod||km.frame,c:0,m:0,d:1,p:['(module effacé)']});return true}
 logAdd({t:'deny',k:km.mod||km.frame,d:1,p:['(effacement)']});note('Refusé : suppression réservée au responsable qualité.');return false}
function guardMelt(){if(!SEC.user||BYPASS)return true;if(can('SAISIE','U')){logAdd({t:'edit',k:'melt',m:1,p:['(données MeltAnalytics)']});return true}
 logAdd({t:'deny',k:'melt',m:1,p:['(écriture MeltAnalytics)']});note('Refusé : l’import / la modification MeltAnalytics n’est pas autorisé pour votre profil.');return false}
function hookWin(w){try{if(w.__sechook)return;w.__sechook=1;const P=w.Storage.prototype,o1=P.setItem,o2=P.removeItem;
 P.setItem=function(k,v){if(this===w.localStorage&&!guard(String(k),String(v)))return;return o1.call(this,k,v)};
 P.removeItem=function(k){if(this===w.localStorage&&!guardRem(String(k)))return;return o2.call(this,k)};
 if(w.IDBObjectStore){const op=w.IDBObjectStore.prototype.put;w.IDBObjectStore.prototype.put=function(){try{if(this.name==='s'&&this.transaction.db.name==='meltanalytics3'&&!guardMelt())return{}}catch(e){}return op.apply(this,arguments)}}}catch(e){}}

/* ===== Session : inactivité ===== */
let last=Date.now();const touch=()=>{last=Date.now()};
setInterval(()=>{if(SEC.user&&S.cfg.lockMin>0&&Date.now()-last>S.cfg.lockMin*60000&&typeof SECUI!=='undefined')SECUI.lock('Verrouillage automatique (inactivité)')},15000);
['click','keydown','touchstart','mousemove'].forEach(e=>addEventListener(e,()=>{if(SEC.user)touch()},{passive:true,capture:true}));

/* ===== Configuration portable (comptes + droits + licence) pour installer les mêmes comptes sur plusieurs appareils ===== */
function exportConfig(){return{app:'Fonderie Control Hub',type:'secu-config',exportedAt:new Date().toISOString(),lic:S.lic,users:S.users,matrix:S.matrix,cfg:S.cfg,rec:S.rec}}
function importConfig(o){if(!o||o.type!=='secu-config'||!Array.isArray(o.users))return{ok:false,err:'Ce fichier n’est pas une configuration de sécurité.'};
 const lic=o.lic?parseKey(o.lic.key):((o.cfg&&o.cfg.nopw!==false)?{ok:true}:null);if(!lic||!lic.ok)return{ok:false,err:'Clé de licence du fichier invalide.'};
 S.lic=o.lic||null;S.users=o.users;S.matrix=mergeMat(o.matrix);S.cfg=Object.assign(DEFCFG(),o.cfg||{});S.rec=o.rec||null;S.fail={};save();logAdd({t:'sec',m:'Configuration de sécurité importée',u:'—'});return{ok:true}}

const api={user:null,touch,parseKey,activate,licStatus,fmtN,todayN,roleName,ROLES,GROUPS,MODGRP,KEYMAP,
 get S(){return S},get LOG(){return LOG},can,isAdmin,addUser,login,logout,setPin,newRecovery,recover,hookWin,seedProfiles,exportConfig,importConfig,hashPin,sha256,hmac,hex,enc,logAdd,flushLog,save,
 saveAll(){save();flushLog()},set bypass(v){BYPASS=v},clearLog(){LOG.length=0;flushLog()},DEFMAT,adminsLeft:activeAdmins};
return api})();

SEC.hookWin(window);
/* les modules en iframe (SPC, DefectLab, MeltAnalytics) sont protégés de la même façon */
{const s0=srcOf;srcOf=function(k){return s0(k).replace(/<head[^>]*>/i,m=>m+'<script>try{parent.SEC.hookWin(window)}catch(e){}<\/script>')}}

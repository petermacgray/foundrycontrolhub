/* MODE DÉMO — données fictives (entreprise, clients, personnes et chiffres imaginaires) */
(function(){let sd=20261226;const rnd=()=>{sd=(sd*1664525+1013904223)%4294967296;return sd/4294967296},ri=(a,b)=>a+Math.floor(rnd()*(b-a+1)),pk=a=>a[ri(0,a.length-1)];
 const day=n=>{const d=new Date();d.setDate(d.getDate()-n);return d.toISOString().slice(0,10)},isW=s=>{const w=new Date(s+'T12:00:00Z').getUTCDay();return w>0&&w<6};
 window.FCH_DEMOSEED=function(){try{
  /* Audit VRS */
  const recs=[],AU=['A. Martin','B. Leroy','C. Durand'];
  for(let n=40;n>=0;n--){const d=day(n);if(!isW(d))continue;VSEC.forEach(s=>{const o=vrObj(s),k=Math.max(0,o-(rnd()<.25?ri(1,3):0));for(let i=0;i<k;i++){const a=Array.from({length:10},()=>rnd()<(s==='Fonderie'?.12:.07)?'N':'O').join('');recs.push({id:uid('V'),d,s,p:pk(VR.cfg.po[s]),au:pk(AU),op:'',ok:a.split('O').length-1,nok:a.split('N').length-1,na:0,a,c:a.includes('N')?pk(['Consigne non affichée','EPI incomplet','Poste à ranger','Fiche non remplie']):''})}})}
  VR.recs=recs;vrSave();
  /* Suivis comité */
  const CL=['CLIENT A','CLIENT B','CLIENT C'],tm=todayS().slice(0,7);
  CM.roc=[1,2,3,4,5].map(i=>({id:uid('CM'),num:'ROC-'+(26000+i),client:pk(CL),date:day(ri(5,150)),art:'REF-'+ri(100,999),desc:pk(['Porosité en usinage','Fissure à la soudure','Cote hors tolérance']),qte:ri(1,12),type:'Rebut externe',dec:pk(['Reconnue','À statuer','Refusée']),g:ri(3,8),o:ri(2,6),d:ri(2,6),st:pk(['En cours de déclaration','8D en cours','Clôturé']),e8:day(-ri(-10,20))}));
  CM.liv={};CL.forEach(c=>{CM.liv[c]={};for(let m=1;m<=+tm.slice(5);m++)CM.liv[c][tm.slice(0,4)+'-'+String(m).padStart(2,'0')]=ri(800,2500)});
  CM.etal=[['Pied à coulisse','PC-01','Qualité produit',12],['Pyromètre','PY-02','Fonderie',6],['Spectromètre','SP-01','Laboratoire',12]].map(([ins,ref,loc,freq],i)=>({id:uid('CM'),ins,ref,loc,org:'Interne',freq,dern:day(i===1?240:90),resp:'Démo',st:'En service'}));
  CM.ddp=[1,2,3].map(i=>({id:uid('CM'),ref:'Projet démo '+i,client:pk(CL),date:day(ri(3,40)),st:pk(['Reçue','Gagnée','Perdue']),ca:ri(40,300),resp:'Démo'}));
  CM.news=[{id:uid('CM'),date:day(10),client:'CLIENT A',type:'Process',desc:'Changement de procédé de traitement thermique annoncé',resp:'Démo',st:'Annoncée'}];cmSave();
  /* Reprise / rebut */
  RF.recs=[];for(let n=45;n>=0;n--){const d=day(n);if(!isW(d))continue;for(let i=0;i<ri(1,3);i++){const qc=ri(20,80);RF.recs.push(rfBlank({date:d,coul:'C'+ri(1000,9999),of:'OF'+ri(100,999),art:'REF-'+ri(100,140),client:pk(CL),poste:pk(['Parachèvement 1','Parachèvement 2']),qc:String(qc),qr:String(ri(0,6)),qb:String(ri(0,3)),kg:String(ri(10,80)),hs:String(ri(0,4)),lines:[{def:pk(RFDEF),zone:'',cause:RFCAU[0],act:RFACT[0],n:'1'}]}))}}rfSave();
  /* Fusions fictives (SPC fusion, ferrailles & retours) */
  {const g=()=>(rnd()+rnd()+rnd()+rnd()-2)*1.7;FU.fus=[];for(let i=0;i<70;i++){const dd=day(70-i);if(!isW(dd))continue;const f=fuBlank();f.date=dd;f.num=String(2000+i);f.nuance='G20Mn5';f.four=pk(['F1','F2']);f.equipe=['Équipe matin','Équipe après-midi','Équipe nuit'][i%3];f.couleur='Opérateur '+(i%4+1);
   f.an={C:(0.2+g()*.01).toFixed(3),Si:(0.45+g()*.03).toFixed(3),Mn:(1.2+g()*.05).toFixed(3),Al:(0.03+g()*.004+(i>58?.01:0)).toFixed(4),Ti:(0.02+g()*.002).toFixed(4),S:(0.01+Math.abs(g())*.002).toFixed(4)};f.an1=Object.assign({},f.an);
   f.tAvC=String(Math.round(1600+g()*8));f.tBasc=String(Math.round(1650+g()*6));f.tTot='03:'+String(30+Math.round(g()*5)).padStart(2,'0');
   f.charges=[{t:'E8C',kg:String(3000+Math.round(g()*100))},{t:'Retours',kg:String(2000+Math.round(g()*200)),r:1},{t:'Paquets',kg:'800'},{t:'Ferro-alliages / additions',kg:'40'}];f.brut='5600';
   f.moules=[{id:uid('FM'),mn:'1',rep:'A',ref:'REF-101',qte:'2',pu:'100',kgG:'900',kgN:'',temps:String(20+Math.round(g()*2)),temp:String(1590+Math.round(g()*5)),pos:'Basse',bul:'Auto',anom:'',aa:''}];FU.fus.push(f)}
   FU.cfg.spec['G20Mn5']={Al:{min:'0.01',max:'0.06'},C:{min:'0.15',max:'0.23'},Si:{min:'0.30',max:'0.60'}};FU.stk.ini=[{id:'i1',date:day(70),t:'E8C',kg:'60000'},{id:'i2',date:day(70),t:'Paquets',kg:'15000'}];FU.stk.ent=[{id:'e1',date:day(30),t:'E8C',kg:'40000',n:'BL 5521'}];FU.stk.min={'E8C':'8000'};FU.stk.px={'E8C':'320','Paquets':'290'};fuSave()}
  /* Outils intégrés : jeux d'exemple propres à chaque outil (ouverture invisible puis enregistrement) */
  ['ddplab','trial','issulab'].forEach((k,i)=>setTimeout(()=>{try{const f=document.createElement('iframe');f.style.cssText='position:fixed;left:-9999px;top:0;width:1200px;height:800px;border:0';f.srcdoc=srcOf(k);f.onload=()=>setTimeout(()=>{try{const d=f.contentWindow.document,sc=d.createElement('script');sc.textContent=k==='trial'?'persist()':k==='issulab'?'saveStore()':'';d.body.appendChild(sc)}catch(e){}f.remove();if(active==='dashboard')show('dashboard')},800);document.body.appendChild(f)}catch(e){}},400+i*1200));
  /* Essais mécaniques fictifs */
  {const g=()=>(rnd()+rnd()+rnd()+rnd()-2)*1.7,NU=[['G20Mn5','N',590,16,520,670,300,18,27,20,'CLIENT A','001001PF00'],['GE280','N',545,14,520,670,300,18,27,-20,'CLIENT B','001002PF00'],['G21CrMoV5-11 S','QT',985,22,950,1100,840,10,27,-20,'CLIENT C','001003PF00'],['G24Mn6','QT',730,20,700,800,550,12,27,-20,'CLIENT A','001004PF00']];
   const R=[];for(let n=420;n>=0;n--){const d=day(n);if(!isW(d))continue;for(let i=0;i<ri(1,3);i++){const u=pk(NU),rm=Math.round(u[2]+g()*u[3]*(n<60?1.15:1)),re=Math.round(rm*(u[1]==='N'?.62:.9)+g()*6),a=Math.round((u[7]+10+g()*2)*10)/10,k=[0,0,0].map(()=>Math.round(u[8]*2.2+g()*9));R.push({d,coul:ri(1,99)+'.1 '+pk(['H','M','S']),bp:'Barreau',qad:u[11],nu:u[0],ni:u[0],et:u[1],cl:u[10],tk:u[9],rm,re,a,z:Math.round(40+g()*5),k1:k[0],k2:k[1],k3:k[2],km:Math.round((k[0]+k[1]+k[2])/3*10)/10,rmn:u[4],rmx:u[5],ren:u[6],an:u[7],kn:u[8]-7,kmn:u[8]})}}
   EM.rows=R;EM.ready=true;EM.upd=new Date().toISOString();_emS={};emPersist()}
  /* Indicateurs atelier manuels */
  atSeed();AT.man.forEach(m=>{for(let n=13;n>=0;n--){const d=day(n);if(!isW(d))continue;const v=m.n.startsWith('Accidents')?0:m.n.startsWith('Presque')?ri(0,2):m.n.startsWith('Pièces')?ri(900,1400):m.n.startsWith('Rebut')?(rnd()*4+1).toFixed(1):ri(90,100);m.hist.push({d,v:String(v)})}});atSave();
 }catch(e){console.error('demo seed',e)}};
})();

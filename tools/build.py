#!/usr/bin/env python3
"""Fonderie Control Hub - outil de build (aucune dépendance).
  python3 tools/build.py
1) encode modules-src/*.html  ->  js/05-modsrc.js   (modules SPC, DefectLab… éditables en clair)
2) assemble index.html + css + js ->  dist/FonderieControlHub.html (fichier unique, pour iPhone / partage)
"""
import re,base64,glob,os,json
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(R)
d={os.path.basename(f)[:-5]:base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob('modules-src/*.html'))}
open('js/05-modsrc.js','w').write('/* GÉNÉRÉ par tools/build.py depuis modules-src/ — ne pas éditer */\nconst MODSRC='+json.dumps(d)+';\n')
import gzip
pj={}
for k,f in (('main','vendor/pdfjs/pdf.min.mjs'),('worker','vendor/pdfjs/pdf.worker.min.mjs')):
    pj[k]=base64.b64encode(gzip.compress(open(f,'rb').read(),9)).decode()
open('js/05-pdfjs.js','w').write('/* GÉNÉRÉ par tools/build.py depuis vendor/pdfjs (pdf.js, Apache-2.0) */\nconst PDFJS_GZ='+json.dumps(pj)+';\n')
s=open('index.html').read()
def css(m): return '<style>\n'+open(m.group(1)).read()+'\n</style>'
def js(m): return '<script>\n'+open(m.group(1)).read().replace('</script','<\\/script')+'\n</script>'
s=re.sub(r'<link rel="stylesheet" href="([^"]+)">',css,s)
s=re.sub(r'<script src="([^"]+)"></script>',js,s)
s=s.replace(" 'self' file:",'')  # bundle : CSP stricte
os.makedirs('dist',exist_ok=True)
open('dist/FonderieControlHub.html','w').write(s)
print('OK dist/FonderieControlHub.html',len(s)//1024,'Ko')

# --- Variante DÉMO : stockage en mémoire + données fictives, sans clé ni compte
d=open('demo/demo-pre.js').read();p=open('demo/demo-post.js').read()
D=s_demo=open('dist/FonderieControlHub.html').read()
D=D.replace('<script>\n',"<script>\n"+d+"\n</script>\n<script>\n",1)
D=D.replace("parent.SEC.hookWin(window)","parent.SEC.hookWin(window);parent.FCH_DEMOPATCH&&parent.FCH_DEMOPATCH(window)")
a="function boot(){const L=SEC.licStatus();"
assert a in D
D=D.replace(a,"function boot(){if(window.FCH_DEMO)return demoGo();const L=SEC.licStatus();",1)
D=D.replace("function lock(why){","function demoGo(){const n=SEC.todayN();SEC.S.lic={key:'DEMO',serial:0,issued:n-1,exp:n+365,since:Date.now()};let u=SEC.S.users[0];if(!u){u=SEC.addUser('Démo','admin','demo1234').u}const r=SEC.login(u.id,'demo1234');after();try{FCH_DEMOSEED();show('dashboard');const b=document.createElement('div');b.id='demobar';b.style.cssText='position:fixed;left:0;right:0;bottom:0;z-index:99999;background:#d9531e;color:#fff;font:600 13px system-ui;padding:6px 12px;text-align:center';b.textContent='MODE DÉMONSTRATION — données entièrement fictives, rien n’est enregistré (fermer la page efface tout). Version complète : fichier FonderieControlHub_complet.html';document.body.appendChild(b)}catch(e){console.error(e)}}\nfunction lock(why){",1)
D=D.replace("<script>\n/* ---------- 99. Sécurité — cœur","<script>\n"+p+"\n</script>\n<script>\n/* ---------- 99. Sécurité — cœur",1) if "/* ---------- 99. Sécurité — cœur" in D else D
D=D.replace('<title>','<title>DÉMO — ',1)
open('dist/FonderieControlHub_DEMO.html','w').write(D)
print('OK demo',len(D)//1024,'Ko')

# Genera la hoja de estilo «cartel» de las dos webs. Uso: python3 tok.py (desde esta carpeta).
# comun.css: lo que comparten. es.css: Historia de España. ar.css: Historia del Arte.
import os
def tok(pig,acc_l,acc_d,soft_l,soft_d,deep,ok_l,ok_d,extra_l='',extra_d=''):
    L=f"""--pig:{pig};--pig-d:{deep};--foco:{pig};--bg:#fff;--paper:#fff;--paper2:#f1f1f1;--surface:#fff;--surface2:#f1f1f1;--ink:#000;--ink0:#000;--ink-soft:#000;--muted:#565656;--line:#d2d2d2;--line2:#000;
  --accent:{acc_l};--accent-ink:#fff;--hl:{pig};--hl-ink:#fff;--green:{acc_l};--green-ink:#fff;--green-soft:{soft_l};--gold:{acc_l};--gold-soft:{soft_l};--gold-ink:{acc_l};--ochre:#8a5a00;
  --ok:{ok_l};--ok-soft:#dff0e4;--ko:#b3221b;--ko-soft:#fbe3e0;--blk:{deep};--blk-ink:#fff;--shadow:none;--hard:none;--r:3px;--pu-bar:{pig};--pu-hi:{pig};--pu-hi-ink:#fff;--pu-hi2:{acc_l};
  --serif:"Archivo","Arial Narrow",system-ui,sans-serif;--display:var(--serif);--sans:"Archivo",system-ui,sans-serif;--ui:var(--sans);--text:"Ibarra Real Nova",Georgia,serif;{extra_l}color-scheme:light"""
    D=f"""--foco:{acc_d};--shadow:none;--hard:none;--hl:{pig};--hl-ink:#fff;--blk:{deep};--blk-ink:#fff;--pu-bar:{pig};--pu-hi:{pig};--pu-hi-ink:#fff;--bg:#151515;--paper:#151515;--paper2:#232323;--surface:#1d1d1d;--surface2:#292929;--ink:#f3f3f3;--ink0:#0c0c0c;--ink-soft:#f3f3f3;--muted:#b0b0b0;--line:#414141;--line2:#f3f3f3;
  --accent:{acc_d};--accent-ink:#000;--green:{acc_d};--green-ink:#000;--green-soft:{soft_d};--gold:{acc_d};--gold-soft:{soft_d};--gold-ink:{acc_d};--ochre:#e2b55a;--pu-hi2:{acc_d};
  --ok:{ok_d};--ok-soft:#1c3325;--ko:#ff9a8c;--ko-soft:#432320;{extra_d}color-scheme:dark"""
    return f""":root{{{L}}}
:root[data-theme=dark]{{{D}}}
@media (prefers-color-scheme:dark){{:root:not([data-theme=light]){{{D}}}}}"""
C=open('comun.css').read()
es=C.replace('@F@','fonts').replace('@TOKENS@',tok('#a1241c','#a1241c','#f29a8e','#f7e4e1','#3d1f1b','#6b130e','#1c6e3d','#83cf9f','--a:#a86a00;--b:#17695f;--c:#a1241c;--d:#28549b;--hh:64px;--hbar:64px;','--a:#e0a63c;--b:#5cbcaf;--c:#f29a8e;--d:#8fb2ec;'))+open('es.css').read()
ar=C.replace('@F@','../fonts').replace('@TOKENS@',tok('#0c5a44','#0c5a44','#7fd0b3','#dcece6','#1c3a30','#063628','#0c5a44','#7fd0b3'))+open('ar.css').read()
RAIZ=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'))
if os.path.exists(os.path.join(RAIZ,'css','obra.css')): open(os.path.join(RAIZ,'css','cartel.css'),'w').write(ar)
else: open(os.path.join(RAIZ,'cartel.css'),'w').write(es)

"""Genera ../../data/comentarios.js a partir de 1.txt y 2.txt.
Cabecera: @id|título|autor|cronología|año0 año1|estilo|claves de estilo;…
d: tema · f: análisis formal · e: estilo · c: contexto y significado
[texto|alternativa|alternativa]: palabra clave (se resalta en la web y puntúa en la corrección)"""
import re,json,pathlib
H=pathlib.Path(__file__).parent; out=[]; warn=[]
for n in ("1.txt","2.txt"):
    cur=None
    for ln in (H/n).read_text(encoding="utf-8").splitlines():
        ln=ln.strip()
        if not ln: continue
        if ln[0]=="@":
            p=ln[1:].split("|"); assert len(p)==7,ln
            a,b=map(int,p[4].split()); assert a<=b,ln
            cur={"id":p[0],"t":p[1],"a":"" if p[2]=="-" else p[2],"f":p[3],"y":[a,b],"s":p[5],"sk":p[6].split(";"),"b":{}}; out.append(cur)
        else:
            m=re.match(r"([dfec]): (.+)",ln); assert m,ln
            assert m[2].count("[")==m[2].count("]"),ln
            cur["b"][m[1]]=m[2].strip()
for o in out:
    assert set(o["b"])==set("dfec"),o["id"]
    for k,v in o["b"].items():
        c=len(re.findall(r"\[",v))
        if c<2: warn.append((o["id"],k,c))
ids=[o["id"] for o in out]; assert len(ids)==len(set(ids)),"repetidas"
(H/"../../data/comentarios.js").write_text("window.ARTE_COM="+json.dumps(out,ensure_ascii=False,separators=(",",":"))+";\n",encoding="utf-8")
print(len(out),"obras;",sum(len(re.findall(r"\[",v)) for o in out for v in o["b"].values()),"claves; avisos",warn)

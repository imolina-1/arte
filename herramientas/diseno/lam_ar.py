# láminas de Historia del Arte: una obra por tema y una por sección, recortadas de las imágenes de la propia web
import json,os,re
from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')); os.makedirs('img/lam',exist_ok=True)
f=lambda n:f'img/obras/{n}.webp'
IM=dict(re.findall(r'"id":"(o-[^"]+)"[^{}]*?"img":"([^"]+)"',open('data/obras.js',encoding='utf-8').read()))
def crop(p,W,H,cx=.5,cy=.5,z=1):
    im=Image.open(p).convert('RGB'); w,h=im.size; r=min(w/W,h/H)/z; cw,ch=W*r,H*r; x=max(0,min(w-cw,cx*w-cw/2)); y=max(0,min(h-ch,cy*h-ch/2)); return im.crop((int(x),int(y),int(x+cw),int(y+ch))).resize((W,H),Image.LANCZOS)
T={1:('o-cariatides',.5,.4),2:('o-panteon-cupula',.5,.5),3:('o-catacumba-cubiculo',.5,.4),4:('o-pantocrator-cefalu',.5,.3),5:('o-escalada-arcos',.5,.5),6:('o-mezquita-interior',.5,.45),7:('o-silos-capitel',.35,.4),8:('o-sainte-chapelle-roseton',.5,.45),9:('o-nacimiento-venus',.5,.4),10:('o-santo-entierro',.5,.5),11:('o-baldaquino',.5,.35),12:('o-bodegon-zurbaran',.5,.5),13:('o-quitasol',.45,.4),14:('o-sagrada-familia',.5,.4),15:('o-grande-jatte',.55,.45),16:('o-alegria-vivir',.5,.5),17:('o-guggenheim-bilbao',.5,.5)}
for n,(i,x,y) in T.items(): crop(IM[i],1200,750,x,y).save(f'img/lam/t{n}.webp',quality=76,method=6)
S={'glosario':('o-mocarabes',.5,.5),'comentario':('o-primavera',.55,.45),'esquema':('o-entrega-llaves',.5,.6),'examen':('o-leccion-anatomia',.5,.35),'terminos':('o-leon-vidrieras',.5,.5),'simulacro':('o-hilanderas',.5,.5),'test':('o-bar-folies',.5,.35),'fichas':('o-noche-estrellada',.5,.35),'repaso':('o-moulin-galette',.45,.5),'juegos':('o-jugadores-cartas',.5,.45),'clasif':('o-derbi-epsom',.55,.55),'progreso':('o-arando-nivernais',.5,.55)}
for n,(i,x,y) in S.items(): crop(IM[i],1100,460,x,y).save(f'img/lam/s-{n}.webp',quality=76,method=6)

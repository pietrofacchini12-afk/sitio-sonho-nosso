# Monta o atlas de objetos (obj.png + obj.json) a partir das folhas LPC copiadas em assets/
import json, os
import numpy as np
from PIL import Image
A=os.path.join(os.path.dirname(__file__),'..','assets')+'/'
def L(f): return Image.open(A+f).convert('RGBA')
def crop(f,b): return L(f).crop(b) if isinstance(f,str) else f.crop(b)
def trim(im):
  bb=im.getbbox(); return im.crop(bb) if bb else im
def hue(im,dh=0,ds=1,dv=1,mask=None):
  a=np.array(im).astype(np.float32); rgb=a[...,:3]/255
  hsv=np.array(Image.fromarray((rgb*255).astype(np.uint8)).convert('HSV')).astype(np.float32)
  m=np.ones(hsv.shape[:2],bool) if mask is None else mask(hsv)
  hsv[...,0]=np.where(m,(hsv[...,0]+dh*255)%255,hsv[...,0]); hsv[...,1]=np.where(m,np.clip(hsv[...,1]*ds,0,255),hsv[...,1]); hsv[...,2]=np.where(m,np.clip(hsv[...,2]*dv,0,255),hsv[...,2])
  out=np.array(Image.fromarray(hsv.astype(np.uint8),'HSV').convert('RGB')); a[...,:3]=out
  return Image.fromarray(a.astype(np.uint8),'RGBA')
red=lambda h:((h[...,0]<18)|(h[...,0]>235))&(h[...,1]>110)
S={}
# ---------- árvores ----------
TB={'oak1':(128,0,224,128),'oak2':(224,0,320,128),'oakTall':(320,0,416,150),'bushTree':(416,0,512,110),'oakTall2':(416,110,512,240),
    'dark1':(128,256,224,384),'dark2':(224,256,320,384),'darkTall':(320,256,416,400),'pine1':(128,384,224,500),'pine2':(224,384,320,500),'pine3':(320,410,416,520),'pineTall':(416,350,512,500),'dead':(0,260,96,400),'stump':(20,430,70,470)}
for k,b in TB.items():
  S['t_'+k]=trim(crop('trees_summer.png',b)); S['w_'+k]=trim(crop('trees_winter.png',b))
green=lambda h:(h[...,0]>40)&(h[...,0]<130)&(h[...,1]>60)
for k in ('oak1','oak2','bushTree'):
  S['ipeY_'+k]=hue(S['t_'+k],dh=-.145,ds=1.3,dv=1.4,mask=green); S['ipeP_'+k]=hue(S['t_'+k],dh=-.36,ds=.62,dv=1.45,mask=green)
S['shadow_tree']=trim(crop('trees_summer.png',(0,10,96,60)))
# ---------- plantas ----------
for i,(x,y) in enumerate([(0,0),(32,0),(64,0),(96,0),(128,0),(160,0)]):
  S[f'bush{i}']=trim(crop('plants_summer.png',(x,y,x+32,y+32))); S[f'wbush{i}']=trim(crop('plants_winter.png',(x,y,x+32,y+32)))
for k,b in {'tallgrass':(355,0,380,53),'tallgrass2':(386,0,413,53),'grassS':(263,23,285,51),'fern':(99,77,154,128),'fernBig':(160,76,247,128),'cypress':(2,70,31,127),'lily':(386,74,410,90),'lily2':(419,74,444,91),'reed':(456,69,469,87),'berry':(197,3,221,32)}.items():
  S[k]=trim(crop('plants_summer.png',b)); S['w'+k]=trim(crop('plants_winter.png',b))
for k,b in {'rockBig':(130,3,189,57),'rockMed':(129,71,158,95),'rockS':(163,77,190,91),'rockFlat':(64,65,122,95),'rockL':(130,131,189,185),'rockLs':(129,199,158,223)}.items(): S[k]=trim(crop('rocks.png',b))
for i in range(9): S[f'flowers{i}']=trim(crop('flowers.png',(32*i,0,32*i+32,32))); S[f'flower{i}']=trim(crop('flowers.png',(32*i,96,32*i+32,128)))
for r in range(10):
  for c in range(9): S[f'wf{r}_{c}']=trim(crop('wildflowers_summer.png',(c*16,r*16,c*16+16,r*16+16)))
# ---------- plantações (estágios 0..4, item 5) ----------
CC={'tomate':0,'batata':1,'cenoura':2,'alface':3,'pimenta':4,'pepino':5,'milho':6}
for k,c in CC.items():
  for s in range(5): S[f'crop_{k}{s}']=trim(crop('crops.png',(c*32,s*64,c*32+32,s*64+64)))
  S[f'item_{k}']=trim(crop('crops.png',(c*32,320,c*32+32,384)))
for s in range(5):
  S[f'crop_uva{s}']=hue(S[f'crop_pimenta{s}'],dh=-0.22,dv=.8,mask=red)
  S[f'crop_morango{s}']=S[f'crop_pimenta{s}']
  S[f'crop_abobora{s}']=hue(S[f'crop_tomate{s}'],dh=.06,ds=1.1,mask=red)
  S[f'crop_melancia{s}']=S[f'crop_pepino{s}']
S['item_uva']=hue(S['item_pimenta'],dh=-0.22,dv=.8,mask=red); S['item_abobora']=hue(S['item_tomate'],dh=.06,mask=red)
# ---------- casas ----------
S['farmhouse']=L('house_a.png'); 
blue=lambda h:(h[...,1]<90)&(h[...,2]<150)
S['farmhouse2']=hue(L('house_a.png'),dh=-.12,ds=2.6,dv=1.2,mask=lambda h:(h[...,1]<80)&(h[...,2]<120))
hb=L('house_b.png'); hc=L('house_c.png')
S['shop_b0']=hb; S['shop_c0']=hc
roof_b=lambda h:np.arange(h.shape[0])[:,None]<np.full(h.shape[:2],0)+130
S['shop_b1']=hue(hb,dh=.55,ds=.8); S['shop_b2']=hue(hb,dh=.25,ds=.7)
S['shop_c1']=hue(hc,dh=.5,ds=1.0); S['shop_c2']=hue(hc,dh=.3,ds=.8)
# igreja: capela de tijolos (casa B ampliada) com torre branca
from PIL import ImageDraw
body=hb.resize((240,240),Image.NEAREST)
ch=Image.new('RGBA',(240,330))
wallcol=Image.new('RGBA',(52,84),(240,236,228,255)); d=ImageDraw.Draw(wallcol)
for yy in range(6,84,8): d.line([(1,yy),(50,yy)],fill=(222,216,206,255))
d.rectangle([0,0,51,83],outline=(140,128,120,255)); d.rectangle([19,26,32,52],fill=(55,40,36,255)); d.ellipse([18,18,33,34],fill=(55,40,36,255)); d.ellipse([20,8,31,19],fill=(250,246,236,255),outline=(90,80,70,255))
ch.alpha_composite(wallcol,(94,46))
roofpt=hb.crop((44,0,148,66)).resize((68,44),Image.NEAREST)
ch.alpha_composite(roofpt,(86,8))
d=ImageDraw.Draw(ch); d.rectangle([118,0,121,14],fill=(240,200,60,255)); d.rectangle([113,4,126,7],fill=(240,200,60,255))
ch.alpha_composite(body,(0,90))
S['church']=ch
S['stained']=trim(L('windows.png').crop((0,0,48,80)))
S['archdoor']=trim(L('arch_door.png').crop((0,0,64,96)))
# ---------- cama ----------
bed=Image.new('RGBA',(64,96)); hbd=Image.open('/tmp/eliza/Objects/Furniture/Beds/Beds, Double Headboards.png').convert('RGBA')
mat=Image.open('/tmp/eliza/Objects/Furniture/Beds/Beds, Double Mattresses.png').convert('RGBA')
blk=Image.open('/tmp/eliza/Objects/Furniture/Beds/Beds, Double C.png').convert('RGBA')
bed.alpha_composite(hbd.crop((0,0,64,32)),(0,0)); bed.alpha_composite(mat.crop((64,18,128,90)),(0,16)); bed.alpha_composite(mat.crop((0,22,64,40)),(0,20))
S['bed']=bed; S['blanket']=blk.crop((128,64,192,128)); S['blanket2']=blk.crop((0,128,64,192))
# ---------- móveis ----------
F={'chair':('chairs.png',(3,0,29,32)),'stool':('chairs.png',(164,11,188,32)),'tableRound':('table.png',(0,0,64,32)),'tableBig':('table.png',(104,16,184,128)),'tableLow':('table.png',(8,35,56,60)),
 'lampFloor':('lamps.png',(132,68,156,117)),'lampTable':('lamps.png',(4,2,28,51)),'lampArc':('lamps.png',(0,64,31,116)),'plantPot':('planter.png',(128,10,160,84)),'flowerPot':('planter.png',(97,0,127,32)),'vasePot':('planter.png',(98,48,126,84)),'planterBox':('planter.png',(0,3,96,84)),
 'fridge':('fridge.png',(32,2,64,64)),'oven':('oven.png',(0,9,32,50)),'tv':('tv.png',(134,5,218,57)),'tvStand':('tv.png',(32,85,64,96)),'sink':('sink.png',(5,197,27,231)),'shelf':('shelf.png',(0,11,96,31)),'bookcase':('shelf.png',(176,0,208,96)),
 'desk':('desk.png',(67,80,125,115)),'wardrobe':('desk.png',(198,0,250,90)),'vanity':('vanity.png',(5,14,61,79)),'mirror':('mirror.png',(14,2,53,64)),'fireplace':('fireplace.png',(1,16,95,88)),'fireplace2':('fireplace.png',(108,15,180,85)),
 'clock':('clock.png',(7,22,25,93)),'endtable':('endtable.png',(6,3,26,27)),'streetlamp':('streetlamp.png',(7,4,25,84)),'present1':('presents.png',(36,1,62,32)),'present2':('presents.png',(3,5,26,27)),'present3':('presents.png',(100,4,123,32)),'present4':('presents.png',(131,6,157,32)),
 'laptop':('laptop.png',(6,6,25,28)),'bouquet':('vase.png',(135,34,154,49)),'vaseFl':('vase.png',(133,69,155,94)),'fountain':('fountain.png',(0,0,64,80)),'xmasTree':('xmas_tree.png',(4,4,89,118)),
 'signBig':('signpost.png',(12,0,91,96)),'sign1':('signpost.png',(1,0,31,32)),'scarecrow':('signpost.png',(96,3,128,64)),
 'fenceH':('fence.png',(32,64,64,96)),'fenceL':('fence.png',(0,64,32,96)),'fenceR':('fence.png',(64,64,96,96)),'fenceV':('fence.png',(96,32,128,64)),'fenceV0':('fence.png',(96,0,128,32)),'fenceV1':('fence.png',(96,64,128,96)),
 'sofaFront':('sofa.png',(0,16,96,56)),'sofaBack':('sofa.png',(160,64,256,96)),'sofaBack2':('sofa.png',(320,64,416,96)),'sofaFront2':('sofa.png',(320,16,416,56)),
 'counter':('counter.png',(48,140,192,186)),'counterV':('counter.png',(6,0,58,154)),'wardrobe2':('dresser.png',(33,6,95,46)),'dresser':('dresser.png',(161,6,223,46)),
 'painting0':('paintings.png',(0,0,64,64)),'wreath':('xmas_wall.png',(6,6,26,28)),'garland':('xmas_wall.png',(13,32,85,54)),'garlandLong':('xmas_wall.png',(0,64,128,86)),'curtain':('curtains.png',(0,32,96,96)),'rug':('rugs.png',(0,64,160,128)),'rug2':('rugs.png',(0,0,160,64)),
}
for k,(f,b) in F.items(): S[k]=trim(crop(f,b)) if not k.startswith('fence') else crop(f,b)
EX={'crate':('Furniture/Crate.png',(0,0,32,32)),'crateIso':('Furniture/Crate.png',(0,32,32,64)),'crateS':('Furniture/Crate.png',(64,32,96,64)),'barrel':('Furniture/Barrel.png',(0,0,32,64)),'straw':('Small Items/Hay & Straw.png',(64,0,128,96)),'hayG':('Small Items/Hay & Straw.png',(0,0,64,96))}
for k,(f,b) in EX.items(): S[k]=trim(Image.open('/tmp/eliza/Objects/'+f).convert('RGBA').crop(b))
# ---------- empacotar ----------
items=sorted(S.items(),key=lambda kv:-kv[1].height)
W=1024; x=y=0; rowh=0; idx={}
for k,im in items:
  if x+im.width+1>W: x=0; y+=rowh+1; rowh=0
  idx[k]=[x,y,im.width,im.height]; x+=im.width+1; rowh=max(rowh,im.height)
H=y+rowh; atl=Image.new('RGBA',(W,H))
for k,im in items: atl.alpha_composite(im,tuple(idx[k][:2]))
atl.save(A+'obj.png',optimize=True); json.dump(idx,open(A+'obj.json','w'),separators=(',',':'))
print('obj',W,H,len(idx))

# Gera os atlas de arte do jogo a partir dos pacotes LPC (ver CREDITS.md)
import json, os, shutil
from PIL import Image
LPC='/tmp/lpcgen/spritesheets/'; PAL='/tmp/lpcgen/palette_definitions/'
EL='/tmp/eliza/'; FV='/tmp/FreedomValley/assets/images/'
OUT=os.path.join(os.path.dirname(__file__),'..','assets')
items=[l.strip() for l in open(os.path.join(os.path.dirname(__file__),'lpc_items.txt')) if l.strip()]
# ---------- personagens ----------
def find(p,a):
  for f in (f'{LPC}{p}/{a}.png', f'{LPC}{p}/{a}/white.png'):
    if os.path.exists(f): return f
sheets=[]
for p in items:
  for a in ('walk','sit'):
    f=find(p,a)
    if f: sheets.append((p,a,Image.open(f).convert('RGBA')))
# empacotamento por prateleiras: walk 576x256, sit 192x256
W=2304; x=y=0; rowh=0; idx={}
pos=[]
for p,a,im in sheets:
  if x+im.width>W: x=0; y+=rowh; rowh=0
  pos.append((x,y)); idx.setdefault(p,{})[a]=[x,y]; x+=im.width; rowh=max(rowh,im.height)
H=y+rowh
# divide em 2 atlas para não passar de 4096 px
atlas=[Image.new('RGBA',(W,4096)) for _ in range((H+4095)//4096)]
for (p,a,im),(x,y) in zip(sheets,pos):
  k=y//4096
  if (y%4096)+im.height>4096: raise SystemExit('quebra de atlas no meio da linha, ajustar')
  atlas[k].alpha_composite(im,(x,y%4096)); idx[p][a]=[k,x,y%4096]
for k,a in enumerate(atlas):
  bb=a.getbbox(); a=a.crop((0,0,W,bb[3]))
  a.save(f'{OUT}/chars{k}.png',optimize=True)
pal={m:json.load(open(f'{PAL}{m}/{m}_ulpc.json')) for m in ('hair','cloth','body','eye')}
json.dump({'idx':idx,'pal':pal,'n':len(atlas)},open(f'{OUT}/chars.json','w'),separators=(',',':'))
print('chars atlas', len(atlas), H, len(sheets))
# ---------- folhas copiadas inteiras ----------
copy={
 'terrain_summer.png':EL+'Terrain/terrain_summer.png','terrain_winter.png':EL+'Terrain/terrain_winter.png',
 'trees_summer.png':EL+'Terrain/trees_summer.png','trees_winter.png':EL+'Terrain/trees_winter.png',
 'plants_summer.png':EL+'Terrain/plants_summer.png','plants_winter.png':EL+'Terrain/plants_winter.png',
 'wildflowers_summer.png':EL+'Terrain/wildflowers_summer.png','flowers.png':EL+'Terrain/flowers.png',
 'tilled_soil.png':EL+'Terrain/tilled_soil.png','rocks.png':EL+'Terrain/Rocks, Grasslands.png',
 'house_a.png':EL+'Structure/Structures/Brick House A.png','house_b.png':EL+'Structure/Structures/Brick House B.png',
 'house_c.png':EL+'Structure/Structures/Paneled House A.png','fountain.png':EL+'Structure/Misc/Fountain A.png',
 'fence.png':EL+'Structure/Fences/Plain Fence A.png','bridge.png':EL+'Structure/Bridges/Wood Bridge A - Rails.png',
 'walls.png':EL+'Structure/Walls/Painted Walls.png','wood_floor.png':EL+'Structure/Floor/Wood Floor A.png',
 'tile_floor.png':EL+'Structure/Floor/Tile B.png','herring.png':EL+'Structure/Floor/Herringbone A.png','awnings.png':EL+'Structure/Windows/Window Awnings A.png',
 'windows.png':EL+'Structure/Windows/Ornamental Windows A.png','arch_door.png':EL+'Structure/Doors/64x64px Arched Doors/Arched Double Doors A.png',
 'bed.png':EL+'Objects/Furniture/Beds/Beds, Double.png','xmas_tree.png':EL+'Objects/Furniture/Christmas Tree.png',
 'fridge.png':EL+'Objects/Furniture/Fridge.png','oven.png':EL+'Objects/Furniture/Oven, Modern.png',
 'tv.png':EL+'Objects/Furniture/TV, Widescreen.png','counter.png':EL+'Objects/Furniture/Countertop.png',
 'dresser.png':EL+'Objects/Furniture/Dresser.png','mirror.png':EL+'Objects/Furniture/Mirror, Standing.png',
 'fireplace.png':EL+'Objects/Furniture/Fireplace.png','shelf.png':EL+'Objects/Furniture/Shelf.png',
 'desk.png':EL+'Objects/Furniture/Desk, Office.png','vanity.png':EL+'Objects/Furniture/Desk, Vanity.png',
 'table.png':EL+'Objects/Furniture/Table, Ornate Wood.png','sofa.png':EL+'Objects/Furniture/Seating/Sofa, Casual A.png',
 'chairs.png':EL+'Objects/Furniture/Seating/Chair, Dining A.png','planter.png':EL+'Objects/Furniture/Planter.png',
 'lamps.png':EL+'Objects/Furniture/Lighting, Floor.png','clock.png':EL+'Objects/Furniture/Clock, Grandfather.png',
 'sink.png':EL+'Objects/Furniture/Sink, Pedestal.png','endtable.png':EL+'Objects/Furniture/End Table.png',
 'streetlamp.png':EL+'Objects/Furniture/Lighting, Outdoors.png','presents.png':EL+'Objects/Small Items/Presents.png',
 'paintings.png':EL+'Objects/Wall Items/Paintings, Landscape.png','xmas_wall.png':EL+'Objects/Wall Items/Christmas Wall Decor.png',
 'curtains.png':EL+'Objects/Wall Items/Curtains.png','rugs.png':EL+'Objects/Furniture/Rugs/Rainbow Rug.png',
 'laptop.png':EL+'Objects/Small Items/Laptop.png','vase.png':EL+'Objects/Small Items/Flowers.png',
 'crops.png':FV+'LPC Farming tilesets magic animations and UI elements/tilesets/plants.png',
 'farming.png':FV+'LPC Farming tilesets magic animations and UI elements/tilesets/farming_fishing.png',
 'chicken.png':FV+'LPC style farm animals/chicken_walk.png','cow.png':FV+'LPC style farm animals/cow_walk.png',
 'sheep.png':FV+'LPC style farm animals/sheep_walk.png','pig.png':FV+'LPC style farm animals/pig_walk.png',
 'dog.png':FV+'LPC bears deer lions and more/combined creature spritesheets/dog, shiba 48x48 (Sevarihk).png',
 'signpost.png':FV+'LPC Signposts graves line cloths and scare crow/signpost-outsidestuff.png',
}
for k,v in copy.items(): shutil.copy(v,f'{OUT}/{k}')
print('copied',len(copy))

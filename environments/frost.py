# FROST — The Blue Reliquary: polar expedition camps within a fractured crystal geode.
# Factory field controls ice-floor ridges; Factory points place field stations linked by the MST trail.
ice=mat('91d6ed',.18,.18); deep=mat('286a91',.24,.18); crystal=mat('4eb8e4',.16,.22); bright=mat('b7efff',.12,.15); snow=mat('e4f2f2',.82); shadow=mat('213d55'); canvas=mat('c84075',.55); saffron=mat('e5a343'); teal=mat('39a8a2'); black=mat('29323a'); lamp=mat('a4f4ff',.3,0,2.1); rockmat=mat('587e94')
def fh(x,y): return -.25+noise(x,y)*1.2 + .18*sin(x*.14)*cos(y*.16)
terrain(-38.5,38.5,-23.5,60,100,92,fh,'a8c8d0')
# broad fractured frozen pool plates, thin raised rims and cracks
for iy in range(9):
 for ix in range(15):
  x=-34+ix*4.8+random.uniform(-.25,.25); y=-20+iy*4.8+random.uniform(-.3,.3); z=fh(x,y)
  rock((x,y,z+.08),(2.55,2.45,.15),random.choice([ice,deep,bright]),1)
  if random.random()<.48:
   line([(x-1.5,y-.6,z+.18),(x-.3,y+.1,z+.2),(x+.5,y+.05,z+.17),(x+1.6,y+1,z+.18)],.035,bright)
# back wall and towering fractured blue crystal spires. hand-built faceted tapered forms
for k in range(17):
 x=-36+k*4.5+random.uniform(-1,1); y=18+random.uniform(-2.3,3.2); z=fh(x,y)
 h=random.uniform(8,21); w=random.uniform(1.2,3.4); d=random.uniform(1.2,3.3)
 # tilted hexagonal prism vertices, tapered to sharp tip
 ang0=random.uniform(0,1)
 verts=[]
 for zz,ww in [(0,w),(h*.55,w*.72),(h*.82,w*.4)]:
  for j in range(6):
   a=ang0+j*pi/3; verts.append((x+cos(a)*ww+zz*.06,y+sin(a)*d*ww/w,z+zz))
 verts.append((x+h*.13,y,z+h))
 faces=[]
 for level in range(2):
  for j in range(6): faces.append((level*6+j,level*6+(j+1)%6,(level+1)*6+(j+1)%6,(level+1)*6+j))
 for j in range(6): faces.append((12+j,12+(j+1)%6,18))
 faces.append(tuple(range(6)))
 mesh(verts,faces,random.choice([deep,crystal,bright]))
 # seam highlight and inner luminous vein
 if k%2==0:
  line([(x-w*.3,y-d*.5,z+.3),(x,y-d*.52,z+h*.45),(x+h*.13,y,z+h)],.055,lamp)
# distant canyon wall of pale ice fins, layered behind the main crystal wall
for k in range(25):
 x=-38+k*3.2+random.uniform(-.7,.7); y=random.uniform(39,54); z=fh(x,y)
 h=random.uniform(10,23); w=random.uniform(.8,2.1)
 mesh([(x-w,y,z),(x+w,y,z),(x+w*.55,y,z+h*.68),(x+w*.22,y,z+h),(x-w*.3,y,z+h*.52)],[(0,1,2,4),(2,3,4)],random.choice([ice,bright,deep]))
# nearer floor shards framing composition
for i in range(40):
 x=random.uniform(-36,36); y=random.uniform(-19,12); z=fh(x,y); h=random.uniform(1,7)
 rock((x,y,z+h*.45),(random.uniform(.3,1.2),random.uniform(.4,1.3),h),random.choice([ice,deep,crystal]),1)
# Factory point based expedition camps; colorful A-frame canvas tents with ridge poles
colors=[canvas,saffron,teal]
for point_idx,(u,v) in enumerate(F['points']):
 x=(u-.5)*66; y=(v-.5)*35-1; z=fh(x,y)
 # little equipment platform and tent base
 box((x,y,z+.18),(5.0,4.1,.35),shadow,bevel=.18)
 box((x,y,z+.4),(3.6,2.8,.25),snow,bevel=.12)
 # two triangular fabric sides
 c=colors[point_idx%3]
 mesh([(x-1.8,y-1.35,z+.55),(x+1.8,y-1.35,z+.55),(x,y-1.35,z+2.7),(x-1.8,y+1.35,z+.55),(x+1.8,y+1.35,z+.55),(x,y+1.35,z+2.7)],[(0,1,2),(3,5,4)],c)
 # end panels and contrasting doorway
 mesh([(x-1.8,y-1.35,z+.55),(x,y-1.35,z+2.7),(x,y+1.35,z+2.7),(x+1.8,y+1.35,z+.55)],[(0,1,2,3)],c)
 box((x,y-1.37,z+1.1),(.8,.1,1.1),shadow,bevel=.04)
 rod((x,y,z+.55),(x,y,z+2.9),.07,black,n=8)
 line([(x-2,y,z+.5),(x,y,z+2.9),(x+2,y,z+.5)],.055,bright)
 # crates, fuel drums, survey poles, warm lantern
 for j in range(3):
  xx=x+random.choice([-2.7,2.7]); yy=y+random.uniform(-1.7,1.7)
  box((xx,yy,z+.35),(.75,.7,.7),random.choice([saffron,black,teal]),bevel=.06)
 point((x+2.2,y-1.6,z+1.2),45,'ffb251',.7)
 # three explorers checking a lamp and instruments among the field tents
 if point_idx in [1,5,9]:
  ex=x+3.5; ey=y-.1; ez=fh(ex,ey)
  # insulated suit, helmet, pack and articulated arms/legs
  ball((ex,ey,ez+1.25),(.48,.38,.75),saffron,12)
  ball((ex,ey,ez+2.1),.38,bright,12)
  ball((ex,ey-.32,ez+2.13),(.24,.12,.17),black,10)
  box((ex-.48,ey+.05,ez+1.25),(.32,.3,.7),teal,bevel=.08)
  for side in [-1,1]:
   rod((ex+side*.24,ey,ez+1.55),(ex+side*.42,ey-.12,ez+.85),.13,saffron,n=8)
   rod((ex+side*.12,ey,ez+.65),(ex+side*.22,ey-.15,ez+.08),.12,black,n=8)
  rod((ex+.45,ey-.25,ez+1.3),(ex+.7,ey-.5,ez+1.7),.045,black,n=8)
  point((ex+.7,ey-.5,ez+1.75),22,'ffb251',.2)
 # thin survey antenna flag
 rod((x-2.4,y+1.3,z),(x-2.4,y+1.3,z+3.8),.035,black,n=8)
 line([(x-2.4,y+1.3,z+3.5),(x-1.6,y+1.3,z+3.1),(x-2.4,y+1.3,z+2.8)],.08,c)
# linked trail between sites, Factory MST guides rope route with luminous trail markers
for i,j in F['tree']:
 x1,y1=F['points'][i]; x2,y2=F['points'][j]
 ax=(x1-.5)*66; ay=(y1-.5)*35-1; bx=(x2-.5)*66; by=(y2-.5)*35-1
 pts=[]
 for t in range(15):
  q=t/14; x=ax+(bx-ax)*q; y=ay+(by-ay)*q
  pts.append((x,y,fh(x,y)+.32+.09*sin(q*pi*8)))
 line(pts,.055,bright)
 for q in [.15,.4,.65,.9]:
  x=ax+(bx-ax)*q;y=ay+(by-ay)*q
  point((x,y,fh(x,y)+.55),18,'78dfff',.3)
# foreground scientist beside an illuminated ice-core survey rig
ex,ey=4,-10; ez=fh(ex,ey)
box((ex+1,ey,ez+.45),(2.1,1.2,.8),black,bevel=.12)
for xoff in [-.65,.65]: rod((ex+1+xoff,ey-.65,ez+.08),(ex+1+xoff,ey+.65,ez+.08),.07,deep,n=8)
box((ex+1,ey,ez+1.08),(1.45,.75,.35),teal,bevel=.08)
rod((ex+1,ey,ez+1.25),(ex+1,ey,ez+3.2),.07,black,n=8)
point((ex+1,ey,ez+3.3),35,'83f0ff',.4)
ball((ex,ey,ez+1.25),(.48,.4,.72),saffron,12)
ball((ex,ey,ez+2.08),.36,bright,12)
ball((ex,ey-.32,ez+2.1),(.22,.1,.15),black,10)
box((ex-.5,ey+.08,ez+1.25),(.3,.3,.68),teal,bevel=.06)
for side in [-1,1]:
 rod((ex+side*.23,ey,ez+1.55),(ex+side*.42,ey-.12,ez+.83),.12,saffron,n=8)
 rod((ex+side*.12,ey,ez+.65),(ex+side*.22,ey-.14,ez+.08),.12,black,n=8)
# ridge snow drifts and wind-sculpted ribs
for i in range(24):
 x=random.uniform(-36,36); y=random.uniform(-21,16); z=fh(x,y)
 rock((x,y,z+.25),(random.uniform(1.5,4),random.uniform(.6,1.4),random.uniform(.25,.7)),snow,1)
# small ice pinnacles / crystal clusters around foreground pool
for x,y in [(-25,-15),(24,-14),(-16,4),(19,7)]:
 z=fh(x,y)
 for j in range(5):
  xx=x+random.uniform(-1.5,1.5); yy=y+random.uniform(-1.3,1.3); h=random.uniform(1.4,4.5)
  rod((xx,yy,z),(xx+random.uniform(-.35,.35),yy,z+h),random.uniform(.15,.38),random.choice([crystal,bright,deep]),r2=.015,n=6)
# low misty colored pools, glacial fissure bands
for i in range(8):
 x=random.uniform(-30,30); y=random.uniform(-19,9); z=fh(x,y)
 box((x,y,z+.015),(random.uniform(2,6),.09,.035),deep,rot=(0,0,random.uniform(-.7,.7)))
world('7197ad',.38)
sun((-.55,-.25,1),3.2,'d9f2ff',.2)
area((-12,-5,27),(0,7,4),3800,20,'b4eaff')
area((20,8,16),(0,4,3),2200,12,'8bcfff')
for x,y in [(-23,-9),(0,-15),(22,-6)]: point((x,y,3),65,'64dcff',2.2)
camera((30,-51,19),(0,3,7),lens=47)

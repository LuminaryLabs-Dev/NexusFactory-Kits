# VAULT — The Sunken Choir: overgrown cloister on a drowned limestone terrace.
# Factory field sets floor relief; Factory point network locates ruined chapel bays and garden beds.
W,H=77,47
stone=mat('8b7862'); pale=mat('c0a784'); dark=mat('403b36'); moss=mat('536744'); vine=mat('35513a'); leaf=mat('71834d'); gold=mat('d9a654',.4,.1); glass=mat('f0d18b',.3,0,1.6); soil=mat('514a37'); water=mat('324b4a',.22,.25)
def vh(x,y): return .45 + noise(x,y)*2.5 + .15*math.sin(x*.17+y*.12)
terrain(-38.5,38.5,-23.5,58,100,92,vh,'615746')
# sunken flagstone nave following points; stepped perimeter and joints
for iy in range(11):
 for ix in range(17):
  x=-31+ix*3.85; y=-15+iy*3.05; z=vh(x,y)
  if y<8:
   box((x,y,z+.13),(3.7,2.9,.26), '766b59',rot=(0,0,random.uniform(-.025,.025)),bevel=.1)
# distant cypress grove and broken hill silhouettes behind the cloister
for i in range(26):
 x=random.uniform(-37,37); y=random.uniform(27,48); z=vh(x,y)
 h=random.uniform(8,17); rw=random.uniform(.5,1.1)
 rod((x,y,z),(x,y,z+h),rw*.45,'3c4b3c',n=8)
 for tier in range(4):
  zz=z+h*(.28+tier*.16); rr=rw*(2.7-tier*.43)
  # faceted, swept bough skirts
  mesh([(x-rr,y,zz),(x+rr,y,zz),(x,y-rr*.8,zz+1.9),(x,y+rr*.8,zz+1.9)],[(0,1,2),(1,3,2),(3,0,2),(0,3,1)],'394b3c')
# low retaining walls, broken blocks
for side in [-1,1]:
 for k in range(15):
  x=-35+k*4.8; y=side*19.5; z=vh(x,y)
  if random.random()<.16: continue
  box((x,y,z+1.0),(4.5,1.15,2.0),'756650',rot=(0,0,random.uniform(-.025,.025)),bevel=.16)
# repeated cloister columns and pointed double arch ribs, columns vary in survival
# front to back walkways make strong depth; open central sanctuary
for row_y in [-11,1,13]:
 for idx,x in enumerate([-29,-18,-7,4,15,26]):
  y=row_y; z=vh(x,y)
  height=9.0+.9*sin((idx+1)*1.7+row_y)
  # bases, clustered shafts, capitals
  box((x,y,z+.45),(2.2,2.0,.9),pale,bevel=.18)
  for dx in [-.45,0,.45]:
   rod((x+dx,y,z+.8),(x+dx,y,z+height-.7),.31,stone,n=12)
  box((x,y,z+height-.45),(2.35,2.15,.9),pale,bevel=.16)
  # pointed ogive arch joining columns to next bay (two slim ribs)
  if idx<5:
   x2=x+11; z2=vh(x2,y); height2=9.0+.9*sin((idx+2)*1.7+row_y)
   for yy in [y-.45,y+.45]:
    # pointed pair of quadratic polylines, apex high
    pts=[]
    for t in range(13):
     u=t/12; xx=x+(x2-x)*u; zc=(z+height)*(1-u)+(z2+height2)*u + 3.3*math.sin(math.pi*u)
     pts.append((xx,yy,zc))
    line(pts,.24,pale)
   # spandrel infill as vertical ribs and small lancet tracery
   rod((x,y-.45,z+height-.15),(x2,y-.45,z2+height2-.15),.19,stone,n=8)
   for u in [.25,.5,.75]:
    xx=x+11*u; top=(z+height)*(1-u)+(z2+height2)*u+3.3*math.sin(math.pi*u)
    line([(xx,y-.45,(z+height)*(1-u)+(z2+height2)*u-.15),(xx,y-.45,top-.25)],.095,stone)
  # remains of roof: a few collapsed rafters
  if random.random()<.48:
   rod((x,y,z+height),(x+5,y+random.uniform(-1,1),z+height+1.4),.3,dark,n=8)
# deep apse at rear: tall recessed pointed window with glowing panes, buttresses
for side in [-1,1]:
 x=side*7; y=17; z=vh(x,y)
 box((x,y,z+5),(2.0,1.4,10),stone,bevel=.12)
 for dx in [-1.5,1.5]:
  box((x+dx,y,z+5),(1.0,2.6,10.5),pale,bevel=.12)
# central luminous lancet stained light behind apse
for j in range(3):
 x=(j-1)*2.0; z=vh(x,18)
 box((x,18,z+5.4),(1.55,.32,8.4),glass,bevel=.5)
 line([(x,17.7,z+1.2),(x,17.7,z+9.2)],.09,gold)
# apse pointed outline
for xsgn in [-1,1]:
 line([(xsgn*3,17.5,2),(0,17.5,14)],.18,pale)
# chipped altar, steps and shallow reflecting pool
for i in range(4): box((0,10+i*1.4,1.1+i*.28),(11-2*i,1.5,.55),pale,bevel=.1)
box((0,15,3.1),(6,2,2.5),'74604c',bevel=.25)
for x in [-22,22]:
 box((x,-4,.8),(8,6,.22),water,bevel=.2)
 for j in range(3): rock((x+random.uniform(-3,3),-4+random.uniform(-2,2),1),(.7,.35,.22),moss)
# clustered broken masonry / rubble at edges and near nave
for i in range(90):
 x=random.uniform(-36,36); y=random.choice([random.uniform(-22,-15),random.uniform(14,22)]) if i<55 else random.uniform(-17,15)
 z=vh(x,y); rock((x,y,z+.25),(random.uniform(.4,1.3),random.uniform(.4,1.0),random.uniform(.25,.7)),random.choice([stone,pale,dark]),1)
# planters and luxuriant vines; factory 12 points anchor garden islands
for point_idx,(u,v) in enumerate(F['points']):
 x=(u-.5)*65; y=(v-.5)*37; z=vh(x,y)
 # stone raised garden ring
 for a in range(10):
  ang=a*2*pi/10; xx=x+2.0*cos(ang); yy=y+1.3*sin(ang)
  rock((xx,yy,z+.45),(.72,.55,.48),stone,1)
 # bushes and flowering herbs
 for j in range(12):
  xx=x+random.uniform(-1.8,1.8); yy=y+random.uniform(-1.1,1.1)
  ball((xx,yy,z+random.uniform(.5,1.2)),random.uniform(.35,.75),random.choice([moss,leaf,vine]),10)
  if j%4==0: ball((xx,yy,z+1.1),.12,gold,8)
# ivy drapes over columns as curling slender stems and leaf clusters
for x in [-29,-18,-7,4,15,26]:
 for y in [-11,1,13]:
  z=vh(x,y)
  pts=[]
  for k in range(18):
   t=k/17; pts.append((x+1.1*sin(t*9),y-.8,z+1+8*t))
  line(pts,.065,vine)
  for k in range(4,18,2):
   xx,yy,zz=pts[k]
   for s in [-1,1]: ball((xx+s*.45,yy,zz),(.34,.2,.16),random.choice([moss,leaf]),10)
# bronze hanging lanterns and floor-level carved rosettes for close approach detail
for x in [-24,-13,-2,9,20]:
 for y in [-5,7]:
  z=vh(x,y)+7.6
  line([(x,y,z+1.5),(x,y,z)],.045,dark)
  box((x,y,z-.3),(.45,.45,.65),gold,bevel=.12)
  ball((x,y,z-.25),.14,glass,10)
for x in [-28,-18,-8,8,18,28]:
 y=-17; z=vh(x,y)+.28
 for a in range(8):
  ang=a*pi/4
  ball((x+.34*cos(ang),y+.34*sin(ang),z),(.18,.18,.045),pale,8)
 ball((x,y,z+.02),.15,gold,8)
# hanging vines across selected bays and flowering shrubs
for k in range(32):
 x=random.uniform(-33,33); y=random.choice([-10,2,14]); z=vh(x,y)+random.uniform(7,10)
 pts=[(x,y,z),(x+random.uniform(-1,1),y,z-1.7),(x+random.uniform(-2,2),y,z-3.8)]
 line(pts,.06,vine)
 for q in range(4): ball((pts[1][0]+random.uniform(-.45,.45),y,pts[1][2]+random.uniform(-.8,.8)),.2,leaf,8)
# tiny votive points illuminate foreground
for x in [-26,-13,13,26]:
 for y in [-14,5]:
  point((x,y,2),25,'f3b65d',1.4)
world('77828b',.48)
sun((-.65,-.35,1),4.0,'f7d39a',.13)
area((-12,-8,28),(0,4,5),5200,17,'ffd788')
area((23,13,19),(0,2,6),2800,12,'e7dbbc')
camera((30,-39,15),(0,3,7),lens=50)

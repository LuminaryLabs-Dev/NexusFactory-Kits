# SHrine — autumn garden on a miniature island, NexusFactory-driven
# Uses F['points'] for grove placement, F['tree'] for stepping-stone paths,
# F field noise for shoreline terraces and tree/pavilion elevation.
# Stage provides bpy, math/random/Vector, mat/box/ball/rock/rod/mesh/line/terrain/world/sun/area/point/camera.

# Palette
moss=mat('34483A'); moss2=mat('53654A'); moss3=mat('778056'); earth=mat('665044'); stone=mat('8C8170'); stone2=mat('B3A28A'); darkwood=mat('342722'); wood=mat('684334'); vermilion=mat('B83F2C'); gold=mat('C89B53',.4,.35); roof=mat('263D3B'); roof2=mat('3E5A52'); water=mat('347680',.18,.16); waterlight=mat('9AC6B6',.22,.08); maple1=mat('A93D24'); maple2=mat('D06A2F'); maple3=mat('E2A04A'); maple4=mat('763526'); cream=mat('D6C7A9'); lanternmat=mat('D58A45',.25,.1,1.1); koiwhite=mat('F3E3C7'); koired=mat('C55132')

def gheight(x,y):
    d=hypot(x/17,(y+1)/7.3)
    return -1.45+min(1,max(0,(d-.84)/.16))*.70+min(1,max(0,(d-1.02)*3))*(.6*noise(x,y)+.10*sin(x*.21+y*.13))

# broad island garden, softly rolling, as a single grid
terrain(-70,70,-54,54,256,212,gheight,moss,True)
# distant nested topography and sculptural stone shore shelves
for x,y,r in [(-30,14,6),(29,15,7),(-33,-12,5),(32,-10,6)]:
    rock((x,y,gheight(x,y)-.15),(r,r*.73,1.05),moss2,2)
# winding garden paths: warm gravel segments, connected by factory MST edges
pathmat=mat('C7B694',.9)
def pathseg(x1,y1,x2,y2,w=.9):
    d=math.hypot(x2-x1,y2-y1); a=math.atan2(y2-y1,x2-x1)
    ob=box(((x1+x2)/2,(y1+y2)/2,gheight((x1+x2)/2,(y1+y2)/2)+.12),(d,w,.12),pathmat,rot=(0,0,a),bevel=.12)
    return ob
# flowing promenade from entrance across bridge to pavilion
for a,b in [((-34,-17),(-21,-15)),((-21,-15),(-12,-12)),((-12,-12),(-7,-8)),((13,12),(28,17)),((-7,-8),(-4,-4))]: pathseg(*a,*b,1.25)
# factory-grown stepping-stone paths, deterministic and visibly driven by tree edges
pts=F['points']; edges=F['tree']
P=[]
for i,(u,v) in enumerate(pts):
    x=(u-.5)*66; y=(v-.5)*38
    # retain far garden points clear of reflecting pond and pavilion
    if abs(x)<18 and abs(y)<8: y += 10 if y>=0 else -10
    P.append((x,y))
    # Factory field lifts individual garden nodes into gentle terraces
    z=gheight(x,y)
    rock((x,y,z+.1),(1.5,.75,.28),stone if i%2 else stone2,1)
for i,j in edges:
    x1,y1=P[i]; x2,y2=P[j]
    # stone beads along MST edge make the supplied graph legible as a garden trail
    steps=max(3,int(math.hypot(x2-x1,y2-y1)/3))
    for k in range(1,steps):
        t=k/steps; x=x1*(1-t)+x2*t; y=y1*(1-t)+y2*t
        if abs(x)<14 and abs(y)<7: continue
        rock((x,y,gheight(x,y)+.08),(.72,.48,.20),stone2 if k%3==0 else stone,1)

# reflective kidney-shaped pond, dark teal plane with sculpted natural bank
cx,cy=0,-1.0
verts=[(cx,cy,-.84)]
N=80
for i in range(N):
    a=2*math.pi*i/N
    wob=1+.045*math.sin(a*5)+.025*math.sin(a*9+1)
    verts.append((cx+17.0*math.cos(a)*wob,cy+7.3*math.sin(a)*wob,-.84))
faces=[(0,i+1,(i+1)%N+1) for i in range(N)]
mesh(verts,faces,water)
# outer bank ribbons made from layered flattened stones
for i in range(46):
    a=2*math.pi*i/46; wob=1+.04*math.sin(a*5)
    x=cx+17.7*math.cos(a)*wob; y=cy+8.0*math.sin(a)*wob
    rock((x,y,gheight(x,y)+.12), (1.2,.68,.38), stone if i%3 else stone2,1)
# highlights as subtle ripples
for x,y,L in [(-9,-3,2.6),(-5,1,1.7),(8,-2,2.1),(11,1,1.1),(-12,0,1.1)]:
    line([(x-L,y,-.72),(x,y+.10,-.72),(x+L,y,-.72)],.035,waterlight)
# vermilion arched bridge crosses the short axis of the pond, seen in elevation
for i in range(19):
    y=cy-8.0+i*.89
    z=-.55+2.0*(1-((y-cy)/8.35)**2)
    box((0,y,z),(2.25,.98,.26),vermilion,bevel=.09)
    for xx in (-.86,.86): ball((xx,y,z+.15),.065,gold,10)
for side in (-1,1):
    rail=[]
    for i in range(29):
        y=cy-8.3+i*(16.6/28); z=-.40+2.0*(1-((y-cy)/8.35)**2)
        rail.append((side*1.28,y,z+.83))
    line(rail,.14,vermilion)
    low=[]
    for i in range(29):
        y=cy-8.3+i*(16.6/28); z=-.40+2.0*(1-((y-cy)/8.35)**2)
        low.append((side*1.25,y,z+.3))
    line(low,.075,gold)
    for i in range(13):
        y=cy-7.8+i*1.3; z=-.40+2.0*(1-((y-cy)/8.35)**2)
        rod((side*1.22,y,z-.10),(side*1.22,y,z+.9),.09,vermilion,n=10)
        ball((side*1.22,y,z+.92),.11,gold,12)
# golden koi and white koi: unmistakable fish silhouettes, tails/fins
for x,y,scale,ma in [(-6,-2.7,1.2,koired),(4,1.6,.95,koiwhite),(9,-1.8,.75,koired),(-10,1.4,.7,koiwhite)]:
    z=-.72
    ball((x,y,z),(.88*scale,.32*scale,.16*scale),ma,16)
    ball((x+.68*scale,y,z),(.22*scale,.22*scale,.18*scale),gold if ma==koired else koired,12)
    # fan tail using paired little tapered fins
    rod((x-.7*scale,y,z),(x-1.22*scale,y+.36*scale,z+.02),.22*scale,ma,.015*scale,8)
    rod((x-.7*scale,y,z),(x-1.22*scale,y-.36*scale,z+.02),.22*scale,ma,.015*scale,8)
    ball((x+.80*scale,y-.11*scale,z+.1*scale),.045,mat('201B18'),8)

# Elegant open pavilion on a high rear terrace
px,py=4.2,12.8; pz=gheight(px,py)+.55
# stone dais and floating steps
box((px,py,pz),(13.5,9.8,.8),stone,bevel=.35)
box((px,py,pz+.43),(12.6,8.9,.28),darkwood,bevel=.12)
for y in (7.2,8.0):
    box((px,y,pz+.26),(5.6,.8,.35),stone2,bevel=.08)
# lacquered perimeter beams, columns with gold foot collars
box((px,py-.25,pz+3.5),(12.4,.45,.38),darkwood,bevel=.07)
box((px,py+3.95,pz+3.5),(12.4,.45,.38),darkwood,bevel=.07)
box((px-5.95,py+1.85,pz+3.5),(.45,8,.38),darkwood,bevel=.07)
box((px+5.95,py+1.85,pz+3.5),(.45,8,.38),darkwood,bevel=.07)
for x in (px-5.55,px+5.55):
  for y in (py-3.25,py+3.15):
    rod((x,y,pz+.65),(x,y,pz+5.1),.22,vermilion, .19,12)
    rod((x,y,pz+.85),(x,y,pz+1.03),.29,gold, .29,12)
    ball((x,y,pz+5.12),.24,gold,12)
# central ornamental screen and benches
box((px,py+3.15,pz+2.25),(6.6,.18,2.6),wood,bevel=.05)
for i in range(7):
    x=px-2.7+i*.9
    box((x,py+3.0,pz+2.25),(.09,.10,2.35),gold,bevel=.025)
for x in (px-2.7,px+2.7):
    box((x,py-2.2,pz+1.35),(3.5,.55,.48),wood,bevel=.12)
    for xx in (x-1.4,x+1.4): box((xx,py-2.2,pz+.95),(.24,.45,.62),darkwood,bevel=.06)
# sweeping Japanese hip roof built in layered eaves and facets, ridge finials
# layered broad roof planes as nested sloped timber/teal surfaces
# the pitched roof silhouette stays open above the pavilion, preserving its courtyard and columns
# pitched roof ribs rise into ridge; layered ridge cap
for side in (-1,1):
    for yy in range(8):
      y=py-3.55+yy*1.02
      rod((px-6.3,y,pz+5.18),(px,y,pz+6.55),.075,darkwood, .07,8)
      rod((px,y,pz+6.55),(px+6.3,y,pz+5.18),.075,darkwood, .07,8)
    # turned-up tips at corners
    for sx in (-1,1):
      rod((px+sx*6.3,py+side*3.55,pz+5.18),(px+sx*6.8,py+side*3.9,pz+5.6),.13,roof2,.04,10)
# colored roof field
for side in (-1,1):
    # sloping slabs give strong dark silhouette
    verts=[]; faces=[]
    for y in (py-3.8,py+3.8):
        for xx,zz in [(px-6.2,pz+5.35),(px,pz+6.55),(px+6.2,pz+5.35)]: verts.append((xx,y,zz))
    faces=[(0,1,4,3),(1,2,5,4)]
    mesh(verts,faces,roof2)
box((px,py,pz+6.62),(1.0,8.6,.3),roof,bevel=.12)
# eave fascia and edge-end caps
for sx in (-1,1):
  for yy in (py-3.8,py+3.8):
    box((px+sx*6.2,yy,pz+5.22),(.38,.38,.7),vermilion,bevel=.08)
# curved roof ornaments on ends / finials
for sx in (-1,1):
    rod((px+sx*6.3,py,pz+5.35),(px+sx*7.1,py,pz+5.85),.16,gold,.03,10)
rod((px,py,pz+6.67),(px,py,pz+7.45),.12,gold,.025,10)
ball((px,py,pz+7.455),.22,gold,12)

# maples: grove nodes from factory points plus perimeter framing trees
# canonical branching with richly colored clustered canopy, vary height using sampled field
# Spread the Factory control nodes around the garden's outer grove so their
# placement remains legible without the seeded points merging into one crown mass.
forest=[]
for i,(u,v) in enumerate(pts):
    a=2*math.pi*((u+.6180339*v+.071*i)%1.0)
    rr=25.5+(v-.5)*5.0
    forest.append((rr*math.cos(a),rr*.68*math.sin(a)))
forest += [(-29,-5),(-32,8),(28,-3),(31,9),(-25,18),(24,19),(-28,-18),(26,-18)]
for idx,(x,y) in enumerate(forest):
    # sidestep pond interior and pavilion's sightline
    if (x/18)**2+((y-cy)/8)**2<1.15: continue
    if abs(x-px)<8 and abs(y-py)<7: continue
    nh=noise(x,y); h=5.8+abs(nh)*3.7+(idx%3)*.65; trunk=mat('594031')
    z=gheight(x,y)
    rod((x,y,z),(x-.24,y+.12,z+h*.60),.30, trunk,.17,10)
    # exposed branch structure
    for k in range(5):
        a=2*math.pi*k/5 + idx*.31
        bx=x-.15+math.cos(a)*h*.25; by=y+.10+math.sin(a)*h*.20
        bz=z+h*(.39+.04*(k%2))
        rod((x-.16,y+.08,bz-.15),(bx,by,z+h*.77),.13,trunk,.06,8)
    # foliage lobes overlap into asymmetric fire cloud
    for k in range(11):
        a=2*math.pi*k/11+idx*.53
        rr=(.8+(k%4)*.29)*h*.22
        xx=x+math.cos(a)*rr; yy=y+math.sin(a)*rr*.76
        zz=z+h*(.68+.12*math.sin(a*2)+.035*(k%3))
        ma=[maple1,maple2,maple3,maple4][(idx+k*3)%4]
        ball((xx,yy,zz),(1.15+(k%2)*.35,1.0,.94+(k%3)*.16),ma,12)
    ball((x,y,z+h*.88),(1.65,1.45,1.2),[maple1,maple2,maple3][idx%3],12)
# low clipped shrubs and ornamental grass clumps around the perimeter
for i in range(38):
    a=i*2.399
    x=31*math.cos(a); y=18*math.sin(a)
    if (x/19)**2+((y-cy)/8.5)**2<1.3: continue
    rock((x,y,gheight(x,y)+.45),(1.45,.9,.65),moss2 if i%2 else moss3,2)
    for j in range(3):
        xx=x+(j-1)*.48
        rod((xx,y,gheight(x,y)+.25),(xx+.25,y+.3,gheight(x,y)+1.15+(j%2)*.2),.09,moss3,.008,7)
# lanterns along path, stone pedestals and warm luminous core
for x,y in [(-24,-14),(-15,-11),(-4,-8),(14,10),(25,15),(13,-13)]:
    z=gheight(x,y)
    box((x,y,z+.55),(.65,.65,1.1),stone,bevel=.08)
    box((x,y,z+1.2),(.95,.95,.18),stone2,bevel=.06)
    box((x,y,z+1.67),(.7,.7,.75),darkwood,bevel=.06)
    for dx in (-.30,.30): box((x+dx,y,z+1.67),(.08,.08,.62),gold)
    box((x,y,z+1.67),(.42,.08,.5),lanternmat)
    box((x,y,z+2.10),(1.05,1.05,.18),stone2,bevel=.06)
    box((x,y,z+2.29),(.68,.68,.2),roof,bevel=.10)
# accent stone torii at the entry
for x in (-29,-24):
    rod((x,-17,gheight(x,-17)),(x,-17,5.2),.32,vermilion,.25,12)
box((-26.5,-17,4.9),(7.2,.62,.58),vermilion,bevel=.18)
box((-26.5,-17,4.3),(6.5,.38,.25),darkwood,bevel=.08)
# lighting and composition
world('253C47',.3)
sun((-5,-8,11),3.0,'FFE0B2',.20)
area((2,-14,25),(0,0,0),4200,12,'FFD6A0')
area((-23,-3,12),(0,2,1),2600,10,'9EC9D3')
area((10,18,16),(0,3,2),3000,9,'FF9B57')
point((px,py,pz+3),110,'FFB55D',1.5)
camera((33,-47,33),(0,-1,3.6),48,ortho=46)

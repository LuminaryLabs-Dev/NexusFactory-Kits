# Sunlit desert citadel; Factory points lay out districts and MST gates/streets.
sand=mat('D9A75E',.95); pale=mat('F2D29A',.9); terr=mat('B65B36',.82); terr2=mat('873D2E',.85); cream=mat('EAC98C',.8); shadow=mat('54382E',.88); blue=mat('277B82',.28,.2); gold=mat('D6A34D',.42,.5); cloth=mat('D84833',.82); teal=mat('246E69',.8); dark=mat('28262A',.8)
# dunes roll from foreground to far horizon; field noise shapes every ridge
def dune_h(x,y):
    h=-1.8+1.3*math.sin(y*.12+x*.025)+.5*math.sin(x*.17-y*.06)+noise(x,y)*1.45
    d=hypot((x+8)/6.3,(y+14)/4.7)
    f=min(1,max(0,(d-1.04)*2))
    return (-2.60+min(1,max(0,(d-.75)*4))*.84)*(1-f)+f*h
terrain(-39,39,-25,27,170,125,dune_h,sand,True)
# Factory points define district cores, expressed in world coordinates.
centers=[]
for i,(u,v) in enumerate(F['points']): centers.append(((u-.5)*45,(v-.5)*22))
# masonry structures: tower tiers, stepped sloping walls, parapets
for i,(cx,cy) in enumerate(centers):
    if i % 3: continue
    ground=dune_h(cx,cy)
    # terraced citadel plinth with staggered courses
    for tier in range(4):
        w=7.6-tier*1.05; depth=6.2-tier*.84; z=ground+tier*.82
        box((cx,cy,z+.38),(w,depth,.76),terr if (i+tier)%3 else terr2,bevel=.08)
    # corner towers of varying heights, stepped crown
    for dx,dy,ht in [(-2.9,-2.3,5.8),(2.9,-2.3,4.6),(-2.9,2.3,5.0),(2.9,2.3,6.6)]:
        tx=cx+dx; ty=cy+dy
        for t in range(4):
            s=1.12-t*.12
            box((tx,ty,ground+1+t*.92),(2*s,2*s,.95),terr2 if t%2 else terr,bevel=.04)
        box((tx,ty,ground+4.9+ht*.10),(1.85,1.85,.25),gold,bevel=.08)
        # slit windows front-facing
        for zz in (ground+2.2,ground+3.65): box((tx,ty-1.02,zz),(.32,.06,.8),shadow,bevel=.08)
    # dramatic central audience hall
    box((cx,cy,ground+2.6),(4.3,3.3,4.8),cream,bevel=.12)
    # monumental arched entry represented by dark portal and curved archivolt stones
    box((cx,cy-1.72,ground+1.62),(1.45,.12,2.95),shadow,bevel=.04)
    ball((cx,cy-1.8,ground+3.05),(.74,.1,.76),terr,20)
    box((cx,cy-1.82,ground+2.28),(1.45,.14,1.4),shadow)
    for side in (-1,1):
        box((cx+side*.94,cy-1.76,ground+1.7),(.33,.32,3.35),gold,bevel=.05)
        for zz in (ground+.4,ground+3.05,ground+3.65): box((cx+side*.94,cy-1.77,zz),(.56,.34,.14),pale)
    box((cx,cy-1.8,ground+3.88),(2.35,.35,.28),gold,bevel=.05)
    # flanking roofs and banner poles
    for dx in (-1.65,1.65):
        ball((cx+dx,cy,ground+5.25),(.68,.68,.55),terr2,12)
        rod((cx+dx,cy,ground+5.6),(cx+dx,cy,ground+8.3),.045,gold)
        sign=mesh([(cx+dx,cy,ground+8.1),(cx+dx+1.3,cy+.08,ground+7.75),(cx+dx,cy+.15,ground+7.35)],[(0,1,2)],cloth if dx<0 else teal)
    # crenellations on perimeter
    for j in range(12):
        ang=j*math.tau/12; xx=cx+3.5*math.cos(ang); yy=cy+2.8*math.sin(ang)
        box((xx,yy,ground+3.8),(.42,.42,.48),cream,bevel=.04)
    # market awnings and clustered dwellings below citadel
    for k in range(3):
        hx=cx+random.uniform(-7.5,7.5); hy=cy+random.uniform(-6.6,6.6); h=dune_h(hx,hy)
        if abs(hx-cx)<4 and abs(hy-cy)<3: continue
        ww=random.uniform(.8,1.55); hh=random.uniform(1.4,2.5)
        box((hx,hy,h+hh*.5),(ww*2,ww*1.5,hh),cream if k%3 else terr,bevel=.12)
        box((hx,hy-ww*.8,h+hh+.12),(ww*2.5,ww*.55,.18),cloth if k%2 else teal,rot=(0,0,random.uniform(-.3,.3)))
        box((hx,hy-ww*.76,h+.55),(.38,.06,.9),shadow,bevel=.03)
# Factory MST links establish caravan streets and gate markers between districts.
for a,b in F['tree']:
    p=centers[a]; q=centers[b]; pts=[]
    for t in (0,.25,.5,.75,1):
        x=p[0]*(1-t)+q[0]*t; y=p[1]*(1-t)+q[1]*t
        pts.append((x,y,dune_h(x,y)+.08))
    line(pts,.19,pale)
    for t in (.2,.8):
        x=p[0]*(1-t)+q[0]*t; y=p[1]*(1-t)+q[1]*t; z=dune_h(x,y)
        box((x,y,z+1.1),(.5,.5,2.2),terr2)
        box((x,y,z+2.35),(.85,.85,.25),gold)
# palms in oasis pockets and market squares
for i in range(36):
    x=random.uniform(-34,34); y=random.uniform(-18,20); z=dune_h(x,y)
    if hypot((x+8)/6.3,(y+14)/4.7)<1 or noise(x,y)<-.28: continue
    rod((x,y,z),(x+.15,y,z+3.5),.17,trunk if 'trunk' in globals() else shadow)
    for j in range(7):
        a=j*math.tau/7; ex=x+.15+1.55*math.cos(a); ey=y+1.2*math.sin(a)
        side=.28
        verts=[(x+.15,y,z+3.15),(x+.15+.55*math.cos(a)-side*math.sin(a),y+.45*math.sin(a)+side*math.cos(a),z+3.43),(ex,ey,z+3.75),(x+.15+.55*math.cos(a)+side*math.sin(a),y+.45*math.sin(a)-side*math.cos(a),z+3.43)]
        mesh(verts,[(0,1,2),(0,2,3)],teal)
# pale processional causeway with embedded gold waystones gives a foreground lead-in
for j in range(14):
    y=-22+j*1.2; x=-2.5+0.18*j
    z=dune_h(x,y)+.10
    box((x,y,z), (2.0,.72,.12), pale, rot=(0,0,.035), bevel=.08)
    if j%3==0: rock((x-1.25,y,z+.12),(.16,.16,.18),gold,1)
# oasis basin in foreground
ball((-8,-14,-2.01),(6.3,4.7,.035),blue,64)
for i in range(11):
    x=-14+i*0.8; rock((x,-12+random.uniform(-1.5,1.5),dune_h(x,-12)+.22),(.25,.17,.3),gold,1)
# far mesas provide full horizon silhouette
for i in range(10):
    x=-42+i*9; y=28+random.uniform(0,3); base=dune_h(x,y); top=base+4+noise(x,y)*.6
    rock((x,y,base+1.8), (6.4,2.8,2.6), terr2 if i%2 else terr, 1)
    rock((x+2,y-.15,base+3.3), (2.3,1.8,1.7), terr if i%2 else terr2, 1)
world('8DB9C7',.65)
sun((-8,-12,18),3.1,'FFE0AC',.16)
area((-14,-20,16),(0,0,2),2100,14,'FFE0BC')
area((20,8,11),(0,0,3),1300,10,'FFEAD0')
camera((23,-40,14),(0,-1,4),51)

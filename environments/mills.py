# MILLS — Tulip country at golden hour
# Factory field height shapes the countryside; point anchors position farmsteads and MST edges guide lanes.
world('BCD9EE',.65)
grass=mat('88A957',.88); deepgrass=mat('547944',.88); pathmat=mat('CFB88A',.9)
water=mat('64A9A5',.3); brick=mat('A95635',.82); brick2=mat('D08B57',.8)
roof=mat('51484C',.72); ivory=mat('F2E5C5',.58); wood=mat('624B34',.7); sail=mat('F6E9C9',.65)
red=mat('D8394B',.48); yellow=mat('F4C43D',.5); pink=mat('E8729A',.5); purple=mat('8651A0',.5); white=mat('F4EBDD',.5)
leaf=mat('326D44',.8); gold=mat('FFCB76',.35,glow=.4)
def zf(x,y): return -1.4+noise(x,y)*2.7+.014*y+.25*sin(x*.08-y*.06)
terrain(-65,65,-48,48,91,67,zf,grass)
# Rolling quilt ridges in the far countryside, tree copses and canal ribbon.
for i in range(52):
    x=random.uniform(-38,38); y=random.uniform(9,24); z=zf(x,y)
    ball((x,y,z+random.uniform(1.5,3.8)),(random.uniform(2,5),random.uniform(1.5,3),random.uniform(2,4)),deepgrass if i%3 else grass,12)
# Canal snakes from left to right, edged with grassy banks.
pts=[]
for i in range(18):
    x=-39+i*4.6; y=10+2.2*sin(i*.42); pts.append((x,y,zf(x,y)+.06))
line(pts,1.15,water)
for side in [-1,1]:
    line([(x,y+side*1.1,zf(x,y)+.12) for x,y,_ in pts],.16,deepgrass)
# village lanes connect the seeded Factory point network using the supplied MST.
for a,b in F['tree']:
    p=F['points'][a]; q=F['points'][b]
    x1,y1=(p[0]-.5)*72,(p[1]-.5)*40; x2,y2=(q[0]-.5)*72,(q[1]-.5)*40
    line([(x1,y1,zf(x1,y1)+.06),((x1+x2)/2,(y1+y2)/2,zf((x1+x2)/2,(y1+y2)/2)+.06),(x2,y2,zf(x2,y2)+.06)],.13,pathmat)
# windmill architecture: tapered masonry body, belt courses, cap, balcony, four framed sails.
def windmill(x,y,s=1):
    z=zf(x,y); h=11*s; r0=2.45*s; r1=1.65*s
    # tapered octagonal tower with banded masonry courses
    n=12; verts=[]; faces=[]
    for zz,rr in [(0,r0),(.12*h,r0*.94),(.75*h,r1*1.08),(.94*h,r1)]:
        for j in range(n):
            a=2*pi*j/n; verts.append((x+rr*cos(a),y+rr*sin(a),z+zz))
    for k in range(3):
        for j in range(n):
            a=k*n+j; b=k*n+(j+1)%n; faces.append((a,b,b+n,a+n))
    mesh(verts,faces,brick,False)
    for frac,rr in [(.14,r0*.93),(.51,r0*.75),(.77,r1*1.08)]:
        # bright projecting limestone bands
        rod((x,y,z+frac*h),(x,y,z+frac*h+.12*s),rr,ivory,r2=rr*.96,n=12)
    # conical cap and finial
    rod((x,y,z+h*.89),(x,y,z+h*1.08),r1*.92,roof,r2=.06*s,n=12)
    rod((x,y,z+h*1.06),(x,y,z+h*1.16),.07*s,wood,r2=.015*s)
    # balcony ring supported by brackets
    rod((x,y,z+h*.75),(x,y,z+h*.78),r1*1.28,wood,r2=r1*1.28,n=12)
    for j in range(12):
        a=2*pi*j/12; rod((x+1.24*r1*cos(a),y+1.24*r1*sin(a),z+h*.67),(x+1.24*r1*cos(a),y+1.24*r1*sin(a),z+h*.76),.045*s,wood,r2=.045*s,n=5)
    # front door with inset dark arch approximation and side windows
    box((x,y-r0*.98,z+1.1*s),(1.35*s,.16*s,2.25*s),wood,bevel=.18*s)
    box((x,y-r0*1.06,z+1.05*s),(.88*s,.06*s,1.62*s),brick2,bevel=.18*s)
    box((x,y-r0*1.11,z+.93*s),(.10*s,.045*s,.08*s),gold,bevel=.025*s)
    for wx in [-.7,.7]:
        box((x+wx*s,y-r0*.98,z+h*.52),(.44*s,.13*s,.85*s),ivory,bevel=.08*s)
        box((x+wx*s,y-r0*1.07,z+h*.52),(.18*s,.04*s,.72*s),wood)
    # hub faces toward viewer; four cross-sails with lattice spars, tapered cloth panels
    hub=(x,y-r1*1.16,z+h*.70); rod((hub[0],hub[1]-.18*s,hub[2]),(hub[0],hub[1]+.25*s,hub[2]),.32*s,wood,r2=.22*s)
    R=6*s
    for j in range(4):
        a=pi/4+j*pi/2; ex=hub[0]+R*cos(a); ez=hub[2]+R*sin(a)
        # main timber spar and lighter parallel leading edge
        rod(hub,(ex,hub[1]-.03*s,ez),.16*s,wood,r2=.055*s,n=8)
        px=-sin(a); pz=cos(a)
        rod((ex,hub[1]-.03*s,ez),(ex+px*.5*s,hub[1]-.03*s,ez+pz*.5*s),.055*s,wood,r2=.025*s,n=6)
        # sails are cloth rectangles, progressively wider toward the tips
        verts=[]
        for t,w in [(0,.22*s),(.22,.48*s),(.84,.84*s),(1,.9*s)]:
            cx=hub[0]+R*t*cos(a); cz=hub[2]+R*t*sin(a)
            verts.extend([(cx+px*w,hub[1]-.12*s,cz+pz*w),(cx-px*w,hub[1]-.12*s,cz-pz*w)])
        faces=[(0,1,3,2),(2,3,5,4),(4,5,7,6)]
        mesh(verts,faces,sail,False)
        for t in [.20,.38,.56,.74,.90]:
            cx=hub[0]+R*t*cos(a); cz=hub[2]+R*t*sin(a); w=(.22+.68*t)*s
            rod((cx-px*w,hub[1]-.16*s,cz-pz*w),(cx+px*w,hub[1]-.16*s,cz+pz*w),.035*s,wood,r2=.025*s,n=5)
        # paired diagonals brace the cloth lattice from spar to sail edge
        for t in [.28,.56,.78]:
            w=(.22+.68*t)*s; cx=hub[0]+R*t*cos(a); cz=hub[2]+R*t*sin(a)
            edge=(cx+px*w,hub[1]-.19*s,cz+pz*w)
            inner=(hub[0]+R*(t-.13)*cos(a)-px*w*.55,hub[1]-.19*s,hub[2]+R*(t-.13)*sin(a)-pz*w*.55)
            rod(inner,edge,.028*s,wood,r2=.02*s,n=5)
# Hero mill placed near center skyline, framed by smaller distant mills.
windmill(6,1,1.18)
# Factory anchor points place each farm; hull locations receive windmills, interior points barns.
for i,p in enumerate(F['points']):
    x=(p[0]-.5)*66; y=(p[1]-.5)*36
    if i in F['hull'] and i%2==0:
        windmill(x,y,random.uniform(.46,.7))
    else:
        z=zf(x,y)
        # long red farmhouses with gabled roofs
        box((x,y,z+1.1),(4.2,2.8,2.2),brick2 if i%2 else brick,bevel=.12)
        # pitched roof as two quads
        mesh([(x-2.4,y-1.65,z+2.05),(x,y-1.65,z+3.45),(x,y+1.65,z+3.45),(x+2.4,y+1.65,z+2.05)],[(0,1,2,3)],roof)
        mesh([(x-2.4,y-1.65,z+2.05),(x+2.4,y+1.65,z+2.05),(x,y+1.65,z+3.45),(x,y-1.65,z+3.45)],[(0,1,2,3)],roof)
        for wx in [-1.2,1.2]:
            box((x+wx,y-1.43,z+1.35),(.5,.09,.7),ivory,bevel=.08)
            box((x+wx,y-1.50,z+1.35),(.065,.04,.65),wood)
            box((x+wx,y-1.50,z+1.35),(.44,.04,.055),wood)
# Tulip fields as long curving strips. Each row uses field noise and Factory sites to alter placement.
colors=[red,yellow,pink,purple,white]
# Several sweeping stripes run toward the distant farm village. Flowers are batched into mesh islands.
for stripe in range(9):
    verts=[]; faces=[]; col=colors[stripe%len(colors)]
    yy=-17+stripe*3.15
    for row in range(5):
        for k in range(43):
            x=-37+k*1.75+random.uniform(-.14,.14)
            y=yy+row*.22+1.2*sin(x*.055+stripe*.45)+random.uniform(-.18,.18)
            # scatter is thinned by the supplied point anchors, opening irregular gaps around farms
            if any((x-(p[0]-.5)*66)**2+(y-(p[1]-.5)*36)**2 < 22 for p in F['points']): continue
            z=zf(x,y); hh=random.uniform(.95,1.4); rr=random.uniform(.32,.48); base=len(verts)
            # narrow stem and six sculpted petals around a bright center
            verts.extend([(x,y,z),(x,y,z+hh*.75),(x,y,z+hh),(x+rr,y,z+hh*.88),(x+rr*.5,y+rr*.86,z+hh*.9),(x-rr*.5,y+rr*.86,z+hh*.9),(x-rr,y,z+hh*.88),(x-rr*.5,y-rr*.86,z+hh*.9),(x+rr*.5,y-rr*.86,z+hh*.9)])
            faces.extend([(base,base+1,base+2),(base+1,base+3,base+2),(base+1,base+4,base+2),(base+1,base+5,base+2),(base+1,base+6,base+2),(base+1,base+7,base+2),(base+1,base+8,base+2)])
    if verts: mesh(verts,faces,col,True)
# Ordered crop furrows between fields emphasize graphic perspective.
for j in range(16):
    y=-19+j*2.35
    line([(x,y+1.15*sin(x*.055+j*.04),zf(x,y)+.035) for x in range(-37,39,3)],.045,deepgrass)
# orchard trees, hedgerow silhouettes, small clustered canopies
for i in range(44):
    x=random.uniform(-37,37); y=random.uniform(7,23); z=zf(x,y); h=random.uniform(2.5,4.6)
    rod((x,y,z),(x,y,z+h),.18,wood,r2=.07,n=7)
    for k in range(3): ball((x+random.uniform(-.9,.9),y+random.uniform(-.8,.8),z+h+random.uniform(-.2,1.1)),random.uniform(.9,1.6),deepgrass if k%2 else grass,10)
# foreground path, dew lights, and a wooden fence at edge of crop.
line([(-36,-18,zf(-36,-18)+.2),(-18,-14,zf(-18,-14)+.2),(0,-13,zf(0,-13)+.2),(18,-16,zf(18,-16)+.2),(37,-19,zf(37,-19)+.2)],.32,pathmat)
for x in range(-32,34,4):
    y=-8+1.1*sin(x*.12); z=zf(x,y)
    rod((x,y,z+.1),(x,y,z+1.15),.07,wood,r2=.07,n=6)
for side in [-1,1]:
    line([(x,-8+1.1*sin(x*.12)+side*.05,zf(x,-8+1.1*sin(x*.12))+.88) for x in range(-32,35,4)],.045,wood)
# warm sunlight and cool sky fill keep the ridgeline legible.
sun((-.55,-.35,1),3.1,'FFD08A',.16)
area((-18,-15,24),(3,0,4),2100,20,'FFE2B5')
area((12,-4,18),(0,0,4),900,18,'B4D8FF')
camera((29,-46,21),(5,0,7),58)

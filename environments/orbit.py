# ORBIT — cinematic orbital solar shipyard. Factory point-cloud determines
# dock-module placement; MST edges determine illuminated cargo/tether lanes;
# factory field noise shapes the spine and habitat-platform height profiles.
# Stage provides bpy, math/random/Vector, mat/box/ball/rock/rod/mesh/line/terrain/world/sun/area/point/camera.
# Deep-space environment uses a deliberate miniature tableau with full-bleed planet backdrop.

steel=mat('354653',.4,.7); steel2=mat('73818A',.36,.7); blacksteel=mat('182632',.3,.75); ceramic=mat('C4C6BD',.42,.25); gold=mat('E4A33E',.28,.65); amber=mat('FF9F37',.22,.2,2.0); cyan=mat('45C8D5',.22,.15,2.5); blue=mat('245C80',.4,.55); white=mat('ECF0E9',.3,.2); planetmat=mat('23425D',.48,.15); planetlit=mat('C48655',.55,.08); night=mat('101827'); star=mat('B8E5F1',.15,0,2.8); green=mat('789B79',.6,.1)
# starfield points are batched tiny octahedra into one mesh
def octa_batch(points,material):
    vs=[]; fs=[]
    for x,y,z,r in points:
        n=len(vs); vs += [(x+r,y,z),(x-r,y,z),(x,y+r,z),(x,y-r,z),(x,y,z+r*1.5),(x,y,z-r*1.5)]
        fs += [(n,n+2,n+4),(n+2,n+1,n+4),(n+1,n+3,n+4),(n+3,n,n+4),(n+2,n,n+5),(n+1,n+2,n+5),(n+3,n+1,n+5),(n,n+3,n+5)]
    mesh(vs,fs,material)

# Vast eclipse-blue planet fills back half of the composition
ball((0,86,-4),(44,44,27),planetmat,48)
# contiguous illuminated ochre equatorial band and polar cap create designed planetary identity
# planet's stratified shell rings are translucent-looking arcs of thin cylinders set into silhouette
for zz,rr,ma in [(-7,45,planetlit),(3,43,blue),(-16,41,night),(12,35,planetlit)]:
    # thin arc segments on facing hemisphere, low polygon count and atmospheric graphic sweep
    pts=[]
    for i in range(36):
        a=-1.15+i*2.3/35
        x=rr*math.sin(a); y=86-rr*math.cos(a); z=zz+1.4*math.sin(a*1.6)
        pts.append((x,y,z))
    line(pts,.32,ma)
# orbital ring plane, as a dramatic giant thin halo behind yard
for r,ma,width in [(42,steel,.55),(39,gold,.17),(35,blacksteel,.32)]:
    pts=[]
    for i in range(121):
        a=2*math.pi*i/120
        pts.append((r*math.cos(a),4+r*.42*math.sin(a),-5 + .08*math.sin(a*3)))
    line(pts,width,ma)

# Main industrial solar yard: immense multi-layer circular dock assembly and radial girders
# Height is sampled from NexusFactory field, producing a slightly buckled adaptable workplane
hbase=lambda x,y: -1.2 + 1.6*noise(x,y)
# segmented ring tracks and luminous service rails
for r,ma,w in [(20,steel2,.56),(18.8,blacksteel,.72),(17.2,gold,.18),(15.9,steel,.52)]:
    pts=[]
    for i in range(97):
        a=2*math.pi*i/96
        x=r*math.cos(a); y=r*math.sin(a)
        pts.append((x,y,hbase(x,y)+.6))
    line(pts,w,ma)
# cored hub
cyl=rod((0,0,-1.2),(0,0,2.7),5.2,blacksteel,4.2,48)
rod((0,0,2.7),(0,0,4.0),3.5,ceramic,2.2,40)
# hub face annuli
a=[]
for i in range(41):
    ang=2*math.pi*i/40; a.append((3.6*math.cos(ang),3.6*math.sin(ang),4.04))
line(a,.28,cyan)
ball((0,0,4.22),(.8,.8,.22),amber,20)
# radial truss spokes, with secondary spars and cable loops
for i in range(12):
    ang=2*math.pi*i/12
    ux,uy=math.cos(ang),math.sin(ang); vx,vy=-uy,ux
    start=(4.2*ux,4.2*uy,.3); end=(20*ux,20*uy,hbase(20*ux,20*uy)+.7)
    rod(start,end,.30,steel2,.12,10)
    for t in (.42,.63,.82):
      x=ux*(4.2+t*15.8); y=uy*(4.2+t*15.8); z=.3+t*(end[2]-.3)
      rod((x-vx*.75,y-vy*.75,z),(x+vx*.75,y+vy*.75,z),.09,gold,.09,8)
      # luminous utility pod on each radius
      if i%2==0 and t==.63: box((x,y,z+.35),(1.7,.8,.7),blacksteel,rot=(0,0,ang),bevel=.15)
# catwalks and segmented solar arrays outside core
for i in range(12):
    ang=2*math.pi*i/12+.18; ux,uy=math.cos(ang),math.sin(ang); vx,vy=-uy,ux
    x,y=24*ux,24*uy; z=hbase(x,y)+1.4
    # trussed satellite gantry
    rod((19*ux,19*uy,.4),(x,y,z),.25,steel2,.12,10)
    # solar panel wings on opposed arms, articulated to catch light
    for side in (-1,1):
        cx=x+side*2.9*vx; cy=y+side*2.9*vy
        box((cx,cy,z),(5.8,3.4,.18),blue,rot=(0,0,ang),bevel=.12)
        # amber rails and fine cell segmentation
        for s in (-1,1):
            rod((cx+s*2.7*vx,cy+s*2.7*vy,z+.13),(cx+s*2.7*vx,cy+s*2.7*vy,z+.13),.08,gold)
        for j in range(1,5):
            offset=-2.4+j*0.96
            line([(cx+offset*ux-1.5*vx,cy+offset*uy-1.5*vy,z+.13),(cx+offset*ux+1.5*vx,cy+offset*uy+1.5*vy,z+.13)],.035,cyan)
        line([(cx-2.6*ux,cy-2.6*uy,z+.14),(cx+2.6*ux,cy+2.6*uy,z+.14)],.055,gold)

# Dock pods distributed using seeded Factory control nodes; each node gets local factory height.
pts=F['points']; P=[]
for i,(u,v) in enumerate(pts):
    # factory normalized coordinates mapped to ring around the station, preserving source distribution
    x=(u-.5)*46; y=(v-.5)*27
    # keep within the station tableau while preserving angular/placement pattern
    rr=math.hypot(x,y)
    if rr<23:
        fac=23/max(rr,0.1); x*=fac; y*=fac
    z=hbase(x,y)+1.3+(i%3)*.25
    P.append((x,y,z))
    # habitat / dock body with solar docking collars and distinct visual identity
    ang=math.atan2(y,x); tangent=ang+math.pi/2
    box((x,y,z),(3.2,2.4,1.65),ceramic,rot=(0,0,tangent),bevel=.28)
    box((x,y,z+1.0),(2.55,1.8,.28),blacksteel,rot=(0,0,tangent),bevel=.12)
    # luminous side windows and collar
    for side in (-1,1):
        xx=x+side*1.2*math.cos(ang); yy=y+side*1.2*math.sin(ang)
        box((xx,yy,z+.2),(.22,.95,.55),cyan,rot=(0,0,tangent),bevel=.04)
    rod((x-1.6*math.cos(ang),y-1.6*math.sin(ang),z),(x-2.45*math.cos(ang),y-2.45*math.sin(ang),z),.63,gold,.63,20)
    # antenna and beacon
    rod((x,y,z+1.0),(x,y,z+2.8),.09,steel2,.035,8)
    ball((x,y,z+2.85),.21,amber,12)
    # alternating cargo containers around every dock
    box((x+2.2*math.cos(ang),y+2.2*math.sin(ang),z-.1),(1.15,.95,.9),steel,rot=(0,0,tangent),bevel=.11)
    box((x-2.2*math.cos(ang),y-2.2*math.sin(ang),z-.1),(1.15,.95,.9),gold,rot=(0,0,tangent),bevel=.11)
# Factory spanning-tree lanes glow as connecting transfer corridors between distinct module docks.
for i,j in F['tree']:
    a=P[i]; b=P[j]
    # slender dashed light corridor follows graph even when long; this documents visible graph
    line([(a[0],a[1],a[2]+.52),(b[0],b[1],b[2]+.52)],.075,cyan)
    # midpoint relay pylon
    x=(a[0]+b[0])*.5; y=(a[1]+b[1])*.5; z=hbase(x,y)+.7
    if math.hypot(x,y)>19:
      rod((x,y,z),(x,y,z+1.2),.10,gold,.04,8)
      ball((x,y,z+1.25),.16,cyan,10)

# foreground drydock berth and a detailed solar clipper, essential scale anchor
# gantry structure on near right edge
for x in (20,27):
    rod((x,-17,-1),(x,-17,10),.32,steel2,.28,12)
    for z in (0,4,8):
      box((x,-17,z),(1.2,1.2,.42),gold,bevel=.1)
for z in (2,7): rod((20,-17,z),(27,-17,z),.27,steel2,.22,10)
# ship hull axis aimed toward center
shipx,shipy=9,-16
box((shipx,shipy,2.3),(10.5,2.1,1.3),ceramic,rot=(0,0,.20),bevel=.3)
# pointed bow & rear engine cluster
rock((shipx-5.6,shipy-.1,2.3),(1.6,1.0,.72),white,2)
for dx in (3.5,4.7):
    rod((shipx+dx,shipy,2.3),(shipx+dx+1,shipy,2.3),.72,blacksteel,.52,20)
    ball((shipx+dx+1.04,shipy,2.3),(.20,.46,.46),cyan,16)
# ship bridge cabin, windows, fins
box((shipx-1.2,shipy,3.4),(2.9,1.55,1.1),steel2,rot=(0,0,.2),bevel=.28)
box((shipx-1.15,shipy-.82,3.45),(1.9,.1,.45),cyan,rot=(0,0,.2),bevel=.06)
for side in (-1,1):
    rod((shipx+1,shipy+side*.7,2.3),(shipx+3.5,shipy+side*3.4,2.35),.09,gold,.07,8)
    box((shipx+4,shipy+side*4.8,2.25),(6.6,3.1,.14),blue,rot=(0,0,.2+side*.13),bevel=.12)
    # panel ribs
    for j in range(1,5):
      line([(shipx+1.5+j*1.1,shipy+side*3.6,2.36),(shipx+1.5+j*1.1,shipy+side*6.0,2.36)],.035,cyan)
# hull markings as small machinery, not typography
for dx in (-3,0,2):
    box((shipx+dx,shipy-1.08,2.26),(1.15,.08,.12),gold,bevel=.03)

# work lights, tether cables and tiny service skiffs
for x,y in [(-14,-20),(-22,-4),(18,11),(0,18)]:
    z=hbase(x,y)+1
    rod((x,y,z),(x,y,z+4),.14,steel2,.10,8)
    for dz in (2,3.6):
      box((x,y,z+dz),(.55,.55,.26),amber,bevel=.06)
# background star field, one mesh with broad depth spread
stars=[]
for i in range(200):
    # spread across background plane with controlled brightness variation
    x=random.uniform(-58,58); y=random.uniform(42,60); z=random.uniform(-28,38)
    stars.append((x,y,z,random.uniform(.045,.14)))
octa_batch(stars,star)
# a few stellar glints, warm beacon-like
for x,y,z in [(-34,46,14),(30,53,-4),(-15,50,-20),(40,48,27)]:
    ball((x,y,z),.28,amber,12)

world('06111F',.22)
sun((-10,-8,13),3.8,'FFD59C',.16)
area((8,-29,26),(0,0,0),6200,19,'9DDAE8')
area((-24,13,18),(0,0,0),5200,16,'FFAA69')
area((20,10,-2),(0,0,0),3400,13,'6789FF')
point((0,0,6),450,'5CCFE4',2)
# Low cinematic camera looks upward through shipyard with ringed world behind.
camera((40,-57,30),(0,4,1.0),43,ortho=68)

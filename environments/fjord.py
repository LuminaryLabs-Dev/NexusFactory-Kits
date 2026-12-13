# Nordic fishing hamlet at blue hour; Factory points govern shoreline settlements.
# F points and MST edges define village centers/paths; field noise controls terrain and waterline.
water=mat('183D53',.24,.22); deep=mat('102C40',.35,.3); snow=mat('D7E4E7',.85); rockm=mat('53636A',.9); rockdark=mat('394B53',.9); pine=mat('183D32',.9); pine2=mat('29483A',.9); trunk=mat('49382B'); red=mat('A43D2E',.75); red2=mat('742B25',.78); roof=mat('302D31',.83); glass=mat('FFC66D',.3,0,2.5); sand=mat('8A8578')
# Land occupies the rear half, with a cove winding toward the viewer.
def land_h(x,y):
    n=noise(x,y)
    shore= -5 + 1.1*math.sin(x*.19)+.65*math.sin(x*.43)+n*1.2
    d=y-shore
    return (-.2+max(0,d)*.045 + 1.1*math.sin(x*.10+y*.11)+n*1.15) if d>0 else -1.62
terrain(-38,38,-23,24,92,68,land_h,snow,True)
# connected layered alpine range; Factory field roughens an unbroken ridge silhouette.
for row in range(3):
    y=19+row*4
    top=[]; bottom=[]; peaks=[]
    for i in range(25):
        x=-88+i*6
        base=land_h(x,y)+.05+row*.9
        z=base+5+3.2*abs(math.sin(i*1.73+row*.8))+random.random()*1.7
        top.append((x,y+2*sin(i*13.5),z)); bottom.append((x,y,-4))
        if i%3==0: peaks.append((x,y-.08,z-.35))
    verts=top+bottom; faces=[]
    for i in range(len(top)-1): faces.append((i,i+1,len(top)+i+1,len(top)+i))
    mesh(verts,faces,rockm if row==0 else (snow if row==2 else rockdark))
    # broken snow facets along high ridges
    for x,y,z in peaks[:0]:
        rock((x,y,z),(.38,.22,.24),snow,1)
# shoreline rocks and wooded slopes; each cluster responds to field height
for i in range(100):
    x=random.uniform(-36,36); y=random.uniform(-4,22)
    h=land_h(x,y)
    if h>-0.4:
        rock((x,y,h+.15),(.35+random.random()*.9,.35+random.random()*.7,.35+random.random()*1.2),rockdark if i%3 else rockm,1)
# cove water mesh
terrain(-40,40,-25,7,70,26,lambda x,y:-1.28+noise(x,y)*.018,water,True)
# reflections: luminous broken streaks at water surface
for i in range(120):
    x=random.uniform(-29,29); y=random.uniform(-18,5)
    if random.random()<.28:
        line([(x,y,-1.18),(x+random.uniform(.12,.6),y,-1.18)],.025,mat('91B4B8',.24,.15,.12))
# Factory points become village clusters; MST links become winding boardwalks.
for idx,(u,v) in enumerate(F['points']):
    cx=(u-.5)*50; cy=-1+(v-.5)*11
    # little pier per village point
    box((cx,cy-2,-.75),(2.6,.42,.25),trunk,bevel=.08)
    for j in range(3):
        bx=cx+(j-1)*2.16; by=cy+random.uniform(-.7,.8)
        z=land_h(bx,by)
        box((bx,by,z+1.1),(1.8,1.7,2.2),red if (idx+j)%3 else red2,bevel=.09)
        # steep gabled roof as prism mesh
        verts=[(bx-1.08,by-.98,z+2.15),(bx,by-.98,z+3.12),(bx+1.08,by-.98,z+2.15),(bx-1.08,by+.98,z+2.15),(bx,by+.98,z+3.12),(bx+1.08,by+.98,z+2.15)]
        mesh(verts,[(0,1,2),(3,5,4),(0,3,4,1),(1,4,5,2),(2,5,3,0)],roof)
        # warm windows and doors
        for side in (-1,1):
            box((bx+side*.42,by-.867,z+1.35),(.33,.04,.48),glass,bevel=.025)
        box((bx,by-.878,z+.55),(.42,.04,.95),trunk,bevel=.03)
        # chimney and snow cap
        box((bx+.56,by+.2,z+2.8),(.25,.26,.82),rockdark)
    # spruce silhouettes around hamlet
    for k in range(5):
        tx=cx+random.uniform(-5,5); ty=cy+random.uniform(-3,3); tz=land_h(tx,ty)
        rod((tx,ty,tz),(tx,ty,tz+2.5),.12,trunk)
        for q in range(4):
            zz=tz+.6+q*.5
            rock((tx,ty,zz),(.72-q*.11,.68-q*.1,.85),pine if q%2 else pine2,1)
# MST edge boardwalks, gently curved over boggy margins
for a,b in F['tree']:
    p=F['points'][a]; q=F['points'][b]
    x1=(p[0]-.5)*50; x2=(q[0]-.5)*50; y1=-1+(p[1]-.5)*11; y2=-1+(q[1]-.5)*11
    pts=[]
    for t in (0,.25,.5,.75,1): pts.append((x1*(1-t)+x2*t,y1*(1-t)+y2*t-.5*math.sin(t*math.pi),-.68))
    line(pts,.075,trunk)
# tiny boats, oars and net posts along cove
for i in range(8):
    x=-26+i*7.3; y=-9-(i%3)*3
    box((x,y,-1.18),(2.2,.64,.34),red2,rot=(0,0,.08),bevel=.1)
    box((x,y,-.97),(1.15,.35,.24),trunk,bevel=.04)
    rod((x-.6,y,-1.0),(x-.65,y-.8,-1.0),.025,sand)
# lighting and camera
world('344D62',.38)
sun((-7,-10,16),2.2,'D6E5FF',.22)
area((1,-10,13),(0,2,1),1700,12,'F0C895')
area((-18,5,10),(0,0,4),1200,9,'8EBCDE')
for idx,(u,v) in enumerate(F['points']):
    point(((u-.5)*50,-1+(v-.5)*11,3),22,'FF9F43',2.4)
camera((23,-35,11),(0,-2,4),54)

# Snow-laden lower forest covers the foot of the mountains.
for i in range(235):
 x=random.uniform(-38,31);y=random.uniform(6,18);z=land_h(x,y)-.18
 h=random.uniform(1.6,6.1)
 rod((x,y,z),(x,y,z+h*.88),.11,trunk,n=7)
 for k in range(3):
  a=z+h*(.14+.21*k);r=h*(.21-.033*k)
  rod((x,y,a),(x,y,a+h*.44),r,pine if k%2 else pine2,.01,8)
  rod((x,y,a+.11*h),(x,y,a+h*.47),r*.8,snow,.01,8)

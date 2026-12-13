# Reef — branching twilight garden. F points seed coral groves; MST edges become
# low reef ridges, so the factory field and graph visibly shape the composition.
water = mat('062c43', .28)
deep = mat('031724', .5)
sand = mat('526f78', .88)
coral_mats = [mat(c, .48) for c in ('ff805e','ffb657','ef4e7b','bd73cb','e7c976','41c5b5','f0d5b1')]
leaf_mats = [mat(c,.68) for c in ('267e78','3eaaa0','175a60','75b8a1')]
glowm = mat('70e9dc',.3,glow=.8)
world('082c42', .35)
def hreef(x,y):
    n=noise(x,y)
    return -1.0 + 1.35*n + .22*sin(x*.36)*cos(y*.24) + .3*math.exp(-((x+26)**2+(y-7)**2)/250)
terrain(-115,115,-105,95,82,68,hreef,sand)
# A distant water column gives the open horizon color instead of a black void.
backlow=mat('0d4258',.8,glow=.22); backhigh=mat('071c35',.8,glow=.12)
box((0,64,22),(300,1,46),backlow)
box((0,64,78),(300,1,70),backhigh)
# Broken far reef crowns in a broad arc, leaving an open aquatic horizon.
for i in range(26):
    x=-48+i*3.8; y=35+2*sin(i*.8); z=hreef(x,y)
    rock((x,y,z+2.2+1.2*sin(i*.61)),(3.2,2.4,3.4+1.6*cos(i*.72)),leaf_mats[i%4],2)
# Factory graph explicitly traces a network of raised reef ribs
for a,b in F['tree']:
    p,q=F['points'][a],F['points'][b]
    x1=(p[0]-.5)*70; y1=2+p[1]*28; x2=(q[0]-.5)*70; y2=2+q[1]*28
    pts=[]
    for k in range(7):
        t=k/6; x=x1+(x2-x1)*t; y=y1+(y2-y1)*t
        pts.append((x,y,hreef(x,y)+.22))
    line(pts,.45,water)
# rounded reef heads and plate corals, placed at factory nodes
for i,p in enumerate(F['points']):
    x=(p[0]-.5)*70; y=2+p[1]*28; z=hreef(x,y)
    rock((x,y,z+.65),(3.1,2.5,1.35),leaf_mats[i%4],2)
    for k in range(5):
        ang=k*1.256+i; xx=x+1.15*cos(ang); yy=y+1.0*sin(ang)
        rock((xx,yy,z+.82+.15*(k%2)),(.85,.72,.25),coral_mats[(i+k)%7],1)
# Hundreds of branching fans and bush corals, concentrated at node groves.
for i,p in enumerate(F['points']):
    x=(p[0]-.5)*70; y=2+p[1]*28; base=hreef(x,y)+.35
    for n in range(5):
        ang=(i*2.4+n*1.57); bx=x+cos(ang)*1.35; by=y+sin(ang)*1.15
        color=coral_mats[(i+n*2)%7]
        if (i+n)%3==0:
            # fan: tapered trunk with diverging graceful arms
            height=3.3+random.random()*2.5
            rod((bx,by,base),(bx+.1*cos(ang),by+.1*sin(ang),base+height*.45),.18,color,.1)
            for branch in range(5):
                t=(branch-2)*.38; ex=bx+cos(ang)*.6+t*1.5; ey=by+sin(ang)*.6+t*.6
                ez=base+height*(.62+random.random()*.16)
                rod((bx+.1*cos(ang),by+.1*sin(ang),base+height*.42),(ex,ey,ez),.105,color,.035)
                for tip in (-1,1):
                    rod((ex,ey,ez),(ex+tip*.23,ey+.12,ez+.55),.055,color,.008)
        else:
            # compact branching staghorn crown
            for branch in range(8):
                a=branch*math.tau/8+ang; length=1.6+random.random()*1.7
                mid=(bx+.35*cos(a),by+.35*sin(a),base+1.0)
                end=(bx+length*cos(a),by+length*sin(a),base+1.8+random.random()*1.1)
                rod((bx,by,base),mid,.12,color,.10); rod(mid,end,.10,color,.045)
                rod(end,(end[0]+.28*cos(a+.4),end[1]+.28*sin(a+.4),end[2]+.7),.045,color,.008)
# Foreground plate coral tiers create a strong cropped frame
for x,y,s in [(-31,-4,1.5),(-24,-2,1.0),(28,-3,1.4),(34,1,1.0),(4,0,.85)]:
    z=hreef(x,y)
    for k in range(4):
        rad=s*(2.4-k*.42); zz=z+.55+k*.55
        rock((x,y,zz),(rad,rad*.84,.25),coral_mats[(k+int(x))%7],1)
# Close-up colonies frame the view as a forest, with broad fans, antler tips,
# and tiered plate caps silhouetted against the clear water beyond.
for ci,(cx,cy,sc) in enumerate([(-25,-4,1.5),(-17,3,1.2),(-8,-2,1.0),(10,-4,1.3),(20,1,1.6),(29,7,1.2)]):
    base=hreef(cx,cy)
    for k in range(8):
        a=k*math.tau/8+ci*.51; x=cx+1.25*cos(a); y=cy+1.0*sin(a)
        hh=(5.0+random.random()*4.5)*sc; color=coral_mats[(ci+k)%7]
        rod((x,y,base),(x+.25*cos(a),y+.15*sin(a),base+hh*.45),.25*sc,color,.15*sc)
        for b in range(4):
            t=(b-1.5)*.47; ex=x+cos(a)*1.2+t*1.25; ey=y+sin(a)*1.2+t*.5
            ez=base+hh*(.55+.08*(b%2))
            rod((x+.15*cos(a),y+.1*sin(a),base+hh*.4),(ex,ey,ez),.16*sc,color,.06*sc)
            rod((ex,ey,ez),(ex+.2*cos(a+.8),ey+.15,ez+1.15*sc),.065*sc,color,.008)
    for tier in range(3):
        rock((cx,cy,base+1.2+tier*.62),(3.8*sc-tier*.52,3.0*sc-tier*.4,.28),coral_mats[(ci+tier+2)%7],1)
# school of iridescent fish, flowing close across the upper middle distance
fishmat=mat('8be2db',.32,metal=.24); gold=mat('ffbd71',.35,metal=.2)
for i in range(95):
    t=i/94; x=-26+52*t+2*sin(i*2.7); y=17+5*sin(t*math.tau*.85)+random.uniform(-2,2); z=18+3.5*sin(t*math.tau)+random.uniform(-1.2,1.2)
    yaw=-.14+.35*cos(t*math.tau)
    # tiny spindle silhouette, forked tail, and eye
    body=ball((x,y,z),(.62,.22,.29),fishmat if i%5 else gold,12)
    body.rotation_euler[1]=-.16*sin(i)
    tail=mesh([(x-.38,y,z),(x-.72,y,z+.26),(x-.72,y,z-.26)],[(0,1,2)],gold if i%5==0 else fishmat)
    ball((x+.25,y-.14,z+.055),.035,deep,8)
# gentle glimmering light motes
for i in range(65):
    x=random.uniform(-36,36); y=random.uniform(0,32); z=random.uniform(2,22)
    ball((x,y,z),random.uniform(.025,.07),glowm,8)
# Bright surface glints and scattered pinpricks imply shafts without opaque panels.
for x,y in [(-22,6),(-7,10),(8,7),(25,15)]:
    area((x,y,24),(x+2,y+7,1),900,5,'79dce4')
camera((0,-54,24),(0,12,11),40)
sun((-.3,-.4,1),4.0,'a6eced',.3)
area((-20,-5,22),(0,8,8),4300,19,'55cdd3')
area((18,12,19),(0,10,7),3000,14,'ffc691')
# Layered sea grass and anemones knit the isolated islands together.
for i in range(124):
 x=random.uniform(-36,36);y=random.uniform(-2,28);z=hreef(x,y)-.06
 r=random.uniform(.3,1.3)
 rock((x,y,z),(r,r*.8,r*.5),leaf_mats[i%4],2)
 for j in range(8):
  u=math.tau*j/8; h=random.uniform(.7,2.6)*r
  a=x+.38*r*cos(u);b=y+.38*r*sin(u)
  line([(a,b,z+.17*r),(a+.22*cos(u),b+.25*sin(u),z+h*.55),(a+.45*cos(u)+.32,b+.44*sin(u),z+h)],.057*r,leaf_mats[(j+i)%4] if i%4 else coral_mats[i%7])

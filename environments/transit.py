# Rainline — a luminous elevated railway through a dense nocturnal megacity.
# Factory points place landmark towers; the MST joins their base coordinates
# with lit skybridges and makes the factory graph part of the skyline.
world('14243d',.52)
dark=mat('10182a',.82); steel=mat('293246',.48,.55); concrete=mat('424858',.8)
glass=mat('142538',.28,.35); trim=mat('53657a',.35,.6)
trainpaint=mat('d5f7fa',.3,.2,.28)
neons=[mat(c,.28,.1,1.1) for c in ('ff4d91','54d9ff','ffd16c','a889ff','70f4cd')]
windowm=[mat(c,.24,.08,2.1) for c in ('ffd68a','77dfff','ff6da9','a8f4e7')]
wet=mat('101b2e',.2,.4)
# reflective ground and distant urban fog banks
box((0,15,-.9),(100,95,1.7),wet,bevel=.3)
fog=mat('172844',.94,glow=.05)
for x,w,z in [(-37,15,9),(-13,16,8),(13,18,10),(38,15,8)]:
    box((x,36,z),(w,2,z*2),fog)
# dense layered buildings, with many individually composed facade bays
buildings=[]
for row,y in enumerate((25,14,5)):
    count=11 if row<2 else 9
    span=78/count
    for i in range(count):
        if row==0:
            p=F['points'][(i*5+2)%len(F['points'])]; x=(p[0]-.5)*65
            width=span*random.uniform(.72,1.04); h=16+((p[1]*37)%22); depth=7
        else:
            x=-39+(i+.5)*span+random.uniform(-1.2,1.2); width=span*random.uniform(.68,1.0)
            h=random.uniform(12,26) if row==1 else random.uniform(7,15); depth=8
        z=h/2; base=random.uniform(-.2,.5)
        body=box((x,y,z+base),(width,depth,h),dark,bevel=.18)
        buildings.append((x,y,width,depth,h))
        # architectural crown, stepped shoulders and rooftop machinery
        box((x,y,z+h*.51+base),(width*.78,depth*.84,.45),steel,bevel=.12)
        if i%3==0:
            box((x+width*.17,y,z+h+1.2),(width*.32,depth*.3,2.1),concrete,bevel=.12)
            rod((x+width*.17,y,z+h+2.2),(x+width*.17,y,z+h+3.8),.045,neons[(i+row)%5])
        if (i+row)%4==0:
            # offset crown fins make high-rise profiles distinct at a glance
            box((x-width*.3,y,z+h+1.05),(width*.18,depth*.7,1.6),neons[(i+2*row)%5],rot=(0,0,.08))
            box((x+width*.23,y,z+h+.8),(width*.12,depth*.52,1.1),steel,bevel=.08)
        # front-facing luminous window mesh, batched per facade for speed
        verts=[]; faces=[]; cols=[]
        cols_per=max(2,int(width/1.15)); rows=max(2,int(h/1.55))
        for ix in range(cols_per):
            for iz in range(rows):
                if random.random()<.69:
                    wx=x-width*.43+ix*(width*.86/cols_per); wz=.8+iz*(h*.86/rows)
                    ww=width*.46/cols_per; wh=h*.38/rows; yy=y-depth/2-.03
                    k=len(verts); verts.extend([(wx-ww,yy,wz),(wx+ww,yy,wz),(wx+ww,yy,wz+wh),(wx-ww,yy,wz+wh)])
                    faces.append((k,k+1,k+2,k+3)); cols.append(random.randrange(4))
        # grouped by emission shade
        for c in range(4):
            fs=[f for f,j in zip(faces,cols) if j==c]
            if fs:
                used=sorted({v for f in fs for v in f}); remap={v:k for k,v in enumerate(used)}
                mesh([verts[v] for v in used],[tuple(remap[v] for v in f) for f in fs],windowm[c])
        # illuminated corner ribs and vertical piping
        for side in (-1,1):
            box((x+side*width*.47,y-depth/2-.055,h*.5),(0.1,.12,h*.94),neons[(i+row)%5])
        for q in range(3):
            box((x-width*.34+q*width*.34,y-depth/2-.09,h*.51),(.055,.12,h*.9),trim)
# MST as slender elevated connectors between the factory landmark towers
for a,b in F['tree']:
    p,q=F['points'][a],F['points'][b]
    x1=(p[0]-.5)*65; x2=(q[0]-.5)*65
    line([(x1,22,random.uniform(13,22)),((x1+x2)/2,22,random.uniform(17,23)),(x2,22,random.uniform(13,22))],.12,neons[(a+b)%5])
# Elevated rail viaduct climbs diagonally through the frame
def rail_y(x): return -26+x*.12
def rail_z(x): return 20+x*.075
for offset in (-1.05,1.05):
    pts=[]
    for k in range(13):
        x=-44+k*7.33; pts.append((x,rail_y(x)+offset,rail_z(x)))
    line(pts,.19,steel)
# A continuous illuminated viaduct deck visibly carries the cars.
box((0,rail_y(0),rail_z(0)-.3),(92,4.7,.6),steel,rot=(0,-atan(.075),atan(.12)),bevel=.14)
line([(-45,rail_y(-45),rail_z(-45)-.2),(45,rail_y(45),rail_z(45)-.2)],.55,concrete)
line([(-45,rail_y(-45)-.03,rail_z(-45)-.42),(45,rail_y(45)-.03,rail_z(45)-.42)],.16,trim)
# Support piers, crossbeams, and rain-streaked signs under the guideway
for x in range(-42,43,10):
    y=rail_y(x); z=rail_z(x)
    box((x,y,z*.48),(.9,1.05,z*.96),concrete,bevel=.16)
    box((x,y,z-.35),(4.4,2.0,.5),steel,bevel=.12)
    for side in (-1,1):
        box((x+side*.3,y-.55,z*.54),(.12,.09,z*.72),neons[(x//10)%5])
        # safety rail stanchions with repeat marker lamps
        xx=x+side*2.15
        rod((xx,y,z+.02),(xx,y,z+1.35),.075,trim)
        ball((xx,y,z+1.5),.16,neons[(x//10+side)%5],10)
# Twin guardrails along the bridge edge make the structure read continuously.
for side in (-1,1):
    for height in (0.45,1.1):
        pts=[(x,rail_y(x)+side*2.15,rail_z(x)+height) for x in range(-45,46,5)]
        line(pts,.07,trim if height<1 else neons[1])
# train: connected silver cars, bold windows and glowing face lighting
for car in range(5):
    x=-15+car*6.0; y=rail_y(x); z=rail_z(x)+1.6
    shell=box((x,y,z),(5.5,2.8,2.9),trainpaint,rot=(0,0,.075),bevel=.36)
    box((x,y-1.425,z+.07),(4.95,.08,1.48),glass,rot=(0,0,.075),bevel=.16)
    for j in range(6):
        xx=x-2.25+j*.9
        box((xx,y-1.34,z+.1),(.055,.04,1.2),trim,rot=(0,0,.075))
    box((x,y-1.5,z-.78),(4.5,.09,.20),neons[1],rot=(0,0,.075))
    for wx in (-1.8,1.8):
        for wz in (-.85,.87): ball((x+wx,y-1.42,z+wz),.105,windowm[0],12)
    for wx in (-2.2,2.2):
        for wz in (-.95,.95): ball((x+wx,y,z+wz),.16,steel,12)
    if car==0:
        # luminous wedge nose announces the moving train at the left end
        ball((x-2.45,y-1.18,z+.15),(.45,.11,.48),windowm[1],12)
# street-level puddle mirrors / neon pools as low colored wet planes
for x,y,w,c in [(-30,-17,13,0),(-12,-19,17,1),(11,-16,15,3),(30,-14,13,2),(-1,-8,8,4)]:
    box((x,y,.025),(w,7,.04),neons[c],rot=(0,0,random.uniform(-.04,.04)))
# distant antennae and tower beacons
for x,y,h in [(-34,25,38),(-19,25,31),(21,25,42),(36,25,34),(0,14,31)]:
    rod((x,y,h),(x,y,h+5),.065,trim)
    ball((x,y,h+5),.22,neons[1],12)
# Fine slanted rain lines, kept sparse for speed and legibility
rain=mat('8caac4',.4,glow=.22)
for i in range(210):
    x=random.uniform(-42,42); y=random.uniform(-20,25); z=random.uniform(2,34)
    line([(x,y,z),(x-.13,y,z-.62)],.012,rain)
# cinematic wet-night lighting
camera((0,-88,40),(0,7,18),42)
sun((-0.3,.15,1),.45,'7688b8',.5)
area((-22,-12,29),(0,15,12),3300,22,'315b9a')
area((27,6,34),(0,13,10),3800,18,'ff548d')
area((0,38,35),(0,14,10),3200,24,'53c8e8')
area((0,-25,34),(0,-20,22),5000,14,'79d9ff')

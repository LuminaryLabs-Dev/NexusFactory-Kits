# SPORES — Noctilucent mycelium grove
# Factory points anchor the major mushroom clumps; field noise shapes the forest floor.
world('14223D', .62)
soil=mat('172A2A',.9); moss=mat('365649',.85); mosslit=mat('557A55',.85)
bark=mat('342B3F',.88); barkhi=mat('68516B',.75)
capA=mat('C94E96',.38); capB=mat('7046B5',.4); capC=mat('EA895D',.4)
under=mat('F3B8D5',.38,glow=.9); stem=mat('A9DDCF',.46,glow=.32); gold=mat('F5D77E',.4)
glow=mat('54EBC9',.3,glow=3.4); glow2=mat('B9F66C',.35,glow=1.4)
leaf=mat('25594C',.75); leaf2=mat('3E8772',.72)
# Relief follows the supplied 77 x 47 field, with a soft rise toward rear.
def floor_z(x,y): return -1.2 + noise(x,y)*2.4 + .018*y + .35*sin(x*.12+y*.09)
terrain(-65,65,-48,48,91,67,floor_z,soil)
# Irregular moss islands placed over the authored field.
for i in range(90):
    x=random.uniform(-36,36); y=random.uniform(-21,21); z=floor_z(x,y)
    if random.random()<.7: ball((x,y,z+.035), (random.uniform(.35,1.7),random.uniform(.3,1.2),.08), moss if i%3 else mosslit,12)
# Threadlike glowing mycelium veins stitch across the ground.
for k in range(24):
    x=random.uniform(-35,35); y=random.uniform(-21,21); pts=[]
    for j in range(9):
        xx=x+j*.34; yy=y+sin(j*.8+k)*.24
        pts.append((xx,yy,floor_z(xx,yy)+.12))
    line(pts,.025,glow)
# Tree trunks as branching silhouettes in distant and midground.
for i in range(24):
    x=random.uniform(-36,36); y=random.uniform(2,21); z=floor_z(x,y)
    h=random.uniform(8,17); lean=random.uniform(-2,2)
    rod((x,y,z),(x+lean,y+.2,z+h),random.uniform(.45,.85),bark,r2=.12,n=9)
    for b in range(3):
        zz=z+h*random.uniform(.48,.88); side=random.choice([-1,1]); end=(x+lean+side*random.uniform(2,5),y+random.uniform(-1,1),zz+random.uniform(2,5))
        rod((x+lean*.65,y,zz),end,.18,barkhi,r2=.025,n=7)
        # broad luminous canopy leaves
        ball((end[0],end[1],end[2]+.6),(random.uniform(1.8,3.5),random.uniform(1.3,2.4),random.uniform(1,2)),leaf if b%2 else leaf2,12)
# Thin distant haze-like silhouettes: clustered spires set against the sky.
for i in range(35):
    x=random.uniform(-38,38); y=random.uniform(15,24); z=floor_z(x,y)
    h=random.uniform(5,13)
    rod((x,y,z),(x+random.uniform(-.6,.6),y,z+h),.22,bark,r2=.035,n=7)
    ball((x,y,z+h),(random.uniform(1.3,2.4),1.2,1.5),leaf,10)
# Mushroom builder: sculpted cap with concentric underside gills.
def mushroom(x,y,scale,capmat,hero=False):
    z=floor_z(x,y); h=scale*(2.35 if hero else 1.85); rad=scale*(1.85 if hero else 1.25)
    cx=x+scale*(.55 if hero else .12); cy=y+scale*.12
    # gently curved, tapering porcelain stalk
    rod((x,y,z),(x+.12*scale,y,z+h),scale*.32,stem,r2=scale*.2,n=16)
    # flared collar and soft skirt
    ball((x,y,z+h*.66),(scale*.38,scale*.38,scale*.18),under,16)
    # cap profile rings, underside rim to domed crown
    rings=[(1.0,-.04),(1.0,.03),(.92,.2),(.78,.42),(.55,.66),(.25,.82),(.03,.86)]
    verts=[]; faces=[]; n=48
    for rr,zz in rings:
        for j in range(n):
            a=2*pi*j/n; wob=1+.035*sin(a*7+scale)
            verts.append((cx+rad*rr*wob*cos(a),cy+rad*rr*wob*sin(a),z+h+scale*zz))
    for ri in range(len(rings)-1):
        for j in range(n):
            a=ri*n+j; b=ri*n+(j+1)%n; faces.append((a,b,b+n,a+n))
    mesh(verts,faces,capmat,True)
    # luminous gill plate and fine radial vanes beneath the cap
    gv=[(cx,cy,z+h-scale*.12)]
    for jj in range(49):
        aa=2*pi*jj/48; gv.append((cx+rad*.90*cos(aa),cy+rad*.90*sin(aa),z+h-scale*.12))
    mesh(gv,[(0,jj+1,((jj+1)%48)+1) for jj in range(48)],under,True)
    for j in range(36 if hero else 20):
        a=2*pi*j/(36 if hero else 20)
        p1=(cx+.12*scale*cos(a),cy+.12*scale*sin(a),z+h-.02*scale)
        p2=(cx+rad*.9*cos(a),cy+rad*.9*sin(a),z+h+.035*scale)
        rod((p1[0],p1[1],z+h-scale*.17),(p2[0],p2[1],z+h-scale*.16),.014*scale,under,r2=.006*scale,n=5)
    # scattered luminous freckles across upper cap
    for j in range(42 if hero else 14):
        a=random.random()*2*pi; rr=random.uniform(.18,.85); zz=z+h+scale*(.78*(1-rr)+.11)
        ball((cx+rad*rr*cos(a),cy+rad*rr*sin(a),zz),scale*random.uniform(.055,.10),gold if j%3==0 else glow2,8)
    # luminous pearls in a broken halo
    if hero:
        for j in range(20):
            a=2*pi*j/20; rr=rad*1.1
            ball((cx+rr*cos(a),cy+rr*sin(a),z+h+scale*.06),scale*.11,glow,10)
# Factory anchor points deterministically steer the main grove: hull points host the hero clump;
# remaining points host smaller colonies, with local field noise controlling their elevation.
for idx,p in enumerate(F['points']):
    x=(p[0]-.5)*62; y=(p[1]-.5)*34
    if idx in F['hull']:
        mushroom(x,y,random.uniform(2.3,3.2),[capA,capB,capC][idx%3],True)
    else:
        for q in range(2 if idx%2==0 else 1):
            mushroom(x+random.uniform(-2,2),y+random.uniform(-2,2),random.uniform(.75,1.6),[capB,capC,capA][(idx+q)%3])
# foreground fairy cups, middleground repeats, and luminous spores
for i in range(42):
    x=random.uniform(-33,33); y=random.uniform(-20,7); s=random.uniform(.35,.9)
    mushroom(x,y,s,[capA,capB,capC][i%3])
for i in range(155):
    x=random.uniform(-34,34); y=random.uniform(-18,20); z=floor_z(x,y)
    ball((x,y+random.uniform(-1,1),z+random.uniform(.7,5)),random.uniform(.06,.17),glow if i%3 else glow2,8)

# Low fern fans and leaf rosettes add readable ground scale around the hero stems.
for i in range(36):
    x=random.uniform(-28,20); y=random.uniform(-16,8); z=floor_z(x,y)+.12
    for k in range(5):
        a=2*pi*k/5+random.random()*.3; length=random.uniform(.55,1.15)
        end=(x+length*cos(a),y+length*sin(a),z+random.uniform(.12,.32))
        rod((x,y,z),end,.07,leaf2,r2=.018,n=6)
        ball(end,(.18,.36,.12),mosslit,8)
# Camera-facing hero cluster framed in foreground; eye glows as tiny ring lights.
for x,y,s in [(-14,-8,4.0),(-6,-6,2.8),(9,-4,2.2),(16,0,1.8)]:
    mushroom(x,y,s,capA if x<0 else capB,True)
    if s>3:
        for side in [-1,1]:
            ball((x+side*s*.18,y-s*.45,floor_z(x,y)+s*2.3),s*.09,glow,12)
# Compose a deep, low horizon, cool sky and warm cap accents.
sun((-.45,-.3,1),2.5,'A4FFE5',.35)
area((0,-10,23),(0,0,3),2200,18,'74E9D5')
area((-20,-5,13),(-5,0,3),1800,12,'F4A9CC')
point((-14,-7,10),260,'71FFD9',1.5)
point((-6,-7,8),190,'DC71EB',1.2)
point((0,3,6),120,'62EBCB',2)
camera((13,-41,16),(-8,-6,3.5),53)

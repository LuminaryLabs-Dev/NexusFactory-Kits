import bpy,bmesh,math,random,sys,json,os
from math import *
from mathutils import Vector
from functools import lru_cache
from pathlib import Path
_id,_w,_samples=sys.argv[sys.argv.index('--')+1:][:3]
F=json.loads(Path(_id+'.json').read_text())
seed=F['seed']; random.seed(seed);rng=random.Random(seed)
bpy.ops.wm.read_factory_settings(use_empty=True)
_scene=bpy.context.scene
_scene.render.engine='CYCLES'
_scene.cycles.samples=int(_samples);_scene.cycles.use_denoising=False
_scene.cycles.max_bounces=4;_scene.cycles.diffuse_bounces=2;_scene.cycles.glossy_bounces=2
_scene.cycles.sample_clamp_indirect=4
_scene.render.resolution_x=int(_w);_scene.render.resolution_y=round(int(_w)*9/16);_scene.render.resolution_percentage=100
_scene.view_settings.view_transform='AgX';_scene.view_settings.look='AgX - Medium High Contrast'
_scene.render.image_settings.file_format='PNG';_scene.render.image_settings.color_mode='RGB'
_scene.render.filepath=os.path.abspath(_id+'.png')
def noise(x,y):
 def v(a,b):return F['field'][(b%47)*77+(a%77)]
 i,j=floor(x),floor(y);u=x-i;t=y-j
 return (1-t)*((1-u)*v(i,j)+u*v(i+1,j))+t*((1-u)*v(i,j+1)+u*v(i+1,j+1))
def _rgb(c):
 if not isinstance(c,str):return tuple(c[:3])
 c=c.lstrip('#')
 if len(c)==3:c=''.join(a*2 for a in c)
 return tuple((int(c[k:k+2],16)/255)**2.2 for k in (0,2,4))
@lru_cache(None)
def mat(hexcode,rough=.65,metal=0,glow=0):
 m=bpy.data.materials.new(str(hexcode));m.use_nodes=True
 n=m.node_tree.nodes.get('Principled BSDF').inputs;c=(*_rgb(hexcode),1)
 n['Base Color'].default_value=c;n['Roughness'].default_value=rough;n['Metallic'].default_value=metal
 if glow:n['Emission Color'].default_value=c;n['Emission Strength'].default_value=glow
 m.diffuse_color=c
 return m
def _mat(m):return mat(m) if isinstance(m,str) else m
def _obj(data,loc):
 o=bpy.data.objects.new(data.name,data);_scene.collection.objects.link(o);o.location=loc;return o
@lru_cache(None)
def _primitive(kind,m,n=0,t=0):
 b=bmesh.new()
 if kind=='box':bmesh.ops.create_cube(b,size=1)
 elif kind=='ball':bmesh.ops.create_uvsphere(b,u_segments=n,v_segments=max(4,n//2),radius=1)
 elif kind=='rock':bmesh.ops.create_icosphere(b,subdivisions=n,radius=1)
 else:bmesh.ops.create_cone(b,cap_ends=True,cap_tris=False,segments=n,radius1=1,radius2=t,depth=1)
 me=bpy.data.meshes.new(kind);b.to_mesh(me);b.free();me.materials.append(m)
 if kind=='ball':
  for p in me.polygons:p.use_smooth=True
 return me
def box(loc,dims,m,rot=(0,0,0),bevel=0):
 o=_obj(_primitive('box',_mat(m)),loc);o.scale=dims;o.rotation_euler=rot
 if bevel:
  from mathutils import Matrix
  o.data=o.data.copy();o.data.transform(Matrix.Diagonal(Vector((*dims,1))));o.scale=(1,1,1)
  mod=o.modifiers.new('Round','BEVEL');mod.width=bevel;mod.segments=2
 return o
def _round(kind,loc,r,m,n):
 o=_obj(_primitive(kind,_mat(m),n),loc);o.scale=(r,r,r) if isinstance(r,(int,float)) else r;return o
def ball(loc,r,m,seg=16):return _round('ball',loc,r,m,seg)
def rock(loc,r,m,sub=1):return _round('rock',loc,r,m,sub)
def rod(a,b,r,m,r2=None,n=12):
 a,b=Vector(a),Vector(b);d=b-a
 o=_obj(_primitive('rod',_mat(m),n,1 if r2 is None else round(r2/max(r,1e-8),5)),(a+b)*.5)
 o.scale=(r,r,d.length);o.rotation_mode='QUATERNION';o.rotation_quaternion=d.to_track_quat('Z','Y');return o
def mesh(verts,faces,m,smooth=False):
 me=bpy.data.meshes.new('Surface');me.from_pydata(verts,[],faces);me.update();me.materials.append(_mat(m))
 if smooth:
  for p in me.polygons:p.use_smooth=True
 return _obj(me,(0,0,0))
def line(points,r,m):
 cu=bpy.data.curves.new('Path','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=1;cu.use_fill_caps=True
 sp=cu.splines.new('POLY');sp.points.add(len(points)-1)
 for pt,p in zip(sp.points,points):pt.co=(*p,1)
 cu.materials.append(_mat(m));return _obj(cu,(0,0,0))
def terrain(x0,x1,y0,y1,nx,ny,fn,m,smooth=True):
 v=[];f=[]
 for j in range(ny+1):
  for i in range(nx+1):
   x=x0+(x1-x0)*i/nx;y=y0+(y1-y0)*j/ny;k=len(v)
   v.append((x,y,fn(x,y)))
   if i<nx and j<ny:f.append((k,k+1,k+nx+2,k+nx+1))
 return mesh(v,f,m,smooth)
def world(hexcode,strength=.5):
 w=bpy.data.worlds.new('Sky');w.use_nodes=True;_scene.world=w
 n=w.node_tree.nodes.get('Background');n.inputs[0].default_value=(*_rgb(hexcode),1);n.inputs[1].default_value=strength;return w
def _aim(o,target):
 o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler();return o
def _light(kind,loc,power,color):
 d=bpy.data.lights.new(kind,kind);d.energy=power;d.color=_rgb(color);return _obj(d,loc)
def sun(direction,energy=3,color='fff1db',angle=.15):
 o=_light('SUN',direction,energy,color);o.data.angle=angle;return _aim(o,(0,0,0))
def area(loc,target,power,size,color='ffffff'):
 o=_light('AREA',loc,power,color);o.data.shape='DISK';o.data.size=size;return _aim(o,target)
def point(loc,power,color='ffffff',size=.5):
 o=_light('POINT',loc,power,color);o.data.shadow_soft_size=size;return o
def camera(loc,target,lens=45,ortho=None):
 d=bpy.data.cameras.new('View');d.lens=lens;d.clip_end=10000;d.clip_start=.03
 if ortho:d.type='ORTHO';d.ortho_scale=ortho
 o=_obj(d,loc);_scene.camera=o;return _aim(o,target)
world('adccee')
exec(compile(Path(__file__).with_name(_id+'.py').read_text(),_id+'.py','exec'),globals().copy())
exec(compile(Path(__file__).with_name('art.py').read_text(),'art.py','exec'),globals().copy())
_scene.render.filepath="//"+_id+".png"
print('STAGE',_id,len(_scene.objects),'objects',flush=True)
if os.getenv('SAVE_BLEND'):
 bpy.context.preferences.filepaths.save_version=0
 bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(_id+'.blend'),compress=True)
if not os.getenv("BUILD_ONLY"):
 _scene.render.filepath=os.path.abspath(_id+".png")
 bpy.ops.render.render(write_still=True)

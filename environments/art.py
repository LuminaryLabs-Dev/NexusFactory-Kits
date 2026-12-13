# Shared surface grain, distance haze, light diffusion.
for m in bpy.data.materials:
 if not m.use_nodes:continue
 nodes=m.node_tree.nodes; link=m.node_tree.links.new
 bs=nodes.get('Principled BSDF')
 if not bs or bs.inputs['Emission Strength'].default_value>0:continue
 geom=nodes.new('ShaderNodeNewGeometry');geom.location=(-960,120)
 tex=nodes.new('ShaderNodeTexNoise');tex.location=(-730,120)
 tex.inputs['Scale'].default_value=3.8
 tex.inputs['Detail'].default_value=5
 link(geom.outputs['Position'],tex.inputs['Vector'])
 bump=nodes.new('ShaderNodeBump');bump.location=(-380,-180)
 bump.inputs['Strength'].default_value=.24
 bump.inputs['Distance'].default_value=.05
 link(tex.outputs[0],bump.inputs['Height']);link(bump.outputs[0],bs.inputs['Normal'])
 tint=nodes.new('ShaderNodeMixRGB');tint.location=(-380,180)
 base=bs.inputs['Base Color'].default_value[:3]
 for s,k in [(1,.45),(2,1.5)]:tint.inputs[s].default_value=(*(c*k for c in base),1)
 link(tex.outputs[0],tint.inputs[0]);link(tint.outputs[0],bs.inputs['Base Color'])
_scene.use_nodes=True
nt=_scene.node_tree;nt.nodes.clear()
layers=nt.nodes.new('CompositorNodeRLayers');layers.location=(-620,120)
out=layers.outputs['Image']
haze={'dune':('fce1b9',41,63),'fjord':('8eaac5',34,58),'vault':('ffe3ae',40,56),'mills':('ffeecf',50,75),'reef':('07576e',49,76),'shrine':('ffdbac',61,65),'frost':('bcfaff',45,60),'spores':('186378',38,55)}
if _id in haze:
 c,start,depth=haze[_id]
 _scene.view_layers[0].use_pass_mist=True
 ms=_scene.world.mist_settings;ms.start=start;ms.depth=depth;ms.falloff='QUADRATIC'
 mix=nt.nodes.new('CompositorNodeMixRGB');mix.location=(-280,130)
 mix.inputs[2].default_value=(*_rgb(c),1)
 nt.links.new(layers.outputs['Mist'],mix.inputs[0]);nt.links.new(out,mix.inputs[1])
 out=mix.outputs[0]
g=nt.nodes.new('CompositorNodeGlare');g.glare_type='FOG_GLOW';g.quality='HIGH';g.size=8;g.threshold=1.05;g.mix=-.48
nt.links.new(out,g.inputs[0])
dest=nt.nodes.new('CompositorNodeComposite');dest.location=(240,0);nt.links.new(g.outputs[0],dest.inputs[0])

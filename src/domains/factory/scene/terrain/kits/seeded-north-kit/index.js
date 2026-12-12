import {createSculptKit} from '../../../../../../foundation/sculpt-kit.js';
import {computeMeshNormals} from '../../../../../../foundation/geometry.js';
import {worldFields,worldSpec,terrainChunk} from './core/seeded-world-blockout.mjs';
import {caveSpec,caveMesh} from './core/cave-kit.mjs';
import {summitBounds,summitMesh,summitLODResolutions} from './core/summit-kit.mjs';
import {trailMesh} from './core/summit-trail-kit.mjs';
import {towerSeed,buildTower} from './core/tower-kit.mjs';

export const relicsSource = 'eac40dbe5c6416429f9cadff16731b7b262f96b8';
const file='src/domains/factory/scene/terrain/kits/seeded-north-kit/index.js';
const terrainPath='n:factory:scene:terrain';
const sourceOf=exportName=>({module:file,exportName});
const meshContracts=['factory:artifact','factory:seed'];
const int=(id,minimum,maximum,initial)=>({id,type:'integer',minimum,maximum,default:initial});
const num=(id,minimum,maximum,initial)=>({id,type:'number',minimum,maximum,default:initial});
const grid=int('segments',8,26,16);
const lod=int('lod',0,9,4);
const unsigned=s=>/^\d+$/.test(s)&&Number(s)<=0xffffffff?Number(s):towerSeed(s);
const materials=Object.freeze({
 terrain:{baseColorFactor:[1,1,1,1],roughnessFactor:.93,metallicFactor:0},
 cave:{baseColorFactor:[.39,.37,.34,1],roughnessFactor:.92,metallicFactor:0,doubleSided:true},
 gravel:{baseColorFactor:[.46,.39,.29,1],roughnessFactor:.96,metallicFactor:0,doubleSided:true},
 bark:{baseColorFactor:[1,1,1,1],roughnessFactor:.98,metallicFactor:0,doubleSided:true}
});
const sat=x=>Math.min(1,Math.max(0,x));
function terrainColors(positions,normals){
 const colors=[];
 for(let i=0;i<positions.length;i+=3){
  const [x,y,z]=positions.slice(i,i+3);
  const steep=1-Math.abs(normals[i+1]),rock=sat((steep-.23)*2)*sat((y-50)/150),snow=sat((y-390)/230)*(1-sat((steep-.22)*1.9));
  const grain=(Math.sin(x*.144+z*.093)+Math.cos(x*.036-z*.049))*.025;
  const l=y<0?[.073,.22,.28]:[.14,.22,.122],r=[.36,.29,.23],w=[.72,.79,.81];
  for(let j=0;j<3;j++)colors.push(sat((l[j]+(r[j]-l[j])*rock)*(1-snow)+w[j]*snow+grain));
 }
 return colors;
}
function artifactMesh(id,d,material='terrain'){
 const positions=d.vertices.flatMap(v=>v.position),map=new Map(d.vertices.map((v,i)=>[v.id,i])),indices=d.faces.flatMap(f=>f.vertices.map(v=>map.get(v)));
 const normals=computeMeshNormals({positions,indices});
 return {id,positions,indices,normals,material,...(material==='terrain'?{colors:terrainColors(positions,normals)}:{doubleSided:true})};
}
function make(name,label,exportName,params,builder){
 const primary=params.map(p=>p.id);
 return createSculptKit({
  id:'factory-scene-terrain-'+name,displayName:label,domainPath:terrainPath,
  requires:['factory:scene:terrain',...meshContracts],provides:['terrain:'+name+':mesh'],
  source:sourceOf(exportName),parameterSchema:params,editor:{primary},
  metadata:{outputFormats:['glb','json'],lineage:'Relics of Jotunheim',sourceRevision:relicsSource},
 },({seed,params:p})=>{
  const f=worldFields(unsigned(seed)),parts=builder(f,p);
  return {...parts,metadata:{...parts.metadata,sourceRevision:relicsSource,seed32:f.seed}};
 });
}
export const escarpmentKit=make('escarpment','Seeded Western Escarpment','escarpmentKit',[grid],(f,p)=>({
 meshes:Array.from({length:8},(_,j)=>artifactMesh('western-cliff-'+j,terrainChunk(f,0,j,p.segments))),
 materials:{terrain:materials.terrain},metadata:{nominalCliffRelief:1500,verticalVariation:'seeded rib, cleft and crown',boundsMetres:[500,4000]}
}));
export const caveKit=make('walkup-cave','Carved Walk-up Cave','caveKit',[],f=>({
 meshes:[artifactMesh('cave',caveMesh(f.caveBase),'cave')],
 materials:{cave:materials.cave},metadata:{floorDatum:f.caveBase,site:caveSpec,closedEnd:true}
}));
export const summitKit=make('summit-lods','Northern Summit Mesh and LODs','summitKit',[lod,grid],(f,p)=>({
 meshes:[artifactMesh('summit-lod-'+p.lod,summitMesh(f,p.lod,p.segments))],
 materials:{terrain:materials.terrain},metadata:{bounds:summitBounds,lod:p.lod,lodCount:summitLODResolutions.length,edgePoints:p.segments*8}
}));
export const switchbackKit=make('switchbacks','Seeded Summit Switchbacks','switchbackKit',[],f=>({
 meshes:[artifactMesh('summit-trail',trailMesh(f.trail),'gravel')],
 materials:{gravel:materials.gravel},metadata:{footprint:f.trail.points,lengthMetres:f.trail.length,finishHeight:600}
}));
export const northernWorldKit=make('northern-world','Northern Terrain Assembly','northernWorldKit',[grid,lod],(f,p)=>{
 const meshes=[];
 for(let j=0;j<8;j++)for(let i=0;i<4;i++){if(j>=6&&i>=1&&i<=2)continue;meshes.push(artifactMesh('terrain-'+i+'-'+j,terrainChunk(f,i,j,p.segments)));}
 meshes.push(artifactMesh('summit-lod-'+p.lod,summitMesh(f,p.lod,p.segments)),artifactMesh('cave',caveMesh(f.caveBase),'cave'),artifactMesh('summit-trail',trailMesh(f.trail),'gravel'));
 return {meshes,materials:{terrain:materials.terrain,cave:materials.cave,gravel:materials.gravel},metadata:{worldSpec,trailLength:f.trail.length,landmark:[f.summit[0],600,f.summit[1]],summitLod:p.lod}};
});

export const oldGrowthKit=createSculptKit({
 id:'factory-object-foliage-old-growth',displayName:'Towering Old-growth Tree',domainPath:'n:factory:object:foliage',
 requires:['factory:object:foliage',...meshContracts],provides:['foliage:old-growth:mesh'],source:sourceOf('oldGrowthKit'),
 parameterSchema:[num('height',75,260,180),num('trunkRadius',1.8,8,4.6),int('detail',0,1,1)],
 metadata:{outputFormats:['glb','json'],lineage:'Relics of Jotunheim',sourceRevision:relicsSource},
},({seed,params})=>{
 const tree={seed:unsigned(seed),height:params.height,radius:params.trunkRadius,embed:.5,x:0,y:0,z:0};
 const d=buildTower(tree,params.detail);
 return {meshes:[{id:'old-growth',positions:d.position,indices:d.index,colors:d.color,material:'bark',doubleSided:true}],materials:{bark:materials.bark},metadata:{height:d.height,vegetation:d.vegetation,sourceRevision:relicsSource}};
});
export const northKits=Object.freeze([escarpmentKit,caveKit,summitKit,switchbackKit,northernWorldKit,oldGrowthKit]);

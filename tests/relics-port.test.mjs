import {test} from 'node:test';
import assert from 'node:assert/strict';
import{northKits,summitKit,northernWorldKit,createRegistry}from '../src/index.js';
import{domains,kits}from '../src/catalog.js';
import{makeCohesiveSerpent,makeLongshipKit,makeRelicKit,frostGiantKit,createFoundryCharacter,resolveCharacterRecipe}from '../ports/relics-geometry/index.mjs';
import{worldFields}from '../src/domains/factory/scene/terrain/kits/seeded-north-kit/core/seeded-world-blockout.mjs';
import{summitMesh}from '../src/domains/factory/scene/terrain/kits/seeded-north-kit/core/summit-kit.mjs';
test('six northern kits register, load by their exact manifest exports, and produce valid deterministic GLB',async()=>{
 const registered=createRegistry({domains,kits}).snapshot();
 for(const kit of northKits){
  const m=registered.kits.find(m=>m.id===kit.manifest.id);assert.ok(m);
  const module=await import('../'+m.source.module);assert.equal(module[m.source.exportName],kit);
  const a=kit.services.generate({seed:'90230'}),b=kit.services.generate({seed:'90230'});
  assert.equal(a.deterministicHash,b.deterministicHash);assert.ok(kit.services.validate(a).valid);
  assert.notEqual(kit.services.generate({seed:'90231'}).deterministicHash,a.deterministicHash);
  const glb=kit.services.export(a,'glb');assert.equal(new TextDecoder().decode(glb.bytes.slice(0,4)),'glTF');
 }
});
test('all ten summit LODs have identical shared boundaries and strictly decreasing mesh complexity',()=>{
 for(const seed of [1,90230,90231]){
  const fields=worldFields(seed),edge=m=>m.vertices.filter(v=>{const [x,,z]=v.position;return x===500||x===1500||z===-3000||z===-4000}).map(v=>v.position);
  const ref=summitMesh(fields,0,20);let polygons=Infinity;
  for(let i=0;i<10;i++){const m=summitMesh(fields,i,20);assert.deepEqual(edge(m),edge(ref));assert(m.faces.length<polygons);polygons=m.faces.length;}
 }
 const a=summitKit.services.generate({seed:90230,params:{lod:9}});
 assert.equal(a.metadata.lodCount,10);
 assert.ok(northernWorldKit.services.generate({seed:90230}).meshes.some(m=>m.id==='cave'));
});
test('source geometry ports instantiate without the game or a DOM',()=>{
 const serpent=makeCohesiveSerpent({seed:90230});serpent.pose(.95);serpent.finishFrame();
 const character=createFoundryCharacter(resolveCharacterRecipe({seed:90230,age:20}));
 const models=[serpent.root,makeLongshipKit(90230).root,frostGiantKit(90230).build().root,character.scene,...['shrine','stone','fang','prism','final'].map(id=>makeRelicKit(id,90230))];
 for(const model of models){let n=0;model.traverse(o=>{if(o.isMesh&&o.geometry?.attributes?.position)n+=o.geometry.attributes.position.count;});assert(n>10);}
 character.dispose();
});

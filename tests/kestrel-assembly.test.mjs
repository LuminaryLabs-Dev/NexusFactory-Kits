import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {kitIds,generateKestrel,walkParts} from '../src/kestrel/index.js';
import {kestrelKits} from '../src/kestrel/registry.js';
import {createRegistry} from '../src/registry/registry.js';
import {domains,kits} from '../src/catalog.js';
const sha = x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');

test('all 20 vehicle kits resolve through the source catalog and export GLB with validation',async()=>{
  const registry=createRegistry({domains,kits});
  assert.equal(kitIds.length,20);
  assert.equal(registry.snapshot().capabilityGraph.valid,true);
  for (const k of kestrelKits){
    const manifest=registry.getKit(k.manifest.id);
    const mod=await import('../'+manifest.source.module);
    assert.equal(mod[manifest.source.exportName],k);
    const mesh=k.services.generate({seed:42,params:{lod:1}});
    assert.ok(k.services.validate(mesh).valid);
    const glb=k.services.export(mesh,'glb').bytes;
    const view=new DataView(glb.buffer,glb.byteOffset,glb.byteLength);
    assert.equal(view.getUint32(0,true),0x46546c67);
    assert.equal(view.getUint32(4,true),2);
    assert.equal(view.getUint32(8,true),glb.byteLength);
  }
});

test('assembly keeps hand contact, straight-ahead glass, leg room and consistent mounts through motion',()=>{
  for(const id of ['cockpit','interior']) for(let seed=1;seed<=200;seed++){
    const value=[0,.23,.55,1][seed%4];
    const m=generateKestrel(id,{seed,value});
    const low=generateKestrel(id,{seed,lod:1,value});
    assert.ok(low.count < m.count*.75);
    const parts=Array.from(walkParts(m.parts)), coarse=Array.from(walkParts(low.parts));
    const get=(name,all=parts)=>all.find(p=>p.role===name);
    for(const mount of ['seat','stick','throttle','dashboard','frame','window','cosmoscope','left-hand','right-hand'])
      assert.deepEqual(get(mount).pos,get(mount,coarse).pos);
    assert.deepEqual(get('frame').pos,get('window').pos);
    const a=get('stick-grip').rot[0];
    for(const [ctl,hand,y,z] of [['stick','right-hand',.071+Math.cos(a)*.109,Math.sin(a)*.109],
      ['throttle','left-hand',.225,get('throttle-grip').pos[2]]]){
      const p=get(ctl).pos,q=get(hand).pos;
      assert.ok(Math.hypot(q[0]-p[0],q[1]-p[1]-y,q[2]-p[2]-z)<1e-7);
      assert.ok(Math.hypot(...q)<.83 && Math.abs(p[0])>.3);
    }
    for(const action of ['gear','scope','chart','throttle','view','shift','survey','stick'])
      assert.ok(parts.some(p=>p.action===action));
    if(id==='interior'){
      assert.equal(parts.filter(p=>p.role==='hatch').length,2);
      assert.equal(get('aisle-floor').pos[1]+.04,-1.16);
    }
    assert.ok(get('dashboard').pos[1]+.12*get('dashboard').size[1]<-.15);
    assert.equal(sha(m),sha(generateKestrel(id,{seed,...m.params})));
  }
});

test('corrupt seeds, detail and actuator values stop before generation',()=>{
  for(const request of [{seed:-1},{seed:2**32},{lod:2},{value:NaN},{gravity:0},{wear:2},{reality:9},{family:1.2}])
    assert.throws(()=>generateKestrel('seat',request));
  assert.throws(()=>generateKestrel('constructor'));
});

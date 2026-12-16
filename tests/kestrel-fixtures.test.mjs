import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {generateKestrel,kitIds,walkParts} from '../src/kestrel/index.js';
import {buildModel} from '../src/kestrel/view.js';
import {fixtureIds,generateFixture} from '../src/kestrel/fixtures.js';

const props=['door','drawer','handrail','orange','cell','container','tool'];
const fixed=['button','switch','dial','lever','indicator','seat','stick','throttle'];
const eps=1e-7;
const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<eps,actual+' != '+expected);

test('physical metadata is opt-in across the existing twenty models',()=>{
  assert.deepEqual(fixtureIds,[...kitIds,...props]);
  for(const id of kitIds) for(const lod of [0,1]){
    const input={seed:47,lod};
    const {interaction,...original}=generateFixture(id,input);
    assert.deepEqual(original,generateKestrel(id,input));
    assert.ok(interaction.anchors.length);
  }
  for(const id of props)assert.throws(()=>generateKestrel(id),RangeError);
  for(const id of ['__proto__','constructor','fake'])assert.throws(()=>generateFixture(id),RangeError);
  for(const input of [{seed:-1},{value:1.01},{gravity:0},{lod:2}])assert.throws(()=>generateFixture('cell',input),RangeError);
});

test('fifteen fixtures replay with bounded contacts through two groups of 100 seeds',()=>{
  for(const id of [...fixed,...props]) for(let seed=1;seed<=200;seed++){
    const settings={seed,lod:seed%2,value:seed%5/4};
    const model=generateFixture(id,settings);
    const {anchors,collider,mass,constraint}=model.interaction;
    assert.deepEqual(generateFixture(id,settings),model);
    assert.equal(mass>0,constraint.type==='free');
    assert.ok(collider.size.every(v=>Number.isFinite(v)&&v>0));
    for(const {position} of anchors)for(const [i,v] of position.entries()){
      assert.ok(Math.abs(v-collider.center[i])<=collider.size[i]/2+eps,id+' '+seed);
    }
    const coarse=generateFixture(id,{...settings,lod:1-settings.lod});
    assert.deepEqual(anchors,coarse.interaction.anchors);
    if(!constraint.node)continue;
    const part=Array.from(walkParts(model.parts)).find(p=>p.role===constraint.node);
    const {min,max,axis,type}=constraint;
    const value=settings.value;
    const v=['spring','slider'].includes(type)?part.pos:part.rot;
    const projected=v.reduce((sum,n,i)=>sum+n*axis[i],0);
    close(projected,id==='stick'?Math.asin(Math.sin(max)*(2*value-1)):min+(max-min)*value);
  }
});

test('articulated grip positions match actual Three.js nodes through full motion',()=>{
  for(const id of [...props,'lever','throttle','stick','button','seat']) for(const value of [0,.5,1]){
    const model=generateFixture(id,{seed:47,value});
    const root=buildModel(T,model);
    for(const anchor of model.interaction.anchors){
      const node=root.getObjectByName(anchor.id);
      assert.ok(node,anchor.id);
      const pos=node.getWorldPosition(new T.Vector3()).toArray();
      pos.forEach((v,i)=>close(v,anchor.position[i]));
    }
    const primary=model.interaction.anchors[0];

    if(id==='door'){
      const angle=Math.PI/2*value;
      close(primary.position[2],Math.sin(angle)*.788+Math.cos(angle)*.1);
    }
    if(id==='drawer')close(primary.position[2],.25+.29*value);
    if(id==='container'){
      assert.equal(model.interaction.ownership,'two-handed');
      close(model.interaction.anchors[1].position[0]-primary.position[0],.55);
    }
  }
});

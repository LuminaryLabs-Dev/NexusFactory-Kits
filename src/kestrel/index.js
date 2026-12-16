// All distances are metres in the assembled ship. Components are modelled in
// their local mount space, with the bezel facing +Z. A seated pilot faces -Z.
import { createRandomStream, hashSeed, deriveSeed } from '../foundation/random.js';
import { hardware } from './hardware.js';
import { instruments } from './instruments.js';
import { pilot } from './pilot.js';
import { assembly } from './assembly.js';

export const kitIds = Object.freeze(['material','fastener','button','switch','dial','lever','indicator','gauge','display','panel','dashboard','seat','stick','throttle','window','frame','lighting','cockpit','cosmoscope','interior']);
export const kitNames = Object.freeze(['Material','Fastener','Button','Switch','Dial','Lever','Indicator light','Instrument gauge','Display','Control panel','Dashboard','Pilot seat','Flight stick','Throttle','Window','Structural frame','Interior lighting','Cockpit','CosmoScope','Spacecraft interior']);
const builders = { ...hardware, ...instruments, ...pilot, ...assembly };
const zero = [0,0,0];
const finite = v => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite);
const range = (key,v,a,b) => {
  if(!Number.isFinite(v)||v<a||v>b) throw new RangeError('Invalid Kestrel '+key);
  return v;
};

function finishes(seed, family) {
  const r = createRandomStream(deriveSeed(seed,'finish'));
  const [hull,panel,accent,leather,cloth] = [
    [0x364959,0x1e303e,0xff9142,0x98624b,0x586b75],
    [0x5a625e,0x283a3d,0xffb04f,0xb07843,0x74827a],
    [0x66616a,0x36343f,0xf46a45,0x674447,0x736069],
    [0x49696e,0x233944,0xebba67,0x925643,0x435967],
  ][family];
  return {hull,panel,accent,leather,cloth,dark:0x111e29,rubber:0x11161c,steel:0x81939f,
    trim:r.pick([0xbeccd1,0xd9d7ca,0xa9b4b6]),ivory:0xffebc5,brass:0xcb9357,
    red:0xe64d39,teal:0x59eadc,amber:0xffac43,white:0xfff9e2,glass:0x8dcee2,screen:0x05191f};
}

export function generateKestrel(id, input={}) {
  if(!kitIds.includes(id)) throw new RangeError('Unknown Kestrel kit '+id);
  return buildComponent(id,input,builders[id]);
}

// Reuse the same part grammar in host-only fixtures without registering new
// static assets or changing existing Kestrel seeds and replay payloads.
export function buildComponent(id,input,build) {
  const { seed=1, value=.55, lod=0, wear=.3, gravity=1, reality=0 } = input;
  if(!Number.isInteger(seed)||seed<0||seed>0xffffffff) throw new RangeError('Expected uint32 seed');
  if(![0,1].includes(lod)||![0,1,2].includes(reality)) throw new RangeError('Invalid detail or reality');
  range('value',value,0,1); range('wear',wear,0,1); range('gravity',gravity,.05,4);
  const rootSeed = reality ? hashSeed(deriveSeed(seed,'reality-'+reality)) : seed;
  const family = input.family ?? createRandomStream(deriveSeed(rootSeed,'yard')).int(0,3);
  if(!Number.isInteger(family)||family<0||family>3) throw new RangeError('Invalid shipyard');
  const palette = finishes(rootSeed,family), parts=[];
  let count=0;
  function scope(list, localSeed, state, depth, stream=createRandomStream(localSeed)) {
    if(depth>24) throw Error('Kestrel nesting depth');
    let slot=0;
    function emit(type,pos,size,mat,opts={}) {
      if(++count>12000||!finite(pos)||!finite(opts.rot??zero)||!finite(size)||size.some(n=>n<=0)
        ||(type!=='group'&&!Object.hasOwn(palette,mat))) throw Error('Invalid '+id+' / '+type+' '+mat+' @ '+pos+' size '+size);
      const part = {type,pos,size,mat,rot:zero,...opts};
      list.push(part); return part;
    }
    const context={
      seed:localSeed,value:state,lod,wear,gravity,family,reality,palette,
      rand:(a=0,b=1)=>stream.range(a,b), int:stream.int, pick:stream.pick,
      box:(pos,size,mat,o)=>emit('box',pos,size,mat,o),
      cyl:(pos,r,h,mat,o)=>emit('cyl',pos,[r,r,h],mat,o),
      ball:(pos,r,mat,o)=>emit('ball',pos,r,mat,o),
      ring:(pos,r,t,mat,o)=>emit('ring',pos,[r,r,t],mat,o),
      rod:(a,b,r,mat,o)=>{
        const [x,y,z]=b.map((n,i)=>n-a[i]), length=Math.hypot(x,y,z);
        return emit('cyl',a.map((n,i)=>(n+b[i])/2),[r,r,length],mat,
          {rot:[Math.atan2(-y,z),Math.atan2(x,Math.hypot(y,z)),0], ...o});
      },
      label:(pos,text,h,mat,o)=>emit('label',pos,[Math.max(1,String(text).length)*h*.64,h,.0001],mat,{text:String(text),...o}),
      group:(pos,o,fn)=>{
        const g=emit('group',pos,[1,1,1],null,{...o,children:[]});
        fn(scope(g.children,localSeed,state,depth+1,stream)); return g;
      },
      add:(name,pos,scale=1,opts={})=>{
        if(!kitIds.includes(name)) throw Error('Unknown mount '+name);
        const childSeed=hashSeed(deriveSeed(localSeed,name+'-'+slot++));
        const g=emit('group',pos,Array.isArray(scale)?scale:[scale,scale,scale],null,
          {kit:name,role:name,seed:childSeed,...opts,children:[]});
        builders[name](scope(g.children,childSeed,opts.value??state,depth+1)); return g;
      }
    };
    return context;
  }
  build(scope(parts,rootSeed,value,0));
  // Trigonometry can differ in the final bits across browser and Node V8.
  // Canonicalise to nanometres / nanoradians before capturing replay proof.
  const rounded = n=>Math.round(n*1e9)/1e9;
  for(const part of walkParts(parts)) {
    part.pos=part.pos.map(rounded);
    part.rot=part.rot.map(rounded);
    part.size=part.size.map(rounded);
  }
  if(!parts.length) throw Error('Empty '+id);
  return {id,version:'0.1.0',seed,params:{value,lod,wear,gravity,reality,family},parts,palette,count};
}

export function* walkParts(parts) {
  for (const part of parts) {
    yield part;
    if(part.children) yield* walkParts(part.children);
  }
}

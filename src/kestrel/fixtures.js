// Optional host metadata. The original Kestrel model, registry and GLB remain unchanged.
import {buildComponent,generateKestrel,kitIds} from './index.js';
import {rotate} from './geometry.js';
import {props} from './props.js';

export const fixtureIds = Object.freeze([...kitIds,...Object.keys(props)]);
const rounded = x=>Math.round(x*1e9)/1e9;
const add=(a,b)=>a.map((x,i)=>x+b[i]);
const actionProfiles={
  door:['door-handle','open','grab rotate release'],
  drawer:['drawer-handle','extension','grab slide release'],
  handrail:['rail-grip','anchor','grab anchor release'],
  orange:['peel','pose','grab inspect release throw',.18],
  cell:['cell-grip','power','grab insert remove release',.59],
  container:['left-grip','pose','grab move release',7.2],
  tool:['tool-grip','contact','grab activate release',.21],
  seat:['seat-cushion','occupied','sit stand'],
  stick:['hand-contact','steer','grab rotate release'],
  throttle:['hand-contact','thrust','grab slide release'],
  button:['plunger','pressed','press release'],
  switch:['switch-pivot','enabled','grab toggle release'],
  dial:['dial-shaft','value','grab rotate release'],
  lever:['lever-handle','value','grab rotate release'],
  indicator:['signal-lens','lit','inspect'],
  cosmoscope:['scope-eyepiece','focus','grab rotate inspect release'],
  display:['flight-screen','chart','activate'],
  lighting:['diffuser','illumination','activate'],
  window:['sunshade','shade','slide'],
  gauge:['gauge-needle','reading','inspect'],
};

function joint(model){
  const {id,seed,params}=model;
  // Recover travel directly from the generator's seeded stops.
  function stop(node) {
    return generateKestrel(id,{seed,...params,value:0}).parts.find(p=>p.role===node);
  }
  function axis(type,node,axis,min,max){
    return {type,node,axis,min,max};
  }
  switch (id) {
    case 'door': return axis('hinge','door-hinge',[0,-1,0],0,Math.PI/2);
    case 'drawer': return axis('slider','drawer-slide',[0,0,1],0,.29);
    case 'throttle': return axis('slider','throttle-grip',[0,0,-1],-.07,.07);
    case 'stick': {
      const limit=Math.asin(.042/.109);
      return {...axis('gimbal','stick-grip',[-1,0,0],-limit,limit),secondary:[0,0,-1],secondaryLimit:.26};
    }
    case 'button': {
      const bottom=generateKestrel(id,{seed,...params,value:1}).parts.find(p=>p.role==='plunger').pos[2];
      return axis('spring','plunger',[0,0,-1],-.321,-bottom);
    }
    case 'switch': case 'dial': case 'lever': {
      const node=id==='dial'?'dial-shaft':id+'-pivot';
      const limit=stop(node).rot[id==='dial'?2:0];
      return axis(id==='dial'?'rotary':'hinge',node,id==='dial'?[0,0,-1]:[-1,0,0],-limit,limit);
    }
    case 'cosmoscope':return axis('rotary','scope-focus',[0,0,-1],0,.8*Math.PI);
    case 'orange': case 'container': case 'cell': case 'tool':return {type:'free'};
    default:return {type:'fixed'};
  }
}

// Compound hierarchies expose a conservative broad-phase box in fixture
// space. Hosts use the original parts for exact mesh picking.
function describe(model){
  const {id}=model;
  const [contact,output,actions,mass=0]=actionProfiles[id]??[null,'inspect','inspect'];
  const roles=new Map(),anchors=[];
  const min=[Infinity,Infinity,Infinity],max=min.map(x=>-x);
  function visit(parts,parent){
    for(const p of parts){
      const pos=parent(p.pos).map(rounded);
      if(p.role&&!roles.has(p.role))roles.set(p.role,pos);
      // Composite targets may repeat the same action (e.g. both power
      // dials). Keep their identities independent of the action dispatch.
      if(!contact&&p.action)anchors.push({id:p.action+'-'+anchors.length,action:p.action,position:pos});
      const map=v=>parent(add(rotate(v,p.rot),p.pos));
      if(p.children){
        visit(p.children,v=>map(v.map((x,i)=>x*p.size[i])));
        continue;
      }
      if(p.type==='label')continue;
      const [r,,d]=p.size,outer=Math.max(r,p.top??0);
      const half=p.type==='ball'?p.size:p.type==='cyl'?[outer,outer,d/2]:
        p.type==='ring'?[r+d,r+d,d]:p.size.map(n=>n/2);
      for(let k=0;k<8;k++){
        const point=map(half.map((n,i)=>k&(1<<i)?n:-n));
        for(let i=0;i<3;i++){
          min[i]=Math.min(min[i],point[i]);
          max[i]=Math.max(max[i],point[i]);
        }
      }
    }
  }
  visit(model.parts,v=>v);
  const center=max.map((x,i)=>rounded((x+min[i])/2));
  const size=max.map((x,i)=>rounded(x-min[i]));
  if(contact) {
    if(!roles.has(contact)) throw Error('Missing contact '+contact);
    anchors.unshift({id:contact,position:roles.get(contact)});
  }
  for(const name of ['right-grip','tool-tip','terminal']){
    if(roles.has(name))anchors.push({id:name,position:roles.get(name)});
  }
  if(!anchors.length)anchors.push({id,position:center});
  const collider=id==='orange'?{type:'sphere',center:[0,0,0],size:[.082,.082,.082],radius:.041}:
    {type:'box',center,size};
  return {actions:actions.split(' '),anchors,constraint:joint(model),mass,collider,output,
    ownership:id==='container'?'two-handed':'exclusive'};
}

export function generateFixture(id,input={}) {
  if(!fixtureIds.includes(id))throw new RangeError('Unknown fixture '+id);
  const model=Object.hasOwn(props,id)
    ?buildComponent(id,{...input,value:input.value??0},props[id])
    :generateKestrel(id,input);
  return {...model,interaction:describe(model)};
}

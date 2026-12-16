import { createSculptKit } from '../foundation/sculpt-kit.js';
import { hashSeed } from '../foundation/random.js';
import { kitIds, kitNames, generateKestrel } from './index.js';
import { staticMeshes } from './geometry.js';

const settings=[
  {id:'value',type:'number',minimum:0,maximum:1,default:.55},
  {id:'lod',type:'integer',minimum:0,maximum:1,default:0},
  {id:'wear',type:'number',minimum:0,maximum:1,default:.3},
  {id:'gravity',type:'number',minimum:.05,maximum:4,default:1},
  {id:'reality',type:'integer',minimum:0,maximum:2,default:0},
];
const dependencies={
  panel:['button','switch','dial'],
  dashboard:['panel','button','gauge','display'],
  cosmoscope:['fastener'],
  cockpit:['window','frame','seat','lighting','dashboard','throttle','stick','cosmoscope','indicator','lever','dial'],
  interior:['cockpit']
};
const provides=id=>'vehicle:kestrel:'+id;
export const kestrelKits = kitIds.map((id,i)=>createSculptKit({
  id:'factory-object-vehicle-kestrel-'+id, displayName:'Kestrel · '+kitNames[i],domainPath:'n:factory:object:vehicle',
  source:{module:'src/kestrel/registry.js',exportName:id+'Kit'},
  requires:['factory:object:vehicle','factory:artifact','factory:seed',...(dependencies[id]??[]).map(provides)],
  provides:[provides(id)],parameterSchema:settings,editor:{primary:['value','wear'],advanced:['gravity','reality','lod']},
  metadata:{outputFormats:['glb','json'],component:id,assembly:'Kestrel',mount:'local XYZ, metre, y up'},
},({seed,params})=>staticMeshes(generateKestrel(id,{...params,seed:/^\d+$/.test(seed)&&Number(seed)<=0xffffffff?Number(seed):hashSeed(seed)}))));

export const [materialKit,fastenerKit,buttonKit,switchKit,dialKit,leverKit,indicatorKit,
  gaugeKit,displayKit,panelKit,dashboardKit,seatKit,stickKit,throttleKit,windowKit,
  frameKit,lightingKit,cockpitKit,cosmoscopeKit,interiorKit] = kestrelKits;

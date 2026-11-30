import {scatteredEllipses,irregularPolygon,radial} from '../../domains/procedural/Shape/Distribution.js';
import {deriveSeed,createRandomStream} from '../../foundation/random.js';
const el=(...args)=>({kind:'ellipse',args});
const line=(ax,ay,bx,by,width)=>({kind:'segment',args:[ax,ay,bx,by],width});
const ring=(radius,width)=>({kind:'ring',x:0,y:0,radius,width});
export const maskNames=['DustSoft','DustEroded','Grain','Droplet','Fragment','Snowflake','Splash','Ripple'];
export function maskProfile(name,seed){const s=deriveSeed(seed,name),rand=createRandomStream(s);switch(name){
case 'DustSoft':return {primitives:[el(0,0,.48,.45,0),...scatteredEllipses(s,9,{radius:.43,min:.15,max:.3})],amplitude:.13,softness:.21,textureStrength:.2};
case 'DustEroded':return {primitives:[el(0,0,.35,.31,0),...scatteredEllipses(s,12,{radius:.54,min:.10,max:.23})],amplitude:.24,softness:.075,textureStrength:.48};
case 'Grain':return {primitives:scatteredEllipses(s,21,{radius:.67,min:.014,max:.077}),amplitude:.018,softness:.012,textureStrength:.1};
case 'Droplet':return {primitives:[el(0,.13,.26,.36,0),{kind:'polygon',points:[[-.215,.03],[-.14,-.28],[0,-.66],[.14,-.28],[.215,.03]]}],amplitude:.013,softness:.025,textureStrength:.05};
case 'Fragment':return {primitives:[{kind:'polygon',points:irregularPolygon(s,7,.65)}],amplitude:.04,softness:.021,textureStrength:.18};
case 'Snowflake':{const primitives=radial(6,(_,a)=>{const c=Math.cos(a),d=Math.sin(a),out=[line(0,0,.72*c,.72*d,.028)];for(const r of [.32,.49])for(const sign of [-1,1]){const b=a+sign*Math.PI/3;out.push(line(r*c,r*d,r*c+.19*Math.cos(b),r*d+.19*Math.sin(b),.018));}return out;}).flat();return {primitives,amplitude:.006,softness:.012,textureStrength:.03};}
case 'Splash':{const primitives=radial(11,(_,a)=>{const b=a+rand.range(-.16,.16),r=rand.range(.36,.74);return [line(.14*Math.cos(a),.14*Math.sin(a),r*Math.cos(b),r*Math.sin(b),rand.range(.018,.046)),el((r+.06)*Math.cos(b),(r+.06)*Math.sin(b),.022,.036,b)];}).flat();return {primitives:[...primitives,ring(.21,.065)],amplitude:.035,softness:.025,textureStrength:.12};}
case 'Ripple':return {primitives:[ring(.27,.036),ring(.48,.027),ring(.69,.017)],amplitude:.018,softness:.022,textureStrength:.12};
default:throw new RangeError(`Unknown mask ${name}`);}}

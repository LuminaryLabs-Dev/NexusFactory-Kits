import {createRandomStream} from '../../../foundation/random.js';
export function radial(count,fn){if(!Number.isInteger(count)||count<1||count>256)throw new RangeError('Invalid distribution');return Array.from({length:count},(_,i)=>fn(i,i*2*Math.PI/count));}
export function scatteredEllipses(seed,count,{radius=.5,min=.06,max=.2}={}){const random=createRandomStream(seed);return radial(count,(_,angle)=>{const r=radius*Math.sqrt(random.float()),a=angle+random.range(-.5,.5),s=random.range(min,max);return {kind:'ellipse',args:[r*Math.cos(a),r*Math.sin(a),s,s*random.range(.55,1),a]};});}
export function irregularPolygon(seed,count,radius){const random=createRandomStream(seed);return radial(count,(_,a)=>{const r=radius*random.range(.7,1);return [r*Math.cos(a),r*Math.sin(a)];});}

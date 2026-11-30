import {clamp01,smoothstep} from '../Math/Noise.js';
export function coverage(distance,softness){if(!(softness>0))throw new RangeError('Positive softness required');return (x,y)=>1-smoothstep(-softness,softness,distance(x,y));}
export function multiply(a,b){return (x,y)=>clamp01(a(x,y)*b(x,y));}
export function bounded(field){return (x,y)=>clamp01(field(x,y))*(1-smoothstep(.81,.92,Math.max(Math.abs(x),Math.abs(y))));}
export function perturb(distance,noise,amplitude){return (x,y)=>distance(x,y)+noise(x,y)*amplitude;}

import {createSeededRandom,deriveSeed} from '../../../foundation/random.js';
export const clamp01=v=>Math.max(0,Math.min(1,v));
export function smoothstep(a,b,x){const t=clamp01((x-a)/(b-a));return t*t*(3-2*t);}
export function noise2D(seed, frequency=5, octaves=4){
  if(!Number.isInteger(frequency)||frequency<1||frequency>32||!Number.isInteger(octaves)||octaves<1||octaves>5)throw new RangeError('Invalid noise budget');
  const grids=Array.from({length:octaves},(_,i)=>{
    const n=frequency*2**i+2,rand=createSeededRandom(deriveSeed(seed,i));
    return {n,data:Float32Array.from({length:n*n},()=>rand()*2-1)};
  });
  return (x,y)=>{let total=0,weight=1,norm=0;for(const {n,data} of grids){
    const px=clamp01((x+1)/2)*(n-2),py=clamp01((y+1)/2)*(n-2),ix=Math.floor(px),iy=Math.floor(py),u=smoothstep(0,1,px-ix),v=smoothstep(0,1,py-iy);
    const a=data[iy*n+ix]*(1-u)+data[iy*n+ix+1]*u,b=data[(iy+1)*n+ix]*(1-u)+data[(iy+1)*n+ix+1]*u;
    total+=(a*(1-v)+b*v)*weight;norm+=weight;weight*=.5;
  }return total/norm;};
}

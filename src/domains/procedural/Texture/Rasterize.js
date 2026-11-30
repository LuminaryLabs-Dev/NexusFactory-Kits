import {clamp01} from '../Math/Noise.js';
export function rasterize(field,size){if(![128,256,512,1024].includes(size))throw new RangeError('Unsupported resolution');const pixels=new Uint8Array(size*size*4);for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  let a=0;for(const dy of [.25,.75])for(const dx of [.25,.75])a+=clamp01(field((x+dx)*2/size-1,(y+dy)*2/size-1));
  if(!Number.isFinite(a))throw new TypeError('Nonfinite field sample');const i=(y*size+x)*4;pixels[i]=pixels[i+1]=pixels[i+2]=255;pixels[i+3]=Math.round(a*255/4);
}return {width:size,height:size,pixels};}
export function inspectMask({width,height,pixels}){let min=255,max=0,occupied=0,edge=0,neutral=true;const pad=Math.max(2,Math.floor(width*.025));for(let y=0;y<height;y++)for(let x=0;x<width;x++){const i=(y*width+x)*4,a=pixels[i+3];min=Math.min(min,a);max=Math.max(max,a);if(a>0){occupied++;if(x<pad||y<pad||x>=width-pad||y>=height-pad)edge++;}if(pixels[i]!==255||pixels[i+1]!==255||pixels[i+2]!==255)neutral=false;}
return {valid:pixels.length===width*height*4&&min===0&&max>127&&occupied>width*height*.005&&occupied<width*height*.9&&edge===0&&neutral,min,max,occupied,edge,neutral};}

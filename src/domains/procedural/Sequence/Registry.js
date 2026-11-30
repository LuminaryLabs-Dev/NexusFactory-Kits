import {defineAlgorithm} from './Evaluate.js';
import {noise2D,clamp01} from '../Math/Noise.js';
import {composeDistance} from '../Shape/Compose.js';
import {coverage,bounded,perturb} from '../Field/Compose.js';
import {rasterize,inspectMask} from '../Texture/Rasterize.js';
const def=(id,inputs,output,execute)=>defineAlgorithm({id,inputs,output,execute});
const definitions=[
 def('shape.distance',{profile:'object'},'field',({profile})=>composeDistance(profile)),
 def('math.noise.fractal2d',{seed:'seed'},'field',({seed})=>noise2D(seed)),
 def('field.perturb',{shape:'field',noise:'field',profile:'object'},'field',({shape,noise,profile})=>perturb(shape,noise,profile.amplitude)),
 def('field.coverage',{shape:'field',profile:'object'},'field',({shape,profile})=>coverage(shape,profile.softness)),
 def('field.modulate',{mask:'field',noise:'field',profile:'object'},'field',({mask,noise,profile})=>bounded((x,y)=>mask(x,y)*clamp01(1+noise(x,y)*profile.textureStrength))),
 def('texture.rasterize',{field:'field',size:'number'},'image',({field,size})=>rasterize(field,size)),
 def('texture.validate-mask',{image:'image'},'object',({image})=>inspectMask(image))
];
export const algorithms=Object.freeze(Object.fromEntries(definitions.map(a=>[a.id,a])));

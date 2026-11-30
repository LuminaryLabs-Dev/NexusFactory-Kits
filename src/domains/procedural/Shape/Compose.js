import {ellipse,polygon,segment,union} from './Distance.js';
export function composeDistance({primitives}){
 if(!Array.isArray(primitives)||!primitives.length||primitives.length>256)throw new RangeError('Invalid primitive count');
 return union(...primitives.map(p=>{
  switch(p.kind){
   case 'ellipse': return (x,y)=>ellipse(x,y,...p.args);
   case 'polygon': return (x,y)=>polygon(x,y,p.points);
   case 'segment': return (x,y)=>segment(x,y,...p.args)-p.width;
   case 'ring': return (x,y)=>Math.abs(Math.hypot(x-p.x,y-p.y)-p.radius)-p.width;
   default: throw new TypeError(`Unknown primitive: ${p.kind}`);
  }
 }));
}

export function ellipse(x,y,cx,cy,rx,ry,angle=0){const c=Math.cos(angle),s=Math.sin(angle),u=x-cx,v=y-cy;return (Math.hypot((c*u+s*v)/rx,(-s*u+c*v)/ry)-1)*Math.min(rx,ry);}
export function segment(x,y,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-ax-t*dx,y-ay-t*dy);}
export function polygon(x,y,points){let inside=false,d=Infinity;for(let i=0,j=points.length-1;i<points.length;j=i++){const [ax,ay]=points[j],[bx,by]=points[i];d=Math.min(d,segment(x,y,ax,ay,bx,by));if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;}return inside?-d:d;}
export function union(...fields){return (x,y)=>Math.min(...fields.map(f=>f(x,y)));}

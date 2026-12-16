// Shared indexed surface data for interactive hosts and the registry GLB exporter.
const turn = 2*Math.PI;
const unit = v=>{const l=Math.hypot(...v);return v.map(n=>n/l)};
const times = (v,s)=>v.map((x,i)=>x*s[i]);
const offset = (v,t)=>v.map((x,i)=>x+t[i]);
export function rotate([x,y,z],[a,b,c]) {
  const i=x*Math.cos(c)-y*Math.sin(c),j=x*Math.sin(c)+y*Math.cos(c);
  const k=z*Math.cos(b)-i*Math.sin(b);
  return [i*Math.cos(b)+z*Math.sin(b),j*Math.cos(a)-k*Math.sin(a),j*Math.sin(a)+k*Math.cos(a)];
}
export function shape(p,lod=0) {
  const [w,h,d]=p.size, sides=p.sides??(lod?12:24);
  const positions=[],normals=[],uvs=[],indices=[];
  function vertex(v,n,u,t){positions.push(...v);normals.push(...n);uvs.push(u,t);return positions.length/3-1}
  function quad(a,b,c,e){indices.push(a,b,c,c,b,e)}
  if(p.type==='box'){
    const half=p.size.map(v=>v/2);
    const r=Math.max(0, Math.min(p.bevel||0,Math.min(...half)*.94));
    const cuts=half.map(v=>r?[-v,-v+r,v-r,v]:[-v,v]);
    for(let axis=0;axis<3;++axis)for(const sign of [-1,1]){
      const i=(axis+(sign>0?1:2))%3,j=3-i-axis;
      const nx=cuts[i].length;
      for(const y of cuts[j])for(const x of cuts[i]){
        const v=[0,0,0];v[i]=x;v[j]=y;v[axis]=sign*half[axis];
        const q=v.map((f,k)=>Math.max(-half[k]+r,Math.min(half[k]-r,f)));
        const n=r?unit(v.map((f,k)=>f-q[k])):[0,1,2].map(k=>axis===k?sign:0);
        const o=vertex(q.map((f,k)=>f+r*n[k]),n,x/(2*half[i])+.5,y/(2*half[j])+.5);
        if(x!==cuts[i][0]&&y!==cuts[j][0])quad(o-nx-1,o-nx,o-1,o);
      }
    }
  } else if(p.type==='cyl') {
    const a=p.top??w;
    for(let i=0;i<=sides;++i){
      const x=Math.cos(i*turn/sides),y=Math.sin(i*turn/sides),n=unit([d*x,d*y,w-a]);
      const j=vertex([x*w,y*w,-d/2],n,i/sides,0);
      vertex([x*a,y*a,d/2],n,i/sides,1);
      if(i)quad(j-2,j,j-1,j+1);
    }
    for(const side of [-1,1]){
      const radius=side===1?a:w;
      const n=[0,0,side],center=vertex([0,0,d*side/2],n,.5,.5);
      for(let i=0;i<=sides;++i){
        const x=Math.cos(i*turn/sides),y=side*Math.sin(i*turn/sides);
        const k=vertex([x*radius,y*radius,d*side/2],n,.5+.5*x,.5+.5*y);
        if(i)indices.push(center,k-1,k);
      }
    }
  } else if(p.type==='ball'||p.type==='ring'){
    const torus=p.type==='ring', m=torus?(lod?5:9):(lod?7:12);
    for(let j=0;j<=m;++j)for(let i=0;i<=sides;++i){
      const u=i/sides,v=j/m, phi=v*(torus?turn:Math.PI)-(torus?0:Math.PI/2);
      const x=Math.cos(turn*u),y=Math.sin(turn*u),z=Math.sin(phi),t=Math.cos(phi);
      const n=[t*x,t*y,z];
      const k=torus?vertex([x*(w+d*t),y*(w+d*t),d*z],n,u,v)
        :vertex(times(n,p.size),unit(n.map((f,i)=>f/p.size[i])),u,v);
      if(i&&j){
        if(torus||j>1)indices.push(k-sides-2,k-sides-1,k-1);
        if(torus||j<m)indices.push(k-1,k-sides-1,k);
      }
    }
  } else throw Error('Unknown shape '+p.type);
  return {positions,normals,indices,uvs};
}

export function surface(model, part) {
  const m=part.mat;
  const polished=['steel','trim','brass'].includes(m);
  const lit=['amber','white','teal'].includes(m);
  const soft=['cloth','leather','rubber'].includes(m);
  return {
    color:part.color??model.palette[m],
    metalness:polished?.68:soft?.04:.32,
    roughness:(polished?.23:soft?.67:.39)+model.params.wear*.16,
    emission:lit?1.14:m==='screen'?.32:0,
    opacity:m==='glass'?.085:1
  };
}

// Static exports bake the exact transforms of each articulated part at the
// requested control position. Text remains semantic metadata for native hosts.
export function staticMeshes(model) {
  const buckets=new Map(), materials={},labels=[];
  const linear=x=>[16,8,0].map(b=>Math.pow(((x>>b)&255)/255,2.2));
  function visit(parts, map, normal) {
    for(const p of parts){
      if(p.type==='group'){
        visit(p.children,v=>map(offset(rotate(times(v,p.size),p.rot),p.pos)),
          n=>normal(rotate(n.map((x,k)=>x/p.size[k]),p.rot)));
        continue;
      }
      if(p.type==='label'){labels.push({text:p.text,anchor:map(p.pos)});continue}
      const {color,metalness,roughness,opacity,emission}=surface(model,p);
      const id=p.mat+(p.color==null?'':'-'+color);
      if(!buckets.has(id)){
        const rgb=linear(color);
        materials[id]={baseColorFactor:[...rgb,opacity],metallicFactor:metalness,roughnessFactor:roughness,
          emissiveFactor:rgb.map(v=>Math.min(1,v*emission)),...(opacity<1?{alphaMode:'BLEND',doubleSided:true}:{})};
        buckets.set(id,{id,material:id,positions:[],normals:[],indices:[],transparent:opacity<1});
      }
      const mesh=buckets.get(id),g=shape(p,model.params.lod),base=mesh.positions.length/3;
      for(let i=0;i<g.positions.length;i+=3){
        mesh.positions.push(...map(offset(rotate(g.positions.slice(i,i+3),p.rot),p.pos)));
        mesh.normals.push(...unit(normal(rotate(g.normals.slice(i,i+3),p.rot))));
      }
      for(const i of g.indices)mesh.indices.push(base+i);
    }
  }
  visit(model.parts,x=>x,x=>x);
  return {meshes:[...buckets.values()],materials,metadata:{labels,components:model.count,shipyard:model.params.family}};
}

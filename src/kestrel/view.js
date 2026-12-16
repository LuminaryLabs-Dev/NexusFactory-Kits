// Viewer adapter. Three.js belongs to the host, never to the generation model.
import {shape,surface} from './geometry.js';

function enamel(T, wear) {
  const n=128,pixels=new Uint8Array(n*n*4);
  let s=713;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    s=(Math.imul(s,1664525)+1013904223)>>>0;
    const dust=s>>>24, grain=255-(dust>>4)-Math.round(wear*((y*13)%9+(dust<8?36:3)));
    pixels.set([grain,grain,grain,255],(y*n+x)*4);
  }
  const map=new T.DataTexture(pixels,n,n);
  map.colorSpace=T.SRGBColorSpace;
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;map.needsUpdate=true;return map;
}

export function buildModel(T,model) {
  const root=new T.Group(),geometries=new Map(),materials=new Map();
  const paint=enamel(T,model.params.wear);
  root.name=model.id; root.userData.seed=model.seed;
  function material(p){
    const id=p.mat+':'+(p.color??'');
    if(!materials.has(id)){
      const {color,metalness,roughness,opacity,emission}=surface(model,p);
      materials.set(id,new T.MeshStandardMaterial({color,metalness,roughness,
        map:opacity<1||emission?null:paint,
        transparent:opacity<1, opacity, depthWrite:opacity===1,
        emissive:color, emissiveIntensity:emission||.047,
        side:opacity<1?T.DoubleSide:T.FrontSide}));
    }
    return materials.get(id);
  }
  function text(p) {
    const id='text:'+p.text+':'+p.mat+':'+p.color;
    if(!materials.has(id)){
      const canvas=document.createElement('canvas');
      canvas.width=Math.max(48,p.text.length*48);canvas.height=80;
      const ctx=canvas.getContext('2d');
      ctx.font='bold 74px monospace'; ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.fillText(p.text,canvas.width*.5,42,canvas.width);
      const map=new T.CanvasTexture(canvas);map.anisotropy=4;
      materials.set(id,new T.MeshBasicMaterial({map,color:p.color??model.palette[p.mat],transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,toneMapped:false}));
    }
    return new T.Mesh(new T.PlaneGeometry(p.size[0],p.size[1]),materials.get(id));
  }
  function visit(parts,parent){
    for(const p of parts){
      let obj;
      if(p.type==='group'){
        obj=new T.Group();obj.scale.fromArray(p.size);visit(p.children,obj);
      } else if(p.type==='label'){
        if(typeof document==='undefined') continue;
        obj=text(p);
      } else {
        const key=[p.type,...p.size,p.top,p.sides,p.bevel].join('/');
        if(!geometries.has(key)){
          const geom=new T.BufferGeometry(),data=shape(p,model.params.lod);
          for(const [attr,field,n] of [['position','positions',3],['normal','normals',3],['uv','uvs',2]])
            geom.setAttribute(attr,new T.Float32BufferAttribute(data[field],n));
          geom.setIndex(data.indices);geometries.set(key,geom);
        }
        obj=new T.Mesh(geometries.get(key),material(p));
        obj.castShadow=p.mat!=='glass';obj.receiveShadow=true;
      }
      obj.position.fromArray(p.pos);obj.rotation.set(...p.rot);
      obj.name=p.role??p.kit??p.type;
      obj.userData={action:p.action,role:p.role,kit:p.kit,finish:p.mat};
      parent.add(obj);
    }
  }
  visit(model.parts,root);return root;
}

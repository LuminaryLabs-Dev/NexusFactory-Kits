// Mount space in metres. Face +Z, Y up. Controls move as a group about a
// stable origin, with separate contact nodes for each hand and socket.
const sides = [-1,1];
const up = [-Math.PI/2,0,0];
const across = [0,Math.PI/2,0];

function door(c) {
  const finish = c.pick(['hull','panel','steel']);
  const plate = c.pick(['panel','dark','hull']);
  const stripe = c.rand(.48,.65);
  c.group([-.48,0,0], {role:'door-hinge',rot:[0,-Math.PI/2*c.value,0]}, d=>{
    d.box([.48,0,0],[.96,2.02,.055],finish,{bevel:.022});
    d.box([.48,0,.029],[.86,1.89,.018],plate,{bevel:.008});
    d.box([.48,.56,.042],[.52,.35,.023],'trim',{bevel:.011});
    d.box([.48,.56,.055],[.477,.307,.012],'screen',{bevel:.006});
    d.box([.48,.57,.063],[.445,.258,.009],'glass');
    d.box([.48,-.68,.044],[stripe,.026,.014],'accent');
    d.box([.48,-.79,.044],[.7,.15,.024],'steel',{bevel:.01});
    for(const s of sides){
      d.cyl([0,.68*s,0],.026,.215,'trim',{rot:up});
      d.cyl([.788,.108*s,.067],.023,.067,'steel');
      d.box([.105,.64*s,.043],[.023,.42,.014],'accent');
    }
    d.box([.788,0,.045],[.11,.34,.012],'dark',{bevel:.005});
    d.box([.788,.21,.043],[.072,.022,.012],'teal');
    d.cyl([.788,0,.1],.021,.26,'accent',{rot:up,role:'door-handle'});
    if(!d.lod) for(let i=-2;i<=2;i++) d.box([.48+i*.12,-.79,.057],[.075,.014,.005],'panel');
  });
}

function drawer(c) {
  const trim=c.pick(['trim','steel','brass']), width=c.rand(.47,.54);
  c.box([0,0,-.18],[width,.19,.02],'panel');
  for(const s of sides){
    c.box([s*(width/2-.01),0,0],[.02,.19,.36],'hull');
    c.box([0,.09*s,0],[width,.01,.36],'hull');
  }
  c.group([0,0,.29*c.value],{role:'drawer-slide'},d=>{
    d.box([0,-.073,.008],[width-.056,.014,.318],'steel');
    d.box([0,0,-.145],[width-.056,.136,.012],'steel');
    d.box([0,0,.18],[width-.05,.16,.026],'panel',{bevel:.011});
    d.box([0,.058,.194],[width*.77,.007,.004],'accent');
    for(const s of sides){
      d.box([s*(width/2-.034),0,.008],[.012,.14,.318],trim);
      d.cyl([s*.087,0,.221],.01,.06,trim);
    }
    d.box([0,0,.195],[.229,.072,.006],'dark');
    d.cyl([0,0,.25],.014,.194,'trim',{rot:across,role:'drawer-handle'});
  });
}

function handrail(c) {
  const ring=c.pick(['trim','brass','steel']),grip=c.rand(.181,.212);
  for(const s of sides){
    c.cyl([s*.252,0,-.083],.038,.016,'steel');
    c.cyl([s*.252,0,-.038],.017,.086,ring);
    c.cyl([s*(grip+.008),0,0],.023,.021,'accent',{rot:across});
    if(!c.lod) for(let i=1;i<6;i++)
      c.cyl([s*i*.028,0,0],.021,.004,'steel',{rot:across});
  }
  c.cyl([0,0,0],.017,.58,ring,{rot:across});
  c.cyl([0,0,0],.02,grip*2,'accent',{rot:across,role:'rail-grip'});
}

function orange(c) {
  const tone = c.int(73,142);
  const radius=.041;
  c.ball([0,0,0],[radius,.039,radius],'cloth',{role:'peel',color:0xf90006+(tone<<8),sides:c.lod?12:32});
  c.cyl([0,.039,0],.004,.005,'leather',{rot:up,top:.002});
  const tilt = c.rand(-.35,.35);
  c.group([0,.041,0],{rot:[0,0,tilt]},g=>{
    g.ball([.009,0,0],[.012,.0016,.005],'cloth',{role:'leaf',color:0x508330});
  });
  // The passenger's dark thread runs along the front of the peel.
  c.group([0,0,0],{rot:[0,c.rand(-.29,.29),0]},g=>{
    for(let i=-4;i<=4;i++){
      const a=i*.22;
      g.box([0,.0389*Math.sin(a),.0411*Math.cos(a)],[.009,.0012,c.lod?.006:.003],'rubber',
        {rot:[-a,0,.28],role:'stitch'});
    }
  });
}

function cell(c) {
  const cap=c.pick(['brass','steel','trim']);
  const n=c.int(3,6);
  c.cyl([0,0,0],.039,.166,'panel',{rot:up,role:'cell-grip'});
  for(const s of sides){
    c.cyl([0,s*.083,0],.042,.016,cap,{rot:up});
    c.cyl([0,s*.068,0],.04,.009,'accent',{rot:up});
  }
  c.cyl([0,-.094,0],.024,.008,'brass',{rot:up,role:'terminal'});
  c.cyl([0,.094,0],.033,.008,'rubber',{rot:up});
  const band=c.rand(.006,.021);
  for(const side of sides)c.box([side*.034,0,.019],[.004,.09,band],'hull',{rot:[0,side*.51,0]});
  c.box([0,0,.039],[.021,.114,.006],'screen');
  for(let i=0;i<6;i++) c.box([0,i*.017-.0425,.043],[.015,.011,.003],i<n?'teal':'steel');
}

function container(c) {
  const paint=c.pick(['hull','panel','steel']),rim=c.pick(['accent','trim','brass']);
  const spacing=c.rand(.125,.17);
  c.box([0,0,0],[.46,.3,.32],paint,{bevel:.027});
  c.box([0,.114,0],[.47,.024,.33],'rubber',{bevel:.011});
  c.box([0,.143,0],[.473,.041,.338],rim,{bevel:.018});
  for (const s of sides){
    c.box([spacing*s,0,0],[.031,.335,.35],'dark',{bevel:.009});
    c.box([spacing*s,.066,.178],[.044,.057,.011],'steel');
    for(const z of sides)c.box([s*.25,0,z*.073],[.05,.028,.023],rim);
    c.cyl([s*.275,0,0],.016,.179,'trim',{role:s<0?'left-grip':'right-grip'});
  }
  c.label([0,0,.162],'CARGO',.028,'ivory');
}

function tool(c) {
  // Insulated service probe with a flat contact tip.
  const shell=c.pick(['brass','trim','steel']),length=c.rand(.094,.118);
  c.cyl([0,0,0],.023,.132,'rubber',{rot:up,role:'tool-grip'});
  for(const s of sides)c.cyl([0,s*.062,0],.025,.014,shell,{rot:up});
  c.cyl([0,.087,0],.024,.04,'accent',{rot:up,top:.011});
  c.cyl([0,.106+length/2,0],.008,length,'trim',{rot:up});
  c.box([0,.11+length,0],[.021,.01,.007],'brass',{role:'tool-tip'});
  if(!c.lod)for(let i=-3;i<=3;i++)c.cyl([0,.013*i,0],.024,.004,i%2?'panel':'steel',{rot:up});
}

export const props={door,drawer,handrail,orange,cell,container,tool};

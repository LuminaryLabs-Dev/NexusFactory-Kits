// The mount datums below are eye-relative. Both detail levels share stops,
// grip pivots and clearances. The same assemblies feed Studio and the ship.
const sides=[-1,1];
const half=Math.PI/2;
export const stations = Object.freeze({
  visor:[0,-.045,-1.24], desk:[0,-.367,-1.016],
  seat:[0,-1.16,.045], throttle:[-.392,-.514,-.561],
  stick:[.41,-.471,-.557], scope:[.599,-.105,-.891]
});

function glove(c, side, anchor) {
  const left=side<0;
  c.group(anchor,{role:left?'left-hand':'right-hand',action:left?'throttle':'stick'},g=>{
    const wrist=[-side*.008,-.039,.094];
    const elbow=[-side*.059,-.191,.473];
    g.rod(elbow,wrist,.058,'cloth',{top:.042,sides:14});
    for(let j=0;j<5;j++){
      const z=.114+j*.03,y=-.047-j*.012;
      g.cyl([-side*(.012+j*.005),y,z],.05+j*.0017,j===1?.016:.01,
        ['rubber','accent','trim','cloth','cloth'][j],{rot:[.39,-side*.18,0],sides:16});
    }
    g.ball(wrist,[.041,.038,.06],'rubber');
    const skin='leather';
    if(left) {
      // Gauntlet wraps the wrist over the horizontal grip.
      g.rod(wrist,[0,.028,.049],.034,skin,{top:.04,sides:16,role:'gauntlet'});
      g.ball([0,.032,.039],[.053,.024,.064],skin);
      g.box([0,.055,.036],[.067,.009,.041],'dark',{bevel:.004,rot:[.12,0,0]});
      for(let j=0;j<4;j++){
        const x=(j-1.5)*.022;
        g.rod([x,.034,.02],[x,.036,-.023],.012,skin);
        g.rod([x,.036,-.023],[x,.008,-.042],.011,skin);
        g.ball([x,.035,-.022],[.012,.011,.015],'rubber');
      }
      g.rod([.032,.012,.042],[.041,-.019,.031],.016,skin);
    } else {
      g.rod(wrist,[.025,-.011,.046],.036,skin,{top:.034,sides:16,role:'gauntlet'});
      g.ball([.03,-.008,.037],[.025,.052,.053],skin);
      for(let j=0;j<4;j++){
        const y=(j-1.5)*.021;
        g.rod([.031,y,.02],[.03,y,-.017],.012,skin);
        g.rod([.03,y,-.017],[-.008,y,-.032],.011,skin);
        g.ball([.032,y,-.014],[.013,.011,.014],'rubber');
      }
      g.rod([.017,-.018,.041],[-.026,.026,.025],.017,skin);
      g.ball([-.025,.027,.025],[.014,.017,.014],'rubber');
    }
  });
}

function cockpit(c){
  const trim=c.pick(['steel','trim','brass']), rim=c.family===2?'accent':'trim';
  const shell=c.pick(['hull','panel','dark']);
  const series=c.int(10,99);
  const sideWidth=c.rand(.198,.261);
  c.add('window',stations.visor);
  c.add('frame',stations.visor);
  c.add('seat',stations.seat,1,{value:.5});
  c.box([0,-1.20,-.37],[2.78,.08,1.84],'dark',{role:'deck'});
  c.box([0,.79,-.38],[2.81,.075,1.82],shell,{role:'roof'});
  c.add('lighting',[0,.70,-.76],1.24,{value:.88});
  c.box([0,-.761,-1.095],[2.64,.796,.29],'panel',{bevel:.049});
  c.box([0,-.398,-1.088],[1.7,.382,.166],shell,{bevel:.049});
  c.add('dashboard',stations.desk,1.48,{rot:[-.205,0,0]});
  for (const s of sides) {
    // Splayed console wings and overhead load paths join the pressure frame.
    c.box([s*1.352,-.188,-.24],[.083,1.98,1.43],shell,{bevel:.036});
    c.rod([s*.899,.683,-1.15],[s*.603,.746,.28],.048,trim,{sides:8});
    c.rod([s*.889,.643,-1.15],[s*.588,.706,.28],.012,'amber');
    c.rod([s*.9,-.596,-1.194],[s*.9,.635,-1.194],.042,shell,{sides:8});
    c.rod([s*.87,-.59,-1.16],[s*.87,.628,-1.16],.009,rim);
    c.rod([s*.891,.471,-1.167],[s*.691,.66,-1.167],.035,shell,{sides:8});
    c.box([s*.873,-.425,-.814],[.379,.438,.375],shell,{rot:[0,-s*.59,0],bevel:.04});
    c.box([s*.774,-.383,-.65],[.284,.29,.061],'panel',{rot:[-.21,-s*.59,0],bevel:.018});
    c.box([s*.719,-.239,-.684],[.238,.016,.025],trim,{rot:[0,-s*.59,0]});
    const pos=s<0?stations.throttle:stations.stick;
    c.box([pos[0],pos[1]-.273,pos[2]],[sideWidth,.546,.474],shell,{bevel:.028});
    c.box([pos[0],pos[1]-.019,pos[2]],[sideWidth+.013,.038,.389],'rubber',{bevel:.012});
    c.add(s<0?'throttle':'stick',pos,1,{action:s<0?'throttle':'stick'});
    const travel=2*c.value-1;
    glove(c,s,[pos[0],pos[1]+(s<0?.225:.071+Math.sqrt(.109**2-(.042*travel)**2)),pos[2]-(s<0?.07:.042)*travel]);
    if(!c.lod) {
      for (let j=0;j<7;j++)
        c.box([s*.755,-.295-j*.022,-.62],[.111,.011,.027],'dark',{rot:[0,-s*.59,0]});
      for(const y of [-.14,.31,.51])c.cyl([s*.9,y,-1.142],.012,.015,trim,{sides:6});
      c.box([s*.555,-.184,-.928],[.29,.022,.127],shell,{bevel:.006});
    }
  }
  // Padded windshield gussets vary with yard tooling. Preserve the forward cone.
  const rise=c.rand(.113,.258);
  for (const hand of sides) {
    c.rod([hand*.857,-.172,-1.122],[hand*.857,-.172+rise,-1.122],.021,trim);
    c.rod([hand*.857,-.172+rise,-1.122],[hand*.748,-.172,-1.122],.013,shell);
    if(c.family<2) c.box([hand*.821,-.196,-1.108],[.125,.043,.091],rim,{bevel:.016});
    if(!c.lod) for(let j=0;j<4;j++)c.box([hand*.848,-.13+j*.016,-1.101],[.017,.004,.005],j?'ivory':'amber');
  }
  c.add('cosmoscope',stations.scope,.242,{rot:[-.074,-.504,0],action:'scope'});
  c.box([-.518,-.156,-.881],[.331,.104,.077],shell,{bevel:.015});
  c.label([-.521,-.154,-.84],'KESTREL  /  '+series,.024,'ivory');
  c.add('indicator',[-.31,-.165,-.86],.053,{value:1,role:'master-light',action:'power'});
  c.add('dial',[-.649,-.165,-.833],.065,{action:'power'});
  c.box([.387,-.161,-.898],[.128,.108,.06],'panel',{bevel:.008});
  const gear=c.add('lever',[.387,-.155,-.866],.081,{action:'gear'});
  // Right-hand mount is viewed from port. Move marks to the visible side,
  // without reversing the type or reflecting the pivot's mechanical travel.
  for(const fixed of gear.children) if(fixed.type!=='group') fixed.pos[0]*=-1;
  c.label([.387,-.201,-.861],'GEAR',.011,'ivory');
  // Coaming: overlapping rails bridge the bezel and canopy.
  c.box([0,-.21,-1.05],[1.576,.034,.244],'rubber',{bevel:.014});
  c.box([0,-.206,-.928],[1.508,.009,.007],trim);
  c.box([.572,-.222,-.876],[.308,.028,.19],'dark',{bevel:.012});
  c.box([-.507,-.213,-.917],[.408,.031,.165],shell,{bevel:.011});
  c.box([-.31,-.163,-.887],[.072,.084,.052],'dark',{bevel:.007});
  // Knee recess, foot rests and lower console.
  c.box([0,-.746,-.914],[.412,.364,.103],shell,{bevel:.024});
  for (const x of [-.138,.138]) {
    c.rod([x,-1.14,-.798],[x,-.751,-.798],.025,'steel');
    c.box([x,-.869,-.761],[.142,.236,.046],'rubber',{bevel:.013,rot:[-.25,0,0]});
    if(!c.lod)for(let i=0;i<6;i++) c.box([x,-.932+.028*i,-.723-.007*i],[.109,.007,.012],'steel');
  }
  c.box([0,.623,-1.128],[1.411,.117,.238],shell,{bevel:.044});
  c.box([0,.56,-1.08],[1.244,.012,.097],rim,{bevel:.004});
}

function interior(c) {
  c.add('cockpit',[0,0,0]);
  const light=c.family%2?'amber':'teal',trim=c.pick(['brass','steel','trim']);
  const fabric=c.pick(['leather','cloth']), count=c.int(3,5);
  c.box([0,-1.20,2.197],[2.81,.08,3.51],'panel',{role:'aisle-floor'});
  c.box([0,.79,2.197],[2.81,.075,3.51],'hull');
  for(const s of sides){
    c.box([s*1.353,-.198,2.197],[.086,1.991,3.51],'panel');
    c.box([s*.437,-1.154,2.17],[.022,.009,3.44],'accent');
    c.box([s*.925,-.958,2.063],[.693,.408,2.91],'dark',{bevel:.04});
    for(let j=0;j<4;j++){
      const z=.908+j*.709;
      c.box([s*1.143,-.394,z],[.226,.907,.64],fabric,{bevel:.079});
      c.box([s*.906,-.695,z],[.62,.121,.645],fabric,{bevel:.056});
      c.box([s*1.129,.318,z],[.336,.382,.646],'hull',{bevel:.024});
      c.box([s*.955,.285,z],[.015,.057,.389],trim);
      c.box([s*.945,.281,z],[.014,.017,.237],light);
      if(!c.lod) {
        c.box([s*1.019,-.265,z],[.038,.674,.045],'rubber',{bevel:.012});
        c.box([s*.993,-.535,z],[.037,.128,.067],trim);
        c.label([s*.95,.389,z],String(1+j+(s>0?4:0)).padStart(2,'0'),.081,'ivory',{rot:[0,-s*half,0]});
      }
    }
  }
  for(let i=0;i<count;i++){
    const z=.58+i*3.18/(count-1);
    c.box([0,.66,z],[2.491,.118,.139],'dark',{bevel:.028});
    c.box([0,.602,z],[.918,.019,.052],light);
    for(const s of sides)c.rod([s*.68,.69,z],[s*1.24,.238,z],.066,trim,{sides:8});
  }
  // Floor plates, compression rails and seat-specific restraint hardware.
  const divisions=c.int(5,9);
  for(let k=0;k<divisions;k++){
    const z=.5+(k+.5)*3.32/divisions,span=3.32/divisions-.014;
    c.box([0,-1.155,z],[.825,.016,span],k%2?'hull':'panel',{bevel:.007});
    if(!c.lod) for(const x of [-.37,.37]){
      c.box([x,-1.144,z],[.023,.006,span*.74],'rubber');
      c.box([x,-1.141,z+.076],[.017,.005,.058],light);
    }
  }
  for(const s of sides){
    c.rod([s*.689,.42,.59],[s*.689,.42,3.633],.024,trim);
    for(let j=0;j<4;j++){
      const z=.908+j*.709,drop=c.rand(.087,.162);
      c.box([s*.693,.554,z],[.035,.282,.044],'steel',{bevel:.013});
      c.box([s*.693,.417-drop/2,z],[.018,drop,.033],'rubber');
      c.ring([s*.693,.369-drop,z],.055,.011,c.family===1?'accent':trim,{rot:[0,s*.38,0]});
      if(c.lod)continue;
      c.box([s*.991,-.149,z],[.081,.249,.367],c.family===3?'cloth':'leather',{bevel:.036});
      const ribs=c.int(3,6);
      for(let k=0;k<ribs;k++)
        c.box([s*.842,-.63,z-.234+k*.468/(ribs-1)],[.45,.014,.009],trim,{bevel:.003});
      c.box([s*.599,-.706,z],[.025,.086,.517],'dark',{bevel:.012});
      c.box([s*.579,-.685,z],[.021,.025,.105],'accent');
      if(c.family===0||c.family===2)c.box([s*.854,-.551,z+.278],[.503,.095,.045],'hull',{bevel:.015});
    }
  }
  c.box([0,-.177,3.98],[2.757,1.934,.086],'hull');
  for(const s of sides){
    c.box([s*.32,-.257,3.916],[.629,1.79,.078],'panel',{role:'hatch',action:'gear',bevel:.029});
    c.box([s*.529,-.273,3.864],[.028,1.476,.022],'amber');
  }
  c.label([0,.362,3.861],'AIRLOCK',.095,'ivory',{rot:[0,Math.PI,0]});
}
export const assembly={cockpit,interior};

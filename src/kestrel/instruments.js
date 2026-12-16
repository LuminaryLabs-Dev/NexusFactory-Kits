// Instrument mounts lie in XY with their back at Z=0. The seated pilot faces -Z.
// A needle, CRT graphic and zoom barrel all use the same normalized control range.
const PI = Math.PI;
const sweep = 1.5 * PI;
const needleAngle = value => (0.5 - value) * sweep;
const polar = (radius, angle, z) => [-radius * Math.sin(angle), radius * Math.cos(angle), z];
const zRot = angle => [0, 0, angle];

// Flush case rivets are only a few pixels across on the full dashboard.
function rivet(c, x, y, z, radius) {
  c.cyl([x,y,z+.002], radius,.004,"rubber", {sides:12});
  c.cyl([x,y,z+.006], radius*.82,.005,"steel",{sides:6,top:radius*.65});
}

function gauge(c) {
  const sideCount = [48, 8, 12, 32][c.family];
  const radius = c.rand(.443, .48);
  const rim = c.pick(["steel", "brass", "trim", "ivory"]);
  const paper = c.family === 2;
  const ink = paper ? "dark" : "white";
  const hand = paper ? "red" : c.pick(["amber", "teal"]);
  const caseDepth = c.rand(.062, .087);
  const face = caseDepth + .049;
  const divisions = c.pick([20, 30, 40]);
  if (c.family === 3) {
    c.cyl([0, 0, caseDepth/2], .5, caseDepth, "dark", {sides: 48});
  } else {
    c.box([0, 0, caseDepth/2], [1, 1, caseDepth], c.pick(["hull", "panel", "dark"]), {bevel: .031});
    if (!c.lod) for (const x of [-.418, .418]) for (const y of [-.418, .418])
      rivet(c, x,y,caseDepth,.037);
  }
  c.cyl([0, 0, caseDepth+.017], radius, .034, rim, {sides: sideCount, top: radius-.008});
  c.cyl([0, 0, face-.008], .397, .016, paper ? "ivory" : "dark", {sides: 48});
  c.ring([0, 0, face], .391, .015, "rubber");
  if (!c.lod) {
    c.ring([0, 0, face+.008], .374, .004, "steel");
    c.ring([0, 0, face+.002], .210, .0025, paper ? "steel" : "trim");
  }
  for (let i = 0; i <= divisions; i++) {
    const major = i % (divisions/10) === 0;
    if (c.lod && !major) continue;
    const angle = needleAngle(i / divisions);
    c.box(polar(major ? .333 : .342, angle, face+.003), [major ? .013 : .006, major ? .051 : .032, .006],
      i >= divisions*.9 ? "red" : ink, {rot: zRot(angle), role: "scale-tick"});
    if (!c.lod && i % (divisions/5) === 0)
      c.label(polar(.259, angle, face+.007), String(i*100/divisions), .043, ink);
  }
  // Keep the unit plate below the swept sector at both mechanical stops.
  c.label([0, -.163, face+.007], "%", c.lod ? .094 : .068, ink);
  if (!c.lod) {
    c.box([0, -.26, face+.005], [.173, .066, .01], paper ? "dark" : "panel", {bevel:.005});
    c.label([0, -.26, face+.012], String(Math.round(c.value * 100)).padStart(3, "0"), .051, "white",
      {role:"gauge-reading"});
  }
  c.cyl([0, 0, face+.017], .067, .034, "steel");
  c.group([0, 0, face+.036], {role:"gauge-needle", rot:zRot(needleAngle(c.value))}, arm => {
    arm.box([0, .112, 0], [.018, .426, .011], hand, {bevel:.004});
    if (!c.lod) arm.box([0, -.083, 0], [.051, .05, .014], "steel", {bevel:.005});
  });
  c.cyl([0, 0, face+.05], .05, .02, "dark", {top:.041});
  if (!c.lod) c.cyl([0, 0, face+.062], .024, .005, rim);
}

function graphics(c, value, family, phosphor, lod) {
  const track = c.rand(-.45, .45);
  const heading = -2*PI*value;
  c.group([-.176, 0, 0], {role:"plot"}, plot => {
    plot.ring([0, 0, 0], .164, .003, phosphor);
    if (family === 1 || family === 3) {
      // Artificial horizon. Clip the ladder to the circular field.
      plot.group([0, 0, .001], {role:"attitude", rot:zRot(track)}, ladder => {
        for (let i = -3; i <= 3; i++) {
          if (lod && i !== 0) continue;
          const y = i*.042 + (value-.5)*.145;
          if (Math.abs(y) > .148) continue;
          const width = i ? (i%2 ? .066 : .11) : 2*Math.sqrt(.024-y*y);
          ladder.box([0, y, 0], [width, i ? .003 : .007, .002], i < 0 ? "amber" : phosphor);
        }
      });
      for (const side of [-1, 1])
        plot.box([side*.071, 0, .005], [.074, .008, .002], "white");
      plot.cyl([0, 0, .005], .01, .002, "white");
    } else {
      plot.ring([0, 0, 0], .086, .002, phosphor);
      for (const angle of [0, PI/2])
        plot.box([0, 0, .001], [.002, .32, .002], phosphor, {rot:zRot(angle)});
      plot.box(polar(.08, heading, .003), [.006, .16, .002], "white", {rot:zRot(heading), role:"radar-sweep"});
      const echoCount = c.int(3, 7);
      const echoes = lod ? 2 : echoCount;
      for (let i = 0; i < echoes; i++)
        plot.cyl(polar(plot.rand(.04,.139), plot.rand(-PI,PI), .005), i ? .006 : .01, .002, i ? phosphor : "amber");
    }
    if (!lod) for (let i = 0; i < 12; i++) {
      const angle = i*PI/6;
      plot.box(polar(.154, angle, .002), [.004, .013, .002], phosphor, {rot:zRot(angle)});
    }
  });
  c.label([.19, .126, .002], family % 2 ? "PITCH" : "SCAN", .052, phosphor);
  const reading = family % 2 ? Math.round((value-.5)*90) : Math.round(value*360) % 360;
  c.label([.19, .024, .002], String(reading).padStart(family%2 ? 1 : 3, "0"), .106, "white", {role:"flight-reading"});
  c.box([.19, -.078, 0], [.29, .022, .002], "panel");
  if (value >= .0001) c.box([.045 + .145*value, -.078, .002], [.29*value, .022, .002], phosphor, {role:"flight-bar"});
  if (!lod) {
    c.label([.19, -.139, .002], family % 2 ? "ATT / DEG" : "NAV / DEG", .036, phosphor);
    c.box([.014, 0, 0], [.003, .338, .002], phosphor);
  }
}

function display(c) {
  const frame = c.pick(["panel", "hull", "steel", "ivory"]);
  const phosphor = c.pick(["teal", "amber"]);
  const lip = c.rand(.004, .019);
  c.box([0,0,.025], [1,.6,.05], frame, {bevel:lip});
  c.box([0,0,.055], [.874,.49,.04], "rubber", {bevel:.018});
  c.box([0,0,.078], [.78,.4,.008], "screen", {role:"flight-screen", action:"chart"});
  c.group([0,0,.083], {role:"flight-graphics", action:"chart"},
    plot => graphics(plot, c.value, c.family, phosphor, c.lod));
  if (c.lod) return;
  for (const side of [-1,1]) {
    c.box([0,.223*side,.076], [.807,.009,.006], "trim");
    for (const end of [-1,1]) rivet(c, .46*side, .242*end,.05,.023);
    const count = c.family < 2 ? 1 : 2;
    for (let i = -count; i <= count; i++) {
      const y = .139*i/count;
      if (c.family%2) {
        c.box([side*.463,y,.056], [.042,count === 2 ? .046 : .084,.018], i === 0 ? "accent" : "dark", {bevel:.006});
      } else {
        c.cyl([side*.463,y,.059], .028, .018, "dark", {sides:12,top:.023});
        c.cyl([side*.463,y,.069], .016, .004, i === 0 ? phosphor : "steel");
      }
    }
  }
  c.box([0,.27,.058], [.61,.02,.016], "dark", {bevel:.006});
  const bars = c.int(3,8);
  for (let i=0; i<bars; i++)
    c.box([-.263+.04*i,.27,.067], [.031,.009,.003], i===bars-1 ? "amber" : phosphor);
  c.label([0,-.271,.052], c.family % 2 ? "FLIGHT DIRECTOR" : "SURVEY RADAR", .034,
    frame === "ivory" || frame === "steel" ? "dark" : "ivory");
}

// Use functional legends for installed controls rather than the bench markings.
function mountControl(c, id, pos, size, action, legend) {
  const mount = c.add(id, pos, size, {action});
  function engrave(part) {
    if (part.role === id+"-legend") {
      part.text = legend;
      part.size[0] = legend.length * part.size[1] * .64;
    }
    part.children?.forEach(engrave);
  }
  if (legend) engrave(mount);
}

function panel(c) {
  // Control centres are invariant under action. Only the internal hardware travels.
  const warm = c.family === 2;
  const front = warm ? "ivory" : c.pick(["panel", "hull", "dark"]);
  const ink = warm ? "dark" : "ivory";
  const hand = c.pick([-1,1]);
  const pitch = c.rand(.179,.198);
  const offset = c.rand(-.014,.005);
  const x = hand * (-.293 + offset);
  c.box([0,0,.022], [1,.5,.044], "steel", {bevel:.02});
  c.box([0,0,.049], [.982,.481,.02], front, {bevel:.009});
  c.box([hand*(-.097+offset),0,.061], [.007,.36,.004], warm ? "brass" : "trim");
  mountControl(c, "dial", [x,0,.059], .275, "power", "PWR");
  c.label([x,-.185,.061], "POWER", .042, ink);
  if (!c.lod) {
    c.box([x,.17,.063], [.232,.024,.008], "rubber", {bevel:.003});
    for (let i=0; i<10; i++)
      c.box([x+(i-4.5)*.022,.17,.068], [.017,.016,.003],
        i+.5<=c.value*10 ? (i>=8 ? "amber":"teal") : "panel", {role:"power-step"});
    for (const sx of [-1,1]) for (const sy of [-1,1])
      rivet(c, sx*.45,sy*.201,.059,.022);
  }
  const controls = ["switch", c.family === 1 ? "switch" : "button", "button"];
  for (let i=0; i<3; i++) {
    const cx = hand*(.211+offset+(i-1)*pitch);
    const action = ["gear", "cruise", "survey"][i];
    mountControl(c, controls[i], [cx,0,.059], .155, action, [null, "AUTO", "PING"][i]);
    c.label([cx,-.143,.061], action.toUpperCase(), .041, ink);
    if (!c.lod) {
      c.box([cx,.13,.062], [.12,.041,.006], "rubber", {bevel:.003});
      c.box([cx,.13,.068], [.087,.02,.009], c.value>.5 ? "teal" : "panel", {bevel:.004});
    }
  }
}

function dashboard(c) {
  const front = c.pick(["hull", "panel", "dark"]);
  const edge = c.pick(["trim", "brass", "steel"]);
  const gaugeSize = c.rand(.127,.153);
  const dialOffset = c.rand(.244,.249);
  const lip = c.rand(.062,.089);
  c.box([0,0,.0175], [1,.24,.035], front, {bevel:.016});
  c.box([0,.11,lip/2], [.972,.02,lip], "rubber", {bevel:.008});
  c.box([0,.108,lip], [.954,.006,.004], edge);
  c.box([0,-.11,.028], [.951,.012,.025], "dark", {bevel:.005});
  c.add("display", [0,0,.035], .322, {action:"chart"});
  for (const side of [-1,1]) {
    const role = side<0 ? "energy":"speed";
    const x = side*dialOffset;
    c.add("gauge", [x,.011,.035], gaugeSize, {role});
    c.label([x,-.081,.036], role.toUpperCase(), .02, "ivory");
  }
  c.add("panel", [.406,0,.035], .146);
  // Outboard station: four physical keys.
  c.box([-.407,0,.039], [.146,.181,.008], "dark", {bevel:.004});
  const keys = ["view", "shift", "journal", "story"];
  for (let i=0; i<4; i++) {
    const x = -.407 + (i%2-.5)*.07;
    const y = i<2 ? .048:-.03;
    mountControl(c, "button", [x,y,.043], .046, keys[i], ["CAM", "SHIFT", "LOG", "STORY"][i]);
    c.label([x,y-.035,.044], keys[i].toUpperCase(), .013, "ivory");
  }
  if (c.lod) return;
  for (const side of [-1,1]) {
    c.box([side*.329,0,.036], [.003,.182,.004], edge);
    c.box([.408, side*.069, .037], [.135,.021,.004], "rubber", {bevel:.002});
    c.label([.408,side*.069,.04], side<0 ? "AUX / CTRL" : "FLIGHT", .015, "ivory");
  }
}

function cosmoscope(c) {
  const body = c.pick(["panel", "ivory", "hull", "steel"]);
  const trim = c.pick(["brass", "trim", "accent"]);
  const radius = c.rand(.242,.275);
  const extent = c.rand(.319,.344);
  const height = c.rand(.058,.09);
  const teeth = c.int(22,36);
  const stroke = .12*c.value;
  const aperture = c.rand(.118,.153);
  const colour = c.family%2 ? "amber":"teal";
  // Fixed yoke with split trunnions. Maintain the same boresight at every focus setting.
  c.box([0,-.394,.168], [.787,.138,.336], "panel", {bevel:.034});
  c.box([0,-.434,.182], [.858,.082,.364], "steel", {bevel:.024});
  c.box([0,-.394,.356], [.492,.105,.048], "dark", {bevel:.012});
  c.label([0,-.393,.382], "COSMOSCOPE", .061, "ivory", {role:"scope-nameplate"});
  for (const side of [-1,1]) {
    c.box([side*.365,-.118,.206], [.105,.525,.21], body, {bevel:.04});
    c.cyl([side*.35,height,.2], .113,.223,"steel", {rot:[0,PI/2,0]});
    c.cyl([side*.467,height,.2], .089,.045,"rubber", {rot:[0,PI/2,0], sides:12});
    if (!c.lod) {
      c.cyl([side*.492,height,.2], .062, .012, trim, {rot:[0,PI/2,0], sides:[6,12,8,24][c.family]});
      c.box([side*.499,height,.2], [.002,.015,.087], "dark", {rot:[PI/4,0,0]});
      c.add("fastener",[side*.367,-.25,.311],.073);
      c.box([side*.366,-.158,.31], [.067,.019,.008], trim);
      c.add("fastener",[side*.353,-.408,.364],.069);
    }
  }
  c.group([0,height,0], {role:"scope-body", action:"scope"}, barrel => {
    barrel.cyl([0,0,.172], radius,.344,body, {sides:[48,12,8,40][c.family]});
    barrel.cyl([0,0,.033], extent-.023,.066,"rubber");
    barrel.cyl([0,0,.089], extent-.019,.049,trim,{top:radius});
    barrel.cyl([0,0,.295], radius+.02,.043,"steel");
    barrel.cyl([0,0,.372], .241,.103,"dark");
    barrel.cyl([0,0,.485+stroke/2], .208,.16+stroke,"steel",{role:"scope-drawtube"});
    barrel.group([0,0,.367], {role:"scope-focus", rot:zRot(-.8*PI*c.value)}, focus => {
      focus.cyl([0,0,0], extent,.095,"rubber",{sides:teeth});
      focus.ring([0,0,.045],extent-.01,.009,trim);
      focus.box([0,extent-.032,.05],[.017,.052,.01],"amber", {role:"focus-index"});
      if (c.lod) return;
      for (let i=0; i<teeth; i++) {
        const angle = 2*PI*i/teeth;
        focus.box(polar(extent-.001,angle,0), [.021,.017,.081],"panel", {rot:zRot(angle), bevel:.006});
        if (i) focus.box(polar(extent-.03,angle,.048), [.005,i%3 ? .013:.031,.004],"ivory",{rot:zRot(angle)});
      }
    });
    barrel.group([0,0,.56+stroke], {role:"scope-eyepiece"}, eye => {
      eye.cyl([0,0,-.039],.216,.078,body,{top:.243});
      eye.ring([0,0,0],.224,[.027,.036,.044,.039][c.family],"rubber");
      eye.cyl([0,0,.004],.19,.008,"dark");
      eye.ring([0,0,.01],aperture+.009,.01,trim);
      eye.cyl([0,0,.011],aperture,.006,"screen",{role:"scope-field"});
      eye.ring([0,0,.015],aperture*.62,.002,colour);
      for (let i=0; i<4; i++) {
        const angle = i*PI/2;
        eye.box(polar(aperture*.62,angle,.017), [.003,aperture*.65,.002], colour,{rot:zRot(angle)});
      }
      eye.ball([0,0,.015],[aperture,aperture,.016],"glass",{role:"scope-lens"});
      if (!c.lod) {
        eye.ring([0,0,.016],.027,.002,"white");
        eye.ball([-.054,.059,.029],[.022,.006,.001],"white",{rot:zRot(.58)});
      }
    });
  });
}

export const instruments = { gauge, display, panel, dashboard, cosmoscope };

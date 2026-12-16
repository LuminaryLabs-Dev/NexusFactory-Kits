// Kestrel cockpit hardware. XY is the mounting face. Travel is always measured
// from the same home pose. Keep random draws independent of value and LOD so
// neighbouring controls, material choices and mounting points remain stable.
const TURN = Math.PI * 2;
const sides = [-1, 1];

function stud(c, x, y, z, radius) {
  c.cyl([x, y, z], radius, .012, 'steel', { sides: 12, top: radius * .86 });
  c.box([x, y, z + .007], [radius * 1.45, radius * .25, .003], 'dark',
    { rot: [0, 0, x * 6 + y * 3] });
}

// A raised test coupon on a stepped substrate. The hemispherical section
// demonstrates the response of the same finish at grazing incidence.
function material(c) {
  const finish = c.pick([
    ['steel', 'trim', 'brass'], ['hull', 'panel', 'accent'],
    ['leather', 'rubber', 'cloth'], ['ivory', 'red', 'accent']
  ][c.family]);
  const r = c.rand(.205, .281);
  const width = c.rand(.81, .94);
  const edge = c.pick(['trim', 'steel', 'brass']);
  const lot = c.int(10, 99);
  const back = ['panel', 'dark', 'steel', 'hull'][c.family];
  c.box([0, 0, .036], [width, .96, .072], back, { bevel: .034, role: 'substrate' });
  c.box([0, .074, .078], [width - .058, .741, .04], edge, { bevel: .018 });
  c.box([0, .074, .101], [width - .083, .717, .036], finish, { bevel: .016, role: 'flat-sample' });
  c.ball([0, .077, .116], [r, r, r * (.31 + .028 * c.family)], finish, { role: 'curved-sample', sides: c.lod ? 16 : 48 });
  c.label([-.15, -.382, .074], finish.toUpperCase(), .068, back === 'steel' ? 'dark' : 'ivory');
  if (c.lod) return;

  c.ring([0, .077, .118], r + .009, .006, 'dark', { sides: 48 });
  c.label([.223, -.382, .074], 'K' + lot, .057, back === 'steel' ? 'dark' : 'ivory');
  for (const side of sides) stud(c, side * (width / 2 - .095), .367, .122, .024);
  // The raised ribs and exposed undercoat show machining direction and wear.
  const count = 3 + c.family;
  for (let i = 0; i < count; i++) {
    const y = -.237 + i * .075;
    c.box([width / 2 - .081, y, .122], [.031, .052, .012], finish, { bevel: .005 });
    if (c.wear > i / count) {
      c.box([.093 - width / 2, y, .12], [.054 - .003 * i, .004, .003], edge,
        { rot: [0, 0, .25 * Math.sin(lot + i)] });
    }
  }
}

// Bolt and quarter-turn service heads. All recesses have a chamfer highlight
// followed by a darker floor, readable even when the head is panel-sized.
function fastener(c) {
  const face = c.pick(['steel', 'trim', 'brass', 'panel']);
  const washer = c.pick(['steel', 'brass', 'dark', 'trim']);
  const r = c.rand(.297, .377);
  const spin = c.rand(0, TURN);
  const head = [32, 6, 28, 12][c.family];
  const z = c.rand(.182, .245);
  const mark = c.pick(['accent', 'red', 'ivory']);
  c.cyl([0, 0, .027], .47, .054, 'rubber', { role: 'gasket' });
  c.cyl([0, 0, .066], .459, .051, washer, { top: .435, role: 'washer' });
  if (!c.lod) {
    c.ring([0, 0, .091], .412, .007, 'dark');
    c.cyl([0, 0, .093], r + .018, .019, 'dark');
  }
  c.group([0, 0, 0], { rot: [0, 0, spin], role: 'fastener-head' }, h => {
    h.cyl([0, 0, (z + .057) / 2], r, z - .091, face, { sides: head });
    h.cyl([0, 0, z - .018], r, .036, face, { top: r * .884, sides: head });
    if (c.family === 1 || c.family === 3) {
      const driveSides = c.family === 1 ? 6 : 4;
      h.cyl([0, 0, z + .002], r * .53, .007, 'trim', { sides: driveSides, top: r * .45 });
      h.cyl([0, 0, z + .006], r * .443, .005, 'dark', { sides: driveSides });
      if (!c.lod) h.cyl([0, 0, z + .009], r * .33, .003, 'rubber', { sides: driveSides });
    } else {
      const n = c.family === 0 ? 1 : 2;
      for (let i = 0; i < n; i++) {
        const rot = [0, 0, i * Math.PI / 2];
        const width = n === 1 ? 1.61 : 1.36;
        if (!c.lod) h.box([0, 0, z + .002], [r * width, r * .26, .006], 'trim', { rot, bevel: .002 });
        h.box([0, 0, z + (c.lod ? .001 : .006) + i * .001], [r * (width - .04), r * .19, .007], 'dark', { rot });
      }
    }
    if (!c.lod) {
      // Keep the witness stripe on the flat, even on a small hex head.
      const edge = c.family === 1 ? .73 : .81;
      const radial = (edge - .086) * r;
      h.box([radial * Math.cos(.46), radial * Math.sin(.46), z + .002],
        [.172 * r, .022, .005], mark, { rot: [0, 0, .46], role: 'witness-mark' });
      h.box([.365, .181, .096], [.05, .024, .01], mark, { rot: [0, 0, .46] });
      for (let i = 0; i < 3; i++) {
        const a = 3.97 + i * .23;
        h.cyl([.66 * r * Math.cos(a), .66 * r * Math.sin(a), z + .002], .012, .005, 'dark', { sides: 8 });
      }
    }
  });
}

function button(c) {
  const round = c.family === 0 || c.family === 2;
  const w = c.rand(.56, .657);
  const h = round ? w : w * (c.family === 1 ? .96 : .66);
  const trim = c.pick(['trim', 'brass', 'steel']);
  const cap = c.pick(['red', 'ivory', 'accent', 'panel']);
  const legend = c.pick(['SET', 'ACK', 'TEST', 'HOLD', 'CALL']);
  const ink = cap === 'panel' || cap === 'red' ? 'ivory' : 'dark';
  const stroke = c.rand(.071, .091);
  function layer(parent, z, pad, depth, mat, role) {
    if (round) parent.cyl([0, 0, z], w / 2 + pad, depth, mat, { role, sides: 32 });
    else parent.box([0, 0, z], [w + pad * 2, h + pad * 2, depth], mat,
      { bevel: Math.min(depth * .35, .035), role });
  }
  layer(c, .053, .15, .106, 'dark', 'button-housing');
  layer(c, .118, .126, .076, trim, 'escutcheon');
  layer(c, .148, .052, .049, 'rubber', 'button-seal');
  if (!c.lod && c.family === 2) {
    for (const side of sides) {
      c.box([side * (w / 2 + .083), 0, .191], [.071, .394, .217], trim, { bevel: .035 });
    }
  }
  const face = .321 - stroke * c.value;
  c.group([0, 0, face], { role: 'plunger' }, p => {
    layer(p, -.097, -.017, .17, 'dark', 'stem');
    layer(p, -.052, 0, .104, cap, 'button-cap');
    if (!c.lod && round) p.ring([0, 0, -.003], w / 2 - .026, .011, cap);
    p.label([0, .013, .003], legend, .092, ink, { role: 'button-legend' });
    if (!c.lod) p.box([0, -h * .265, .003], [.234, .06, .01], 'dark', { bevel: .004, role: 'light-well' });
    p.box([0, -h * .265, c.lod ? .005 : .011], [.193, .026, .014], c.value >= .5 ? 'teal' : 'dark',
      { role: 'pressed-light', bevel: .006 });
    if (!c.lod && !round) {
      for (let i = 0; i < 3; i++) {
        p.box([0, h * .243 + .017 * i, .002], [w * .51, .009, .008], cap, { bevel: .003 });
      }
    }
  });
}

function toggle(c) {
  const rocker = c.family === 2;
  const guard = c.family === 1;
  const trim = c.pick(['trim', 'steel', 'brass']);
  const grip = c.pick(['ivory', 'accent', 'red', 'rubber']);
  const shell = c.pick(['panel', 'dark', 'hull']);
  const w = c.rand(.608, .735);
  const throwAngle = rocker ? .29 : c.rand(.58, .78);
  const pivot = rocker ? .155 : .166;
  c.box([0, 0, .049], [w, .962, .098], shell, { bevel: .038, role: 'switch-frame' });
  if (!c.lod) {
    for (const side of sides) {
      c.label([0, side * .391, .1], side > 0 ? 'ON' : 'OFF', .068, 'ivory');
      stud(c, side * (w / 2 - .073), side * .401, .101, .036);
      const active = (c.value >= .5) === (side > 0);
      c.cyl([-side * .15, side * .391, .1], .033, .009, 'dark');
      c.cyl([-side * .15, side * .391, .107], .021, .008,
        active ? (side > 0 ? 'teal' : 'amber') : 'screen', { role: side > 0 ? 'on-dot' : 'off-dot' });
      if (guard) c.box([side * (w / 2 - .049), 0, .19], [.065, .614, .27], trim, { bevel: .03 });
    }
  }
  if (rocker) {
    c.box([0, 0, .112], [w * .763, .649, .111], trim, { bevel: .034 });
    c.box([0, 0, .151], [w * .682, .584, .047], 'dark', { bevel: .017 });
  } else {
    c.cyl([0, 0, .123], .249, .071, trim, { sides: 6, top: .231 });
    c.cyl([0, 0, .165], .179, .078, 'rubber', { top: .116 });
    if (!c.lod) c.ring([0, 0, .177], .135, .017, 'dark');
  }
  // Rocker depresses the selected end, while the bat points to its state.
  const tilt = (1 - 2 * c.value) * throwAngle;
  c.group([0, 0, pivot], { rot: [tilt, 0, 0], role: 'switch-pivot' }, t => {
    if (rocker) {
      t.box([0, 0, .046], [w * .598, .522, .148], grip, { bevel: .04, role: 'rocker' });
      if (!c.lod) t.box([0, .139, .122], [.198, .077, .01], 'dark', { bevel: .004, role: 'light-well' });
      t.box([0, .139, c.lod ? .123 : .129], [.157, .044, .017], c.value >= .5 ? 'teal' : 'dark', { bevel: .008 });
      if (!c.lod) {
        for (let i = 0; i < 4; i++) t.box([0, -.183 + i * .035, .122], [.22, .015, .012], grip);
      }
      return;
    }
    t.cyl([0, 0, .162], .073, .31, trim, { top: .047, role: 'toggle-stem' });
    if (c.family === 3) {
      t.box([0, 0, .33], [.33, .132, .179], grip, { bevel: .047, role: 'paddle' });
      if (!c.lod) t.box([0, 0, .42], [.195, .023, .006], grip === 'rubber' ? 'ivory' : 'dark');
    } else {
      t.cyl([0, 0, .304], .069, .117, grip, { top: .095 });
      t.ball([0, 0, .357], [.095, .095, .068], grip, { role: 'bat' });
      if (!c.lod) t.ring([0, 0, .252], .069, .011, 'dark');
    }
  });
}

function dial(c) {
  const r = c.rand(.221, .255);
  const trim = c.pick(['steel', 'brass', 'trim']);
  const cap = c.pick(['rubber', 'panel', 'hull', 'ivory']);
  const ink = cap === 'ivory' ? 'dark' : 'ivory';
  const scale = [20, 24, 16, 12][c.family];
  const sweep = c.rand(2.19, 2.49);
  const teeth = [18, 12, 16, 20][c.family];
  c.cyl([0, 0, .042], .485, .084, trim, { top: .465, role: 'dial-rim' });
  c.cyl([0, 0, .085], .439, .032, 'dark', { role: 'dial-scale' });
  if (!c.lod) {
    for (let i = 0; i <= scale; i++) {
      const a = sweep * (1 - 2 * i / scale);
      const major = i % (scale / 4) === 0;
      const length = major ? .089 : .044;
      const d = .418 - length / 2;
      c.box([-Math.sin(a) * d, Math.cos(a) * d, .103], [major ? .022 : .012, length, .006],
        i >= scale - 2 ? 'accent' : 'ivory', { rot: [0, 0, a], role: 'graduation' });
    }
    c.label([0, -.386, .103], ['TRIM', 'GAIN', 'VOL', 'BIAS'][c.family], .055, 'ivory', { role: 'dial-legend' });
    c.cyl([0, 0, .134], r + .016, .06, trim, { top: r + .009 });
  }
  c.group([0, 0, .099], { rot: [0, 0, sweep * (1 - 2 * c.value)], role: 'dial-shaft' }, d => {
    d.cyl([0, 0, .085], r, .17, cap, { top: r - .019, sides: c.family === 1 ? 12 : 32 });
    if (!c.lod) {
      // Grip teeth live on the barrel; leave the moving crown and pointer clear.
      for (let i = 0; i < teeth; i++) {
        const a = TURN * i / teeth;
        d.box([-Math.sin(a) * (r - .012), Math.cos(a) * (r - .012), .112], [.03, .039, .086],
          cap, { rot: [0, 0, a], bevel: .01, role: 'flute' });
      }
      d.ring([0, 0, .17], r - .054, .008, trim);
    }
    if (c.family === 2) {
      d.box([0, .003, .199], [.141, r * 1.77, .106], cap, { bevel: .035 });
      d.box([0, r * .48, .255], [.033, r * .69, .008], ink, { role: 'dial-index' });
    } else {
      if (c.family === 3) d.cyl([0, 0, .175], r * .48, .016, trim);
      d.box([0, r * .642, .18], [.032, r * .574, .021], ink, { role: 'dial-index' });
      if (!c.lod) d.cyl([0, r * .71, .192], .019, .009, 'amber');
    }
  });
}

// The grip follows a circular arc around the cross-pin. At either stop the
// shoulder remains inside the slot, and the handle clears the mounting rails.
function lever(c) {
  const w = c.rand(.644, .802);
  const arm = c.rand(.303, .338);
  const arc = c.rand(.77, .935);
  const trim = c.pick(['steel', 'brass', 'trim']);
  const grip = c.pick(['ivory', 'red', 'rubber', 'accent']);
  const paint = c.pick(['hull', 'panel']);
  const width = c.rand(.429, .567);
  const pivot = .139;
  const angle = arc * (1 - 2 * c.value);
  c.box([0, 0, .045], [w, .966, .09], paint, { bevel: .036, role: 'quadrant' });
  c.box([0, 0, .098], [.294, .771, .049], trim, { bevel: .022 });
  c.box([0, 0, .116], [.211, .731, .041], 'dark', { bevel: .017, role: 'travel-slot' });
  c.cyl([0, 0, pivot], .063, .246, trim, { rot: [0, Math.PI / 2, 0], role: 'cross-pin' });
  if (!c.lod) {
    const end = arm * Math.sin(arc);
    for (let i = -4; i <= 4; i++) {
      c.box([.207, end * i / 4, .092], [i % 2 ? .052 : .091, .017, .007],
        i === 4 ? 'accent' : 'ivory', { role: 'lever-mark' });
    }
    for (const side of sides) {
      // Pair each legend with its scale end, clear of the projecting grip.
      stud(c, -(w / 2 - .078), side * .397, .095, .031);
      c.label([.246, side * .352, .092], side > 0 ? 'H' : 'L', .074, 'ivory',
        { role: 'lever-legend' });
    }
    // The handle traces an arc above the panel. Project its ordinate to
    // the scale so the reading is unambiguous even from an oblique angle.
    c.box([.269, -arm * Math.sin(angle), .097], [.031, .045, .018], 'teal',
      { bevel: .006, role: 'lever-index' });
  }
  c.group([0, 0, pivot], { rot: [angle, 0, 0], role: 'lever-pivot' }, l => {
    l.box([0, 0, arm / 2], [.129, .083, arm], trim, { bevel: .016, role: 'lever-arm' });
    if (!c.lod) l.box([0, 0, arm * .722], [.168, .126, .077], 'dark', { bevel: .023 });
    if (c.family === 1 || c.family === 2) {
      const size = c.family === 1 ? [width, .164, .173] : [width * .63, .243, .19];
      l.box([0, 0, arm], size, grip, { bevel: .056, role: 'lever-handle' });
      if (!c.lod) {
        for (let i = -1; i <= 1; i++) l.box([0, i * .029, arm + size[2] / 2],
          [size[0] * .61, .012, .011], grip, { bevel: .004 });
      }
    } else {
      const rot = [0, Math.PI / 2, 0];
      l.cyl([0, 0, arm], .098, width, grip, { rot, role: 'lever-handle' });
      if (!c.lod) for (const side of sides) {
        l.cyl([side * width / 2, 0, arm], .084, .025, trim, { rot });
        l.cyl([side * (width / 2 + .013), 0, arm], .045, .012, 'dark', { rot, sides: 6 });
        const ribs = c.family === 0 ? 1 : 4;
        for (let i = 0; i < ribs; i++) {
          l.ring([side * (width * .403 - i * .035), 0, arm], .098, .007, 'dark', { rot });
        }
      }
    }
  });
}

function indicator(c) {
  const round = c.family === 0 || c.family === 3;
  const trim = c.pick(['trim', 'brass', 'steel']);
  const shell = c.pick(['dark', 'panel', 'hull']);
  const signal = c.pick(['teal', 'amber', 'white']);
  const lit = c.value >= .5;
  const lens = lit ? signal : 'screen';
  const legend = c.pick({
    teal: ['LINK', 'NAV', 'READY'], amber: ['TEMP', 'CHECK', 'LOW'], white: ['CABIN', 'DOCK', 'BUS']
  }[signal]);
  const r = c.rand(.269, .332);
  if (round) {
    const facets = c.family === 3 ? 8 : 32;
    c.cyl([0, 0, .051], .471, .102, shell, { sides: facets, top: .449, role: 'lamp-body' });
    c.cyl([0, 0, .106], r + .08, .082, trim, { sides: facets, top: r + .043 });
    c.cyl([0, 0, .141], r + .024, .055, 'rubber');
    c.ball([0, 0, .167], [r, r, r * .484], lens, { role: 'signal-lens' });
    if (!c.lod) {
      c.ring([0, 0, .161], r + .006, .013, trim);
      const ridge = { teal: 0x278d88, white: 0xaaa18b, amber: 0xb36819 }[signal];
      for (const d of [.55, .7, .82, .91]) {
        c.ring([0, 0, .167 + r * .484 * Math.sqrt(1 - d * d)], r * d, .006, lens, { color: lit ? ridge : c.palette.dark, sides: 40 });
      }
      for (const s of sides) stud(c, s * (r + .037), 0, .148, .021);
      c.label([0, 0, .171 + r * .484], lit ? 'ON' : 'OFF', .128, lit ? 'dark' : 'ivory',
        { role: 'state-mark' });
    }
  } else {
    const height = c.family === 1 ? c.rand(.432, .514) : c.rand(.612, .72);
    c.box([0, 0, .076], [.962, height + .1, .152], shell, { bevel: .06, role: 'lamp-body' });
    c.box([0, 0, .154], [.881, height, .071], trim, { bevel: .031 });
    c.box([0, 0, .188], [.812, height - .064, .067], 'rubber', { bevel: .024 });
    c.box([0, 0, .218], [.736, height - .136, .062], lens, { bevel: .023, role: 'signal-lens' });
    c.label([0, 0, .251], legend, .15, lit ? 'dark' : 'ivory', { role: 'indicator-legend' });
    if (!c.lod) {
      for (const s of sides) {
        c.box([0, s * (height / 2 - .112), .251], [.603, .012, .008], lit ? 'dark' : 'steel');
      }
    }
  }
}

export const hardware = Object.freeze({ material, fastener, button, switch: toggle, dial, lever, indicator });

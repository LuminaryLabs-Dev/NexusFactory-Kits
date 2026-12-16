// Pilot station in metres. +Z is aft. Keep mount points independent of trim,
// LOD and wear so different production runs fit the same cockpit.
const sides = [-1, 1];
const alongX = [0, Math.PI / 2, 0];
const up = [-Math.PI / 2, 0, 0];
const forward = [0, Math.PI, 0];

function seat(c) {
  const detail = !c.lod;
  const crash = c.gravity > 1.2;
  const width = c.rand(.568, .596);
  const pan = c.rand(.473, .511);
  const foam = c.rand(.071, .094);
  const shell = c.pick(['hull', 'panel', 'trim']);
  const piping = c.pick(['ivory', 'brass', 'accent']);
  const textile = c.pick(['cloth', 'leather']);
  const web = c.family % 2 ? 'accent' : 'dark';
  const ribs = c.int(4, 7);
  const head = c.rand(.286, .374);
  const strap = c.rand(.046, .062);
  const wing = crash || c.family === 3 || c.rand() < .25;
  const elbowPad = crash || c.rand() < .54;
  const padLength = c.rand(.185, .30);
  const centre = c.pick(['leather', 'cloth', 'rubber']);
  const carriage = .032 * (1 - 2 * c.value);

  // A bolster and the occupant travel together on the fixed floor runners.
  for (const s of sides) {
    const x = s * .206;
    c.box([x, .017, 0], [.084, .034, .534], 'steel', { bevel: .009, role: 'floor-runner' });
    c.box([x, .036, 0], [.053, .018, .5], 'dark', { bevel: .005 });
    if (detail) for (const z of [-.23, .23])
      c.cyl([x, .047, z], .014, .009, 'brass', { rot: up, sides: 6 });
  }
  c.group([0, 0, carriage], { role: 'seat-carriage', action: 'seat' }, g => {
    g.box([0, .062, 0], [.492, .044, .373], 'hull', { bevel: .014 });
    g.box([0, .178, .036], [.312, .207, .226], 'dark', { bevel: .032 });
    if (detail) for (let i = 0; i < 5; i++)
      g.box([0, .113 + i * .033, .036], [.324, .019, .246], 'rubber', { bevel: .009 });
    g.box([0, .292, 0], [width, .072, pan], shell, { bevel: .03, role: 'seat-pan' });
    g.box([0, .33, 0], [width - .014, .017, pan - .006], piping, { bevel: .008 });
    g.box([0, .42 - foam / 2, -.042], [.466, foam, pan - .038], textile, { bevel: foam * .44, role: 'seat-cushion' });
    // The lower pad reaches the welt even on the thinnest cushion.
    g.box([0, .341, -.035], [.453, .028, pan - .033], 'leather', { bevel: .012 });
    g.box([0, .695, .195], [width - .015, .786, .114], shell, { bevel: .048, role: 'back-frame' });
    g.box([0, .741, .123], [.427, .64, .105], 'leather', { bevel: .046 });
    g.box([0, 1.183, .194], [head + .039, .254, .117], shell, { bevel: .046 });
    g.box([0, 1.192, .158], [head, .214, .104], textile, { bevel: .047, role: 'head-cushion' });
    if (detail) {
      g.box([0, 1.213, .103], [.173, .055, .009], 'dark', { bevel: .004 });
      g.label([0, 1.213, .097], 'RESCUE', .032, 'ivory', { rot: forward });
      g.box([0, 1.166, .104], [.116, .008, .005], piping);
      const pitch = .563 / ribs;
      for (let i = 0; i < ribs; i++)
        g.box([0, .458 + pitch * (i + .5), .078], [.367, pitch - .005, .064], i < 2 ? centre : textile, { bevel: .023 });
      for (const z of [-.207, -.148, -.089, -.03])
        g.box([0, .419, z], [.366, .003, .003], 'leather');
      g.box([0, .724, .249], [.322, .541, .024], 'panel', { bevel: .01 });
      g.label([0, .809, .263], 'LIFT', .038, 'ivory');
    }
    for (const s of sides) {
      const x = s * .206;
      for (const direction of sides) {
        g.rod([x, .069, direction * .134], [x, .28, -direction * .164],
          crash ? .026 : .021, direction > 0 ? 'steel' : 'panel');
      }
      g.cyl([s * .228, .166, 0], .033, .031, 'brass', { rot: alongX });
      g.box([s * .253, .388, -.025], [.079, .116, pan - .066], 'leather', { bevel: .036 });
      g.box([s * .245, .729, .12], [.093, .625, wing ? .216 : .166], textile,
        { bevel: .044, rot: [0, -s * .208, 0], role: 'side-bolster' });
      g.cyl([s * .282, .372, .167], .066, .065, 'dark', { rot: alongX });
      g.cyl([s * .313, .372, .167], .048, .014, piping, { rot: alongX });
      if (elbowPad) {
        const arm = s * .286;
        g.box([arm, .498, .076], [.042, .235, .057], shell, { bevel: .016 });
        g.box([arm, .596, .119 - padLength / 2], [.054, .032, padLength], piping, { bevel: .011 });
        g.box([arm, .624, .119 - padLength / 2], [.066, .042, padLength], 'leather',
          { bevel: .018, role: 'armrest' });
        if (detail) g.cyl([s * .307, .564, .076], .022, .012, 'steel', { rot: alongX, sides: 8 });
      }
      if (wing) g.box([s * head * .47, 1.172, .113], [.062, .164, .164], 'leather', { bevel: .029 });
      // Harness stowed against the back, outside the head box. Align the
      // upper pass-through, adjuster, release tongue and web on one path.
      g.group([s * .151, .752, .034], { rot: [0, 0, s * .092], role: 'restraint' }, belt => {
        belt.box([0, .291, .044], [strap + .038, .061, .142], 'rubber', { bevel: .017 });
        belt.box([0, 0, 0], [strap, .612, .022], web, { bevel: .006 });
        belt.box([0, .083, -.011], [strap + .019, .063, .02], 'steel', { bevel: .008 });
        belt.box([0, -.277, -.009], [strap + .015, .084, .032], 'steel', { bevel: .009 });
        if (!detail) return;
        for (const edge of sides)
          belt.box([edge * (strap / 2 - .006), 0, -.011], [.002, .587, .002], piping);
        belt.box([0, .083, -.022], [strap - .006, .03, .004], web);
        belt.box([0, -.274, -.025], [strap - .008, .041, .008], 'red', { bevel: .004 });
      });
      if (detail) {
        g.cyl([s * .318, .372, .167], .022, .004, 'steel', { rot: alongX, sides: 6 });
        g.rod([s * .264, .417, .215], [s * .264, .99, .217], .027, 'steel');
        g.box([s * .26, .44, -.032], [.008, .013, .355], piping, { bevel: .004 });
        g.box([s * .237, .744, wing ? .011 : .035], [.009, .522, .011], piping);
        if (c.wear > .25) g.box([s * .196, .416, -.207], [.012, .009, .047 * c.wear], 'cloth', { bevel: .004 });
      }
    }
  });
}

function stick(c) {
  const detail = !c.lod;
  const angle = -Math.asin(.042 * (2 * c.value - 1) / .109);
  const casing = c.pick(['panel', 'hull', 'trim']);
  const edge = c.pick(['brass', 'steel', 'ivory']);
  const cap = c.family % 2 ? 'accent' : 'red';
  const flutes = c.int(4, 8);
  const grip = c.rand(.0215, .023);
  const boot = c.rand(.047, .055);
  const square = c.family < 2;
  const guard = c.family === 3 || c.gravity > 1.2 || c.rand() < .36;
  const rocker = c.family === 1 || c.family === 3;
  const cheeks = c.rand(.074, .087);
  c.box([0, .012, 0], [.149, .024, .169], casing, { bevel: .011, role: 'stick-base' });
  c.box([0, .025, 0], [.135, .006, .156], edge, { bevel: .003 });
  c.box([0, .034, 0], [.131, .016, .152], 'dark', { bevel: .008 });
  c.cyl([0, .043, 0], boot + .006, .011, 'steel', { rot: up, sides: square ? 8 : 24 });
  c.ball([0, .049, 0], [boot, .04, boot], 'rubber');
  if (detail) {
    for (const sx of sides) for (const sz of sides) {
      c.cyl([sx * .054, .043, sz * .064], .0055, .005, 'steel', { rot: up, sides: 6 });
      c.cyl([sx * .054, .046, sz * .064], .0023, .0015, 'dark', { rot: up, sides: 6 });
    }
    for (let i = 0; i <= 4; i++) {
      const z = (i - 2) * .019;
      c.box([.057, .0428, z], [i === 2 ? .014 : .009, .002, .0025], i === 2 ? cap : 'ivory',
        { role: 'pitch-scale' });
    }
    c.label([0, .043, .068], 'ATTITUDE', .008, 'ivory', { rot: up });
    for (let i = 0; i < 3; i++)
      c.ring([0, .054 + i * .011, 0], boot * (.97 - i * .114), .005, 'rubber', { rot: up });
  }
  // Rotate everything above the spherical bearing as a single assembly.
  c.group([0, .071, 0], { role: 'stick-grip', action: 'stick', rot: [angle, 0, 0] }, g => {
    g.cyl([0, .035, 0], .016, .082, 'steel', { rot: up });
    g.cyl([0, .045, 0], .024, .021, edge, { rot: up, top: .021 });
    g.box([.006, .057, 0], [.076, .017, .076], casing, { bevel: .008 });
    g.ball([.009, .061, 0], [.039, .009, .037], 'leather');
    g.cyl([0, .109, 0], grip, .105, 'rubber', { rot: up, top: grip * .89, role: 'hand-contact' });
    g.ball([.005, .109, .004], [grip, .053, grip], 'leather');
    g.cyl([0, .15, 0], .024, .011, edge, { rot: up });
    if (detail) {
      for (let i = 0; i < flutes; i++) {
        const t = i / (flutes - 1);
        g.ring([0, .074 + t * .063, 0], grip * (1 - .087 * t), .0022, 'rubber', { rot: up });
      }
      g.box([0, .139, -.024], [.027, .025, .017], cap, { bevel: .007, rot: [-.29, 0, 0] });
    }
    if (square) g.box([-.006, .17, 0], [cheeks, .049, .057], casing, { bevel: .019 });
    else g.ball([-.006, .168, 0], [cheeks * .55, .03, .034], casing);
    g.box([-.006, .17, .022], [cheeks - .006, .04, .021], edge, { bevel: .009 });
    g.box([-.006, .17, .028], [cheeks - .01, .036, .012], 'dark', { bevel: .006 });
    if (guard) {
      // Outboard hand guard clears the glove's 55 mm outer knuckle limit.
      g.rod([.032, .055, -.007], [.064, .073, -.013], .007, edge);
      g.rod([.064, .073, -.013], [.064, .156, -.013], .007, edge);
      g.rod([.064, .156, -.013], [.022, .174, -.007], .007, edge);
      if (detail) g.cyl([.064, .114, -.013], .009, .052, 'rubber', { rot: up });
    }
    g.cyl([-.022, .171, .035], .014, .007, 'steel');
    g.cyl([-.022, .171, .041], .011, .01, 'rubber', { sides: 12 });
    // Offset the trim switch from the thumb hat, with a tactile divider.
    g.box([-.003, .17, .037], [.003, .029, .009], 'steel', { bevel: .001 });
    if (rocker) {
      g.box([.01, .171, .037], [.017, .023, .008], 'rubber', { bevel: .003 });
      g.box([.01, .174, .042], [.014, .016, .008], cap, { bevel: .002, rot: [.39, 0, 0] });
    } else {
      g.cyl([.01, .176, .036], .009, .009, 'rubber');
      g.cyl([.01, .176, .041], .006, .008, cap);
    }
    g.box([.01, .157, .035], [.015, .003, .002], 'teal');
    if (detail) {
      g.box([.01, .109, .026], [.009, .066, .004], 'rubber', { bevel: .002 });
      for (const s of sides) g.cyl([s * .031, .17, -.002], .012, .013, edge, { rot: alongX });
    }
    if (detail) for (const v of [[.015, .003], [.003, .015]])
      g.box([-.022, .171, .046], [...v, .001], 'ivory');
  });
}

function throttle(c) {
  const detail = !c.lod;
  const rail = -.07 * (2 * c.value - 1);
  const yoke = c.pick(['brass', 'steel', 'trim']);
  const livery = c.pick(['accent', 'ivory', 'hull', 'red']);
  const width = c.rand(.167, .187);
  const twin = c.family % 2 === 1;
  const radius = c.rand(.031, .035);
  const notches = c.int(5, 8);
  const shield = c.family === 0 || c.gravity > 1.2;
  const apron = c.rand(.032, .053);
  c.box([0, .015, 0], [width, .03, .287], 'dark', { bevel: .013, role: 'throttle-base' });
  c.box([0, .034, 0], [width - .014, .022, .274], 'panel', { bevel: .009 });
  c.box([0, .046, 0], [.084, .006, .228], 'rubber', { bevel: .003 });
  for (const s of sides) {
    c.rod([s * .036, .055, -.111], [s * .036, .055, .111], .006, 'steel');
    c.box([s * .058, .047, 0], [.033, .009, .213], 'dark', { bevel: .004 });
    for (const end of sides)
      c.box([s * .036, .053, end * .112], [.02, .019, .012], yoke, { bevel: .004 });
  }
  if (detail) {
    for (let i = 0; i <= notches * 2; i++) {
      const z = (i / notches - 1) * .07;
      c.box([.055, .052, z], [i % 2 ? .011 : .022, .002, .002], i < 2 ? 'red' : 'ivory');
      if (!(i % 2)) c.box([-.058, .052, z], [.017, .002, .008],
        z >= rail - .00001 ? (i < 2 ? 'amber' : 'teal') : 'hull');
    }
    for (const s of sides) {
      c.label([0, .046, s * .124], s > 0 ? 'IDLE' : 'MAX', .011, 'ivory', { rot: up });
      for (const t of sides)
        c.cyl([s * .064, .046, t * .122], .005, .004, 'steel', { sides: 6, rot: up });
    }
  }
  c.group([0, 0, rail], { role: 'throttle-grip', action: 'throttle' }, g => {
    g.box([0, .067, 0], [.091, .024, .068], yoke, { bevel: .008 });
    g.box([.051, .063, 0], [.034, .007, .006], 'amber');
    const arms = twin ? sides : [0];
    for (const s of arms) {
      const x = s * .032;
      const w = twin ? .018 : .045;
      g.box([x, .138, 0], [w, .134, .048], yoke, { bevel: .008 });
      g.box([x, .143, .024], [w * .54, .085, .003], 'dark', { bevel: .001 });
      if (detail) for (const y of [.103, .179])
        g.cyl([x, y, .026], .004, .003, 'steel', { sides: 6 });
    }
    // Keep the detent release and legend visible from the pilot side.
    g.box([0, .128, .025], [twin ? .086 : .052, .025, .012], 'dark', { bevel: .005 });
    if (detail) {
      g.label([0, .128, .032], 'THR', .013, 'ivory');
      g.box([0, .092, .023], [twin ? .059 : .04, .012, .012], 'rubber', { bevel: .004 });
      g.box([0, .092, .03], [.036, .008, .006], livery, { bevel: .003 });
    }
    if (shield) for (const s of sides) {
      g.box([s * .035, .074 + apron / 2, 0], [.009, apron, .059], 'hull', { bevel: .004 });
      g.box([s * .035, .075 + apron, 0], [.014, .009, .059], yoke, { bevel: .004 });
    }
    g.cyl([0, .225, 0], radius, .144, 'leather', { rot: alongX, role: 'hand-contact' });
    g.cyl([0, .225, 0], radius + .001, twin ? .038 : .064, livery, { rot: alongX });
    for (const s of sides) {
      g.cyl([s * .067, .225, 0], radius + .005, .013, yoke, { rot: alongX });
      g.cyl([s * .074, .225, 0], radius - .002, .007, livery, { rot: alongX });
      g.cyl([s * .078, .225, 0], .014, .007, 'dark', { rot: alongX });
      if (detail) for (let i = 0; i < 4; i++)
        g.ring([s * (.035 + i * .007), .225, 0], radius, .0018, 'rubber', { rot: alongX });
    }
    g.cyl([.082, .225, 0], .01, .008, 'red', { rot: alongX });
  });
}

// One glazing datum, shared even when the frame and panes have different
// seeds. The end post is square to the hull, so shorten the raked beam by
// its projected half-depth. Both assemblies stay within the 2.8 m opening.
const fold = .9;
const sweep = .36;
const wingSpan = Math.hypot(.5, sweep);
const rake = Math.atan2(sweep, .5);
function facets(c, fn) {
  c.group([0, 0, 0], { role: 'centre-bay' }, g => fn(g, fold * 2, 0));
  for (const s of sides)
    c.group([s * (fold + .25), 0, sweep / 2],
      { rot: [0, -s * rake, 0], role: 'side-bay' }, g => fn(g, wingSpan, s));
}

function window(c) {
  const detail = !c.lod;
  const finish = c.pick(['steel', 'brass', 'trim', 'accent']);
  const gasket = c.rand(.041, .071);
  const tint = c.pick([0x96c6de, 0x84c9c3, 0xbac7ef, 0xbfdadd]);
  const wires = c.int(2, 4);
  const shade = c.rand(.04, .132) * (.3 + .7 * c.value);
  const offset = c.rand(.151, .233);
  // Sunlight enters from the flanks on the rescue approach. The outer
  // blinds can travel further than the shallow, sight-limited centre brow.
  const sideShade = shade + c.rand(.067, .30) * c.value;
  const trim = c.pick(['panel', 'hull', 'steel', 'trim']);
  const retainers = c.int(2, 4);
  facets(c, (g, span, s) => {
    // One clear laminate per bay. Bus bars and pilot cues stay outside
    // the primary forward sight cone, including at full shade extension.
    const w = span - (s ? .012 : 0);
    g.box([0, 0, 0], [w, 1.482, .009], 'glass', { role: 'laminate', color: tint });
    for (const end of sides) {
      const y = end * (.738 - gasket * .5);
      g.box([0, y, .004], [span - .022, gasket, .032], 'rubber', { bevel: .009, role: 'seal' });
      g.box([0, y, .021], [span - .041, .013, .006], finish, { bevel: .003 });
      if (detail) g.box([0, end * (.737 - gasket), .006], [span - .035, .004, .003], 'brass');
    }
    const drop = s ? sideShade : shade;
    g.box([0, .702 - drop * .5, .015], [span - .057, drop, .014], s ? trim : 'screen',
      { bevel: .004, role: 'sunshade', action: 'window' });
    g.box([0, .702 - drop, .016], [span - .053, .015, .017], finish, { bevel: .004 });
    if (s) {
      g.box([0, .703 - drop, .028], [.113, .036, .019], 'rubber', { bevel: .007 });
      for (let i = 0; i < retainers; i++) {
        const y = -.488 + i * .976 / (retainers - 1);
        g.box([s * .241, y, .021], [.073, .098, .019], trim, { bevel: .008 });
        if (detail) g.cyl([s * .241, y, .034], .018, .012, finish, { sides: 6 });
      }
      if (detail) for (let i = 1; i <= wires; i++)
        g.box([0, .702 - drop * i / (wires + 1), .023], [.494, .007, .005], 'dark', { bevel: .002 });
    }
    if (s) {
      g.box([s * (span / 2 - .041), 0, 0], [.061, 1.436, .036], 'rubber', { bevel: .009 });
      if (detail) {
        const x = s * (span / 2 - .079);
        g.box([x, 0, .006], [.005, 1.421, .003], 'brass');
        for (let i = 0; i < wires; i++) {
          const y = -.662 + .026 * i;
          g.box([0, y, .005], [span - .15, .002, .0015], 'steel');
        }
        g.box([s * .141, -.585, .009], [.134, .045, .01], 'dark', { bevel: .005 });
        g.label([s * .141, -.585, .015], 'HTR ' + (s < 0 ? 'L' : 'R'), .023, 'ivory');
      }
    } else for (const side of sides) {
      g.box([side * .895, 0, .001], [.027, 1.464, .039], 'rubber', { bevel: .008 });
      g.box([side * .895, 0, .022], [.017, 1.453, .008], finish, { bevel: .004 });
      if (detail) {
        // Alignment fiducials silk-screened into the inner laminate.
        for (const end of sides) {
          g.box([side * .826, end * .508, .005], [.062, .006, .0015], 'ivory');
          g.box([side * .854, end * .48, .005], [.006, .062, .0015], 'ivory');
        }
        g.box([side * (.9 - offset), -.625, .0053], [.167, .008, .002], finish, { role: 'sill-mark' });
      }
    }
  });
}

function frame(c) {
  const detail = !c.lod;
  const edge = c.pick(['trim', 'brass', 'accent', 'steel']);
  const shell = c.pick(['hull', 'panel', 'trim']);
  const brace = c.rand(.176, .328);
  const sockets = c.int(3, 6);
  const crash = c.gravity > 1.2;
  const rib = crash ? .102 : c.rand(.074, .096);
  const bridge = c.family % 2 === 0;
  const capSize = c.rand(.159, .243);
  facets(c, (g, span, s) => {
    const width = span - (s ? .092 : 0);
    for (const end of sides) {
      const y = end * .771;
      g.box([0, y, .007], [width, .108, .11], shell, { bevel: .018, role: 'cross-member' });
      g.box([0, y, .062], [width - .018, .072, .022], 'panel', { bevel: .01 });
      g.box([0, end * .742, .074], [width - .029, .014, .005], edge, { bevel: .002 });
      if (s) {
        // Angle braces connect the bevelled side post to the transverse rail.
        const x = s * (span / 2 - .068);
        g.rod([x, end * (.766 - brace), .047], [x - s * brace, y, .047], rib * .39, shell,
          { sides: bridge ? 8 : 16, role: 'corner-brace' });
        if (detail) {
          g.rod([x, end * (.766 - brace), .073], [x - s * brace, y, .073], .012, edge);
          g.cyl([x, end * (.766 - brace), .082], .024, .024, 'steel', { sides: 6 });
          g.cyl([x - s * brace, y, .08], .024, .021, 'steel', { sides: 6 });
        }
      } else {
        g.box([0, y, .083], [capSize, .076, .03], edge, { bevel: .012 });
        if (detail) {
          g.box([0, y, .098], [capSize - .018, .051, .008], 'dark', { bevel: .004 });
          g.label([0, y, .104], end > 0 ? 'FWD' : '01', .03, 'ivory');
          for (const hand of sides) for (let i = 0; i < sockets; i++) {
            const x = hand * (.191 + i * .607 / (sockets - 1));
            g.cyl([x, y, .075], .015, .012, 'steel', { sides: 6 });
          }
        }
      }
    }
  });
  for (const s of sides) {
    c.box([s * 1.341, 0, .339], [.118, 1.65, .173], shell, { bevel: .023, role: 'outer-post' });
    c.box([s * 1.342, 0, .424], [.072, 1.46, .032], 'panel', { bevel: .013 });
    c.box([s * 1.327, 0, .441], [.014, 1.417, .007], edge, { bevel: .003 });
    // Narrow compression spar behind the seal. The fold never moves.
    c.box([s * fold, 0, -.025], [.044, 1.59, .055], shell, { bevel: .012 });
    c.box([s * fold, 0, .002], [.018, 1.429, .004], edge, { bevel: .002 });
    for (const end of sides) {
      c.box([s * fold, end * .76, .027], [.122, .127, .154], shell, { bevel: .022 });
      if (detail) {
        c.cyl([s * fold, end * .76, .104], .039, .019, edge, { sides: 8 });
        c.cyl([s * fold, end * .76, .117], .018, .012, 'steel', { sides: 6 });
        c.box([s * 1.339, end * .569, .438], [.095, .083, .021], edge, { bevel: .008 });
      }
    }
    if (detail && bridge)
      c.rod([s * 1.359, -.62, .443], [s * 1.359, .62, .443], .012, 'steel');
  }
}

function lighting(c) {
  const detail = !c.lod;
  const housing = c.pick(['hull', 'trim', 'panel']);
  const edging = c.pick(['steel', 'brass', 'accent']);
  const depth = c.rand(.137, .201);
  const lamps = c.int(3, 7);
  const span = c.rand(.69, .797);
  const colour = c.pick(['amber', 'white', 'white', 'teal']);
  const warm = c.family % 2;
  const lit = Math.round(c.value * lamps);
  const lens = c.family < 2;
  const pitch = span / lamps;
  c.box([0, .02, 0], [1, .05, depth], housing, { bevel: .018, role: 'ceiling-mount' });
  c.box([0, -.003, 0], [.969, .033, depth - .018], edging, { bevel: .013 });
  c.box([0, -.017, 0], [.955, .032, depth - .025], 'dark', { bevel: .012 });
  for (let i = 0; i < lamps; i++) {
    const x = (i - (lamps - 1) / 2) * pitch;
    // Alternate banks outwards from the centre for balanced illumination.
    const delta = i - Math.floor((lamps - 1) / 2);
    const order = delta > 0 ? 2 * delta - 1 : -2 * delta;
    const active = order < lit;
    const light = active ? colour : 'trim';
    const options = { role: 'diffuser', action: 'lighting' };
    if (lens) {
      const r = Math.min((depth - .05) / 2, pitch * .446);
      c.cyl([x, -.034, 0], r, .025, 'steel', { rot: up });
      c.ball([x, -.043, 0], [r * .84, .022, r * .84], light, options);
      if (detail) c.ring([x, -.047, 0], r * .875, .004, edging, { rot: up });
    } else {
      c.box([x, -.036, 0], [pitch - .007, .024, depth - .045], 'steel', { bevel: .01 });
      c.box([x, -.049, 0], [pitch - .021, .024, depth - .06], light, { ...options, bevel: .011 });
      if (detail) for (const side of sides)
        c.box([x + side * (pitch - .023) * .32, -.061, 0], [.004, .004, depth - .07], 'trim');
    }
  }
  for (const side of sides) {
    const x = side * .439;
    c.box([x, -.03, 0], [.07, .029, depth - .035], housing, { bevel: .012 });
    c.box([x, -.045, 0], [.039, .011, .026], lit ? 'teal' : 'rubber', { bevel: .004 });
    c.box([0, -.019, side * (depth / 2 - .014)], [span, .013, .011],
      lit ? (warm ? 'amber' : 'white') : 'rubber', { bevel: .004 });
    if (!detail) continue;
    for (const end of sides)
      c.cyl([x, -.046, end * (depth - .073) * .5], .008, .007, 'steel', { rot: up, sides: 6 });
    c.label([x, .017, depth * .5 + .001], side > 0 ? 'BUS B' : 'BUS A', .014, 'dark');
    for (let k = 0; k < 5; k++)
      c.box([side * (.322 + k * .014), .017, depth * .5], [.006, .023, .003], 'dark');
  }
}

export const pilot = { seat, stick, throttle, window, frame, lighting };

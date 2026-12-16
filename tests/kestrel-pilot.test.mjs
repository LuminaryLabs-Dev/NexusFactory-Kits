import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKestrel, walkParts } from '../src/kestrel/index.js';
import { rotate, surface, staticMeshes } from '../src/kestrel/geometry.js';

const ids = ['seat', 'stick', 'throttle', 'window', 'frame', 'lighting'];
const seeds = Array.from({ length: 300 }, (_, i) => i < 200 ? i + 1 : i + 8801);
const all = (model, role) => [...walkParts(model.parts)].filter(p => p.role === role);
const part = (model, role) => {
  const matches = all(model, role);
  assert.equal(matches.length, 1, model.id + ' ' + role);
  return matches[0];
};
const transform = (p, v) => rotate(v.map((n,i) => n * p.size[i]), p.rot).map((n,i) => n + p.pos[i]);
const close = (x, y) => assert.ok(Math.abs(x - y) < 1e-8, x + ' expected ' + y);
const eachDetail = [0, 1];

for (const id of ids) {
  test('Kestrel ' + id + ' reproduces both render sets and a distant seed set and reduces detail within budget', () => {
    const variants = [new Set(), new Set()];
    for (const seed of seeds) {
      const full = generateKestrel(id, { seed });
      assert.deepEqual(generateKestrel(id, { seed }), full);
      const low = generateKestrel(id, { seed, lod: 1 });
      assert.deepEqual(low.palette, full.palette);
      assert.ok(low.count < full.count && full.count < 100 && low.count < 50, id + ' seed ' + seed);
      for (const m of [full, low]) {
        variants[m.params.lod].add(JSON.stringify(m.parts));
        assert.equal([...walkParts(m.parts)].length, m.count);
      }
    }
    for (const variantsByLod of variants) assert.equal(variantsByLod.size, seeds.length);
  });
}

test('Kestrel pilot hand contacts follow the moving grips and stop within their mounts', () => {
  for (const seed of seeds) for (const lod of eachDetail) {
    for (const value of [0, .25, .5, .75, 1]) {
      const d = 2 * value - 1;
      for (const id of ['stick', 'throttle']) {
        const m = generateKestrel(id, { seed, lod, value });
        const moving = part(m, id + '-grip');
        const grip = part(m, 'hand-contact');
        const base = part(m, id + '-base');
        assert.ok(moving.children.includes(grip));
        assert.equal(moving.action, id);
        close(base.pos[1] - base.size[1] / 2, 0);
        const [x, y, z] = transform(moving, grip.pos);
        close(x, 0);
        if (id === 'stick') {
          close(y, .071 + Math.sqrt(.109 ** 2 - (.042 * d) ** 2));
          close(z, -.042 * d);
          assert.ok(Math.abs(z) + grip.size[0] < base.size[2] / 2);
          assert.ok(grip.size[2] >= .1 && grip.size[0] <= .023);
        } else {
          close(y, .225);
          close(z, -.07 * d);
          // The carriage is 68 mm long. End stops are 12 mm thick at +/-112 mm.
          assert.ok(Math.abs(z) + .034 < .112 - .006);
          assert.ok(grip.size[2] >= .14 && grip.size[0] <= .035);
        }
      }
    }
  }
});

test('Kestrel seat has floor support, a fixed cushion line, harness pair and nominal head clearance', () => {
  for (const seed of seeds) for (const value of [0, .5, 1]) for (const lod of eachDetail) {
    const m = generateKestrel('seat', { seed, lod, value, gravity: value ? 4 : .05 });
    const rails = all(m, 'floor-runner');
    assert.equal(rails.length, 2);
    for (const rail of rails) close(rail.pos[1] - rail.size[1] / 2, 0);
    const carriage = part(m, 'seat-carriage');
    close(carriage.pos[2], .032 * (1 - 2 * value));
    const cushion = part(m, 'seat-cushion');
    close(cushion.pos[1] + cushion.size[1] / 2, .42);
    assert.ok(cushion.size[0] >= .46 && cushion.size[2] >= .43);
    assert.equal(all(m, 'restraint').length, 2);
    const head = part(m, 'head-cushion');
    // Eye datum z = -.045, nominal rear clearance 110 mm at all slide stops.
    assert.ok(head.pos[2] + carriage.pos[2] - head.size[2] / 2 > -.045 + .110);
    const bolsters = all(m, 'side-bolster');
    assert.equal(bolsters.length, 2);
    for (const b of bolsters) {
      const radius = (b.size[0] * Math.cos(b.rot[1]) + b.size[2] * Math.abs(Math.sin(b.rot[1]))) / 2;
      assert.ok(Math.abs(b.pos[0]) - radius >= .17);
    }
  }
});

test('Kestrel fold seams remain fixed; the central 1.54 m x 1.08 m sight box stays clear', () => {
  for (const seed of seeds) for (const lod of eachDetail) for (const value of [0, 1]) {
    const pane = generateKestrel('window', { seed, lod, value });
    const frame = generateKestrel('frame', { seed: seed + 101, lod, value });
    assert.equal(all(pane, 'laminate').length, 3);
    assert.equal(all(frame, 'corner-brace').length, 4);
    const wings = all(pane, 'side-bay');
    assert.equal(wings.length, 2);
    for (const [k, wing] of wings.entries()) {
      const rib = all(frame, 'side-bay')[k];
      assert.deepEqual(wing.pos, rib.pos);
      assert.deepEqual(wing.rot, rib.rot);
      const sign = Math.sign(wing.pos[0]);
      const end = Math.hypot(.5, .36) / 2;
      for (const direction of [-1, 1]) {
        const [x, y, z] = transform(wing, [sign * direction * end, 0, 0]);
        close(x, sign * (direction < 0 ? .9 : 1.4));
        close(y, 0);
        close(z, direction < 0 ? 0 : .36);
      }
    }
    for (const m of [pane, frame]) {
      for (const p of part(m, 'centre-bay').children) {
        if (p.role === 'laminate') {
          assert.ok(surface(m, p).opacity < .1);
          assert.ok(p.size[0] >= 1.54 && p.size[1] >= 1.08);
        } else {
          const radius = p.type === 'cyl' ? 1 : .5;
          assert.ok(Math.abs(p.pos[0]) - radius * p.size[0] > .77 ||
            Math.abs(p.pos[1]) - radius * p.size[1] > .54, 'obstruction ' + JSON.stringify(p));
        }
      }
      for (const p of m.parts.filter(p => p.type !== 'group')) {
        assert.ok(Math.abs(p.pos[0]) - p.size[0] >= .77);
      }
    }
  }
});

test('Kestrel cabin lamp progressively energizes the diffusers without moving the ceiling mount', () => {
  for (const seed of seeds) for (const lod of eachDetail) {
    let previous = 0;
    for (const value of [0, .25, .5, .75, 1]) {
      const m = generateKestrel('lighting', { seed, lod, value });
      const mount = part(m, 'ceiling-mount');
      close(mount.size[0], 1);
      const lenses = all(m, 'diffuser');
      const live = lenses.filter(p => surface(m, p).emission > 0).length;
      assert.ok(lenses.length >= 3 && lenses.length <= 7);
      assert.ok(live >= previous);
      assert.equal(live, Math.round(value * lenses.length));
      if (!value) assert.ok([...walkParts(m.parts)].every(p => !surface(m, p).emission));
      previous = live;
    }
  }
});

test('Kestrel pilot geometry stays inside the physical installation envelopes at both motion stops', () => {
  const limits = {
    seat: [.32, 0, 1.32, .32],
    stick: [.075, 0, .272, .13],
    throttle: [.095, 0, .27, .144],
    frame: [1.4, -.825, .825, .47],
    window: [1.4, -.825, .825, .39],
    lighting: [.5, -.07, .05, .11],
  };
  for (const [id, [x, floor, top, z]] of Object.entries(limits)) {
    for (const family of [0, 1, 2, 3]) for (const value of [0, 1]) for (const lod of eachDetail) {
      const m = generateKestrel(id, { seed: value ? 0xffffffff : 0, value, family, lod, wear: value, gravity: value ? 4 : .05 });
      const { meshes } = staticMeshes(m);
      for (const { positions: p } of meshes) for (let i = 0; i < p.length; i += 3) {
        if (!(Math.abs(p[i]) < x + 1e-7 && p[i+1] > floor - 1e-7 && p[i+1] < top + 1e-7 && Math.abs(p[i+2]) < z + 1e-7))
          assert.fail(id + ' outside envelope at ' + p.slice(i, i + 3));
      }
    }
  }
});

// A disconnected world AABB proves a gap. Overlap alone cannot prove a
// fastened joint. Labels are host-rendered glyphs, not physical parts.
function disconnected(model) {
  const boxes = [];
  function visit(parts, world) {
    for (const p of parts) {
      if (p.type === 'label') continue;
      const map = v => world(rotate(v, p.rot).map((n, i) => n + p.pos[i]));
      if (p.type === 'group') {
        visit(p.children, v => map(v.map((n, i) => n * p.size[i])));
        continue;
      }
      let [x, y, z] = p.size;
      if (p.type === 'box') { x /= 2; y /= 2; z /= 2; }
      if (p.type === 'cyl') { x = y = Math.max(x, p.top ?? 0); z /= 2; }
      if (p.type === 'ring') { x += z; y += z; }
      const lo = [Infinity, Infinity, Infinity];
      const hi = [-Infinity, -Infinity, -Infinity];
      for (let i = 0; i < 8; i++) {
        const corner = map([i & 1 ? x : -x, i & 2 ? y : -y, i & 4 ? z : -z]);
        for (let j = 0; j < 3; j++) {
          lo[j] = Math.min(lo[j], corner[j]);
          hi[j] = Math.max(hi[j], corner[j]);
        }
      }
      boxes.push({ p, lo, hi });
    }
  }
  visit(model.parts, v => v);
  const linked = [boxes.shift()];
  for (const a of linked) for (let i = boxes.length - 1; i >= 0; i--) {
    const b = boxes[i];
    if (a.lo.every((lower, j) => lower <= b.hi[j] + 1e-6 && a.hi[j] >= b.lo[j] - 1e-6))
      linked.push(boxes.splice(i, 1)[0]);
  }
  return boxes.map(b => b.p);
}

test('Kestrel pilot physical bounds remain connected during travel, including scale and sill marks', () => {
  for (const id of ids) for (const seed of seeds.slice(0, 200)) for (const lod of eachDetail) {
    for (const value of [0, .55, 1]) {
      const m = generateKestrel(id, { seed, lod, value });
      assert.deepEqual(disconnected(m), [], id + ' seed ' + seed + ' value ' + value);
      if (id === 'stick' && !lod) {
        assert.equal(m.parts.filter(p => p.role === 'pitch-scale').length, 5);
        assert.equal(part(m, 'stick-grip').children.some(p => p.role === 'pitch-scale'), false);
      }
    }
  }
});

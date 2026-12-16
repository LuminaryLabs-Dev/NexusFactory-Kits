import test from 'node:test';
import assert from 'node:assert/strict';
import { generateKestrel, walkParts } from '../src/kestrel/index.js';

const hardware = ['material', 'fastener', 'button', 'switch', 'dial', 'lever', 'indicator'];
const byRole = (model, role) => Array.from(walkParts(model.parts)).find(p => p.role === role);
const axes = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];

// Project exact primitive extents onto each mount axis through the nested XYZ
// rotations. A rotated cylinder is narrower than its rotated bounding box.
function localAxis([x, y, z], [a, b, c]) {
  const { cos, sin } = Math;
  [y, z] = [y * cos(a) + z * sin(a), z * cos(a) - y * sin(a)];
  [x, z] = [x * cos(b) - z * sin(b), z * cos(b) + x * sin(b)];
  return [x * cos(c) + y * sin(c), y * cos(c) - x * sin(c), z];
}

function project(parts, axis) {
  let low = Infinity;
  let high = -Infinity;
  for (const p of parts) {
    const center = p.pos.reduce((s, v, i) => s + v * axis[i], 0);
    const [x, y, z] = localAxis(axis, p.rot);
    const [w, h, d] = p.size;
    if (p.type === 'group') {
      const [a, b] = project(p.children, [x * w, y * h, z * d]);
      low = Math.min(low, center + a);
      high = Math.max(high, center + b);
      continue;
    }
    let radius;
    switch (p.type) {
      case 'cyl': radius = Math.max(w, p.top ?? w) * Math.hypot(x, y) + d * Math.abs(z) / 2; break;
      case 'ball': radius = Math.hypot(x * w, y * h, z * d); break;
      case 'ring': radius = w * Math.hypot(x, y) + d * Math.hypot(x, y, z); break;
      case 'box':
      case 'label': radius = (Math.abs(x * w) + Math.abs(y * h) + Math.abs(z * d)) / 2; break;
      default: assert.fail('Unhandled shape ' + p.type);
    }
    low = Math.min(low, center - radius);
    high = Math.max(high, center + radius);
  }
  return [low, high];
}

for (const id of hardware) {
  test('Kestrel ' + id + ' reproduces distinct specimens, fits its mount and reduces detail', () => {
    for (const start of [1, 9001]) {
      const variants = [new Set(), new Set()];
      const families = new Set();
      for (let seed = start; seed < start + 100; seed++) {
        const detail = generateKestrel(id, { seed });
        assert.deepEqual(generateKestrel(id, { seed }), detail);
        const distant = generateKestrel(id, { seed, lod: 1 });
        assert.ok(distant.count < detail.count);
        families.add(detail.params.family);
        for (const model of [detail, distant]) {
          variants[model.params.lod].add(JSON.stringify(model.parts));
          assert.deepEqual(model.palette, detail.palette);
          for (const part of walkParts(model.parts)) {
            if (part.type !== 'group') assert.ok(Object.hasOwn(model.palette, part.mat));
          }
          for (const [i, axis] of axes.entries()) {
            const [min, max] = project(model.parts, axis);
            const why = id + ' seed ' + seed + ' axis ' + i + ' range ' + [min, max];
            if (i === 2) {
              assert.ok(Math.abs(min) < 1e-7 && max <= .6, why);
            } else {
              assert.ok(min >= -.5 && max <= .5, why);
            }
          }
        }
      }
      assert.equal(families.size, 4);
      for (const group of variants) assert.equal(group.size, 100);
    }
  });
}

test('All control families articulate around fixed mounts without rerolling the actuator', () => {
  const roles = { button: 'plunger', switch: 'switch-pivot', dial: 'dial-shaft', lever: 'lever-pivot' };
  for (const [id, role] of Object.entries(roles)) {
    for (const family of [0, 1, 2, 3]) for (const seed of [0, 0xffffffff]) {
      const poses = [];
      for (const value of [0, .25, .5, .75, 1]) {
        const options = { seed, family, value, wear: value, gravity: .05 + value * 3.95 };
        const model = generateKestrel(id, options);
        const high = byRole(model, role);
        const low = byRole(generateKestrel(id, { ...options, lod: 1 }), role);
        assert.deepEqual(high.pos, low.pos);
        assert.deepEqual(high.rot, low.rot);
        if (id === 'button') assert.equal(byRole(model, 'pressed-light').mat, value < .5 ? 'dark' : 'teal');
        for (const axis of axes) {
          const [min, max] = project(model.parts, axis);
          if (axis[2]) assert.ok(Math.abs(min) < 1e-7 && max <= .6);
          else assert.ok(min >= -.5 && max <= .5);
        }
        if (poses.length) {
          assert.deepEqual(model.parts[0], poses[0].base);
          assert.deepEqual(high.children[0], poses[0].first);
        }
        poses.push({ base: model.parts[0], first: high.children[0],
          coordinate: id === 'button' ? high.pos[2] : high.rot[id === 'dial' ? 2 : 0] });
      }
      const delta = poses[0].coordinate - poses[4].coordinate;
      assert.ok(delta > (id === 'button' ? .07 : id === 'dial' ? 4 : .5));
      for (let i = 1; i < poses.length; i++) {
        assert.ok(Math.abs(poses[i].coordinate + delta * i / 4 - poses[0].coordinate) < 1e-8);
      }
    }
  }
});

test('Signal lenses change at the same threshold, with fixed housing and emitter colour at both LODs', () => {
  for (const family of [0, 1, 2, 3]) {
    const lit = generateKestrel('indicator', { family, value: 1 });
    const active = byRole(lit, 'signal-lens');
    assert.ok(['teal', 'amber', 'white'].includes(active.mat));
    for (const value of [0, .499, .5, 1]) for (const lod of [0, 1]) {
      const model = generateKestrel('indicator', { family, value, lod });
      assert.deepEqual(byRole(model, 'lamp-body'), byRole(lit, 'lamp-body'));
      assert.deepEqual(byRole(model, 'signal-lens'), { ...active, mat: value < .5 ? 'screen' : active.mat });
    }
  }
});

test('Witness paint stays on the machined face and moving indicators agree with their controls', () => {
  for (const family of [0, 1, 2, 3]) for (const seed of [1, 2, 8, 15, 57, 81]) {
    const bolt = generateKestrel('fastener', { seed, family });
    const face = byRole(bolt, 'fastener-head').children[1];
    const mark = byRole(bolt, 'witness-mark');
    const outer = Math.hypot(...mark.pos.slice(0, 2)) + Math.hypot(...mark.size.slice(0, 2)) / 2;
    assert.ok(outer < face.top * Math.cos(Math.PI / face.sides));
    for (const value of [0, .499, .5, .75, 1]) {
      const options = { seed, family, value };
      const toggle = generateKestrel('switch', options);
      assert.equal(byRole(toggle, 'on-dot').mat, value >= .5 ? 'teal' : 'screen');
      assert.equal(byRole(toggle, 'off-dot').mat, value < .5 ? 'amber' : 'screen');
      const lever = generateKestrel('lever', options);
      const arc = byRole(lever, 'lever-pivot').rot[0];
      const arm = byRole(lever, 'lever-handle').pos[2];
      assert.ok(Math.abs(byRole(lever, 'lever-index').pos[1] + arm * Math.sin(arc)) < 1e-9);
    }
  }
});

test('Removing the light well at distance leaves the lamp in contact with its control', () => {
  for (const family of [0, 1, 2, 3]) {
    const distant = generateKestrel('button', { family, lod: 1 });
    const lamp = byRole(distant, 'pressed-light');
    assert.ok(lamp.pos[2] - lamp.size[2] / 2 <= 0);
    assert.ok(lamp.pos[2] + lamp.size[2] / 2 > 0);
  }
  const rocker = generateKestrel('switch', { family: 2, lod: 1 });
  const [face, lamp] = byRole(rocker, 'switch-pivot').children;
  assert.ok(lamp.pos[2] - lamp.size[2] / 2 <= face.pos[2] + face.size[2] / 2);
});
